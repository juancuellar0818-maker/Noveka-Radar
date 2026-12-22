# Bocetos de encuadre del storyboard (C5). No es el estilo final: solo muestra qué hay en cada plano. Uso: python tools/audiencia/storyboard.py <storyboard.json> <salida.html>
import json,sys,html
S=json.load(open(sys.argv[1],encoding='utf8'))
def cuervo(x,y,e=1,g=0,flip=1,grita=False,anillo=False,vuela=False):
    p='<path d="M-4 -17l14 -5l-13 9z" fill="#2b2b33"/><path d="M-4 -13l12 3l-13 -1z" fill="#2b2b33"/>' if grita else '<path d="M-4 -17l15 3l-15 4z" fill="#2b2b33"/>'
    al='<path d="M-8 2Q-22 -26 -34 -24Q-26 -8 -14 6z M2 0Q10 -26 24 -30Q20 -8 8 6z" fill="#3a3a46"/>' if vuela else '<path d="M-12 0Q-24 8 -30 18L-8 12z" fill="#3a3a46"/>'
    return f'<g transform="translate({x} {y}) scale({e*flip} {e}) rotate({g})">{al}<ellipse cx="-6" cy="3" rx="13" ry="9" fill="#22222a"/><circle cx="-4" cy="-13" r="7.5" fill="#22222a"/>{p}<circle cx="-2" cy="-15" r="1.8" fill="#fff"/>'+('' if vuela else f'<path d="M-8 11v9M-3 11v9" stroke="#22222a" stroke-width="1.6"/>')+('<rect x="-10.5" y="15" width="5" height="3" fill="#e2572b"/>' if anillo else '')+'</g>'
def mascara(x,y,e=1,g=0,otra=False):
    c='#8fb3a5' if otra else '#c58a5a'
    return f'<g transform="translate({x} {y}) rotate({g}) scale({e})"><path d="M-17 -16Q0 -28 17 -16L15 12Q0 26 -15 12z" fill="{c}" stroke="#2b2b33" stroke-width="2"/>'+('' if otra else '<path d="M-17 -12Q0 -20 17 -12L15 -5Q0 -11 -15 -5z" fill="#5b3a22"/><path d="M-14 10Q0 30 14 10Q0 16 -14 10z" fill="#5b3a22"/>')+'<circle cx="-6" cy="-1" r="2.6"/><circle cx="6" cy="-1" r="2.6"/><path d="M-6 9H6" stroke="#2b2b33" stroke-width="2"/></g>'
def persona(x,y,e=1,c='#4a6fa5',cab='#e7b48e',pelo='#3b2a22',brazos='abajo',masc=None,cana=False,boca='M-4 5h8'):
    b={'abajo':'M-17 34L-24 66M17 34L24 66','frente':'M-17 36L-34 50M17 36L34 50','arriba':'M-17 34L-34 8M17 34L34 8','abraza':'M-17 36Q-30 52 -4 58M17 36Q30 52 4 58'}[brazos]
    h='#d9d9d9' if cana else pelo
    return f'<g transform="translate({x} {y}) scale({e})"><path d="{b}" stroke="{c}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M-19 28Q0 16 19 28L22 84H-22z" fill="{c}"/><path d="M-10 84v34M10 84v34" stroke="#39404f" stroke-width="10"/>'+(f'<circle r="15" fill="{cab}"/><path d="M-16 -2Q-14 -20 2 -19Q16 -18 16 -2Q8 -11 -16 -2z" fill="{h}"/><circle cx="-5" cy="0" r="1.7"/><circle cx="5" cy="0" r="1.7"/><path d="{boca}" stroke="#2b2b33" stroke-width="1.6" fill="none"/>' if not masc else mascara(0,0,1.05,0,masc=='otra'))+'</g>'
