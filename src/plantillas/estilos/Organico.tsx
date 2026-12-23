"use client";

import type { TemplateProps } from "../types";
import { brandVars, whatsappHref, SECTION_IDS as ID } from "../comun/utils";
import { useReveal } from "../comun/useReveal";
import { WhatsAppIcon } from "../comun/WhatsAppIcon";
import { Foto, Galeria } from "../comun/Foto";
import { fraunces, karla } from "../fonts";
import { Planes } from "../comun/Planes";
import { LogoImg } from "../comun/LogoImg";

/** Estilo 5 · Orgánico / artesanal: tierra y salvia, formas de piedra, ondas, grano de papel y trazo manual. */
export function Organico({ data }: TemplateProps) {
  const ref = useReveal<HTMLDivElement>();
  const wa = whatsappHref(data);
  return (
    <div ref={ref} className={`tpl-og ${fraunces.variable} ${karla.variable}`} style={brandVars(data)}>
      <style>{CSS}</style>
      <header className="og-head">
        <a href={`#${ID.top}`} className="og-logo" aria-label={data.name}>
          {data.logo.customSrc ? <LogoImg data={data} height={40} /> : <span aria-hidden="true">{data.logo.initials}</span>}
          {(!data.logo.customSrc || data.logo.showName) && data.name}
        </a>
        <nav aria-label="Secciones" className="og-nav">
          <a href={`#${ID.services}`} className="og-hide">Del horno</a>
          <a href={`#${ID.faq}`} className="og-hide">Preguntas</a>
          <a href={`#${ID.contact}`} className="og-btn og-btn-sm">{data.hero.navCta ?? "Pedir"}</a>
        </nav>
      </header>

      <main>
        <section id={ID.top} className="og-hero">
          <div className="og-hero-text">
            {data.isDemo && <p className="og-demo">Demo · textos de ejemplo</p>}
            <p className="og-eyebrow" data-reveal>{data.hero.eyebrow}</p>
            <h1 data-reveal>{data.hero.title}</h1>
            <p className="og-lead" data-reveal>{data.hero.subtitle}</p>
            <div className="og-actions" data-reveal>
              <a className="og-btn" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="og-ico" />{data.hero.primaryCta}</a>
              <a className="og-link" href={`#${ID.services}`}>{data.hero.secondaryCta}</a>
            </div>
          </div>
          {data.hero.image ? (
            <figure className="og-photo" data-reveal><Foto img={data.hero.image} w={1200} eager /></figure>
          ) : (
            <div className="og-stone" aria-hidden="true" data-reveal>
              <svg viewBox="0 0 400 400" role="presentation">
                <path d="M70 200c0-90 70-150 150-150s120 70 110 150-60 150-140 150S70 290 70 200Z" fill="var(--brand)" />
                <path d="M150 120c30-30 90-30 110 10M130 170c40-20 100-20 130 10M140 230c40 20 90 20 120-10" fill="none" stroke="#F8EFDF" strokeWidth="7" strokeLinecap="round" />
                <circle cx="310" cy="95" r="34" fill="var(--brand-2)" />
                <path d="M320 320c20-30 50-40 70-30-10 30-40 50-70 30Z" fill="var(--brand-2)" />
              </svg>
            </div>
          )}
        </section>

        <svg className="og-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0v30H0Z" /></svg>

        <section id={ID.value} className="og-sec og-sand">
          <h2 data-reveal>{data.valueProposition.title}</h2>
          <p className="og-intro" data-reveal>{data.valueProposition.intro}</p>
          <div className="og-pebbles">
            {data.valueProposition.points.map((p, i) => (
              <article key={p.title} className={`og-pebble og-p${i % 3}`} data-reveal><h3>{p.title}</h3><p>{p.text}</p></article>
            ))}
          </div>
        </section>

        {data.gallery && data.gallery.items.length > 0 && (
          <section id="galeria" className="og-sec">
            <h2 data-reveal>{data.gallery.title}</h2>
            <Galeria p="og" items={data.gallery.items} />
            {data.gallery.credit && <p className="og-credit">{data.gallery.credit}</p>}
          </section>
        )}

        <section id={ID.services} className="og-sec og-warm">
          <h2 data-reveal>{data.services.title}</h2>
          <p className="og-intro" data-reveal>{data.services.intro}</p>
          <ul className="og-list">
            {data.services.items.map((s) => (
              <li key={s.name} data-reveal>
                <h3>{s.name}</h3><p>{s.description}</p>
                {s.price && <span className="og-price">{s.price}</span>}
              </li>
            ))}
          </ul>
        </section>

        <Planes data={data} className="og-sec og-warm og-planes" />

        <section id={ID.proof} className="og-sec og-sage">
          <h2 data-reveal>{data.testimonials.title}</h2>
          <div className="og-quotes">
            {data.testimonials.items.map((t) => (
              <figure key={t.quote} data-reveal>
                <blockquote>{t.quote}</blockquote>
                <figcaption>{t.author}{t.detail ? ` · ${t.detail}` : ""}{t.isExample && <b className="og-tag">EJEMPLO</b>}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id={ID.faq} className="og-sec og-split">
          <h2 data-reveal>{data.faq.title}</h2>
          <div className="og-faq">
            {data.faq.items.map((f) => (
              <details key={f.question} data-reveal><summary>{f.question}</summary><p>{f.answer}</p></details>
            ))}
          </div>
        </section>

        <section id={ID.contact} className="og-sec og-contact">
          <div className="og-cbox" data-reveal>
            <h2>{data.contact.title}</h2>
            <p>{data.contact.text}</p>
            <a className="og-btn og-btn-light" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="og-ico" />Escribir por WhatsApp</a>
            <div className="og-info">
              <p><b>Dónde</b>{data.contact.address}</p>
              <p><b>Horario</b>{data.contact.hours.map((h) => <span key={h}>{h}<br /></span>)}</p>
              <p><b>Teléfono</b>{data.contact.phoneLabel}</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="og-foot">
        {data.logo.customSrc && <LogoImg data={data} height={32} />}<p>{data.name} · {data.city}</p><p>{data.footer.note}</p>
        <p className="og-soc">{data.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</p>
      </footer>
    </div>
  );
}

const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2'/><feColorMatrix values='0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const CSS = `
.tpl-og{--cream:#F8EFDF;--sand:#EEDFC4;--sage:#DCE3CF;--ink:#2B2218;--muted:#5A4B3A;background:var(--cream) ${GRAIN};color:var(--ink);font-family:var(--f-karla),system-ui,sans-serif;font-size:18px;line-height:1.65}
.tpl-og *{box-sizing:border-box}
:where(.tpl-og) a{color:inherit}
.tpl-og :focus-visible{outline:3px dashed var(--brand);outline-offset:4px;border-radius:10px}
.tpl-og h1,.tpl-og h2,.tpl-og h3{font-family:var(--f-fraunces),Georgia,serif;font-weight:600;margin:0;line-height:1.08;font-variation-settings:"SOFT" 100,"WONK" 1}
.og-head{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(18px,5vw,64px);position:sticky;top:0;z-index:5;background:var(--cream)}
.og-logo{display:flex;align-items:center;gap:12px;text-decoration:none;font-family:var(--f-fraunces),serif;font-weight:700;font-size:22px}
.og-logo span{width:42px;height:42px;background:var(--brand);color:var(--on-brand);border-radius:58% 42% 55% 45%/48% 56% 44% 52%;display:grid;place-items:center;font-size:15px}
.og-nav{display:flex;gap:22px;align-items:center}.og-nav a:not(.og-btn){text-decoration:none;min-height:44px;display:inline-flex;align-items:center;font-weight:700}
@media(max-width:560px){.og-hide{display:none!important}}
.og-btn{display:inline-flex;align-items:center;gap:10px;background:var(--brand);color:var(--on-brand);min-height:52px;padding:0 28px;border-radius:999px 999px 999px 24px;font-weight:700;font-size:17px;text-decoration:none!important;transition:border-radius .6s cubic-bezier(.3,1.2,.4,1),transform .5s cubic-bezier(.3,1.2,.4,1)}
.og-btn:hover{border-radius:24px 999px 999px 999px;transform:translateY(-2px) rotate(-1deg)}
.og-btn-sm{min-height:44px;padding:0 20px;font-size:15px}.og-btn-light{background:var(--cream);color:var(--ink)}
.og-ico{width:21px;height:21px}
.og-link{font-weight:700;text-decoration:underline wavy var(--brand);text-underline-offset:6px;text-decoration-thickness:1.5px;min-height:52px;display:inline-flex;align-items:center}
.og-hero{display:grid;grid-template-columns:1.25fr 1fr;gap:32px;align-items:center;max-width:1180px;margin:0 auto;padding:clamp(28px,6vw,80px) clamp(18px,5vw,64px) clamp(32px,5vw,64px)}
@media(max-width:820px){.og-hero{grid-template-columns:1fr}.og-stone{max-width:320px}}
.og-demo{display:inline-block;margin:0 0 14px;padding:4px 14px;border:1.5px dashed var(--brand);border-radius:999px;font-size:13px;color:var(--brand);font-weight:700}
.og-eyebrow{color:var(--brand);font-weight:700;margin:0 0 14px;letter-spacing:.04em}
.og-hero h1{font-size:clamp(40px,6.8vw,84px);letter-spacing:-.02em}
.og-lead{font-size:clamp(18px,2.2vw,22px);color:var(--muted);max-width:46ch;margin:22px 0 30px}
.og-actions{display:flex;gap:24px;flex-wrap:wrap;align-items:center}
.og-stone svg{width:100%;height:auto;animation:og-sway 9s ease-in-out infinite;transform-origin:50% 60%}
@keyframes og-sway{50%{transform:rotate(2.5deg) translateY(-6px)}}
.og-wave{display:block;width:100%;height:50px;fill:var(--sand);margin-bottom:-1px}
.og-sec{padding:clamp(48px,8vw,100px) clamp(18px,5vw,64px);max-width:1180px;margin:0 auto}
.og-sand,.og-sage{max-width:none}.og-sand>*,.og-sage>*{max-width:1052px;margin-left:auto;margin-right:auto}
.og-sand{background:var(--sand) ${GRAIN}}.og-sage{background:var(--sage) ${GRAIN}}
.og-sec h2{font-size:clamp(32px,5vw,58px)}.og-intro{color:var(--muted);max-width:50ch;margin:12px 0 0}
.og-pebbles{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));margin-top:40px!important}
.og-pebble{background:var(--cream);padding:34px 30px;box-shadow:0 2px 0 color-mix(in srgb,var(--ink) 12%,transparent)}
.og-p0{border-radius:60% 40% 55% 45%/50% 50% 50% 50%;border-radius:42px 90px 42px 70px}.og-p1{border-radius:90px 42px 70px 42px}.og-p2{border-radius:42px 70px 90px 42px}
.og-pebble h3{font-size:26px;margin-bottom:8px}.og-pebble p{margin:0;color:var(--muted)}
.og-list{list-style:none;padding:0;margin-top:40px!important;display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.og-list li{border:2px solid var(--ink);border-radius:30px 12px 30px 12px;padding:26px;background:var(--card,#FFF9EE);transition:transform .5s cubic-bezier(.3,1.2,.4,1)}
.og-list li:hover{transform:rotate(-1deg) translateY(-4px)}
.og-list h3{font-size:25px;margin-bottom:6px}.og-list p{margin:0 0 12px;color:var(--muted)}
.og-price{font-weight:700;color:var(--brand);font-size:15px}
.og-quotes{display:grid;gap:30px;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));margin-top:36px!important}
.og-quotes figure{margin:0;background:var(--cream);padding:30px;border-radius:70px 30px 70px 30px}
.og-quotes blockquote{margin:0;font-family:var(--f-fraunces),serif;font-style:italic;font-size:23px;line-height:1.3}
.og-quotes figcaption{margin-top:14px;font-size:15px;color:var(--muted);display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.og-tag{border:1.5px dashed var(--brand);color:var(--brand);border-radius:999px;font-size:11px;letter-spacing:.1em;padding:1px 10px}
.og-faq{margin-top:32px!important}.og-faq details{border-bottom:2px dashed color-mix(in srgb,var(--ink) 30%,transparent)}
.og-faq summary{cursor:pointer;min-height:62px;display:flex;align-items:center;justify-content:space-between;font-family:var(--f-fraunces),serif;font-weight:600;font-size:22px;list-style:none;gap:14px}
.og-faq summary::-webkit-details-marker{display:none}.og-faq summary::after{content:"✿";color:var(--brand);transition:transform .6s cubic-bezier(.3,1.2,.4,1)}
.og-faq details[open] summary::after{transform:rotate(135deg)}.og-faq p{margin:0 0 20px;color:var(--muted);max-width:58ch}
.og-cbox{background:var(--brand);color:var(--on-brand);border-radius:80px 36px 80px 36px;padding:clamp(28px,5vw,60px)}
.og-cbox h2{font-size:clamp(34px,5.5vw,64px)}.og-cbox>p{margin:14px 0 26px;max-width:44ch;font-size:20px}
.og-info{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin-top:36px;padding-top:24px;border-top:2px dashed rgba(255,255,255,.5)}
.og-info p{margin:0}.og-info b{display:block;font-family:var(--f-fraunces),serif;font-size:18px;margin-bottom:2px}
.og-foot{padding:36px clamp(18px,5vw,64px);color:var(--muted);font-size:15px;display:grid;gap:6px}
.og-foot p{margin:0}.og-soc{display:flex;gap:18px;flex-wrap:wrap;font-weight:700}.og-soc a{min-height:44px;display:inline-flex;align-items:center}
.tpl-og [data-reveal]{opacity:0;transform:translateY(24px) rotate(-.6deg);transition:opacity .9s ease,transform 1.1s cubic-bezier(.3,1.2,.4,1)}
.tpl-og [data-reveal][data-visible="true"]{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.tpl-og [data-reveal]{opacity:1;transform:none;transition:none}.og-stone svg{animation:none}.og-btn,.og-list li{transition:none}}
/* Escritorio: todo el ancho, fondos de borde a borde y foto orgánica que llena la columna. */
.tpl-og{--gut:max(clamp(18px,5vw,64px),calc((100% - 1240px)/2))}
.og-head,.og-foot{padding-left:var(--gut);padding-right:var(--gut)}
.og-hero{max-width:none;margin:0;padding:clamp(28px,6vw,80px) var(--gut) clamp(32px,5vw,64px)}
.og-sec,.og-sand,.og-sage{max-width:none;margin:0;padding-left:var(--gut);padding-right:var(--gut)}
.og-sand>*,.og-sage>*{max-width:none;margin-left:0;margin-right:0}
.og-warm{background:var(--warm,#FBF4E6) ${GRAIN}}
.og-photo{margin:0;aspect-ratio:1;width:100%;max-width:520px;justify-self:center;overflow:hidden;border-radius:58% 42% 55% 45%/48% 56% 44% 52%;border:6px solid var(--brand);background:var(--sand)}
.og-photo img{width:100%;height:100%;object-fit:cover;display:block}
.og-gal{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin-top:36px}
.og-gal figure{margin:0;aspect-ratio:1;overflow:hidden;background:var(--sand)}
.og-gal figure:nth-child(1){border-radius:60px 24px 60px 24px}.og-gal figure:nth-child(2){border-radius:24px 60px 24px 60px}
.og-gal figure:nth-child(3){border-radius:24px 60px 24px 60px}.og-gal figure:nth-child(4){border-radius:60px 24px 60px 24px}
.og-gal img{width:100%;height:100%;object-fit:cover;display:block;transition:transform 1.2s cubic-bezier(.3,1.2,.4,1)}
.og-gal figure:hover img{transform:scale(1.05)}
.og-credit{margin:14px 0 0;font-size:14px;color:var(--muted)}
@media(min-width:900px){
  .og-hero{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(32px,5vw,80px)}
  .og-photo{max-width:none;aspect-ratio:5/4;border-radius:120px 40px 120px 40px}
  .og-gal{grid-template-columns:repeat(4,1fr);gap:20px}
  .og-gal figure:nth-child(even){transform:translateY(28px)}
  .og-split{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr);gap:clamp(32px,6vw,96px);align-items:start}
  .og-split h2{position:sticky;top:96px}
  .og-split .og-faq{margin-top:0!important}
  .og-quotes{grid-template-columns:repeat(auto-fit,minmax(420px,1fr))}
  .og-cbox{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);column-gap:clamp(32px,6vw,96px);align-items:center}
  .og-cbox>h2,.og-cbox>p,.og-cbox>a{grid-column:1}
  .og-cbox>.og-info{grid-column:2;grid-row:1/4;grid-template-columns:1fr;margin-top:0;padding-top:0;border-top:0;border-left:2px dashed rgba(255,255,255,.5);padding-left:clamp(24px,4vw,56px)}
  .og-cbox>a{justify-self:start}
}
/* Planes */
.og-planes{--pl-bg:var(--card,#FFF9EE);--pl-line:var(--ink);--pl-bw:2px;--pl-r:30px;--pl-br:999px 999px 999px 24px;--pl-muted:var(--muted);--pl-num:var(--f-fraunces),Georgia,serif;--pl-btn:var(--cream);--pl-onbtn:var(--ink)}.og-planes .tpl-pl:first-child{border-radius:60px 24px 24px 24px}.og-planes .tpl-pl:last-child{border-radius:24px 60px 24px 24px}
`;
