#!/usr/bin/env bash
# Arma docs/maqueta/index.html a partir de head.html + app.js + logos.
cd "$(dirname "$0")" || exit 1
python3 - <<'PY'
ll=open('logo-light.b64').read().strip();ld=open('logo-dark.b64').read().strip()
js=open('app.js').read().replace('__LL__','data:image/webp;base64,'+ll).replace('__LD__','data:image/webp;base64,'+ld)
h=open('head.html').read()
open('index.html','w').write(h+'<script>\n'+js+'\n</script>\n</body></html>\n')
PY
