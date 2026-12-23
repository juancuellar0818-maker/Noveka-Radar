"use client";

import type { TemplateProps } from "../types";
import { brandVars, whatsappHref, SECTION_IDS as ID } from "../comun/utils";
import { useReveal } from "../comun/useReveal";
import { WhatsAppIcon } from "../comun/WhatsAppIcon";
import { Foto, Galeria } from "../comun/Foto";
import { bricolage, nunito } from "../fonts";
import { Planes } from "../comun/Planes";
import { LogoImg } from "../comun/LogoImg";

/** Estilo 4 · Colorido / juvenil: colores planos y vivos, bordes gruesos, sombras duras, formas redondeadas, rebote. */
export function Juvenil({ data }: TemplateProps) {
  const ref = useReveal<HTMLDivElement>();
  const wa = whatsappHref(data);
  const tints = ["var(--y,#FFD23F)", "var(--c2,#7BDFF2)", "var(--c3,#B8F2A6)", "var(--c4,#FFB5D0)"];
  return (
    <div ref={ref} className={`tpl-jv ${bricolage.variable} ${nunito.variable}`} style={brandVars(data)}>
      <style>{CSS}</style>
      <header className="jv-head">
        <a href={`#${ID.top}`} className="jv-logo" aria-label={data.name}>
          {data.logo.customSrc ? <LogoImg data={data} height={40} /> : <span aria-hidden="true">{data.logo.initials}</span>}
          {(!data.logo.customSrc || data.logo.showName) && data.name}
        </a>
        <nav aria-label="Secciones" className="jv-nav">
          <a href={`#${ID.services}`} className="jv-hide">Servicios</a>
          <a href={`#${ID.faq}`} className="jv-hide">Preguntas</a>
          <a href={`#${ID.contact}`} className="jv-btn jv-btn-sm">{data.hero.navCta ?? "Pedir cita"}</a>
        </nav>
      </header>

      <main>
        <section id={ID.top} className="jv-hero">
          <div>
            {data.isDemo && <span className="jv-sticker">DEMO · textos de ejemplo</span>}
            <p className="jv-eyebrow" data-reveal>{data.hero.eyebrow}</p>
            <h1 data-reveal>{data.hero.title}</h1>
            <p className="jv-lead" data-reveal>{data.hero.subtitle}</p>
            <div className="jv-actions" data-reveal>
              <a className="jv-btn" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="jv-ico" />{data.hero.primaryCta}</a>
              <a className="jv-btn jv-btn-alt" href={`#${ID.services}`}>{data.hero.secondaryCta}</a>
            </div>
          </div>
          {data.hero.image ? (
            <figure className="jv-photo" data-reveal><Foto img={data.hero.image} w={1200} eager /><i aria-hidden="true" /></figure>
          ) : (
            <div className="jv-art" aria-hidden="true">
              <i className="jv-b1" /><i className="jv-b2" /><i className="jv-b3" />
              <span className="jv-big">{data.logo.initials}</span>
            </div>
          )}
        </section>

        <div className="jv-marquee" aria-hidden="true"><span>{Array.from({ length: 8 }).map(() => `${data.category} • ${data.city} • `).join("")}</span></div>

        <section id={ID.value} className="jv-sec">
          <h2 data-reveal>{data.valueProposition.title}</h2>
          <p className="jv-intro" data-reveal>{data.valueProposition.intro}</p>
          <div className="jv-grid3">
            {data.valueProposition.points.map((p, i) => (
              <article key={p.title} className="jv-card" style={{ background: tints[i % tints.length] }} data-reveal>
                <h3>{p.title}</h3><p>{p.text}</p>
              </article>
            ))}
          </div>
        </section>

        {data.gallery && data.gallery.items.length > 0 && (
          <section id="galeria" className="jv-sec jv-band">
            <h2 data-reveal>{data.gallery.title}</h2>
            <Galeria p="jv" items={data.gallery.items} />
            {data.gallery.credit && <p className="jv-credit">{data.gallery.credit}</p>}
          </section>
        )}

        <section id={ID.services} className="jv-sec jv-dark">
          <h2 data-reveal>{data.services.title}</h2>
          <p className="jv-intro" data-reveal>{data.services.intro}</p>
          <ul className="jv-services">
            {data.services.items.map((s, i) => (
              <li key={s.name} data-reveal style={{ ["--t" as string]: tints[(i + 1) % tints.length] }}>
                <h3>{s.name}</h3><p>{s.description}</p>
                {s.price && <span className="jv-price">{s.price}</span>}
              </li>
            ))}
          </ul>
        </section>

        <Planes data={data} className="jv-sec jv-planes" />

        <section id={ID.proof} className="jv-sec">
          <h2 data-reveal>{data.testimonials.title}</h2>
          <div className="jv-quotes">
            {data.testimonials.items.map((t, i) => (
              <figure key={t.quote} data-reveal className={i % 2 ? "jv-tilt-r" : "jv-tilt-l"}>
                <blockquote>{t.quote}</blockquote>
                <figcaption>{t.author}{t.detail ? ` · ${t.detail}` : ""}{t.isExample && <b className="jv-tag">EJEMPLO</b>}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id={ID.faq} className="jv-sec jv-band jv-split">
          <h2 data-reveal>{data.faq.title}</h2>
          <div className="jv-faq">
            {data.faq.items.map((f) => (
              <details key={f.question} data-reveal><summary>{f.question}</summary><p>{f.answer}</p></details>
            ))}
          </div>
        </section>

        <section id={ID.contact} className="jv-sec jv-contact">
          <div className="jv-cbox" data-reveal>
            <div>
            <h2>{data.contact.title}</h2>
            <p>{data.contact.text}</p>
            <a className="jv-btn jv-btn-dark" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="jv-ico" />Escribir por WhatsApp</a>
            </div>
            <ul className="jv-info">
              <li>📍 {data.contact.address}</li>
              {data.contact.hours.map((h) => <li key={h}>🕒 {h}</li>)}
              <li>📞 {data.contact.phoneLabel}</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="jv-foot">
        {data.logo.customSrc && <LogoImg data={data} height={32} />}<p><b>{data.name}</b> · {data.city}</p><p>{data.footer.note}</p>
        <p className="jv-soc">{data.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</p>
      </footer>
    </div>
  );
}

const CSS = `
.tpl-jv{--ink:#161616;--paper:#FFF8EC;background:var(--paper);color:var(--ink);font-family:var(--f-nunito),system-ui,sans-serif;font-size:18px;line-height:1.55;font-weight:500}
.tpl-jv *{box-sizing:border-box}
:where(.tpl-jv) a{color:inherit}
.tpl-jv :focus-visible{outline:4px solid var(--ink);outline-offset:3px;border-radius:8px}
.tpl-jv h1,.tpl-jv h2,.tpl-jv h3{font-family:var(--f-brico),sans-serif;font-weight:800;margin:0;line-height:1;letter-spacing:-.02em}
.jv-head{display:flex;justify-content:space-between;align-items:center;padding:14px clamp(16px,4vw,48px);border-bottom:3px solid var(--ink);background:var(--paper);position:sticky;top:0;z-index:5}
.jv-logo{display:flex;align-items:center;gap:10px;text-decoration:none;font-family:var(--f-brico),sans-serif;font-weight:800;font-size:22px}
.jv-logo span{width:42px;height:42px;background:var(--brand);color:var(--on-brand);border:3px solid var(--ink);border-radius:14px;display:grid;place-items:center;font-size:16px;box-shadow:3px 3px 0 var(--ink);transform:rotate(-6deg)}
.jv-nav{display:flex;align-items:center;gap:18px;font-weight:800}.jv-nav a:not(.jv-btn){text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
@media(max-width:560px){.jv-hide{display:none!important}}
.jv-btn{display:inline-flex;align-items:center;gap:10px;background:var(--brand);color:var(--on-brand);border:3px solid var(--ink);border-radius:999px;min-height:54px;padding:0 28px;font-weight:900;font-size:17px;text-decoration:none!important;box-shadow:5px 5px 0 var(--ink);transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .25s}
.jv-btn:hover{transform:translate(-2px,-2px) rotate(-1deg);box-shadow:8px 8px 0 var(--ink)}
.jv-btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--ink)}
.jv-btn-sm{min-height:46px;padding:0 20px;font-size:15px;box-shadow:3px 3px 0 var(--ink)}
.jv-btn-alt{background:#fff;color:var(--ink)}.jv-btn-dark{background:var(--ink);color:#fff;box-shadow:5px 5px 0 var(--brand)}
.jv-ico{width:22px;height:22px}
.jv-hero{display:grid;grid-template-columns:1.3fr 1fr;gap:32px;align-items:center;padding:clamp(32px,6vw,80px) clamp(16px,4vw,48px);max-width:1240px;margin:0 auto}
@media(max-width:820px){.jv-hero{grid-template-columns:1fr}}
.jv-sticker{display:inline-block;background:var(--y,#FFD23F);border:3px solid var(--ink);border-radius:10px;padding:4px 12px;font-weight:900;font-size:13px;transform:rotate(-3deg);margin-bottom:16px}
.jv-eyebrow{font-weight:900;color:var(--ink);margin:0 0 12px;font-size:16px}
.jv-hero h1{font-size:clamp(40px,7.5vw,92px)}
.jv-lead{font-size:clamp(18px,2.2vw,22px);max-width:46ch;margin:22px 0 30px}
.jv-actions{display:flex;gap:16px;flex-wrap:wrap}
.jv-art{position:relative;aspect-ratio:1;max-width:460px;width:100%;justify-self:center}
.jv-art i{position:absolute;border:3px solid var(--ink);box-shadow:6px 6px 0 var(--ink)}
.jv-b1{inset:6% 22% 30% 4%;background:var(--brand);border-radius:50%}
.jv-b2{inset:36% 4% 4% 30%;background:var(--c2,#7BDFF2);border-radius:32px;transform:rotate(8deg)}
.jv-b3{inset:2% 4% 62% 62%;background:var(--y,#FFD23F);border-radius:20px;transform:rotate(-10deg)}
.jv-big{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--f-brico),sans-serif;font-weight:800;font-size:clamp(80px,14vw,150px);-webkit-text-stroke:3px var(--ink);color:#fff;text-shadow:5px 5px 0 var(--ink)}
.jv-marquee{border-block:3px solid var(--ink);background:var(--ink);color:var(--y,#FFD23F);overflow:hidden;white-space:nowrap;font-family:var(--f-brico),sans-serif;font-weight:800;font-size:22px;padding:12px 0}
.jv-marquee span{display:inline-block;animation:jv-run 28s linear infinite}
@keyframes jv-run{to{transform:translateX(-50%)}}
.jv-sec{padding:clamp(48px,8vw,100px) clamp(16px,4vw,48px);max-width:1240px;margin:0 auto}
.jv-sec h2{font-size:clamp(34px,5.5vw,64px)}
.jv-intro{margin:14px 0 0;max-width:52ch;font-size:19px}
.jv-grid3{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));margin-top:40px}
.jv-card{border:3px solid var(--ink);border-radius:28px;padding:28px;box-shadow:6px 6px 0 var(--ink)}
.jv-card h3{font-size:28px;margin-bottom:10px}.jv-card p{margin:0}
.jv-dark{max-width:none;background:var(--ink);color:#fff}.jv-dark>*{max-width:1144px;margin-left:auto;margin-right:auto}
.jv-services{list-style:none;padding:0;margin-top:40px!important;display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
.jv-services li{background:var(--t);color:var(--ink);border:3px solid #fff;border-radius:24px;padding:24px;box-shadow:6px 6px 0 var(--brand);transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
.jv-services li:hover{transform:translateY(-6px) rotate(-1deg)}
.jv-services h3{font-size:26px;margin-bottom:8px}.jv-services p{margin:0 0 14px}
.jv-price{display:inline-block;background:var(--ink);color:#fff;border-radius:999px;padding:4px 14px;font-weight:800;font-size:14px}
.jv-quotes{display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));margin-top:40px}
.jv-quotes figure{margin:0;background:#fff;border:3px solid var(--ink);border-radius:28px;padding:28px;box-shadow:6px 6px 0 var(--ink)}
.jv-tilt-l{transform:rotate(-1.5deg)}.jv-tilt-r{transform:rotate(1.5deg)}
.jv-quotes blockquote{margin:0;font-family:var(--f-brico),sans-serif;font-weight:700;font-size:24px;line-height:1.2}
.jv-quotes figcaption{margin-top:14px;font-size:15px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.jv-tag{background:var(--y,#FFD23F);border:2px solid var(--ink);border-radius:8px;padding:1px 8px;font-size:12px;font-weight:900}
.jv-faq{margin-top:32px;display:grid;gap:14px}
.jv-faq details{background:#fff;border:3px solid var(--ink);border-radius:20px;padding:0 22px;box-shadow:4px 4px 0 var(--ink)}
.jv-faq summary{cursor:pointer;min-height:62px;display:flex;align-items:center;justify-content:space-between;font-family:var(--f-brico),sans-serif;font-weight:800;font-size:21px;list-style:none;gap:12px}
.jv-faq summary::-webkit-details-marker{display:none}.jv-faq summary::after{content:"+";width:34px;height:34px;border-radius:50%;background:var(--brand);color:var(--on-brand);display:grid;place-items:center;border:2px solid var(--ink);flex:none}
.jv-faq details[open] summary::after{content:"–"}.jv-faq p{margin:0 0 20px}
.jv-cbox{background:var(--brand);color:var(--on-brand);border:3px solid var(--ink);border-radius:36px;padding:clamp(24px,5vw,56px);box-shadow:8px 8px 0 var(--ink)}
.jv-cbox h2{font-size:clamp(34px,6vw,68px)}.jv-cbox>p{max-width:46ch;margin:16px 0 26px;font-size:20px}
.jv-info{list-style:none;padding:0;margin:32px 0 0;display:grid;gap:8px;font-weight:800}
.jv-foot{padding:36px clamp(16px,4vw,48px);border-top:3px solid var(--ink);font-size:15px;display:grid;gap:6px}
.jv-foot p{margin:0}.jv-soc{display:flex;gap:18px;flex-wrap:wrap;font-weight:800}.jv-soc a{min-height:44px;display:inline-flex;align-items:center}
.tpl-jv [data-reveal]{opacity:0;transform:translateY(30px) scale(.96);transition:opacity .5s,transform .7s cubic-bezier(.34,1.56,.64,1)}
.tpl-jv [data-reveal][data-visible="true"]{opacity:1;transform:none}
.tpl-jv .jv-tilt-l[data-visible="true"]{transform:rotate(-1.5deg)}.tpl-jv .jv-tilt-r[data-visible="true"]{transform:rotate(1.5deg)}
@media(prefers-reduced-motion:reduce){.tpl-jv [data-reveal]{opacity:1;transform:none;transition:none}.jv-marquee span{animation:none}.jv-btn,.jv-services li{transition:none}}
/* Escritorio: todo el ancho, fondos de borde a borde y foto grande con sombra dura. */
.tpl-jv{--gut:max(clamp(16px,4vw,48px),calc((100% - 1260px)/2))}
.jv-head,.jv-foot{padding-left:var(--gut);padding-right:var(--gut)}
.jv-hero{max-width:none;margin:0;padding:clamp(32px,6vw,80px) var(--gut)}
.jv-sec{max-width:none;margin:0;padding-left:var(--gut);padding-right:var(--gut)}
.jv-dark>*{max-width:none;margin-left:0;margin-right:0}
.jv-band{background:var(--band,#FFEBC2);border-block:3px solid var(--ink)}
.jv-photo{margin:0;position:relative;width:100%;aspect-ratio:4/3;justify-self:center}
.jv-photo img{position:relative;z-index:1;width:100%;height:100%;object-fit:cover;display:block;border:3px solid var(--ink);border-radius:36px;box-shadow:8px 8px 0 var(--ink);background:#fff}
.jv-photo i{position:absolute;z-index:2;right:-14px;top:-18px;width:64px;height:64px;border-radius:50%;background:var(--y,#FFD23F);border:3px solid var(--ink);box-shadow:4px 4px 0 var(--ink)}
.jv-gal{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;margin-top:36px}
.jv-gal figure{margin:0;aspect-ratio:1;overflow:hidden;border:3px solid var(--ink);border-radius:26px;box-shadow:5px 5px 0 var(--ink);background:#fff}
.jv-gal figure:nth-child(odd){transform:rotate(-1.5deg)}.jv-gal figure:nth-child(even){transform:rotate(1.5deg)}
.tpl-jv .jv-gal figure[data-visible="true"]:nth-child(odd){transform:rotate(-1.5deg)}.tpl-jv .jv-gal figure[data-visible="true"]:nth-child(even){transform:rotate(1.5deg)}
.jv-gal img{width:100%;height:100%;object-fit:cover;display:block}
.jv-credit{margin:18px 0 0;font-size:14px;font-weight:700}
.jv-info li{overflow-wrap:anywhere}
.jv-cbox div>p{max-width:46ch;margin:16px 0 26px;font-size:20px}
@media(min-width:900px){
  .jv-hero{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(32px,5vw,80px)}
  .jv-photo{aspect-ratio:5/4}
  .jv-gal{grid-template-columns:repeat(4,1fr);gap:22px}
  .jv-split{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr);gap:clamp(32px,6vw,96px);align-items:start}
  .jv-split h2{position:sticky;top:100px}
  .jv-split .jv-faq{margin-top:0}
  .jv-quotes{grid-template-columns:repeat(auto-fit,minmax(420px,1fr))}
  .jv-cbox{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(32px,6vw,96px);align-items:center}
  .jv-cbox .jv-info{margin:0;padding-left:clamp(24px,4vw,56px);border-left:3px dashed var(--ink)}
}
/* Planes */
.jv-planes{--pl-bg:#fff;--pl-line:var(--ink);--pl-bw:3px;--pl-r:28px;--pl-shadow:6px 6px 0 var(--ink);--pl-num:var(--f-brico),sans-serif;--pl-numw:800;--pl-topline:var(--ink);--pl-tag:var(--ink);--pl-ontag:var(--y,#FFD23F);--pl-gap:26px;--pl-btn:#fff;--pl-onbtn:var(--ink)}.jv-planes .tpl-pl-top>a{border-color:var(--ink)}
`;
