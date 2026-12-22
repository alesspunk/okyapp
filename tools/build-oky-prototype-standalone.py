import base64, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, "images")

MIME = {".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp",
        ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".otf": "font/otf",
        ".woff2": "font/woff2", ".ttf": "font/ttf"}

def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")

def data_uri(path):
    return f"data:{MIME[os.path.splitext(path)[1].lower()]};base64,{b64(path)}"

# ── 1. CSS ────────────────────────────────────────────────
css = open(os.path.join(ROOT, "stories", "mars.css"), encoding="utf-8").read()

# mars.css declara las webfonts de Font Awesome por ruta absoluta
# (/public/fontawesome-pro/...). Esas rutas solo existen detrás de
# Storybook, y por eso en el archivo suelto los iconos salían en
# blanco (flecha de atrás y navbar incluidas).
#
# Se reapuntan a los woff2 del paquete Free en vez de inlinear los
# OTF Pro: el prototipo solo usa glifos que existen en Free, y son
# 183 KB contra 8.9 MB. Las caras light (100/300) caen a solid para
# que cualquier fa-light suelto siga dibujando algo.
FREE = os.path.join(ROOT, "public/fontawesome-free/webfonts")
# Font Awesome Free no trae la cara Light (300): es exclusiva de Pro.
# Cae a Regular y no a Solid, que es el trazo más cercano — así los
# iconos inactivos de la navbar siguen leyéndose como contorno.
WEIGHT_FONT = {
    "100": "fa-regular-400.woff2",
    "300": "fa-regular-400.woff2",
    "400": "fa-regular-400.woff2",
    "900": "fa-solid-900.woff2",
}
_uri_cache = {}
def free_uri(fname):
    if fname not in _uri_cache:
        _uri_cache[fname] = data_uri(os.path.join(FREE, fname))
    return _uri_cache[fname]

def repoint(m):
    block = m.group(0)
    weight = re.search(r'font-weight:\s*(\d+)', block)
    fname = WEIGHT_FONT.get(weight.group(1) if weight else "900", "fa-solid-900.woff2")
    return re.sub(r'src:[^;]+;', f'src: url("{free_uri(fname)}") format("woff2");', block)

css, n_faces = re.subn(
    r'@font-face\s*\{[^}]*?fontawesome-pro[^}]*?\}', repoint, css, flags=re.S)

# La cara del kit custom no se usa en el prototipo: se deja fuera.
css = re.sub(r'@font-face\s*\{[^}]*?fontawesome-kit[^}]*?\}', '', css, flags=re.S)

