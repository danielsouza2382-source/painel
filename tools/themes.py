# Gera o CSS e a lista de temas do Meu painel e confere o contraste (WCAG) de cada um, claro e escuro.
import json, re, sys

FF = {
 'man': "Manrope,system-ui,-apple-system,'Segoe UI',sans-serif",
 'nun': "Nunito,ui-rounded,system-ui,-apple-system,'Segoe UI',sans-serif",
 'lora': "Lora,'Iowan Old Style','Palatino Linotype',Georgia,serif",
 'mono': "'JetBrains Mono',ui-monospace,'Cascadia Mono',Consolas,monospace",
 'kalam': "Kalam,'Segoe Print','Comic Sans MS',cursive",
 'sys': "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",
}
BASE = dict(bg=('#f2f1ed','#0f1113'), sf=('#fff','#171a1e'), sf2=('#f7f6f2','#1f2328'), ink=('#16181b','#eceae5'),
            mu=('#61656c','#9ea3aa'), ln=('#e2e0da','#2b3036'), ag=('#2f5bea','#7896ff'), acc=('#16181b','#eceae5'), onacc=('#f2f1ed','#0f1113'))
SECTION = dict(fin=('#0f8a60','#3ec58f'), fac=('#d89300','#f2b632'), trab=('#d12f5f','#f26592'), hab=('#6a4de4','#a38fff'),
               lang=('#0e7f92','#3fc1d6'), mer=('#4f8200','#a3d14a'), now=('#e5482d','#ff6b4f'), bad=('#d33a2c','#ff6b5e'))
NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .12 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")"
CROSS = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M24 19v10M19 24h10' stroke='%230a8a8a' stroke-opacity='.10' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E\")"
CROSSD = CROSS.replace('0a8a8a', '3cc9c4').replace(".10'", ".09'")
STARS = ("radial-gradient(1.2px 1.2px at 18px 26px,#fff 60%,transparent 61%),radial-gradient(1px 1px at 92px 64px,#ffffffb0 60%,transparent 61%),"
         "radial-gradient(1.6px 1.6px at 150px 12px,#ffe9a8 60%,transparent 61%),radial-gradient(1px 1px at 60px 140px,#ffffff90 60%,transparent 61%),"
         "radial-gradient(1.3px 1.3px at 176px 118px,#fff 60%,transparent 61%),radial-gradient(.9px .9px at 128px 170px,#ffffffa0 60%,transparent 61%)")

