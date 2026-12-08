#!/usr/bin/env python3
"""Turn a deck narration recording into files the deck can play.

Input: the narration-*.json the deck saves in record mode (open deck.html?record).
       It holds the audio (base64) and the second of every slide change made while talking.
Output, in OUT_DIR:
  narration.m4a   mono AAC (48 kbps), with any spoken cue words cut out
  narration.json  {"duration", "cues": [{"slide", "t"}], "slides": [{"slide", "start", "end", "text"}]}
  words.json      every transcribed word with its time in the ORIGINAL take (a cache, reused on reruns)

Usage: python3 narration.py narration-YYYYMMDD-HHMM.json OUT_DIR [--cue-word mark] [--cut START-END ...] [--model DIR]

--cut removes a stretch of the ORIGINAL take (seconds, as in words.json), e.g. a flubbed aside. Repeatable.

Slide changes: each tap is snapped to the nearest spoken cue word (--cue-word, within -6..+3 s), which is then
cut from the audio; a tap with no cue word nearby that lands mid-sentence moves to the nearest pause (>= 0.35 s)
within 3 s. Needs ffmpeg, numpy and faster-whisper with a model directory (default /root/whisper-base.en, the
Systran/faster-whisper-base.en files from Hugging Face).
"""
import base64, json, os, re, subprocess, sys, tempfile

def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

def run(*a, **k): return subprocess.run(list(a), check=True, **k)

def main():
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and not sys.argv[i - 1].startswith('--')]
    manual = [tuple(map(float, sys.argv[i + 1].split('-'))) for i, a in enumerate(sys.argv) if a == '--cut']
    if len(args) != 2: sys.exit(__doc__)
    src, out = args
    model, cue_word = opt('--model', '/root/whisper-base.en'), opt('--cue-word')
    os.makedirs(out, exist_ok=True)
    d = json.load(open(src))
    if d.get('kind') != 'pitch-narration': sys.exit('Not a deck narration file.')
    with tempfile.TemporaryDirectory() as tmp:
        ext = 'mp4' if 'mp4' in d.get('mime', '') else 'webm' if 'webm' in d.get('mime', '') else 'ogg'
        rp = os.path.join(tmp, 'raw.' + ext); open(rp, 'wb').write(base64.b64decode(d['audio']))
        wav = os.path.join(tmp, 'take.wav')
        run('ffmpeg', '-loglevel', 'error', '-y', '-i', rp, '-ac', '1', '-ar', '44100', wav)
        dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).decode())

        wpath = os.path.join(out, 'words.json')
        if os.path.exists(wpath) and json.load(open(wpath)).get('recorded') == d.get('recorded'):
            words = json.load(open(wpath))['words']
        else:
            import numpy as np
            from faster_whisper import WhisperModel
            pcm = run('ffmpeg', '-loglevel', 'error', '-i', wav, '-f', 's16le', '-ac', '1', '-ar', '16000', '-', capture_output=True).stdout
            segs, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(
                np.frombuffer(pcm, np.int16).astype(np.float32) / 32768, word_timestamps=True, vad_filter=True)
            words = [{'w': w.word, 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in (s.words or [])]
            json.dump({'recorded': d.get('recorded'), 'words': words}, open(wpath, 'w'))

        # 1. snap each slide change to a cue word or a pause, and collect the cue words to cut
        taps = sorted(d['cues'], key=lambda c: c['t'])
        norm = lambda w: re.sub(r'[^a-z]', '', w.lower())
        cuts, cues = [], [{'slide': taps[0]['slide'], 't': 0.0}]
        for c in taps[1:]:
            t = c['t']
            near = [w for w in words if cue_word and norm(w['w']) == cue_word and -6 <= w['s'] - t <= 3 and w not in cuts]
            if near:
                w = min(near, key=lambda w: abs(w['s'] - t)); cuts.append(w); t = w['e']
            else:
                gaps = [(words[i]['e'], words[i + 1]['s']) for i in range(len(words) - 1) if words[i + 1]['s'] - words[i]['e'] >= .35]
                inside = any(w['s'] < t < w['e'] or (w['e'] <= t and words.index(w) + 1 < len(words) and words[words.index(w) + 1]['s'] - w['e'] < .35 and words[words.index(w) + 1]['s'] > t) for w in words)
                cand = [g for g in gaps if abs((g[0] + g[1]) / 2 - t) <= 3]
                if inside and cand: t = min(cand, key=lambda g: abs((g[0] + g[1]) / 2 - t))[0] + .15
            cues.append({'slide': c['slide'], 't': t})

        # 2. cut the cue words (with a little air), and trailing silence after the last word
        end = min(dur, words[-1]['e'] + 1.2) if words else dur
        holes = sorted([(max(0, w['s'] - .06), w['e'] + .12) for w in cuts] + manual)
        keep, pos = [], 0.0
        for a, b in holes:
            if a > pos: keep.append((pos, a))
            pos = max(pos, b)
        keep.append((pos, end))
        def mapped(t):   # original time -> time in the edited audio
            acc = 0.0
            for a, b in keep:
                if t <= a: return acc
                if t <= b: return acc + t - a
                acc += b - a
            return acc
        parts = ''.join(f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0, b - a - .03):.3f}:d=0.03[p{i}];' for i, (a, b) in enumerate(keep))
        m4a = os.path.join(out, 'narration.m4a')
        run('ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-filter_complex', parts + ''.join(f'[p{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,loudnorm=I=-18:TP=-1.5[o]',
            '-map', '[o]', '-ac', '1', '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', m4a)
    total = sum(b - a for a, b in keep)
    cut_ids = {id(w) for w in cuts} | {id(w) for w in words if any(a <= (w['s'] + w['e']) / 2 <= b for a, b in manual)}
    out_cues = [{'slide': c['slide'], 't': round(mapped(c['t']), 2)} for c in cues]
    spans = []
    for i, c in enumerate(cues):
        a, b = c['t'], (cues[i + 1]['t'] if i + 1 < len(cues) else dur)
        text = ''.join(w['w'] for w in words if id(w) not in cut_ids and a <= (w['s'] + w['e']) / 2 < b).strip()
        spans.append({'slide': c['slide'], 'start': out_cues[i]['t'], 'end': round(mapped(b), 2) if i + 1 < len(cues) else round(total, 2), 'text': text})
    json.dump({'duration': round(total, 2), 'recorded': d.get('recorded'), 'cues': out_cues, 'slides': spans}, open(os.path.join(out, 'narration.json'), 'w'), indent=1)
    print(f'{len(cuts)} cue words and {len(manual)} stretches cut · {dur:.1f}s -> {total:.1f}s')
    for s in spans: print(f"slide {s['slide']:>2} {s['start']:7.2f}-{s['end']:7.2f}  …{s['text'][-60:]}")

main()