# Font Awesome Free Regular solo trae ~163 glifos: fa-signal, fa-wifi,
# fa-battery-full o fa-magnifying-glass no están y salían como cajas.
# Se añade una familia de respaldo apuntando a Solid y se encadena
# detrás de la Pro: el navegador cae glifo a glifo a la que exista.
css += """
@font-face {
  font-family: "FA Free Solid Fallback";
  font-style: normal;
  font-weight: 400;
  font-display: block;
  src: url("%s") format("woff2");
}

.fa-regular,
.far,
.fa-light,
.fal {
  font-family: "Font Awesome 6 Pro", "FA Free Solid Fallback";
}

/* mars.css no declara la familia Brands (en Storybook la trae el CSS
   de Font Awesome Free); aquí hay que inlinearla o fa-cc-visa y
   fa-cc-mastercard salen como cajas. */
@font-face {
  font-family: "Font Awesome 6 Brands";
  font-style: normal;
  font-weight: 400;
  font-display: block;
  src: url("%s") format("woff2");
}

.fa-brands,
.fab {
  font-family: "Font Awesome 6 Brands";
  font-weight: 400;
}

/* Iconos que solo existen en Font Awesome Pro. Aquí cargan las caras
   Free, así que sin esto salen como caja. Cada uno cae al Free más
   cercano; en Storybook, con las caras Pro, se dibuja el de verdad. */
/* Ayuda: las dos burbujas cuadradas (messages) solo están en Pro. Se
   dibuja el glifo Pro (Light fuera de foco, Solid en foco) como máscara,
   con el color del texto. */
.fa-messages::before {
  content: "";
  display: inline-block;
  width: 1.25em;
  height: 1em;
  vertical-align: -0.125em;
  background-color: currentColor;
  -webkit-mask: url("data:image/svg+xml,%%3Csvg xmlns=%%22http://www.w3.org/2000/svg%%22 viewBox=%%220 -448 640 512%%22%%3E%%3Cpath transform=%%22scale%%281,-1%%29%%22 d=%%22M202.6999969482422 160H352.0C369.70001220703125 160 384.0 174.29998779296875 384.0 192.0V384.0C384.0 401.70001220703125 369.70001220703125 416.0 352.0 416.0H64.0C46.30000305175781 416.0 32.0 401.70001220703125 32.0 384.0V192.0C32.0 174.29998779296875 46.30000305175781 160.0 64.0 160.0H96.0C113.69999694824219 160.0 128.0 145.70001220703125 128.0 128.0V112.0L183.5 153.60000610351562C189.0 157.80001831054688 195.8000030517578 160.0 202.6999969482422 160.0ZM352.0 128.0H202.6999969482422L121.59999084472656 67.20001220703125C116.79998779296875 63.600006103515625 110.29998779296875 63.0 104.79998779296875 65.70001220703125C99.29998779296875 68.4000244140625 95.99996948242188 73.9000244140625 95.99996948242188 80.0V96.0V128.0H63.999969482421875C28.699966430664062 128.0 -3.0517578125e-05 156.70001220703125 -3.0517578125e-05 192.0V384.0C-3.0517578125e-05 419.29998779296875 28.699966430664062 448.0 63.999969482421875 448.0H351.9999694824219C387.2999572753906 448.0 415.9999694824219 419.29998779296875 415.9999694824219 384.0V192.0C415.9999694824219 156.70001220703125 387.2999572753906 128.0 351.9999694824219 128.0ZM319.9999694824219 0.0C284.6999816894531 0.0 255.99996948242188 28.70001220703125 255.99996948242188 64.0V96.0H287.9999694824219V64.0C287.9999694824219 46.29998779296875 302.2999572753906 32.0 319.9999694824219 32.0H437.2999572753906C444.199951171875 32.0 450.9999694824219 29.79998779296875 456.4999694824219 25.600006103515625L511.9999694824219 -16.0V0.0C511.9999694824219 17.70001220703125 526.2999572753906 32.0 543.9999694824219 32.0H575.9999694824219C593.6999816894531 32.0 607.9999694824219 46.29998779296875 607.9999694824219 64.0V256.0C607.9999694824219 273.70001220703125 593.6999816894531 288.0 575.9999694824219 288.0H447.9999694824219V320.0H575.9999694824219C611.2999572753906 320.0 639.9999694824219 291.29998779296875 639.9999694824219 256.0V64.0C639.9999694824219 28.70001220703125 611.2999572753906 0.0 575.9999694824219 0.0H543.9999694824219V-32.0V-48.0C543.9999694824219 -54.100006103515625 540.5999450683594 -59.600006103515625 535.1999816894531 -62.29998779296875C529.8000183105469 -65.0 523.2999572753906 -64.39996337890625 518.3999938964844 -60.79998779296875L437.2999572753906 0.0H319.9999694824219Z%%22/%%3E%%3C/svg%%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%%3Csvg xmlns=%%22http://www.w3.org/2000/svg%%22 viewBox=%%220 -448 640 512%%22%%3E%%3Cpath transform=%%22scale%%281,-1%%29%%22 d=%%22M202.6999969482422 160H352.0C369.70001220703125 160 384.0 174.29998779296875 384.0 192.0V384.0C384.0 401.70001220703125 369.70001220703125 416.0 352.0 416.0H64.0C46.30000305175781 416.0 32.0 401.70001220703125 32.0 384.0V192.0C32.0 174.29998779296875 46.30000305175781 160.0 64.0 160.0H96.0C113.69999694824219 160.0 128.0 145.70001220703125 128.0 128.0V112.0L183.5 153.60000610351562C189.0 157.80001831054688 195.8000030517578 160.0 202.6999969482422 160.0ZM352.0 128.0H202.6999969482422L121.59999084472656 67.20001220703125C116.79998779296875 63.600006103515625 110.29998779296875 63.0 104.79998779296875 65.70001220703125C99.29998779296875 68.4000244140625 95.99996948242188 73.9000244140625 95.99996948242188 80.0V96.0V128.0H63.999969482421875C28.699966430664062 128.0 -3.0517578125e-05 156.70001220703125 -3.0517578125e-05 192.0V384.0C-3.0517578125e-05 419.29998779296875 28.699966430664062 448.0 63.999969482421875 448.0H351.9999694824219C387.2999572753906 448.0 415.9999694824219 419.29998779296875 415.9999694824219 384.0V192.0C415.9999694824219 156.70001220703125 387.2999572753906 128.0 351.9999694824219 128.0ZM319.9999694824219 0.0C284.6999816894531 0.0 255.99996948242188 28.70001220703125 255.99996948242188 64.0V96.0H287.9999694824219V64.0C287.9999694824219 46.29998779296875 302.2999572753906 32.0 319.9999694824219 32.0H437.2999572753906C444.199951171875 32.0 450.9999694824219 29.79998779296875 456.4999694824219 25.600006103515625L511.9999694824219 -16.0V0.0C511.9999694824219 17.70001220703125 526.2999572753906 32.0 543.9999694824219 32.0H575.9999694824219C593.6999816894531 32.0 607.9999694824219 46.29998779296875 607.9999694824219 64.0V256.0C607.9999694824219 273.70001220703125 593.6999816894531 288.0 575.9999694824219 288.0H447.9999694824219V320.0H575.9999694824219C611.2999572753906 320.0 639.9999694824219 291.29998779296875 639.9999694824219 256.0V64.0C639.9999694824219 28.70001220703125 611.2999572753906 0.0 575.9999694824219 0.0H543.9999694824219V-32.0V-48.0C543.9999694824219 -54.100006103515625 540.5999450683594 -59.600006103515625 535.1999816894531 -62.29998779296875C529.8000183105469 -65.0 523.2999572753906 -64.39996337890625 518.3999938964844 -60.79998779296875L437.2999572753906 0.0H319.9999694824219Z%%22/%%3E%%3C/svg%%3E") center / contain no-repeat;
}
.fa-solid.fa-messages::before {
  -webkit-mask-image: url("data:image/svg+xml,%%3Csvg xmlns=%%22http://www.w3.org/2000/svg%%22 viewBox=%%220 -448 640 512%%22%%3E%%3Cpath transform=%%22scale%%281,-1%%29%%22 d=%%22M64 448C28.699996948242188 448 0.0 419.29998779296875 0.0 384.0V192.0C0.0 156.70001220703125 28.699996948242188 128.0 64.0 128.0H96.0V80.0C96.0 73.89999389648438 99.40000915527344 68.39999389648438 104.80001831054688 65.70001220703125C110.20002746582031 63.000030517578125 116.70002746582031 63.600006103515625 121.60003662109375 67.20001220703125L202.7000274658203 128.0H352.0000305175781C387.3000183105469 128.0 416.0000305175781 156.70001220703125 416.0000305175781 192.0V384.0C416.0000305175781 419.29998779296875 387.3000183105469 448.0 352.0000305175781 448.0H64.00003051757812ZM352.0000305175781 96.0H256.0000305175781V64.0C256.0000305175781 28.70001220703125 284.7000427246094 0.0 320.0000305175781 0.0H437.3000183105469L518.3999938964844 -60.79998779296875C523.1999816894531 -64.39996337890625 529.6999816894531 -65.0 535.1999816894531 -62.29998779296875C540.6999816894531 -59.5999755859375 543.9999694824219 -54.0999755859375 543.9999694824219 -48.0V0.0H575.9999694824219C611.2999572753906 0.0 639.9999694824219 28.70001220703125 639.9999694824219 64.0V256.0C639.9999694824219 291.29998779296875 611.2999572753906 320.0 575.9999694824219 320.0H447.9999694824219V192.0C447.9999694824219 139.0 404.9999694824219 96.0 351.9999694824219 96.0ZM352.0000305175781 96.0Z%%22/%%3E%%3C/svg%%3E");
  mask-image: url("data:image/svg+xml,%%3Csvg xmlns=%%22http://www.w3.org/2000/svg%%22 viewBox=%%220 -448 640 512%%22%%3E%%3Cpath transform=%%22scale%%281,-1%%29%%22 d=%%22M64 448C28.699996948242188 448 0.0 419.29998779296875 0.0 384.0V192.0C0.0 156.70001220703125 28.699996948242188 128.0 64.0 128.0H96.0V80.0C96.0 73.89999389648438 99.40000915527344 68.39999389648438 104.80001831054688 65.70001220703125C110.20002746582031 63.000030517578125 116.70002746582031 63.600006103515625 121.60003662109375 67.20001220703125L202.7000274658203 128.0H352.0000305175781C387.3000183105469 128.0 416.0000305175781 156.70001220703125 416.0000305175781 192.0V384.0C416.0000305175781 419.29998779296875 387.3000183105469 448.0 352.0000305175781 448.0H64.00003051757812ZM352.0000305175781 96.0H256.0000305175781V64.0C256.0000305175781 28.70001220703125 284.7000427246094 0.0 320.0000305175781 0.0H437.3000183105469L518.3999938964844 -60.79998779296875C523.1999816894531 -64.39996337890625 529.6999816894531 -65.0 535.1999816894531 -62.29998779296875C540.6999816894531 -59.5999755859375 543.9999694824219 -54.0999755859375 543.9999694824219 -48.0V0.0H575.9999694824219C611.2999572753906 0.0 639.9999694824219 28.70001220703125 639.9999694824219 64.0V256.0C639.9999694824219 291.29998779296875 611.2999572753906 320.0 575.9999694824219 320.0H447.9999694824219V192.0C447.9999694824219 139.0 404.9999694824219 96.0 351.9999694824219 96.0ZM352.0000305175781 96.0Z%%22/%%3E%%3C/svg%%3E");
}
""" % (free_uri("fa-solid-900.woff2"), free_uri("fa-brands-400.woff2"))