T = [
 dict(k='padrao', n='Padrão', d='Neutro, do jeito que você conhece'),
 dict(k='oceano', n='Oceano', d='Azuis profundos e brisa do mar',
      bg=('#e9f2f6','#06141a'), sf=('#fbfeff','#0b1f27'), sf2=('#f0f6f9','#10262f'), ink=('#0c2430','#e2f0f5'), mu=('#4b6470','#8fabb6'), ln=('#d2e2e9','#1b3541'),
      ag=('#0a6aa3','#52b6ea'), acc=('#0a6aa3','#52b6ea'), onacc=('#fff','#04131a'),
      img=("radial-gradient(110% 70% at 100% 0%,#cfe7f1 0%,transparent 62%),radial-gradient(90% 60% at 0% 100%,#d9eef0 0%,transparent 60%)",
           "radial-gradient(110% 70% at 100% 0%,#0f3040 0%,transparent 62%),radial-gradient(90% 60% at 0% 100%,#0a2a2c 0%,transparent 60%)")),
 dict(k='floresta', n='Floresta', d='Verde musgo e calma',
      bg=('#edf1e8','#0b130e'), sf=('#fbfcf8','#111c15'), sf2=('#f2f5ed','#16241b'), ink=('#17261b','#e3ede4'), mu=('#536456','#91a695'), ln=('#d8e1d1','#213328'),
      ag=('#2a7349','#62c48a'), acc=('#2a7349','#62c48a'), onacc=('#fff','#06120a'),
      img=("radial-gradient(100% 60% at 0% 0%,#dbe7d0 0%,transparent 60%)","radial-gradient(100% 60% at 0% 0%,#15291b 0%,transparent 60%)")),
 dict(k='entardecer', n='Entardecer', d='Pêssego, rosa e lilás no fundo',
      bg=('#fff1ea','#160d17'), sf=('#fffaf7','#22131f'), sf2=('#fff0e9','#2b1828'), ink=('#2b1414','#f6e8ee'), mu=('#76534f','#bb9cab'), ln=('#f2d9cf','#3b2435'),
      ag=('#c8441f','#ff8d5f'), acc=('#c8441f','#ff8d5f'), onacc=('#fff','#1d0a06'),
      img=("linear-gradient(165deg,#ffe6d6 0%,#ffe0e9 48%,#ece2fb 100%)","linear-gradient(165deg,#2c1320 0%,#1d1131 55%,#0e1125 100%)")),
 dict(k='lavanda', n='Lavanda', d='Roxo suave para desacelerar',
      bg=('#f2eff9','#110e1a'), sf=('#fdfcff','#1a1626'), sf2=('#f5f2fb','#211c30'), ink=('#211a34','#ebe6f8'), mu=('#5f5674','#a69dbb'), ln=('#e2dcef','#2f2843'),
      ag=('#6445cf','#ab93ff'), acc=('#6445cf','#ab93ff'), onacc=('#fff','#140d26'),
      img=("radial-gradient(80% 55% at 85% 0%,#e7defa 0%,transparent 65%)","radial-gradient(80% 55% at 85% 0%,#251b40 0%,transparent 65%)")),
 dict(k='sakura', n='Sakura', d='Rosa de cerejeira',
      bg=('#fdf0f3','#180e12'), sf=('#fffbfc','#22141a'), sf2=('#fcf2f5','#2a1920'), ink=('#381925','#f7e7ed'), mu=('#77525f','#c09aa8'), ln=('#f2d7e0','#3b2430'),
      ag=('#b8325f','#ff8fb5'), acc=('#b8325f','#ff8fb5'), onacc=('#fff','#22060f'),
      img=("radial-gradient(40% 30% at 92% 6%,#ffd9e5 0%,transparent 70%),radial-gradient(35% 25% at 4% 60%,#ffe4ec 0%,transparent 70%)",
           "radial-gradient(40% 30% at 92% 6%,#3a1626 0%,transparent 70%),radial-gradient(35% 25% at 4% 60%,#2c1220 0%,transparent 70%)")),
 dict(k='cafe', n='Café', d='Creme e espresso, títulos com serifa', hf='lora',
      bg=('#f2eadf','#15100c'), sf=('#fbf7f1','#1e1712'), sf2=('#f4ede3','#261d17'), ink=('#2a1c12','#efe5d9'), mu=('#6a5644','#b29f8b'), ln=('#e2d4c2','#362a20'),
      ag=('#9a5823','#e2a36c'), acc=('#5a3a22','#e2a36c'), onacc=('#fdf6ec','#1c120a')),
 dict(k='vintage', n='Vintage', d='Papel envelhecido e granulado de filme', hf='lora',
      bg=('#ede3cc','#1a1611'), sf=('#f7f0de','#231d16'), sf2=('#f0e6cf','#2b241b'), ink=('#382c20','#eee2cb'), mu=('#6e5d47','#b3a386'), ln=('#dacca9','#3c3226'),
      ag=('#a8401f','#e48a63'), acc=('#2f6e69','#6fbcb3'), onacc=('#fbf4e4','#0d1a19'),
      img=(NOISE+",radial-gradient(120% 90% at 50% 30%,transparent 55%,#c9b48a55 100%)", NOISE+",radial-gradient(120% 90% at 50% 30%,transparent 55%,#00000066 100%)")),
 dict(k='caderno', n='Caderno', d='Folha pautada de dia, quadro-negro à noite', hf='kalam', att='scroll',
      bg=('#f7f3e7','#1d2923'), sf=('#fffdf6','#23322a'), sf2=('#f8f4e9','#2a3b32'), ink=('#1c2a4d','#eef2e6'), mu=('#525d78','#a9b9ad'), ln=('#e3dbc8','#3a4e43'),
      ag=('#2150c4','#f2d56b'), acc=('#2150c4','#f2d56b'), onacc=('#fff','#1a241f'),
      img=("linear-gradient(90deg,transparent 0 38px,#f2a7a7 38px 39px,transparent 39px),repeating-linear-gradient(180deg,transparent 0 31px,#cbd8f0 31px 32px)",
           "repeating-linear-gradient(0deg,#ffffff0b 0 1px,transparent 1px 34px),repeating-linear-gradient(90deg,#ffffff0b 0 1px,transparent 1px 34px)")),
 dict(k='jaleco', n='Jaleco', d='Branco clínico e verde-água',
      bg=('#eff5f6','#0a1316'), sf=('#ffffff','#0f1c20'), sf2=('#f3f8f9','#142529'), ink=('#0d2226','#e1eef0'), mu=('#4b6266','#8ea9ad'), ln=('#d5e4e7','#1e343a'),
      ag=('#08807f','#3fcac4'), acc=('#08807f','#3fcac4'), onacc=('#fff','#031413'),
      img=(CROSS, CROSSD)),
 dict(k='noite', n='Noite estrelada', d='Céu de manhã ou noite com estrelas',
      bg=('#edf2fb','#070b1a'), sf=('#ffffff','#0e1428'), sf2=('#f2f5fc','#141c35'), ink=('#121a33','#e8ecfb'), mu=('#525c7b','#9ba5c7'), ln=('#dbe2f1','#232d4e'),
      ag=('#3350c4','#f5c542'), acc=('#2a3f9e','#f5c542'), onacc=('#fff','#1a1400'),
      img=("linear-gradient(180deg,#dce6fb 0%,#f3eff9 55%,#fcf1e4 100%)", STARS+",radial-gradient(70% 50% at 80% 0%,#1b2552 0%,transparent 70%)"), size=('auto', '200px 200px,'*6+'auto')),
 dict(k='neon', n='Neon', d='Brilho de fliperama',
      bg=('#f5f4ff','#07060d'), sf=('#ffffff','#100e1b'), sf2=('#f3f1ff','#171428'), ink=('#14102a','#f3f0ff'), mu=('#5a5475','#a29dc2'), ln=('#e0dcf5','#2a2546'),
      ag=('#b3128c','#ff4fdc'), acc=('#b3128c','#ff4fdc'), onacc=('#fff','#1a0016'),
      img=("radial-gradient(60% 45% at 0% 0%,#fbe0f6 0%,transparent 70%),radial-gradient(55% 45% at 100% 100%,#dff3ff 0%,transparent 70%)",
           "radial-gradient(60% 45% at 0% 0%,#3d0c4d88 0%,transparent 70%),radial-gradient(55% 45% at 100% 100%,#06304d99 0%,transparent 70%)"),
      extra="[data-th=neon] .card,[data-th=neon] .w{box-shadow:0 0 0 1px light-dark(transparent,#ff4fdc2e),0 10px 34px -16px light-dark(#b3128c40,#ff4fdc88)}[data-th=neon] .top h1{text-shadow:0 0 18px light-dark(transparent,#ff4fdc80)}"),
 dict(k='terminal', n='Terminal', d='Letra de máquina e cursor piscando', ff='mono',
      bg=('#f0f4ed','#050805'), sf=('#fbfdf9','#0a110a'), sf2=('#edf2e9','#0f180f'), ink=('#0f220e','#b9f5b3'), mu=('#486546','#71a96d'), ln=('#d2ddcd','#1d331c'),
      ag=('#1b7329','#3df56a'), acc=('#1b7329','#3df56a'), onacc=('#fff','#031203'),
      img=("none","repeating-linear-gradient(0deg,#3df56a06 0 1px,transparent 1px 3px)"),
      extra=("[data-th=terminal] :is(.card,.w,.btn,.sheet,.chip,.iconbtn,input,select,textarea,.nv,.seg,.seg button,.msg,.sync){border-radius:4px}"
             "[data-th=terminal] .top h1::after{content:'_';margin-left:.08em;color:var(--ag);animation:thblink 1.1s steps(1) infinite}"
             "@keyframes thblink{50%{opacity:0}}@media (prefers-reduced-motion:reduce){[data-th=terminal] .top h1::after{animation:none}}")),
 dict(k='contraste', n='Alto contraste', d='Máxima leitura, bordas fortes',
      bg=('#ffffff','#000000'), sf=('#ffffff','#000000'), sf2=('#f2f2f2','#141414'), ink=('#000000','#ffffff'), mu=('#2b2b2b','#d6d6d6'), ln=('#000000','#ffffff'),
      ag=('#0033cc','#ffe600'), acc=('#000000','#ffe600'), onacc=('#ffffff','#000000'),
      sec=dict(fin=('#006b45','#5cf0aa'), fac=('#8a5a00','#ffd04a'), trab=('#a8003a','#ff8cb4'), hab=('#4a22c9','#c4b4ff'), lang=('#005c6b','#6fe3f5'), mer=('#3b6100','#c2ef6e'), now=('#c22100','#ff7a5c'), bad=('#b8170a','#ff8a7e')),
      extra="[data-th=contraste] :focus-visible{outline-width:3px}[data-th=contraste] .card,[data-th=contraste] .w{border-width:2px}"),
]
DAYS = [t['k'] for t in T if t['k'] not in ('padrao', 'contraste')]

