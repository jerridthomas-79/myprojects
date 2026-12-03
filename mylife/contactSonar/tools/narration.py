#!/usr/bin/env python3
"""Turn a deck narration recording into files the deck can play.

Input: the narration-*.json the deck saves in record mode (open deck.html?record).
       It holds the audio (base64) and the second of every slide change you made.
Output, in OUT_DIR:
  narration.m4a   mono AAC, 64 kbps
  narration.json  {"duration", "cues": [{"slide", "t"}], "slides": [{"slide", "start", "end", "text"}]}
                  `text` is a speech-to-text transcript of what was said on each slide (for captions and checking).

Usage: python3 narration.py narration-YYYYMMDD-HHMM.json OUT_DIR [--model DIR] [--no-transcript]
Needs ffmpeg; the transcript needs `pip install faster-whisper` and a model directory
(default /root/whisper-base.en, the Systran/faster-whisper-base.en files from Hugging Face).
"""
import base64, json, os, subprocess, sys, tempfile

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 2: sys.exit(__doc__)
    src, out = args
    model = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else '/root/whisper-base.en'
    os.makedirs(out, exist_ok=True)
    d = json.load(open(src))
    if d.get('kind') != 'pitch-narration': sys.exit('Not a deck narration file.')
    raw = base64.b64decode(d['audio'])
    with tempfile.TemporaryDirectory() as tmp:
        ext = 'mp4' if 'mp4' in d.get('mime', '') else 'webm' if 'webm' in d.get('mime', '') else 'ogg'
        rp = os.path.join(tmp, 'raw.' + ext); open(rp, 'wb').write(raw)
        m4a = os.path.join(out, 'narration.m4a')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', rp, '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', m4a], check=True)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', m4a]).decode())
    # cues: the slide shown from each time on; collapse back-and-forth to the order slides were actually visited
    cues = sorted(d['cues'], key=lambda c: c['t'])
    spans = [{'slide': c['slide'], 'start': c['t'], 'end': (cues[i + 1]['t'] if i + 1 < len(cues) else dur), 'text': ''} for i, c in enumerate(cues)]
    if '--no-transcript' not in sys.argv:
        from faster_whisper import WhisperModel
        import numpy as np   # decode with ffmpeg: avoids faster-whisper's PyAV version pinning
        pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', m4a, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], check=True, capture_output=True).stdout
        audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
        segs, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(audio, word_timestamps=True, vad_filter=True)
        words = [w for s in segs for w in (s.words or [])]
        for sp in spans:   # each word goes to the slide on screen at its midpoint
            sp['text'] = ''.join(w.word for w in words if sp['start'] <= (w.start + w.end) / 2 < sp['end']).strip()
    res = {'duration': round(dur, 2), 'recorded': d.get('recorded'), 'slides_in_deck': d.get('slides'), 'cues': cues, 'slides': spans}
    json.dump(res, open(os.path.join(out, 'narration.json'), 'w'), indent=1)
    for sp in spans: print(f"slide {sp['slide']:>2}  {sp['start']:7.2f}-{sp['end']:7.2f}  {sp['text'][:90]}")

main()
