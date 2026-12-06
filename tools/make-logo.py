# Builds the small sunflower logo (site/favicon.svg and the #i-logo symbol in index.html)
# from the full brand mark in the launch kit (sunflower-logo.svg, the Facebook profileA design).
# Keeps the petals and disc, a thinned set of seeds, on the dark rounded tile.
#   python tools/make-logo.py <path-to-sunflower-logo.svg>
import re, sys
src = open(sys.argv[1], encoding="utf-8").read()
petals = re.findall(r'<path d="([^"]+)" fill="url\(#(sf[bf])\)" transform="rotate\(([\d.]+)\)"/>', src)
seeds = re.findall(r'<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)" fill="#e8a93a" opacity="([\d.]+)"/>', src)
assert len(petals) == 44 and len(seeds) > 100, (len(petals), len(seeds))

def body(p):  # p = id prefix
    out = [f'<rect width="40" height="40" rx="9" fill="#0f1f1c"/>',
           f'<g transform="translate(20 20) scale(0.165)">']
    for d, g, r in petals:
        out.append(f'<path d="{d}" fill="url(#{p}{g[2]})" transform="rotate({r})"/>')
    out.append(f'<circle r="36" fill="url(#{p}d)"/>')
    for i, (x, y, r, o) in enumerate(seeds):
        if i % 3 == 0:
            out.append(f'<circle cx="{x}" cy="{y}" r="{float(r)*1.5:.2f}" fill="#e8a93a" opacity="{o}"/>')
    out.append('</g>')
    return "".join(out)

def defs(p):
    return (f'<linearGradient id="{p}b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d97a14"/><stop offset="1" stop-color="#ff9d3d"/></linearGradient>'
            f'<linearGradient id="{p}f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f5b82e"/><stop offset="1" stop-color="#ffd45c"/></linearGradient>'
            f'<radialGradient id="{p}d" cx="0.45" cy="0.4" r="0.65"><stop offset="0" stop-color="#6b4318"/><stop offset="1" stop-color="#2e1a08"/></radialGradient>')

open("site/favicon.svg", "w", encoding="utf-8", newline="\n").write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>{defs("sf")}</defs>{body("sf")}</svg>\n')

p = "site/index.html"
s = open(p, encoding="utf-8").read()
a = s.index('<symbol id="i-logo"'); b = s.index('</symbol>', a) + len('</symbol>')
s = s[:a] + f'<symbol id="i-logo" viewBox="0 0 40 40">{body("lg")}</symbol>' + s[b:]
# gradients go in the sprite's <defs> (gradients inside a <symbol> are not reliably found by <use>)
s = re.sub(r'<(linear|radial)Gradient id="lg[bfd]".*?</\1Gradient>\s*', "", s, flags=re.S)  # idempotent: drop earlier copies
s = re.sub(r'<linearGradient id="g-petal".*?</linearGradient>\s*', "", s, flags=re.S)       # old logo's gradient, now unused
d = s.index("<defs>", s.index("<!-- Icon sprite")) + len("<defs>")
s = s[:d] + "\n      " + defs("lg") + "\n      " + s[d:].lstrip()
open(p, "w", encoding="utf-8", newline="").write(s)
print("petals", len(petals), "seeds kept", len(seeds[::3]))