def hexrgb(h):
    h = h.lstrip('#')
    if len(h) in (3, 4): h = ''.join(c*2 for c in h[:3])
    return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
def lum(h):
    f = lambda c: c/12.92 if c <= .03928 else ((c+.055)/1.055)**2.4
    r, g, b = (f(c) for c in hexrgb(h)); return .2126*r+.7152*g+.0722*b
def cr(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True); return (la+.05)/(lb+.05)

def tok(t, k):
    return t.get(k, BASE[k] if k in BASE else None)

bad = []
for t in T:
    for m, i in (('claro', 0), ('escuro', 1)):
        g = lambda k: tok(t, k)[i]
        sec = {**SECTION, **t.get('sec', {})}
        checks = [('texto/fundo', g('ink'), g('bg'), 7), ('texto/cartão', g('ink'), g('sf'), 7), ('texto/cartão2', g('ink'), g('sf2'), 7),
                  ('apagado/fundo', g('mu'), g('bg'), 4.5), ('apagado/cartão', g('mu'), g('sf'), 4.5), ('apagado/cartão2', g('mu'), g('sf2'), 4.5),
                  ('destaque/cartão', g('ag'), g('sf'), 4.5), ('botão', g('onacc'), g('acc'), 4.5)]
        for s, v in sec.items():
            checks.append((s + '/cartão', v[i], g('sf'), 3))
        for name, a, b, need in checks:
            c = cr(a, b)
            if c < need: bad.append(f"{t['k']:10} {m:6} {name:16} {c:4.2f} < {need}  ({a} em {b})")

