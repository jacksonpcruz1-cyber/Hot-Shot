#!/bin/bash
# Rebuilds index.html from the files in src/. Run from the repo root: bash build.sh
set -e
cd "$(dirname "$0")"
{ cat src/head.html; printf '\n<script>\n'; cat src/data.js src/extra.js src/deep[1-6].js src/deep7.js; printf '</script>\n<script>\n'; cat src/game.js; printf '</script>\n</body>\n</html>\n'; } > /tmp/hs_build.html
python3 - <<'PY'
import re
h=open('/tmp/hs_build.html').read()
meta='''<meta name="description" content="A daily rare answer trivia game from burnt. Fashion, streetwear, skate and city culture. Name the rarest answer and get the most points.">
<meta property="og:title" content="Hot Shot by burnt.">
<meta property="og:description" content="Name the rarest answer. Get the most points. Five new prompts every day.">
<meta property="og:image" content="https://play.burntla.com/og.png">
<meta property="og:url" content="https://play.burntla.com">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/png" href="/star.png">
<link rel="apple-touch-icon" href="/star.png">'''
h=re.sub(r'<meta name="claude:search"[^>]*>',meta,h).replace('<title>Hot Shot</title>','<title>Hot Shot by burnt.</title>')
open('index.html','w').write(h)
PY