font_refs = {f"{n_faces} @font-face"}

# Del CSS de Font Awesome Free solo interesa el mapa de codepoints;
# sus propios @font-face se descartan (las caras ya vienen de arriba).
fa_css = []
fa_path = os.path.join(ROOT, "public/fontawesome-free/css/all.min.css")
if os.path.exists(fa_path):
    text = open(fa_path, encoding="utf-8").read()
    text = re.sub(r'@font-face\s*\{[^}]*\}', '', text)
    fa_css.append(text)

# ── 2. JS bundle ──────────────────────────────────────────
# Cada módulo va en su propio IIFE y publica solo sus exports.
# Concatenarlos en un scope plano rompía en silencio: paymentCards.js
# y middleCard.js definen ambos renderFooter, y la segunda pisaba a la
# primera (la Payment Card acababa imprimiendo "undefined").
MODULES = [
    "flag", "paymentCards", "historyCards", "plateu", "discoveryHeader", "guaHome",
    "middleCard", "primeCards", "cardOrganism",
    # lottie-web vendorizado + el dotLottie de "Ganaste OKY Cash" ya
    # aplanado con sus webp en data URI: el HTML suelto reproduce la
    # animación sin pedir nada por red.
    "lottieLight", "okyCashWinAnimation", "okyFlagsAnimation", "okyCoinFlipAnimation", "okyConfettiAnimation",
    "okyCashParts", "yayoInbox", "reminderCards", "okyCashPrototype",
]

