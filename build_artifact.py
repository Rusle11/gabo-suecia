import base64
import re
from pathlib import Path

root = Path(__file__).parent
fonts = root / "fonts"
css_dir = root / "css"
js_dir = root / "js"
images_dir = root / "imagenes" / "web"

MIME_BY_EXT = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"}

b64 = {name: (fonts / f"{name}.b64").read_text(encoding="utf-8").strip() for name in
       ["fraunces-600", "fraunces-900", "plexmono-500", "plexmono-600"]}

base_css = (css_dir / "base.css").read_text(encoding="utf-8")
base_css = base_css.replace(
    'url("../fonts/fraunces-600.woff2") format("woff2")',
    f'url(data:font/woff2;base64,{b64["fraunces-600"]}) format("woff2")',
)
base_css = base_css.replace(
    'url("../fonts/fraunces-900.woff2") format("woff2")',
    f'url(data:font/woff2;base64,{b64["fraunces-900"]}) format("woff2")',
)
base_css = base_css.replace(
    'url("../fonts/plexmono-500.woff2") format("woff2")',
    f'url(data:font/woff2;base64,{b64["plexmono-500"]}) format("woff2")',
)
base_css = base_css.replace(
    'url("../fonts/plexmono-600.woff2") format("woff2")',
    f'url(data:font/woff2;base64,{b64["plexmono-600"]}) format("woff2")',
)

hero_css = (css_dir / "hero.css").read_text(encoding="utf-8")
sweden_css = (css_dir / "sweden.css").read_text(encoding="utf-8")
gallery_css = (css_dir / "gallery.css").read_text(encoding="utf-8")
comments_css = (css_dir / "comments.css").read_text(encoding="utf-8")

combined_css = "\n".join([base_css, hero_css, sweden_css, gallery_css, comments_css])

countdown_js = (js_dir / "countdown.js").read_text(encoding="utf-8")
# comments-artifact.js (not comments.js) — the hosted comments.js
# imports firebase-store.js, which needs a network call the
# Artifact sandbox blocks. comments-artifact.js is the same
# guestbook UI with the localStorage store inlined instead.
comments_js = (js_dir / "comments-artifact.js").read_text(encoding="utf-8")
main_js = (js_dir / "main.js").read_text(encoding="utf-8")
combined_js = "\n".join([countdown_js, comments_js, main_js])

body_html = (root / "index.html").read_text(encoding="utf-8")
# strip everything outside <body>...</body>
body_html = re.search(r"<body>(.*)</body>", body_html, re.S).group(1)
# drop the external stylesheet links and script tags (inlined separately)
body_html = re.sub(r'\s*<link rel="stylesheet"[^>]*>\n?', "", body_html)
body_html = re.sub(r'\s*<script[^>]*\ssrc="js/[^"]*"[^>]*></script>\n?', "", body_html)

# inline every local photo as a base64 data URI — the Artifact
# sandbox blocks the remote-image loading a normal <img src="..."> relies on
def inline_image(match):
    src = match.group(1)
    path = images_dir / Path(src).name
    mime = MIME_BY_EXT[path.suffix.lower()]
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f'src="data:{mime};base64,{data}"'


body_html = re.sub(r'src="imagenes/web/([^"]+)"', inline_image, body_html)

# the hosted site's comments are shared (Firebase); the Artifact's
# are local-only (sandbox blocks Firebase) — the hint text must
# say so accurately in each build
body_html = body_html.replace(
    "Todos los que visiten esta página van a poder leer tu mensaje.",
    "Tu mensaje se guarda en este navegador, así que por ahora solo tú lo verás aquí.",
)

artifact = f"""<meta charset="UTF-8">
<title>Gabo se va a Suecia</title>
<style>
{combined_css}
</style>
{body_html}
<script>
{combined_js}
</script>
"""

out_path = root / "artifact.html"
out_path.write_text(artifact, encoding="utf-8")
print(f"wrote {out_path} ({len(artifact)} chars)")
