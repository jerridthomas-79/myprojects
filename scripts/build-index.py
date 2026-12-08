#!/usr/bin/env python3
"""Rebuild the My Projects landing page (index.html).

Every folder up to two levels deep that has its own index.html becomes a link,
newest first (by its last commit). The name comes from the page's <title>.
Use projects.json to rename a link or hide a folder.
"""
import html
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

cfg = {}
if os.path.exists("projects.json"):
    with open("projects.json") as f:
        cfg = json.load(f)
skip = set(cfg.get("skip", []))
names = cfg.get("names", {})

files = subprocess.run(["git", "ls-files"], capture_output=True, text=True, check=True).stdout.split()
folders = sorted({os.path.dirname(f) for f in files
                  if f.endswith("/index.html") and f.count("/") <= 2})


def last_commit(folder):
    out = subprocess.run(["git", "log", "-1", "--format=%ct", "--", folder],
                         capture_output=True, text=True).stdout.strip()
    return int(out or 0)


def title_of(folder):
    if folder in names:
        return names[folder]
    with open(os.path.join(folder, "index.html"), encoding="utf-8", errors="ignore") as f:
        m = re.search(r"<title>(.*?)</title>", f.read(), re.S | re.I)
    t = html.unescape(m.group(1).strip()) if m else folder
    return re.split(r"\s+[—|-]\s+", t)[0] or folder


items = [(last_commit(d), d, title_of(d)) for d in folders if d not in skip]
items.sort(key=lambda x: (-x[0], x[1]))

links = "\n".join(
    f'<li><a href="{html.escape(d)}/">{html.escape(t)}<small>{html.escape(d)}/</small></a></li>'
    for _, d, t in items)

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>My Projects</title>
<style>
body{{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#0f1115;color:#e8e8ea;padding:32px 20px}}
h1{{font-weight:650;margin:0 0 20px;font-size:28px}}
ul{{list-style:none;padding:0;margin:0;display:grid;gap:10px;max-width:560px}}
a{{display:block;padding:14px 16px;border-radius:12px;background:#1a1d24;color:inherit;text-decoration:none}}
a:hover{{background:#242833}}
small{{display:block;color:#9aa0aa;margin-top:2px}}
</style></head><body>
<!-- Built by scripts/build-index.py. Don't edit by hand: it is rebuilt on every push. -->
<h1>My Projects</h1>
<ul>
{links}
</ul>
</body></html>
"""
with open("index.html", "w", encoding="utf-8") as f:
    f.write(page)
print(f"index.html: {len(items)} projects")