# El prototipo de Yayo × OKY (beneficiario) es independiente: lleva solo
# los módulos que usa y sale a su propia carpeta de Vercel.
YAYO_MODULES = [
    "flag", "paymentCards", "historyCards",
    "lottieLight", "okyConfettiAnimation", "yayoInbox", "yayoPrototype",
]

# /recordatorios (pagos a servicios EEGSA, solo GT): también va suelto.
REC_MODULES = ["flag", "historyCards", "recordatoriosPrototype"]

def load_module(name):
    with open(os.path.join(ROOT, "stories", "_shared", name + ".js"), encoding="utf-8") as f:
        return f.read()

# El átomo Flag apunta a /flagpack/4x3/<iso>.svg. El paquete flagpack
# vive en node_modules, que aquí no existe, así que los SVG que usa el
# prototipo están hechos vendor en images/flagpack/4x3/ — eso hace que
# resuelvan igual en Storybook (images/ se sirve en la raíz) y que aquí
# se puedan inlinear. Se toma la carpeta entera, así que una bandera
# nueva entra sola.
FLAGPACK = {
    os.path.splitext(name)[0]: "flagpack/4x3/" + name
    for name in sorted(os.listdir(os.path.join(IMAGES, "flagpack", "4x3")))
    if name.endswith(".svg")
}
_flags = {
    iso: data_uri(os.path.join(IMAGES, asset))
    for iso, asset in FLAGPACK.items()
    if os.path.exists(os.path.join(IMAGES, asset))
}

# Arte que solo vive en las variantes de catálogo de Storybook y que el
# prototipo no dibuja nunca. Inlinearlo costaba 1,6 MB del archivo y el
# Artifact no admite más de 16.
CATALOG_ONLY = {"plp-cajita-feliz.webp"}

