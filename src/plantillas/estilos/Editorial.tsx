"use client";

import type { TemplateProps } from "../types";
import { brandVars, whatsappHref, SECTION_IDS as ID } from "../comun/utils";
import { useReveal } from "../comun/useReveal";
import { WhatsAppIcon } from "../comun/WhatsAppIcon";
import { Foto, Galeria } from "../comun/Foto";
import { newsreader, workSans } from "../fonts";
import { Planes } from "../comun/Planes";
import { LogoImg } from "../comun/LogoImg";

/** Estilo 2 · Editorial / revista: papel crema, serif grande, filetes, columnas y numeración como en una revista. */
export function Editorial({ data }: TemplateProps) {
  const ref = useReveal<HTMLDivElement>();
  const wa = whatsappHref(data);
  return (
    <div ref={ref} className={`tpl-ed ${newsreader.variable} ${workSans.variable}`} style={brandVars(data)}>
      <style>{CSS}</style>
      <header className="ed-mast">
        <p className="ed-strip">
          <span>{data.category}</span><span>{data.city}</span>
          <span>{data.isDemo ? "DEMO · textos de ejemplo" : "Edición actual"}</span>
        </p>
        <a className="ed-title" href={`#${ID.top}`} aria-label={data.name} style={data.logo.customSrc ? { display: "flex", justifyContent: "center", alignItems: "center", gap: 16, flexWrap: "wrap" } : undefined}>
          {data.logo.customSrc && <LogoImg data={data} height={64} />}
          {(!data.logo.customSrc || data.logo.showName) && data.name}
        </a>
        <nav aria-label="Secciones" className="ed-nav">
          <a href={`#${ID.value}`}>La casa</a>
          <a href={`#${ID.services}`}>{data.services.title}</a>
          <a href={`#${ID.proof}`}>Voces</a>
          <a href={`#${ID.faq}`}>Preguntas</a>
          <a href={`#${ID.contact}`}>Contacto</a>
        </nav>
      </header>

      <main>
        <section id={ID.top} className="ed-hero">
          <div className="ed-hero-text">
            <p className="ed-kicker" data-reveal>{data.hero.eyebrow}</p>
            <h1 data-reveal>{data.hero.title}</h1>
            <p className="ed-dek" data-reveal>{data.hero.subtitle}</p>
            <div className="ed-actions" data-reveal>
              <a className="ed-btn" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="ed-ico" />{data.hero.primaryCta}</a>
              <a className="ed-under" href={`#${ID.services}`}>{data.hero.secondaryCta}</a>
            </div>
          </div>
          {data.hero.image ? (
            <figure className="ed-photo" data-reveal>
              <Foto img={data.hero.image} w={1200} eager />
              <figcaption>{data.name} · {data.city}</figcaption>
            </figure>
          ) : (
            <aside className="ed-plate" aria-hidden="true" data-reveal>
              <span className="ed-plate-n">N.º 01</span>
              <span className="ed-plate-big">{data.logo.initials}</span>
              <span className="ed-plate-s">{data.city} · {data.category}</span>
            </aside>
          )}
        </section>

        <section id={ID.value} className="ed-sec">
          <header className="ed-sechead"><span>I</span><h2 data-reveal>{data.valueProposition.title}</h2></header>
          <p className="ed-dropcap" data-reveal>{data.valueProposition.intro}</p>
          <div className="ed-cols">
            {data.valueProposition.points.map((p) => (
              <article key={p.title} data-reveal><h3>{p.title}</h3><p>{p.text}</p></article>
            ))}
          </div>
        </section>

        {data.gallery && data.gallery.items.length > 0 && (
          <section id="galeria" className="ed-sec ed-tinted">
            <header className="ed-sechead"><span>◆</span><h2 data-reveal>{data.gallery.title}</h2></header>
            <Galeria p="ed" items={data.gallery.items} />
            {data.gallery.credit && <p className="ed-credit">{data.gallery.credit}</p>}
          </section>
        )}

        <section id={ID.services} className="ed-sec">
          <header className="ed-sechead"><span>II</span><h2 data-reveal>{data.services.title}</h2></header>
          <p className="ed-note" data-reveal>{data.services.intro}</p>
          <ul className="ed-menu">
            {data.services.items.map((s) => (
              <li key={s.name} data-reveal>
                <div className="ed-menu-row"><h3>{s.name}</h3><span className="ed-dots" aria-hidden="true" />{s.price && <span className="ed-price">{s.price}</span>}</div>
                <p>{s.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <Planes data={data} className="ed-sec ed-planes" />

        <section id={ID.proof} className="ed-sec ed-tinted">
          <header className="ed-sechead"><span>III</span><h2 data-reveal>{data.testimonials.title}</h2></header>
          <div className="ed-pull">
            {data.testimonials.items.map((t) => (
              <figure key={t.quote} data-reveal>
                <blockquote>{t.quote}</blockquote>
                <figcaption>— {t.author}{t.detail ? `, ${t.detail}` : ""}{t.isExample && <b className="ed-tag">EJEMPLO</b>}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id={ID.faq} className="ed-sec ed-split">
          <header className="ed-sechead"><span>IV</span><h2 data-reveal>{data.faq.title}</h2></header>
          <div className="ed-faq">
            {data.faq.items.map((f) => (
              <details key={f.question} data-reveal><summary>{f.question}</summary><p>{f.answer}</p></details>
            ))}
          </div>
        </section>

        <section id={ID.contact} className="ed-sec ed-contact">
          <div className="ed-contact-main">
          <header className="ed-sechead"><span>V</span><h2 data-reveal>{data.contact.title}</h2></header>
          <p className="ed-dek" data-reveal>{data.contact.text}</p>
          <a className="ed-btn" href={wa} target="_blank" rel="noopener noreferrer" data-reveal><WhatsAppIcon className="ed-ico" />Escribir por WhatsApp</a>
          </div>
          <div className="ed-info" data-reveal>
            <p><b>Dirección</b>{data.contact.address}</p>
            <p><b>Horario</b>{data.contact.hours.join(" · ")}</p>
            <p><b>Teléfono</b>{data.contact.phoneLabel}</p>
          </div>
        </section>
      </main>

      <footer className="ed-foot">
        {data.logo.customSrc && <LogoImg data={data} height={32} plate />}
        <p>{data.name} — {data.city}</p>
        <p>{data.footer.note}</p>
        <p className="ed-soc">{data.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</p>
      </footer>
    </div>
  );
}

const CSS = `
.tpl-ed{--paper:#F6EFE2;--paper2:#EDE3D0;--ink:#1F1A14;--muted:#52483C;--rule:#1F1A14;background:var(--paper);color:var(--ink);font-family:var(--f-news),Georgia,serif;font-size:18px;line-height:1.6}
.tpl-ed *{box-sizing:border-box}
:where(.tpl-ed) a{color:inherit}
.tpl-ed :focus-visible{outline:3px solid var(--brand);outline-offset:3px}
.tpl-ed h1,.tpl-ed h2,.tpl-ed h3{margin:0;font-weight:600;line-height:1.05}
.ed-mast{padding:16px clamp(18px,5vw,64px) 0;text-align:center}
.ed-strip{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-family:var(--f-work),sans-serif;font-size:11px;letter-spacing:.16em;text-transform:uppercase;margin:0;padding-bottom:10px;border-bottom:1px solid var(--rule)}
.ed-title{display:block;text-decoration:none;font-size:clamp(44px,11vw,128px);font-weight:700;letter-spacing:-.03em;line-height:1;padding:14px 0 10px;font-style:italic}
.ed-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 26px;border-top:3px double var(--rule);border-bottom:1px solid var(--rule);font-family:var(--f-work),sans-serif;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.ed-nav a{text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.ed-nav a:hover{color:var(--brand)}
.ed-hero{display:grid;gap:clamp(24px,5vw,64px);grid-template-columns:1.6fr 1fr;padding:clamp(32px,6vw,80px) clamp(18px,5vw,64px);align-items:center;max-width:1280px;margin:0 auto}
@media(max-width:820px){.ed-hero{grid-template-columns:1fr}}
.ed-kicker{font-family:var(--f-work),sans-serif;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:var(--brand);font-weight:600;margin:0 0 16px}
.ed-hero h1{font-size:clamp(40px,7vw,92px);letter-spacing:-.025em}
.ed-dek{font-size:clamp(19px,2.2vw,24px);font-style:italic;color:var(--muted);max-width:44ch;margin:22px 0 30px}
.ed-actions{display:flex;gap:24px;flex-wrap:wrap;align-items:center}
.ed-btn{display:inline-flex;align-items:center;gap:10px;background:var(--brand);color:var(--on-brand);font-family:var(--f-work),sans-serif;font-weight:600;font-size:15px;letter-spacing:.04em;text-transform:uppercase;text-decoration:none!important;padding:0 24px;min-height:50px;border-radius:0;transition:background .4s,letter-spacing .4s}
.ed-btn:hover{letter-spacing:.09em}
.ed-ico{width:20px;height:20px}
.ed-under{font-family:var(--f-work),sans-serif;font-size:14px;letter-spacing:.08em;text-transform:uppercase;text-decoration:underline;text-underline-offset:6px;min-height:50px;display:inline-flex;align-items:center}
.ed-plate{border:1px solid var(--rule);padding:22px;aspect-ratio:4/5;display:flex;flex-direction:column;justify-content:space-between;background:var(--paper2);position:relative}
.ed-plate::after{content:"";position:absolute;inset:8px;border:1px solid var(--rule);pointer-events:none}
.ed-plate-n{font-family:var(--f-work),sans-serif;font-size:12px;letter-spacing:.2em}
.ed-plate-big{font-size:clamp(90px,16vw,200px);font-weight:700;font-style:italic;color:var(--brand);line-height:.9}
.ed-plate-s{font-family:var(--f-work),sans-serif;font-size:12px;letter-spacing:.12em;text-transform:uppercase}
.ed-sec{padding:clamp(44px,7vw,96px) clamp(18px,5vw,64px);border-top:1px solid var(--rule)}
.ed-sec>*{max-width:1152px;margin-left:auto;margin-right:auto}
.ed-tinted{background:var(--paper2)}
.ed-sechead{display:flex;align-items:baseline;gap:20px;border-bottom:1px solid var(--rule);padding-bottom:14px;margin-bottom:28px!important}
.ed-sechead span{font-family:var(--f-work),sans-serif;font-size:13px;letter-spacing:.2em;color:var(--brand);font-weight:600}
.ed-sechead h2{font-size:clamp(30px,5vw,56px);letter-spacing:-.02em}
.ed-dropcap{font-size:clamp(20px,2.4vw,26px);max-width:48ch!important;margin-bottom:36px!important}
.ed-dropcap::first-letter{float:left;font-size:4.2em;line-height:.8;padding:6px 10px 0 0;color:var(--brand);font-weight:700}
.ed-cols{display:grid;gap:clamp(20px,3vw,44px);grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.ed-cols article{border-left:1px solid var(--rule);padding-left:20px}
.ed-cols h3{font-size:26px;margin-bottom:8px}.ed-cols p{margin:0;color:var(--muted)}
.ed-note{font-style:italic;color:var(--muted);margin-bottom:28px!important}
.ed-menu{list-style:none;padding:0;display:grid;gap:26px 64px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
.ed-menu-row{display:flex;align-items:baseline;gap:10px}
.ed-menu h3{font-size:26px}.ed-dots{flex:1;border-bottom:2px dotted var(--rule);transform:translateY(-4px);min-width:16px}
.ed-price{font-family:var(--f-work),sans-serif;font-size:14px;font-weight:600;white-space:nowrap}
.ed-menu p{margin:4px 0 0;color:var(--muted)}
.ed-pull{display:grid;gap:40px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
.ed-pull figure{margin:0;border-top:4px solid var(--brand);padding-top:18px}
.ed-pull blockquote{margin:0;font-size:clamp(24px,3vw,34px);line-height:1.2;font-style:italic}
.ed-pull figcaption{margin-top:16px;font-family:var(--f-work),sans-serif;font-size:14px;color:var(--muted);display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.ed-tag{border:1.5px solid var(--brand);color:var(--brand);font-size:11px;letter-spacing:.14em;padding:2px 8px}
.ed-faq details{border-bottom:1px solid var(--rule)}
.ed-faq summary{cursor:pointer;min-height:60px;display:flex;align-items:center;justify-content:space-between;font-size:24px;font-weight:600;list-style:none;gap:14px}
.ed-faq summary::-webkit-details-marker{display:none}.ed-faq summary::after{content:"↓";color:var(--brand);transition:transform .4s}
.ed-faq details[open] summary::after{transform:rotate(180deg)}
.ed-faq p{margin:0 0 22px;max-width:60ch;color:var(--muted)}
.ed-contact .ed-btn{margin-top:4px}
.ed-info{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:44px!important;border-top:1px solid var(--rule);padding-top:22px}
.ed-info p{margin:0;color:var(--muted)}.ed-info b{display:block;font-family:var(--f-work),sans-serif;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink);margin-bottom:4px}
.ed-foot{background:var(--ink);color:#F6EFE2;padding:36px clamp(18px,5vw,64px);font-family:var(--f-work),sans-serif;font-size:14px;display:grid;gap:6px}
.ed-foot p{margin:0}.ed-soc{display:flex;gap:18px;flex-wrap:wrap}.ed-soc a{min-height:44px;display:inline-flex;align-items:center}
.tpl-ed [data-reveal]{opacity:0;transform:translateY(18px);transition:opacity .8s cubic-bezier(.2,.8,.2,1),transform .9s cubic-bezier(.2,.8,.2,1)}
.tpl-ed [data-reveal][data-visible="true"]{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.tpl-ed [data-reveal]{opacity:1;transform:none;transition:none}.ed-btn{transition:none}}
/* Escritorio: todo el ancho, fondos de borde a borde y foto que sangra hasta el margen derecho. */
.tpl-ed{--gut:max(clamp(18px,5vw,64px),calc((100% - 1280px)/2))}
.ed-mast,.ed-foot{padding-left:var(--gut);padding-right:var(--gut)}
.ed-hero{max-width:none;margin:0;padding:clamp(32px,6vw,80px) var(--gut) 0;gap:clamp(24px,4vw,56px)}
.ed-sec{padding-left:var(--gut);padding-right:var(--gut)}
.ed-sec>*{max-width:none;margin-left:0;margin-right:0}
.ed-dropcap{max-width:48ch!important;display:flow-root}
.ed-photo{margin:0;display:flex;flex-direction:column;gap:10px}
.ed-photo img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;border:1px solid var(--rule);padding:8px;background:var(--paper2)}
.ed-photo figcaption{font-family:var(--f-work),sans-serif;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.ed-gal{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.ed-gal figure{margin:0;aspect-ratio:4/5;overflow:hidden;border:1px solid var(--rule);padding:6px;background:var(--paper)}
.ed-gal img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.92) contrast(1.02)}
.ed-credit{font-family:var(--f-work),sans-serif;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:14px 0 0!important}
@media(min-width:900px){
  .ed-hero{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:stretch;padding-top:clamp(32px,4vw,64px);padding-right:0;padding-bottom:clamp(32px,4vw,64px)}
  .ed-hero-text{align-self:center}
  .ed-photo{align-self:stretch}
  .ed-photo img{flex:1;aspect-ratio:auto;min-height:420px;border-right:0}
  .ed-gal{grid-template-columns:repeat(4,1fr);gap:18px}
  .ed-gal figure:nth-child(odd){transform:translateY(22px)}
  .ed-split{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.4fr);gap:clamp(32px,6vw,96px);align-items:start}
  .ed-split .ed-sechead{display:block;border-bottom:0;position:sticky;top:24px}
  .ed-split .ed-sechead span{display:block;margin-bottom:10px}
  .ed-contact{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(32px,6vw,96px);align-items:center}
  .ed-contact .ed-info{grid-template-columns:1fr;margin-top:0!important;border-top:0;border-left:1px solid var(--rule);padding:0 0 0 36px}
  .ed-pull{grid-template-columns:repeat(auto-fit,minmax(420px,1fr))}
}
/* Planes */
.ed-planes{--pl-line:var(--rule);--pl-r:0px;--pl-br:0px;--pl-muted:var(--muted);--pl-numw:700;--pl-gap:0px}.ed-planes h2{font-size:clamp(30px,5vw,56px);letter-spacing:-.02em}.ed-planes a{font-family:var(--f-work),sans-serif;font-size:16px}.ed-planes li,.ed-planes .tpl-pl-tag{font-family:var(--f-work),sans-serif;font-size:15.5px}@media(min-width:900px){.ed-planes .tpl-pl:first-child{border-right:0}.ed-planes .tpl-pl:last-child{border-left:0}}
`;