def perro(x,y,e=1,m='peludo',ojos=1.6,extra=''):
    f={'peludo':'#b98a5b','rapado':'#e6c3a6','tapete':'#e6c3a6'}[m]; q=''
    if m=='peludo': q=''.join(f'<circle cx="{a}" cy="{b}" r="9" fill="{f}"/>' for a,b in[(-24,-6),(-14,-14),(0,-15),(14,-13),(24,-4),(-22,8),(22,8),(24,-30),(38,-30),(31,-38),(-6,10),(8,10)])
    if m=='tapete': q=''.join(f'<circle cx="{a}" cy="{b}" r="6" fill="#b98a5b"/>' for a,b in[(-18,-10),(2,-14),(16,4),(36,-34)])
    s='<path d="M-25 -14Q0 -24 22 -16L24 10Q0 18 -25 10z" fill="#c0392b"/><path d="M-18 -15v26M-6 -18v30M6 -18v30M16 -16v28" stroke="#e8736a" stroke-width="2"/><rect x="18" y="-24" width="20" height="9" rx="4" fill="#c0392b"/>' if m=='saco' else ''
    return f'<g transform="translate({x} {y}) scale({e})"><path d="M-26 -4Q-40 -14 -36 -26" stroke="{f}" stroke-width="5" fill="none"/><path d="M-18 8v18M-8 8v18M10 8v18M19 8v18" stroke="{f}" stroke-width="6"/><ellipse rx="26" ry="13" fill="{f}"/><circle cx="31" cy="-22" r="14" fill="{f}"/>{q}<ellipse cx="44" cy="-18" rx="5" ry="4" fill="#2b2b33"/>'+('' if m=='peludo' else f'<circle cx="28" cy="-25" r="{ojos+1.4}" fill="#fff"/><circle cx="38" cy="-26" r="{ojos+1.4}" fill="#fff"/><circle cx="29" cy="-25" r="{ojos}"/><circle cx="39" cy="-26" r="{ojos}"/>')+extra+'</g>'
