"""Render Instagram carousel slides (1080x1350) from simple slide specs via headless Chrome."""
import json, subprocess, sys, pathlib, html

FONTS = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;700;800&display=swap"

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:%(bg)s;color:%(ink)s;font-family:Inter,sans-serif;position:relative}
.grain{position:absolute;inset:0;opacity:.07;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/></filter><rect width='200' height='200' filter='url(%%23n)'/></svg>")}
.glow{position:absolute;width:900px;height:900px;border-radius:50%%;filter:blur(140px);opacity:.22;background:%(accent)s;right:-420px;top:-380px}
.wrap{position:absolute;inset:110px 100px 120px 100px;display:flex;flex-direction:column;justify-content:center}
.kicker{font-size:28px;letter-spacing:.32em;text-transform:uppercase;color:%(accent)s;font-weight:700;margin-bottom:44px}
.num{font-family:'Instrument Serif',serif;font-size:150px;line-height:.8;color:%(accent)s;margin-bottom:36px}
h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:%(h1)spx;line-height:1.02;letter-spacing:-.01em}
h1 em{font-style:italic;color:%(accent)s}
p{font-size:44px;line-height:1.38;color:%(muted)s;margin-top:44px;font-weight:400}
p b{color:%(ink)s;font-weight:700}
.rule{width:90px;height:4px;background:%(accent)s;margin:52px 0 0}
.foot{position:absolute;left:100px;right:100px;bottom:64px;display:flex;justify-content:space-between;align-items:center;font-size:26px;color:%(muted)s;letter-spacing:.06em}
.dots{display:flex;gap:10px}.dots i{width:10px;height:10px;border-radius:50%%;background:%(muted)s;opacity:.35}.dots i.on{opacity:1;background:%(accent)s;width:30px;border-radius:6px}
.swipe{color:%(accent)s;font-weight:700}
.cta{margin-top:60px;display:inline-block;padding:22px 34px;border:2px solid %(accent)s;border-radius:999px;font-size:32px;font-weight:700;color:%(accent)s;align-self:flex-start}
"""

def slide_html(theme, s, i, n, handle):
    css = CSS % {**theme, "h1": s.get("size", 104)}
    parts = []
    if s.get("kicker"): parts.append(f'<div class="kicker">{s["kicker"]}</div>')
    if s.get("num"): parts.append(f'<div class="num">{s["num"]}</div>')
    parts.append(f'<h1>{s["title"]}</h1>')
    if s.get("body"): parts.append(f'<div class="rule"></div><p>{s["body"]}</p>')
    if s.get("cta"): parts.append(f'<div class="cta">{s["cta"]}</div>')
    dots = "".join(f'<i class="{"on" if k == i else ""}"></i>' for k in range(n))
    right = '<span class="swipe">swipe →</span>' if i < n - 1 else f'<span>{handle}</span>'
    return f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{FONTS}"><style>{css}</style></head>
<body><div class="glow"></div><div class="grain"></div><div class="wrap">{''.join(parts)}</div>
<div class="foot"><div class="dots">{dots}</div>{right}</div></body></html>"""

def render(spec_path):
    spec = json.load(open(spec_path))
    out = pathlib.Path(spec["out"]).resolve(); out.mkdir(parents=True, exist_ok=True)
    n = len(spec["slides"])
    for i, s in enumerate(spec["slides"]):
        h = out / f"slide{i+1:02d}.html"
        h.write_text(slide_html(spec["theme"], s, i, n, spec["handle"]))
        png = out / f"{spec['name']}-{i+1:02d}.png"
        subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--hide-scrollbars",
                        "--virtual-time-budget=4000", "--window-size=1080,1350",
                        f"--screenshot={png}", h.as_uri()], check=True, capture_output=True)
        print(png)

if __name__ == "__main__":
    for p in sys.argv[1:]:
        render(p)