def build_bundle(modules, asset=lambda name: data_uri(os.path.join(IMAGES, name))):
    chunks = ["var __mods = {};"]
    for name in modules:
        text = load_module(name)

        exports = re.findall(r'(?m)^export\s+(?:function|const|let|var)\s+([A-Za-z0-9_$]+)', text)

        imports = []
        for names, dep in re.findall(r'(?m)^import\s*\{([^}]*)\}\s*from\s*"\./([A-Za-z0-9_$]+)(?:\.js)?";', text):
            wanted = [n.strip() for n in names.split(",") if n.strip()]
            imports.append(f'  var {{ {", ".join(wanted)} }} = __mods["{dep}"];')
        text = re.sub(r'(?m)^import\s*\{[^}]*\}\s*from\s*"\.[^"]*";\n', '', text)
        text = re.sub(r'(?m)^export\s+(function|const|let|var)\s', r'\1 ', text)

        body = "\n".join(imports) + "\n" + text
        returned = ", ".join(exports)
        chunks.append(
            f'__mods["{name}"] = (function () {{\n{body}\n  return {{ {returned} }};\n}})();'
        )

    bundle = "\n\n".join(chunks)

    if _flags:
        # El src se arma con un template literal, así que se sustituye la
        # expresión entera por una búsqueda en la tabla.
        table = ", ".join(f'"{iso}": "{uri}"' for iso, uri in _flags.items())
        bundle = bundle.replace(
            'const src = `/flagpack/4x3/${country.alpha2.toLowerCase()}.svg`;',
            'var __FLAGS = {' + table + '};\n'
            '  const src = __FLAGS[country.alpha2.toLowerCase()] '
            '|| `/flagpack/4x3/${country.alpha2.toLowerCase()}.svg`;',
        )

    # ── 3. Imágenes → data URIs ───────────────────────────────
    # Nombres entre comillas y también los que van dentro de un url(...)
    # de CSS inline, como el fondo a sangre de un diseño de tarjeta.
    names = set(re.findall(r'["\']([A-Za-z0-9_.@\-]+\.(?:png|svg|webp|jpe?g))["\']', bundle))
    names |= set(re.findall(r'url\(([A-Za-z0-9_.@\-]+\.(?:png|svg|webp|jpe?g))\)', bundle))
    missing = []
    for name in sorted(names - CATALOG_ONLY):
        disk = os.path.join(IMAGES, name)
        if not os.path.exists(disk):
            missing.append(name)
            continue
        uri = asset(name)
        bundle = (
            bundle.replace(f'"{name}"', f'"{uri}"')
            .replace(f"'{name}'", f"'{uri}'")
            .replace(f"url({name})", f"url({uri})")
        )
    if missing:
        raise SystemExit("Missing image assets: " + ", ".join(missing))
    return bundle, names

def page(bundle, mount, title):
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{title}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,100..900;1,100..900&family=Nunito+Sans:wght@300..900&display=swap" rel="stylesheet" />
<style>
{chr(10).join(fa_css)}
</style>
<style>
body {{ margin:0; padding:24px; background:#eceef2; display:flex; justify-content:center;
        font-family:"Nunito Sans",sans-serif; touch-action:manipulation;
        -webkit-text-size-adjust:100%; }}
/* En un móvil el prototipo se come la pantalla: ni padding ni fondo de
   escritorio, y el negro de detrás hace de marco del dispositivo. */
@media (max-width: 640px) {{
  body {{ padding:0; background:#fff; align-items:center; min-height:100dvh;
          height:100dvh; overflow:hidden; }}
}}
{css}
</style>
</head>
<body>
<div id="oky-app"></div>
<script>
{bundle}
{mount}
</script>
</body>
</html>
"""

bundle, names = build_bundle(MODULES)
OKY_MOUNT = '__mods["okyCashPrototype"].mountOkyCashPrototype(document.getElementById("oky-app"), { userType: "first-time" });'

html = page(bundle, OKY_MOUNT, "OKY Cash — Prototipo")

out = os.path.join(IMAGES, "oky-cash-prototype-demo.html")
open(out, "w", encoding="utf-8").write(html)
print(f"wrote {out}  ({len(html)/1024/1024:.1f} MB), {len(names)} images, {len(font_refs)} font refs inlined")

# Variante para publicar como Artifact: el host aporta doctype/head/
# body, así que aquí va solo el contenido.
artifact = f"""<title>OKY Cash Prototype</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,100..900;1,100..900&family=Nunito+Sans:wght@300..900&display=swap" rel="stylesheet" />
<style>
{chr(10).join(fa_css)}
</style>
<style>
body {{ margin:0; padding:24px; background:#eceef2; display:flex; justify-content:center;
        font-family:"Nunito Sans",sans-serif; min-height:100vh; box-sizing:border-box;
        touch-action:manipulation; -webkit-text-size-adjust:100%; }}
