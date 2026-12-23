"use client";

import type { TemplateProps } from "../types";
import { brandVars, whatsappHref, SECTION_IDS as ID } from "../comun/utils";
import { useReveal } from "../comun/useReveal";
import { WhatsAppIcon } from "../comun/WhatsAppIcon";
import { Foto, Galeria } from "../comun/Foto";
import { dmSans } from "../fonts";
import { Planes } from "../comun/Planes";
import { LogoImg } from "../comun/LogoImg";

/** Estilo 1 · Minimalista claro: blanco, mucho aire, una sola línea de acento, tipografía sans ligera. */
export function Minimalista({ data }: TemplateProps) {
  const ref = useReveal<HTMLDivElement>();
  const wa = whatsappHref(data);
  return (
    <div ref={ref} className={`tpl-min ${dmSans.variable}`} style={brandVars(data)}>
      <style>{CSS}</style>
      <header className="min-head">
        <a href={`#${ID.top}`} className="min-logo" aria-label={data.name}>
          {data.logo.customSrc ? <LogoImg data={data} height={40} /> : <span className="min-mark" aria-hidden="true">{data.logo.initials}</span>}
          {(!data.logo.customSrc || data.logo.showName) && <span>{data.name}</span>}
        </a>
        <nav aria-label="Secciones" className="min-nav">
          <a href={`#${ID.services}`}>Servicios</a>
          <a href={`#${ID.faq}`}>Preguntas</a>
          <a href={`#${ID.contact}`} className="min-btn min-btn-sm">{data.hero.navCta ?? "Agendar"}</a>
        </nav>
      </header>

      <main>
        {data.isDemo && <p className="min-demo">DEMO · textos de ejemplo</p>}
        <section id={ID.top} className="min-hero">
          <div className="min-hero-text">
          <p className="min-eyebrow" data-reveal>{data.hero.eyebrow}</p>
          <h1 data-reveal>{data.hero.title}</h1>
          <p className="min-lead" data-reveal>{data.hero.subtitle}</p>
          <div className="min-actions" data-reveal>
            <a className="min-btn" href={wa} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="min-ico" />{data.hero.primaryCta}
            </a>
            <a className="min-link" href={`#${ID.services}`}>{data.hero.secondaryCta} →</a>
          </div>
          </div>
          {data.hero.image ? (
            <figure className="min-hero-photo" data-reveal><Foto img={data.hero.image} w={1400} eager /></figure>
          ) : (
            <div className="min-hero-panel" aria-hidden="true" data-reveal>
              <span>{data.logo.initials}</span>
              <small>{data.city} · {data.category}</small>
            </div>
          )}
        </section>

        <section id={ID.value} className="min-sec">
          <h2 data-reveal>{data.valueProposition.title}</h2>
          <p className="min-intro" data-reveal>{data.valueProposition.intro}</p>
          <ul className="min-points">
            {data.valueProposition.points.map((p) => (
              <li key={p.title} data-reveal>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {data.gallery && data.gallery.items.length > 0 && (
          <section id="galeria" className="min-sec min-alt">
            <h2 data-reveal>{data.gallery.title}</h2>
            <Galeria p="min" items={data.gallery.items} />
            {data.gallery.credit && <p className="min-credit">{data.gallery.credit}</p>}
          </section>
        )}

        <section id={ID.services} className="min-sec">
          <h2 data-reveal>{data.services.title}</h2>
          <p className="min-intro" data-reveal>{data.services.intro}</p>
          <ul className="min-list">
            {data.services.items.map((s) => (
              <li key={s.name} data-reveal>
                <div><h3>{s.name}</h3><p>{s.description}</p></div>
                {s.price && <span className="min-price">{s.price}</span>}
              </li>
            ))}
          </ul>
        </section>

        <Planes data={data} className="min-sec min-alt min-planes" />

        <section id={ID.proof} className="min-sec min-proof">
          <h2 data-reveal>{data.testimonials.title}</h2>
          <div className="min-quotes">
            {data.testimonials.items.map((t) => (
              <figure key={t.quote} data-reveal>
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>
                  {t.author}{t.detail ? ` · ${t.detail}` : ""}
                  {t.isExample && <span className="min-tag">EJEMPLO</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id={ID.faq} className="min-sec min-alt min-split">
          <h2 data-reveal>{data.faq.title}</h2>
          <div className="min-faq">
            {data.faq.items.map((f) => (
              <details key={f.question} data-reveal>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id={ID.contact} className="min-sec min-contact min-alt">
          <div>
          <h2 data-reveal>{data.contact.title}</h2>
          <p className="min-intro" data-reveal>{data.contact.text}</p>
          <a className="min-btn" href={wa} target="_blank" rel="noopener noreferrer" data-reveal>
            <WhatsAppIcon className="min-ico" />Escribir por WhatsApp
          </a>
          </div>
          <dl className="min-info" data-reveal>
            <div><dt>Teléfono</dt><dd>{data.contact.phoneLabel}</dd></div>
            <div><dt>Dirección</dt><dd>{data.contact.address}</dd></div>
            <div><dt>Horario</dt><dd>{data.contact.hours.map((h) => <span key={h}>{h}<br /></span>)}</dd></div>
          </dl>
        </section>
      </main>

      <footer className="min-foot">
        {data.logo.customSrc && <LogoImg data={data} height={32} />}
        <p>© {data.name} · {data.city}</p>
        <p>{data.footer.note}</p>
        <p className="min-soc">{data.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</p>
      </footer>
    </div>
  );
}

const CSS = `
.tpl-min{--ink:#14201F;--muted:#4B5B59;--line:#E6EBEA;--bg:#FFFFFF;background:var(--bg);color:var(--ink);font-family:var(--f-dm),system-ui,sans-serif;font-size:17px;line-height:1.65;min-height:100%}
.tpl-min *{box-sizing:border-box}
:where(.tpl-min) a{color:inherit}
.tpl-min :focus-visible{outline:3px solid var(--brand);outline-offset:3px;border-radius:4px}
.tpl-min h1,.tpl-min h2,.tpl-min h3{font-weight:500;letter-spacing:-.02em;line-height:1.12;margin:0}
.min-head{display:flex;justify-content:space-between;align-items:center;padding:20px clamp(20px,6vw,72px);border-bottom:1px solid var(--line);position:sticky;top:0;background:rgba(255,255,255,.94);z-index:5}
.min-logo{display:flex;align-items:center;gap:12px;text-decoration:none;font-weight:600}
.min-mark{width:36px;height:36px;border:1.5px solid var(--brand);color:var(--brand);border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:600}
.min-nav{display:flex;align-items:center;gap:22px;font-size:15px}
.min-nav a:not(.min-btn){text-decoration:none;color:var(--muted);min-height:44px;display:inline-flex;align-items:center}
.min-nav a:not(.min-btn):hover{color:var(--ink)}
@media(max-width:520px){.min-nav a:not(.min-btn){display:none}}
.min-btn{display:inline-flex;align-items:center;gap:10px;background:var(--brand);color:var(--on-brand);padding:0 26px;min-height:48px;border-radius:999px;text-decoration:none!important;font-weight:500;transition:transform .5s cubic-bezier(.22,1,.36,1),box-shadow .5s}
.min-btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px -12px var(--brand)}
.min-btn-sm{min-height:44px;padding:0 20px;font-size:15px}
.min-ico{width:20px;height:20px}
.min-link{text-decoration:none;color:var(--brand);font-weight:500;min-height:48px;display:inline-flex;align-items:center;border-bottom:1px solid transparent}
.min-link:hover{border-color:var(--brand)}
.min-demo{margin:0;padding:10px clamp(20px,6vw,72px);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);background:#F4F7F6}
.min-hero{padding:clamp(64px,14vw,168px) clamp(20px,6vw,72px) clamp(56px,10vw,120px);max-width:1100px;margin:0 auto}
.min-eyebrow{color:var(--brand);font-size:17px;margin:0 0 24px;font-weight:500}
.min-hero h1{font-size:clamp(38px,7.2vw,84px);max-width:16ch;font-weight:400}
.min-lead{font-size:clamp(18px,2.2vw,22px);color:var(--muted);max-width:52ch;margin:28px 0 40px}
.min-actions{display:flex;flex-wrap:wrap;gap:20px;align-items:center}
.min-sec{padding:clamp(56px,9vw,112px) clamp(20px,6vw,72px);max-width:1100px;margin:0 auto;border-top:1px solid var(--line)}
.min-sec h2{font-size:clamp(28px,4vw,44px);font-weight:400}
.min-intro{color:var(--muted);margin:14px 0 0;max-width:56ch}
.min-points{list-style:none;padding:0;margin:48px 0 0;display:grid;gap:36px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.min-points h3{font-size:21px;margin:10px 0 8px}
.min-points p{margin:0;color:var(--muted)}
.min-list{list-style:none;padding:0;margin:40px 0 0}
.min-list li{display:flex;justify-content:space-between;gap:24px;padding:24px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
.min-list h3{font-size:20px}.min-list p{margin:6px 0 0;color:var(--muted);max-width:50ch}
.min-price{color:var(--ink);font-size:15px;white-space:nowrap;align-self:center}
.min-quotes{display:grid;gap:40px;margin-top:40px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.min-quotes figure{margin:0}
.min-quotes blockquote{margin:0;font-size:22px;line-height:1.4;font-weight:300}
.min-quotes figcaption{margin-top:16px;color:var(--muted);font-size:15px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.min-tag{border:1px solid var(--brand);color:var(--brand);font-size:11px;letter-spacing:.12em;padding:2px 8px;border-radius:999px}
.min-faq{margin-top:32px}
.min-faq details{border-bottom:1px solid var(--line)}
.min-faq summary{cursor:pointer;list-style:none;min-height:56px;display:flex;align-items:center;justify-content:space-between;font-size:19px;gap:16px}
.min-faq summary::-webkit-details-marker{display:none}
.min-faq summary::after{content:"+";color:var(--brand);font-size:24px;font-weight:300}
.min-faq details[open] summary::after{content:"–"}
.min-faq p{margin:0 0 22px;color:var(--muted);max-width:60ch}
.min-contact .min-btn{margin-top:28px}
.min-info{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:56px 0 0}
.min-info dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--brand);margin-bottom:6px}
.min-info dd{margin:0;color:var(--muted)}
.min-foot{border-top:1px solid var(--line);padding:40px clamp(20px,6vw,72px);color:var(--muted);font-size:14px;display:grid;gap:6px}
.min-foot p{margin:0}.min-soc{display:flex;gap:18px;flex-wrap:wrap}.min-soc a{min-height:44px;display:inline-flex;align-items:center}
.tpl-min [data-reveal]{opacity:0;transform:translateY(14px);transition:opacity .9s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1)}
.tpl-min [data-reveal][data-visible="true"]{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.tpl-min [data-reveal]{opacity:1;transform:none;transition:none}.min-btn{transition:none}}
/* Escritorio: el contenido usa todo el ancho; los fondos y filetes llegan a los bordes de la pantalla. */
.tpl-min{--gut:max(clamp(20px,6vw,72px),calc((100% - 1280px)/2))}
.min-head,.min-demo,.min-foot{padding-left:var(--gut);padding-right:var(--gut)}
.min-sec{max-width:none;margin:0;padding-left:var(--gut);padding-right:var(--gut)}
.min-alt{background:var(--alt,#F4F8F7)}
.min-hero{max-width:none;margin:0;padding:clamp(40px,8vw,96px) var(--gut) 0;display:grid;gap:40px;align-items:center}
.min-hero h1{max-width:14ch}
.min-hero-photo{margin:0 calc(var(--gut) * -1);aspect-ratio:4/3;overflow:hidden;background:#E6EBEA}
.min-hero-photo img{width:100%;height:100%;object-fit:cover;display:block}
.min-hero-panel{margin:0 calc(var(--gut) * -1);aspect-ratio:16/9;background:linear-gradient(135deg,var(--brand),color-mix(in srgb,var(--brand) 55%,#fff));color:var(--on-brand);display:flex;flex-direction:column;justify-content:space-between;padding:28px var(--gut)}
.min-hero-panel span{font-size:clamp(72px,18vw,180px);font-weight:300;line-height:1;letter-spacing:-.04em}
.min-hero-panel small{font-size:14px;letter-spacing:.12em;text-transform:uppercase;opacity:.9}
.min-gal{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:36px}
.min-gal figure{margin:0;aspect-ratio:4/5;overflow:hidden;border-radius:14px;background:#E6EBEA}
.min-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform 1.2s cubic-bezier(.22,1,.36,1)}
.min-gal figure:hover img{transform:scale(1.04)}
.min-credit{margin:14px 0 0;font-size:13px;color:var(--muted)}
.min-contact .min-info{background:#fff;border:1px solid var(--line);border-radius:18px;padding:28px;margin:32px 0 0;grid-template-columns:1fr}
@media(min-width:900px){
  .min-hero{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(32px,5vw,80px);padding-top:0;padding-right:0;min-height:min(80vh,780px)}
  .min-hero-text{padding:clamp(48px,6vw,96px) 0}
  .min-hero-photo,.min-hero-panel{margin:0;aspect-ratio:auto;align-self:stretch;min-height:480px;border-radius:0}
  .min-hero-panel{padding:40px 48px}
  .min-gal{grid-template-columns:repeat(4,1fr);gap:16px}
  .min-gal figure:nth-child(even){aspect-ratio:4/6}
  .min-gal{align-items:end}
  .min-list{display:grid;grid-template-columns:1fr 1fr;column-gap:72px}
  .min-split{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr);gap:72px;align-items:start}
  .min-split h2{position:sticky;top:110px}
  .min-split .min-faq{margin-top:0}
  .min-proof .min-quotes{grid-template-columns:repeat(auto-fit,minmax(380px,1fr))}
  .min-proof blockquote{font-size:clamp(26px,2.6vw,36px)!important}
  .min-contact{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:72px;align-items:center}
  .min-contact .min-info{margin:0}
}
/* Planes */
.min-planes{--pl-bg:#fff;--pl-line:var(--line);--pl-r:20px;--pl-muted:var(--muted);--pl-numw:400}
`;