SACO='<path d="M-27 -13Q0 -23 23 -15L25 11Q0 19 -27 11z" fill="#c0392b"/><path d="M-18 -15v26M-6 -18v30M6 -18v30M16 -16v28" stroke="#e8736a" stroke-width="2"/><path d="M15 -18Q30 -8 45 -14L43 -4Q28 2 14 -6z" fill="#a93226"/>'
def cel(x,y,e,msgs):
    o='';yy=-62
    for quien,t in msgs:
        foto=t=='FOTO'; hh=54 if foto else 14+9*(len(t)//19+1); w=74; xx=-41 if quien=='a' else -33
        o+=f'<rect x="{xx}" y="{yy}" width="{w}" height="{hh}" rx="6" fill="{"#dfe7ff" if quien=="a" else "#c9f0d2"}"/>'
        if foto:o+=f'<clipPath id="k"><rect x="{xx}" y="{yy}" width="{w}" height="{hh}" rx="6"/></clipPath><g clip-path="url(#k)"><g transform="translate({xx+18} {yy+38})">'+perro(-26,22,1.5,'rapado',6)+'</g></g>'
        else:
            pal=t.split();l='';ls=[]
            for p in pal:
                if len(l+p)>18:ls.append(l);l=''
                l+=p+' '
            ls.append(l)
            o+=''.join(f'<text x="{xx+5}" y="{yy+13+9*i}" font-size="7.6" fill="#22222a">{html.escape(q)}</text>' for i,q in enumerate(ls))
        yy+=hh+6
    return f'<g transform="translate({x} {y}) scale({e})"><rect x="-48" y="-88" width="96" height="172" rx="12" fill="#22222a"/><rect x="-44" y="-74" width="88" height="150" rx="5" fill="#fff"/>{o}</g>'
arbol=lambda x,y,c='#5f8f5a',e=1:f'<g transform="translate({x} {y}) scale({e})"><rect x="-6" y="0" width="12" height="60" fill="#7a5a3c"/><circle cy="-18" r="34" fill="{c}"/><circle cx="-24" cy="2" r="22" fill="{c}"/><circle cx="24" cy="2" r="22" fill="{c}"/></g>'
fondo=lambda c,s='#c9b48f':f'<rect width="180" height="320" fill="{c}"/><rect y="236" width="180" height="84" fill="{s}"/>'
nota=lambda x,y,t:f'<rect x="{x-18}" y="{y-8}" width="36" height="14" fill="#fff6c9" stroke="#2b2b33"/><text x="{x}" y="{y+3}" font-size="9" text-anchor="middle">{t}</text>'
C,M,P,D=cuervo,mascara,persona,perro
B=fondo('#cfe3ea','#9fbf8a');G=fondo('#7e93a8','#6f8a66');N=fondo('#f3dfcf','#d8b79a')
mesa='<rect x="14" y="222" width="152" height="12" fill="#8b6b4e"/><path d="M26 234v70M154 234v70" stroke="#8b6b4e" stroke-width="8"/>'
puerta='<rect x="108" y="96" width="62" height="150" fill="#bfe0ea" stroke="#8b6b4e" stroke-width="5"/>'
F={
'c1':G+''.join(C(a,b,.8,20,f,True,vuela=True)for a,b,f in[(28,90,1),(66,104,1),(118,96,-1),(156,84,-1),(26,146,1),(152,150,-1),(92,72,1)])+P(90,178,1.1,'#5d6d7e',masc='m',brazos='arriba'),
'c2':B+P(52,150,1.1,'#5d6d7e',masc='m',brazos='frente')+'<path d="M92 190Q130 150 172 196L166 262H96z" fill="none" stroke="#2b2b33" stroke-width="2"/><path d="M104 184L112 262M122 172L128 262M142 174L146 262M96 212H170M94 236H168" stroke="#2b2b33"/>'+''.join(C(a,b,.55)for a,b in[(116,214),(138,210),(158,220),(114,240),(134,238),(154,246),(140,258)]),
'c3':B+P(36,196,.75,'#5d6d7e',masc='m')+C(112,120,2.1,0,-1,anillo=True,vuela=True)+C(150,60,.6,vuela=True),
'c4':fondo('#ecd9b5','#c9a76a')+arbol(34,176,'#d08a3a')+arbol(146,176,'#cfd8dc')+P(92,158,1.05,'#5d6d7e',masc='m')+C(34,132,.9,0,1,True,True)+'',
'c5':B+P(120,150,1.1,'#7d5a8a',masc='otra')+C(40,248,.9)+C(74,262,.8)+C(28,276,.8,0,-1),
'c6':B+P(118,170,1.1,'#5d6d7e').replace('<circle r="15"','<circle r="0"')+M(118,168,1.2,180)+C(50,190,1.5,150,1,True),
'c7':B+'<path d="M0 206H140" stroke="#7a5a3c" stroke-width="9"/>'+C(84,170,2.6,0,1,True)+'<circle cx="68" cy="208" r="15" fill="none" stroke="#e2572b" stroke-width="2.5"/>',
'c8':B+'<path d="M0 206H180" stroke="#7a5a3c" stroke-width="9"/>'+C(54,176,1.9,0,1,True,True)+C(134,180,1.6,0,1,True),
'c9':G+arbol(90,150,'#4d6b4a',2.1)+''.join(C(18+(i*37)%150,70+(i*23)%150,.5,0,1 if i%2 else -1,True)for i in range(22))+P(90,250,.45,'#5d6d7e',masc='m'),
'c10':B+'<path d="M36 214Q90 262 144 214Q132 250 90 252Q48 250 36 214z" fill="#8b6b4e"/>'+C(96,196,1.9,0,1,True)+'<path d="M70 158l8 -12l8 8l8 -11l9 10l7 -4l0 12z" fill="#f5efe0" stroke="#2b2b33"/>',
'c11':G+P(90,156,1.15,'#a5674a',brazos='arriba')+M(90,128,1.15)+C(26,84,.6,vuela=True)+C(152,80,.6,0,-1,vuela=True),
'p1':N+P(38,118,1,'#3b9c8f',brazos='frente',boca='M-6 4Q0 11 6 4')+P(148,118,1,'#a5527a',pelo='#8a4b2a',boca='M-5 7Q0 2 5 7')+D(84,196,1.05,'rapado'),
'p2':N+mesa+D(44,196,.85)+D(122,196,.85)+nota(48,214,'Toby')+nota(126,214,'Toby'),
'p3':N+mesa+D(48,196,.85)+D(124,196,.85,'rapado')+'<ellipse cx="112" cy="262" rx="46" ry="20" fill="#b98a5b"/><circle cx="92" cy="250" r="14" fill="#b98a5b"/><circle cx="122" cy="246" r="16" fill="#b98a5b"/>',
'p4':N+'<rect x="14" y="70" width="152" height="150" fill="#bfe0ea" stroke="#8b6b4e" stroke-width="6"/>'+P(100,112,.8,'#d08a3a',boca='M-6 4Q0 11 6 4')+'<path d="M120 164q18 10 8 26" stroke="#c0392b" stroke-width="2.5" fill="none"/>'+D(40,280,.6,'rapado'),
'p5':N+mesa+P(58,120,1.05,'#3b9c8f',brazos='frente',boca='M-4 6h8')+D(112,196,1,'tapete')+'<circle cx="104" cy="248" r="6" fill="#b98a5b"/><circle cx="140" cy="256" r="5" fill="#b98a5b"/>',
'p6':N+D(76,210,1.7,'rapado',2,SACO),
'p7':N+puerta+P(138,134,.95,'#d08a3a',boca='M-4 6h8')+D(52,250,.95,'rapado',2,SACO),
'p8':N+D(20,262,3.3,'rapado',5.2)+'<path d="M-10 250Q50 214 128 246L128 330H-10z" fill="#c0392b"/>',
'p9':fondo('#33415e','#26314a')+'<rect x="10" y="190" width="160" height="70" rx="14" fill="#7d5a8a"/>'+P(74,150,1,'#d08a3a',brazos='abraza')+D(112,196,.8,'rapado',3)+'<rect x="42" y="190" width="12" height="20" rx="2" fill="#dff"/>',
'p10':fondo('#33415e','#26314a')+cel(90,184,1.42,[('b','Hola, otra cita para Toby'),('a','¿Cuál Toby? Mándeme una foto, por favor.')]),
'p11':fondo('#33415e','#26314a')+cel(90,184,1.42,[('a','¿Cuál Toby? Mándeme una foto, por favor.'),('b','FOTO'),('b','El de los ojos.')]),
}
t=''.join(f'''<figure><div class="f"><svg viewBox="0 0 180 320">{F[p["boceto"]]}</svg>{f'<b>{html.escape(p["texto"])}</b>' if p["texto"] else ""}</div><figcaption><i>{p["s0"]:g} a {p["s1"]:g} s · {html.escape(p["plano"])}</i><p>{"«"+html.escape(p["voz"])+"»" if p["voz"] else "(sin voz)"}</p><small>{html.escape(p["accion"])}<br>Sonido: {html.escape(p["sonido"])}</small></figcaption></figure>''' for p in S["planos"])
open(sys.argv[2],'w',encoding='utf8').write(f'''<!doctype html><html lang="es"><meta charset="utf8"><title>{html.escape(S["titulo"])}</title><style>body{{margin:0;padding:32px;width:1536px;background:#0B0F17;color:#F8FAFC;font:15px/1.4 "Segoe UI",sans-serif}}h1{{font-size:28px;margin:0 0 4px}}header p{{color:#94A3B8;margin:0 0 22px}}main{{display:grid;grid-template-columns:repeat(6,1fr);gap:22px}}figure{{margin:0}}.f{{position:relative;border-radius:12px;overflow:hidden;line-height:0}}.f b{{position:absolute;left:0;right:0;top:6%;text-align:center;font:800 20px/1.1 "Segoe UI";color:#fff;-webkit-text-stroke:5px #15151b;paint-order:stroke fill}}i{{font-style:normal;color:#60A5FA;font-size:13px}}figcaption p{{margin:4px 0}}small{{color:#94A3B8;font-size:13px}}</style><header><h1>{html.escape(S["titulo"])}</h1><p>{html.escape(S["bajada"])}</p></header><main>{t}</main></html>''')