@media (max-width: 640px) {{
  body {{ padding:0; background:#fff; align-items:center; min-height:100dvh;
          height:100dvh; overflow:hidden; }}
}}
{css}
</style>
<div id="oky-app"></div>
<script>
{bundle}
{OKY_MOUNT}
</script>
"""
art_out = os.path.join(ROOT, "tools", "oky-cash-prototype-artifact.html")
open(art_out, "w", encoding="utf-8").write(artifact)
print(f"wrote {art_out}  ({len(artifact)/1024/1024:.1f} MB)")

# La copia que publica Vercel. Es la misma página suelta del demo: se
# escribe desde aquí para que no se quede atrás en cada build.
vercel_out = os.path.join(ROOT, "prototypes", "oky-cash", "index.html")
os.makedirs(os.path.dirname(vercel_out), exist_ok=True)
open(vercel_out, "w", encoding="utf-8").write(html)
print(f"wrote {vercel_out}  ({len(html)/1024/1024:.1f} MB)")

# ── 4. Yayo × OKY ─────────────────────────────────────────
# Demo en images/ para verlo con el servidor local y la copia de Vercel
# en prototypes/yayo/ (se publica en /yayo).
yayo_bundle, yayo_names = build_bundle(YAYO_MODULES)
yayo_html = page(
    yayo_bundle,
    '__mods["yayoPrototype"].mountYayoPrototype(document.getElementById("oky-app"));',
    "Yayo × OKY — Prototipo",
)
yayo_demo = os.path.join(IMAGES, "yayo-prototype-demo.html")
open(yayo_demo, "w", encoding="utf-8").write(yayo_html)
yayo_vercel = os.path.join(ROOT, "prototypes", "yayo", "index.html")
os.makedirs(os.path.dirname(yayo_vercel), exist_ok=True)
open(yayo_vercel, "w", encoding="utf-8").write(yayo_html)
print(f"wrote {yayo_vercel}  ({len(yayo_html)/1024/1024:.1f} MB), {len(yayo_names)} images")

# ── 5. Recordatorios de pago · EEGSA ──────────────────────
# Mismo esquema que Yayo: demo en images/ y copia de Vercel en
# prototypes/recordatorios/ (se publica en /recordatorios).
rec_bundle, rec_names = build_bundle(REC_MODULES)
rec_html = page(
    rec_bundle,
    '__mods["recordatoriosPrototype"].mountRecordatoriosPrototype(document.getElementById("oky-app"));',
    "Recordatorios EEGSA · OKY — Prototipo",
)
rec_demo = os.path.join(IMAGES, "recordatorios-prototype-demo.html")
open(rec_demo, "w", encoding="utf-8").write(rec_html)
rec_vercel = os.path.join(ROOT, "prototypes", "recordatorios", "index.html")
os.makedirs(os.path.dirname(rec_vercel), exist_ok=True)
open(rec_vercel, "w", encoding="utf-8").write(rec_html)
print(f"wrote {rec_vercel}  ({len(rec_html)/1024/1024:.1f} MB), {len(rec_names)} images")

# ── 6. Apple Gift Card (InComm) ───────────────────────────
# El mismo prototipo con la bandera __OKY_APPLE: solo USA y sin OKY Cash
# ni ofertas. Vive en su propia página (se publica en /apple) y pide las
# imágenes por URL en vez de llevarlas dentro, para que abra rápido en el
# teléfono: /images/<archivo> existe en Vercel (rewrite) y en local.
apple_bundle, apple_names = build_bundle(MODULES, asset=lambda name: f"/images/{name}")
apple_html = page(
    apple_bundle,
    OKY_MOUNT,
    "Apple Gift Card · OKY — Prototipo",
).replace("<script>\n", "<script>\nwindow.__OKY_APPLE = true;\n", 1)
apple_out = os.path.join(ROOT, "prototypes", "apple", "index.html")
os.makedirs(os.path.dirname(apple_out), exist_ok=True)
open(apple_out, "w", encoding="utf-8").write(apple_html)
print(f"wrote {apple_out}  ({len(apple_html)/1024/1024:.1f} MB), {len(apple_names)} images by URL")