def css():
    out = []
    keys = ['bg', 'sf', 'sf2', 'ink', 'mu', 'ln', 'ag', 'acc', 'onacc']
    for t in T:
        decl = [f"--{k}:light-dark({tok(t,k)[0]},{tok(t,k)[1]})" for k in keys]
        for s, v in t.get('sec', {}).items():
            decl.append(f"--{s}:light-dark({v[0]},{v[1]})")
        if 'sec' not in t:
            decl += [f"--{s}:light-dark({v[0]},{v[1]})" for s, v in SECTION.items()]
        decl.append(f"--ff:{FF[t.get('ff','man')]}")
        decl.append(f"--hf:{FF[t['hf']] if t.get('hf') else 'inherit'}")
        img = t.get('img', ('none', 'none')); size = t.get('size', ('auto', 'auto'))
        decl += [f"--bgimg:{img[0]}", f"--bgsz:{size[0]}", f"--bgatt:{t.get('att','fixed')}"]
        out.append(f"[data-th={t['k']}]{{{';'.join(decl)}}}")
        if img[1] != img[0] or size[1] != size[0]:
            d = f"--bgimg:{img[1]};--bgsz:{size[1]}"
            out.append(f":root[data-theme=dark][data-th={t['k']}],:root[data-theme=dark] [data-th={t['k']}]{{{d}}}")
            out.append(f"@media (prefers-color-scheme:dark){{:root:not([data-theme=light])[data-th={t['k']}],:root:not([data-theme=light]) [data-th={t['k']}]{{{d}}}}}")
        if t.get('extra'): out.append(t['extra'])
    # escolha de letra pelo usuário vale sobre a do tema (só na página; as prévias mostram a do próprio tema)
    for k in ('man', 'nun', 'lora', 'mono', 'sys'):
        # a Lora alarga o espaço entre palavras quando os números tabulares estão ligados
        out.append(f":root[data-font={k}]{{{'--fvn:normal;' if k=='lora' else ''}--ff:{FF[k]};--hf:inherit}}")
    return '\n'.join(out)

meta = [{'k': t['k'], 'n': t['n'], 'd': t['d']} for t in T]
if __name__ == '__main__':
    print('\n'.join(bad) or 'contraste ok em todos os temas')
    open(sys.argv[1] if len(sys.argv)>1 else 'themes.css', 'w').write(css())
    open((sys.argv[2] if len(sys.argv)>2 else 'themes.json'), 'w').write(json.dumps({'meta': meta, 'days': DAYS}, ensure_ascii=False))
    print(len(css()), 'bytes de CSS,', len(T), 'temas')
