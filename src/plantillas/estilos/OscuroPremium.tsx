"use client";

import type { TemplateProps } from "../types";
import { brandVars, whatsappHref, SECTION_IDS as ID } from "../comun/utils";
import { useReveal } from "../comun/useReveal";
import { WhatsAppIcon } from "../comun/WhatsAppIcon";
import { Foto, Galeria } from "../comun/Foto";
import { cormorant, manrope } from "../fonts";
import { Planes } from "../comun/Planes";
import { LogoImg } from "../comun/LogoImg";

/** Estilo 3 · Oscuro premium: negro cálido, dorado, serif de alto contraste, filetes finos, luz suave. Sin vidrio ni blur. */
export function OscuroPremium({ data }: TemplateProps) {
  const ref = useReveal<HTMLDivElement>();
  const wa = whatsappHref(data);
  return (
    <div ref={ref} className={`tpl-dk ${cormorant.variable} ${manrope.variable}`} style={brandVars(data)}>
      <style>{CSS}</style>
      <header className="dk-head">
        <a href={`#${ID.top}`} className="dk-logo" aria-label={data.name}>
          {data.logo.customSrc ? <LogoImg data={data} height={38} plate /> : <span aria-hidden="true">{data.logo.initials}</span>}
          {(!data.logo.customSrc || data.logo.showName) && data.name}
        </a>
        <nav aria-label="Secciones" className="dk-nav">
          <a href={`#${ID.services}`}>Servicios</a>
          <a href={`#${ID.faq}`}>Preguntas</a>
          <a href={`#${ID.contact}`} className="dk-btn dk-btn-sm">{data.hero.navCta ?? "Reservar"}</a>
        </nav>
      </header>

      <main>
        <section id={ID.top} className="dk-hero">
          <div className="dk-glow" aria-hidden="true" />
          <div className="dk-hero-text">
            <p className="dk-eyebrow" data-reveal>{data.hero.eyebrow}{data.isDemo ? " · DEMO" : ""}</p>
            <h1 data-reveal>{data.hero.title}</h1>
            <p className="dk-lead" data-reveal>{data.hero.subtitle}</p>
            <div className="dk-actions" data-reveal>
              <a className="dk-btn" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="dk-ico" />{data.hero.primaryCta}</a>
              <a className="dk-ghost" href={`#${ID.services}`}>{data.hero.secondaryCta}</a>
            </div>
          </div>
          {data.hero.image ? (
            <figure className="dk-photo" data-reveal><Foto img={data.hero.image} w={1400} eager /></figure>
          ) : (
            <div className="dk-mono" aria-hidden="true">{data.logo.initials}</div>
          )}
          <div className="dk-rule" aria-hidden="true"><i /></div>
        </section>

        <section id={ID.value} className="dk-sec">
          <h2 data-reveal>{data.valueProposition.title}</h2>
          <p className="dk-intro" data-reveal>{data.valueProposition.intro}</p>
          <div className="dk-grid">
            {data.valueProposition.points.map((p) => (
              <article key={p.title} className="dk-card" data-reveal>
                <h3>{p.title}</h3><p>{p.text}</p>
              </article>
            ))}
          </div>
        </section>

        {data.gallery && data.gallery.items.length > 0 && (
          <section id="galeria" className="dk-sec dk-alt">
            <h2 data-reveal>{data.gallery.title}</h2>
            <Galeria p="dk" items={data.gallery.items} />
            {data.gallery.credit && <p className="dk-credit">{data.gallery.credit}</p>}
          </section>
        )}

        <section id={ID.services} className="dk-sec">
          <h2 data-reveal>{data.services.title}</h2>
          <p className="dk-intro" data-reveal>{data.services.intro}</p>
          <ul className="dk-menu">
            {data.services.items.map((s) => (
              <li key={s.name} data-reveal>
                <h3>{s.name}</h3>
                <p>{s.description}</p>
                {s.price && <span className="dk-price">{s.price}</span>}
              </li>
            ))}
          </ul>
        </section>

        <Planes data={data} className="dk-sec dk-planes" />

        <section id={ID.proof} className="dk-sec">
          <h2 data-reveal>{data.testimonials.title}</h2>
          <div className="dk-quotes">
            {data.testimonials.items.map((t) => (
              <figure key={t.quote} data-reveal>
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>{t.author}{t.detail ? ` · ${t.detail}` : ""}{t.isExample && <b className="dk-tag">EJEMPLO</b>}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id={ID.faq} className="dk-sec dk-alt dk-split">
          <h2 data-reveal>{data.faq.title}</h2>
          <div className="dk-faq">
            {data.faq.items.map((f) => (
              <details key={f.question} data-reveal><summary>{f.question}</summary><p>{f.answer}</p></details>
            ))}
          </div>
        </section>

        <section id={ID.contact} className="dk-sec dk-contact">
          <div>
          <h2 data-reveal>{data.contact.title}</h2>
          <p className="dk-intro" data-reveal>{data.contact.text}</p>
          <a className="dk-btn" href={wa} target="_blank" rel="noopener noreferrer" data-reveal><WhatsAppIcon className="dk-ico" />Escribir por WhatsApp</a>
          </div>
          <div className="dk-info" data-reveal>
            <p><b>Dirección</b>{data.contact.address}</p>
            <p><b>Horario</b>{data.contact.hours.map((h) => <span key={h}>{h}<br /></span>)}</p>
            <p><b>Teléfono</b>{data.contact.phoneLabel}</p>
          </div>
        </section>
      </main>

      <footer className="dk-foot">
        {data.logo.customSrc && <LogoImg data={data} height={30} plate />}<p>© {data.name} · {data.city}</p><p>{data.footer.note}</p>
        <p className="dk-soc">{data.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</p>
      </footer>
    </div>
  );
}

const CSS = `
.tpl-dk{--bg:#0E0C09;--bg2:#17130E;--ink:#F2EBDD;--muted:#B5AA95;--line:#3A3226;background:var(--bg);color:var(--ink);font-family:var(--f-manrope),system-ui,sans-serif;font-size:17px;line-height:1.7}
.tpl-dk *{box-sizing:border-box}
:where(.tpl-dk) a{color:inherit}
.tpl-dk :focus-visible{outline:2px solid var(--brand);outline-offset:4px}
.tpl-dk h1,.tpl-dk h2,.tpl-dk h3{font-family:var(--f-corm),Georgia,serif;font-weight:500;margin:0;line-height:1.05}
.dk-head{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(20px,6vw,72px);border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:5}
.dk-logo{display:flex;align-items:center;gap:14px;text-decoration:none;font-family:var(--f-corm),serif;font-size:24px;letter-spacing:.06em;text-transform:uppercase}
.dk-logo span{width:38px;height:38px;border:1px solid var(--brand);color:var(--brand);display:grid;place-items:center;font-size:14px;letter-spacing:.04em}
.dk-nav{display:flex;align-items:center;gap:24px;font-size:13px;letter-spacing:.14em;text-transform:uppercase}
.dk-nav a:not(.dk-btn){text-decoration:none;color:var(--muted);min-height:44px;display:inline-flex;align-items:center}.dk-nav a:not(.dk-btn):hover{color:var(--brand)}
@media(max-width:520px){.dk-nav a:not(.dk-btn){display:none}.dk-logo{font-size:20px}}
.dk-btn{display:inline-flex;align-items:center;gap:10px;background:var(--brand);color:var(--on-brand);min-height:52px;padding:0 30px;font-weight:700;font-size:13px;letter-spacing:.14em;text-transform:uppercase;text-decoration:none!important;transition:box-shadow .6s,transform .6s cubic-bezier(.2,.8,.2,1)}
.dk-btn:hover{box-shadow:0 0 0 1px var(--brand),0 14px 40px -14px var(--brand);transform:translateY(-2px)}
.dk-btn-sm{min-height:44px;padding:0 20px}
.dk-ico{width:20px;height:20px}
.dk-ghost{min-height:52px;display:inline-flex;align-items:center;padding:0 28px;border:1px solid var(--line);text-decoration:none;font-size:13px;letter-spacing:.14em;text-transform:uppercase;transition:border-color .4s,color .4s}
.dk-ghost:hover{border-color:var(--brand);color:var(--brand)}
.dk-hero{position:relative;padding:clamp(72px,14vw,176px) clamp(20px,6vw,72px) clamp(56px,9vw,110px);max-width:1180px;margin:0 auto;overflow:hidden}
.dk-glow{position:absolute;right:-10%;top:-10%;width:60%;aspect-ratio:1;background:radial-gradient(closest-side,color-mix(in srgb,var(--brand) 20%,transparent),transparent);pointer-events:none}
.dk-eyebrow{color:var(--brand);font-size:16px;margin:0 0 26px;position:relative}
.dk-hero h1{font-size:clamp(46px,9vw,118px);letter-spacing:-.02em;max-width:14ch;position:relative}
.dk-lead{color:var(--muted);font-size:clamp(17px,2vw,21px);max-width:50ch;margin:30px 0 42px;position:relative}
.dk-actions{display:flex;gap:16px;flex-wrap:wrap;position:relative}
.dk-rule{height:1px;background:var(--line);margin-top:clamp(48px,8vw,100px);position:relative;overflow:hidden}.dk-rule i{position:absolute;left:0;top:0;height:1px;width:120px;background:var(--brand)}
.dk-sec{padding:clamp(56px,9vw,112px) clamp(20px,6vw,72px);max-width:1180px;margin:0 auto}
.dk-sec h2{font-size:clamp(34px,5vw,64px);letter-spacing:-.01em}
.dk-intro{color:var(--muted);max-width:56ch;margin:14px 0 0}
.dk-grid{display:grid;gap:1px;background:var(--line);border:1px solid var(--line);margin-top:48px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
.dk-card{background:var(--bg2);padding:32px 28px;transition:background .5s}.dk-card:hover{background:var(--bg3,#1E1912)}
.dk-card h3{font-size:30px;margin:10px 0 10px}.dk-card p{margin:0;color:var(--muted)}
.dk-menu{list-style:none;padding:0;margin:44px 0 0;display:grid;gap:0;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));column-gap:56px}
.dk-menu li{padding:26px 0;border-bottom:1px solid var(--line);display:grid;gap:4px}
.dk-menu h3{font-size:30px}.dk-menu p{margin:0;color:var(--muted)}
.dk-price{color:var(--brand);font-size:14px;letter-spacing:.06em;margin-top:6px}
.dk-quotes{display:grid;gap:44px;margin-top:44px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
.dk-quotes figure{margin:0;border-left:1px solid var(--brand);padding-left:26px}
.dk-quotes blockquote{margin:0;font-family:var(--f-corm),serif;font-size:clamp(26px,3vw,36px);line-height:1.2;font-style:italic}
.dk-quotes figcaption{margin-top:16px;font-size:14px;color:var(--muted);display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.dk-tag{border:1px solid var(--brand);color:var(--brand);font-size:10px;letter-spacing:.2em;padding:2px 8px}
.dk-faq{margin-top:36px}.dk-faq details{border-bottom:1px solid var(--line)}
.dk-faq summary{cursor:pointer;min-height:64px;display:flex;align-items:center;justify-content:space-between;font-family:var(--f-corm),serif;font-size:26px;list-style:none;gap:14px}
.dk-faq summary::-webkit-details-marker{display:none}.dk-faq summary::after{content:"+";color:var(--brand);font-size:28px}
.dk-faq details[open] summary::after{content:"–"}.dk-faq p{margin:0 0 24px;color:var(--muted);max-width:60ch}
.dk-contact .dk-btn{margin-top:30px}
.dk-info{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:56px;padding-top:28px;border-top:1px solid var(--line)}
.dk-info p{margin:0;color:var(--muted)}.dk-info b{display:block;color:var(--brand);font-size:11px;letter-spacing:.24em;text-transform:uppercase;margin-bottom:6px;font-weight:600}
.dk-foot{border-top:1px solid var(--line);padding:40px clamp(20px,6vw,72px);color:var(--muted);font-size:14px;display:grid;gap:6px}
.dk-foot p{margin:0}.dk-soc{display:flex;gap:18px;flex-wrap:wrap}.dk-soc a{min-height:44px;display:inline-flex;align-items:center}
.tpl-dk [data-reveal]{opacity:0;transform:translateY(22px);filter:blur(0);transition:opacity 1.1s cubic-bezier(.16,1,.3,1),transform 1.1s cubic-bezier(.16,1,.3,1)}
.tpl-dk [data-reveal][data-visible="true"]{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.tpl-dk [data-reveal]{opacity:1;transform:none;transition:none}.dk-btn,.dk-card{transition:none}}
/* Escritorio: todo el ancho, fondos de borde a borde y foto que sangra hasta el margen derecho. */
.tpl-dk{--gut:max(clamp(20px,6vw,72px),calc((100% - 1240px)/2))}
.dk-head,.dk-foot{padding-left:var(--gut);padding-right:var(--gut)}
.dk-hero{max-width:none;margin:0;padding:clamp(56px,10vw,120px) var(--gut) 0;display:grid;gap:36px}
.dk-sec{max-width:none;margin:0;padding-left:var(--gut);padding-right:var(--gut)}
.dk-alt{background:var(--bg2);border-block:1px solid var(--line)}
.dk-hero .dk-rule{grid-column:1/-1;margin-top:clamp(24px,4vw,48px)}
.dk-photo{margin:0;aspect-ratio:4/3;overflow:hidden;position:relative;border:1px solid var(--line)}
.dk-photo img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.82) contrast(1.05)}
.dk-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(14,12,9,.7));pointer-events:none}
.dk-mono{display:none}
.dk-gal{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:40px}
.dk-gal figure{margin:0;aspect-ratio:4/5;overflow:hidden;border:1px solid var(--line);background:var(--bg)}
.dk-gal img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.88);transition:filter .8s,transform 1.4s cubic-bezier(.16,1,.3,1)}
.dk-gal figure:hover img{filter:brightness(1.05);transform:scale(1.04)}
.dk-credit{margin:16px 0 0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
@media(min-width:900px){
  .dk-hero{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(32px,5vw,80px);align-items:center;padding-right:0;padding-top:clamp(40px,6vw,88px)}
  .dk-hero h1{font-size:clamp(46px,6.4vw,104px)}
  .dk-photo{aspect-ratio:auto;align-self:stretch;min-height:520px;border-right:0}
  .dk-photo{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 18%);mask-image:linear-gradient(to right,transparent 0,#000 18%)}
  .dk-mono{display:grid;place-items:center;font-family:var(--f-corm),serif;font-size:clamp(160px,24vw,360px);line-height:1;color:transparent;-webkit-text-stroke:1px var(--brand);opacity:.55;position:relative;padding-right:var(--gut)}
  .dk-gal{grid-template-columns:repeat(4,1fr);gap:16px}
  .dk-gal figure:nth-child(even){transform:translateY(24px)}
  .dk-split{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr);gap:clamp(32px,6vw,96px);align-items:start}
  .dk-split h2{position:sticky;top:110px}
  .dk-split .dk-faq{margin-top:0}
  .dk-quotes{grid-template-columns:repeat(auto-fit,minmax(420px,1fr))}
  .dk-contact{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(32px,6vw,96px);align-items:center}
  .dk-contact .dk-info{grid-template-columns:1fr;margin-top:0;padding-top:0;border-top:0;border-left:1px solid var(--line);padding-left:clamp(24px,4vw,56px)}
}
/* Planes */
.dk-planes{--pl-line:var(--line);--pl-r:0px;--pl-br:0px;--pl-muted:var(--muted);--pl-num:var(--f-corm),Georgia,serif;--pl-numw:500;--pl-tag:var(--ink);--pl-ontag:var(--bg);--pl-gap:0px;--pl-btn:var(--bg);--pl-onbtn:var(--ink)}@media(min-width:900px){.dk-planes .tpl-pl:first-child{border-right:0}.dk-planes .tpl-pl:last-child{border-left:0}}
`;
