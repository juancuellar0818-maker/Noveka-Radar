"use client";

import type { ReactNode } from "react";
import type { TemplateProps } from "../types";
import { brandVars, whatsappHref, SECTION_IDS as ID } from "../comun/utils";
import { useReveal } from "../comun/useReveal";
import { WhatsAppIcon } from "../comun/WhatsAppIcon";
import { Foto, Galeria } from "../comun/Foto";
import { cormorant, manrope } from "../fonts";
import { Planes } from "../comun/Planes";
import { LogoImg } from "../comun/LogoImg";

/** Pone en cursiva serif las dos últimas palabras de un título (el sello del estilo). */
function accent(title: string): ReactNode {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return <em>{title}</em>;
  const n = words.length === 2 ? 1 : 2;
  return (
    <>
      {words.slice(0, -n).join(" ")} <em>{words.slice(-n).join(" ")}</em>
    </>
  );
}

/**
 * Estilo 6 · Liquid glass / elegante.
 * Mezcla el oscuro premium (serif de alto contraste, acento champaña, sobriedad)
 * con la identidad Noveka Liquid Glass (fondos azul noche, aurora zafiro,
 * paneles de vidrio con blur de 20 px y bordes translúcidos de 1 px).
 */
export function LiquidGlass({ data }: TemplateProps) {
  const ref = useReveal<HTMLDivElement>();
  const wa = whatsappHref(data);
  const marquee = data.services.items.map((s) => s.name);
  return (
    <div ref={ref} className={`tpl-lg ${cormorant.variable} ${manrope.variable}`} style={brandVars(data)}>
      <style>{CSS}</style>
      <div className="lg-sky" aria-hidden="true">
        <i className="lg-orb lg-orb-a" />
        <i className="lg-orb lg-orb-b" />
        <i className="lg-orb lg-orb-c" />
      </div>

      <header className="lg-head">
        <div className="lg-bar">
          <a href={`#${ID.top}`} className="lg-logo">
            {data.logo.customSrc ? <LogoImg data={data} height={32} plate className="lg-logo-img" /> : <span aria-hidden="true">{data.logo.initials}</span>}
            {(!data.logo.customSrc || data.logo.showName) && <strong>{data.name}</strong>}
          </a>
          <nav aria-label="Secciones" className="lg-nav">
            <a href={`#${ID.value}`}>Nosotros</a>
            <a href={`#${ID.services}`}>Servicios</a>
            <a href={`#${ID.faq}`}>Preguntas</a>
            <a href={`#${ID.contact}`} className="lg-btn lg-btn-sm">{data.hero.navCta ?? "Reservar"}</a>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section id={ID.top} className="lg-hero">
          <div className="lg-hero-text">
            <p className="lg-eyebrow" data-reveal>
              <i aria-hidden="true" />
              {data.hero.eyebrow}
              {data.isDemo ? " · DEMO" : ""}
            </p>
            <h1 data-reveal>{accent(data.hero.title)}</h1>
            <p className="lg-lead" data-reveal>{data.hero.subtitle}</p>
            <div className="lg-actions" data-reveal>
              <a className="lg-btn" href={wa} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="lg-ico" />
                {data.hero.primaryCta}
              </a>
              <a className="lg-ghost" href={`#${ID.services}`}>{data.hero.secondaryCta}</a>
            </div>
            <ul className="lg-facts" data-reveal>
              <li><b>Dónde</b>{data.contact.address.replace(/\s*\(.*\)$/, "")}</li>
              {data.contact.hours[0] && <li><b>Horario</b>{data.contact.hours[0]}</li>}
            </ul>
          </div>

          <div className="lg-visual" data-reveal>
            {data.hero.image ? (
              <figure className="lg-frame">
                <Foto img={data.hero.image} w={1400} eager />
              </figure>
            ) : (
              <div className="lg-frame lg-art" aria-hidden="true">
                <span className="lg-ring lg-ring-1" />
                <span className="lg-ring lg-ring-2" />
                <span className="lg-ring lg-ring-3" />
                <span className="lg-mono">{data.logo.initials}</span>
              </div>
            )}
            <div className="lg-chip lg-chip-a">
              <span className="lg-chip-ico" aria-hidden="true">{data.logo.initials}</span>
              <span><b>{data.name}</b>{data.category} · {data.city}</span>
            </div>
            <a className="lg-chip lg-chip-b" href={wa} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="lg-ico" />
              <span><b>Escríbenos</b>Respuesta por WhatsApp</span>
            </a>
          </div>
        </section>

        {/* Cinta de servicios */}
        {marquee.length > 0 && (
          <div className="lg-strip" aria-hidden="true">
            <div className="lg-strip-track">
              {[0, 1].map((k) => (
                <span key={k}>
                  {marquee.map((m) => (
                    <span key={m + k}>{m}<i>✦</i></span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Propuesta de valor: bento */}
        <section id={ID.value} className="lg-sec">
          <div className="lg-sec-head">
            <h2 data-reveal>{accent(data.valueProposition.title)}</h2>
            <p className="lg-intro" data-reveal>{data.valueProposition.intro}</p>
          </div>
          <div className="lg-bento">
            {data.valueProposition.points.map((p, i) => (
              <article key={p.title} className="lg-glass lg-card" data-reveal>
                <span className="lg-n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Galería */}
        {data.gallery && data.gallery.items.length > 0 && (
          <section id="galeria" className="lg-sec">
            <div className="lg-sec-head">
              <h2 data-reveal>{accent(data.gallery.title)}</h2>
            </div>
            <Galeria p="lg" items={data.gallery.items} />
            {data.gallery.credit && <p className="lg-credit">{data.gallery.credit}</p>}
          </section>
        )}

        {/* Servicios */}
        <section id={ID.services} className="lg-sec lg-split">
          <div className="lg-split-aside">
            <h2 data-reveal>{accent(data.services.title)}</h2>
            <p className="lg-intro" data-reveal>{data.services.intro}</p>
            <a className="lg-ghost lg-aside-cta" href={wa} target="_blank" rel="noopener noreferrer" data-reveal>
              Preguntar por WhatsApp
            </a>
          </div>
          <ul className="lg-services">
            {data.services.items.map((s) => (
              <li key={s.name} className="lg-glass" data-reveal>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                </div>
                {s.price && <span className="lg-price">{s.price}</span>}
              </li>
            ))}
          </ul>
        </section>

        <Planes data={data} className="lg-sec lg-planes" />

        {/* Opiniones */}
        <section id={ID.proof} className="lg-sec">
          <div className="lg-sec-head">
            <h2 data-reveal>{accent(data.testimonials.title)}</h2>
          </div>
          <div className="lg-quotes">
            {data.testimonials.items.map((t) => (
              <figure key={t.quote} className="lg-glass" data-reveal>
                <span className="lg-qmark" aria-hidden="true">“</span>
                <blockquote>{t.quote}</blockquote>
                <figcaption>
                  <span>{t.author}{t.detail ? ` · ${t.detail}` : ""}</span>
                  {t.isExample && <b className="lg-tag">EJEMPLO</b>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Preguntas */}
        <section id={ID.faq} className="lg-sec lg-split">
          <div className="lg-split-aside">
            <h2 data-reveal>{accent(data.faq.title)}</h2>
          </div>
          <div className="lg-faq">
            {data.faq.items.map((f) => (
              <details key={f.question} className="lg-glass" data-reveal>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Contacto */}
        <section id={ID.contact} className="lg-sec">
          <div className="lg-contact lg-glass">
            <i className="lg-contact-glow" aria-hidden="true" />
            <div className="lg-contact-main">
              <h2 data-reveal>{accent(data.contact.title)}</h2>
              <p className="lg-intro" data-reveal>{data.contact.text}</p>
              <a className="lg-btn" href={wa} target="_blank" rel="noopener noreferrer" data-reveal>
                <WhatsAppIcon className="lg-ico" />
                Escribir por WhatsApp
              </a>
            </div>
            <div className="lg-info" data-reveal>
              <p><b>Dirección</b>{data.contact.address}</p>
              <p><b>Horario</b>{data.contact.hours.map((h) => <span key={h}>{h}</span>)}</p>
              <p><b>Teléfono</b>{data.contact.phoneLabel}</p>
              {data.contact.email && <p><b>Correo</b>{data.contact.email}</p>}
            </div>
          </div>
        </section>
      </main>

      <footer className="lg-foot">
        <p className="lg-foot-brand">{data.logo.customSrc ? <LogoImg data={data} height={28} plate /> : <span aria-hidden="true">{data.logo.initials}</span>}© {data.name} · {data.city}</p>
        <p>{data.footer.note}</p>
        <p className="lg-soc">
          {data.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
          ))}
        </p>
      </footer>
    </div>
  );
}

const CSS = `
.tpl-lg{--bg:#05070B;--bg2:#0B0F17;--ink:#F8FAFC;--muted:#94A3B8;--s1:#1D4ED8;--s2:#3B82F6;--s3:#60A5FA;--line:rgba(255,255,255,.10);--glass:rgba(255,255,255,.045);--glass-hi:rgba(255,255,255,.08);--ease:cubic-bezier(.16,1,.3,1);--gut:max(clamp(18px,5vw,64px),calc((100% - 1280px)/2));--r:24px;--accent:color-mix(in srgb,var(--brand) 62%,#F8FAFC);
  position:relative;isolation:isolate;overflow:clip;background:var(--bg);color:var(--ink);font-family:var(--f-manrope),system-ui,sans-serif;font-size:16.5px;line-height:1.65;-webkit-font-smoothing:antialiased}
.tpl-lg *{box-sizing:border-box}
:where(.tpl-lg) a{color:inherit}
.tpl-lg :focus-visible{outline:2px solid var(--s3);outline-offset:3px;border-radius:12px}
.tpl-lg h1,.tpl-lg h2,.tpl-lg h3{margin:0;font-weight:600;letter-spacing:-.025em;line-height:1.05}
.tpl-lg em{font-family:var(--f-corm),Georgia,serif;font-style:italic;font-weight:500;letter-spacing:-.01em;background:linear-gradient(100deg,var(--accent) 15%,color-mix(in srgb,var(--brand) 30%,#F8FAFC) 85%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.06em}

/* Cielo: aurora zafiro + acento de marca */
.lg-sky{position:absolute;inset:0 0 auto 0;height:min(1200px,140vh);z-index:-1;pointer-events:none;overflow:hidden}
.lg-orb{position:absolute;border-radius:50%;filter:blur(80px);opacity:.55}
.lg-orb-a{width:60vw;max-width:820px;aspect-ratio:1;left:-18vw;top:-22vw;background:radial-gradient(closest-side,color-mix(in srgb,var(--s1) 75%,transparent),transparent)}
.lg-orb-b{width:46vw;max-width:640px;aspect-ratio:1;right:-12vw;top:4vw;background:radial-gradient(closest-side,color-mix(in srgb,var(--s2) 45%,transparent),transparent)}
.lg-orb-c{width:34vw;max-width:460px;aspect-ratio:1;right:18vw;top:30vw;background:radial-gradient(closest-side,color-mix(in srgb,var(--brand) 40%,transparent),transparent);opacity:.4}
.lg-sky::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 60%,var(--bg))}

/* Vidrio */
.lg-glass{background:linear-gradient(160deg,var(--glass-hi),var(--glass) 40%,rgba(255,255,255,.02));border:1px solid var(--line);border-radius:var(--r);-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%);box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 24px 60px -30px rgba(0,0,0,.8)}

/* Encabezado flotante */
.lg-head{position:sticky;top:0;z-index:20;padding:12px var(--gut) 0}
.lg-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 8px 8px 14px;border-radius:999px;background:rgba(11,15,23,.55);border:1px solid var(--line);-webkit-backdrop-filter:blur(20px) saturate(150%);backdrop-filter:blur(20px) saturate(150%);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 14px 40px -18px rgba(0,0,0,.9)}
.lg-logo{display:flex;align-items:center;gap:10px;min-width:0;text-decoration:none;font-weight:700;font-size:16px;letter-spacing:-.01em;min-height:44px}
.lg-logo span{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-family:var(--f-corm),serif;font-style:italic;font-size:16px;color:var(--accent);border:1px solid color-mix(in srgb,var(--brand) 55%,transparent);background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.16),rgba(255,255,255,.02))}
.lg-logo strong{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lg-logo span{flex:none}
.lg-nav{flex:none;display:flex;align-items:center;gap:4px;font-size:14px}
.lg-nav a:not(.lg-btn){display:none;text-decoration:none;color:var(--muted);min-height:44px;align-items:center;padding:0 14px;border-radius:999px;transition:color .4s var(--ease),background-color .4s var(--ease)}
.lg-nav a:not(.lg-btn):hover{color:var(--ink);background:rgba(255,255,255,.06)}
@media(min-width:760px){.lg-nav a:not(.lg-btn){display:inline-flex}}

/* Botones */
.lg-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 26px;border-radius:999px;background:var(--brand);color:var(--on-brand);font-weight:700;font-size:15px;text-decoration:none!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 10px 30px -12px color-mix(in srgb,var(--brand) 80%,transparent),0 0 0 1px color-mix(in srgb,var(--brand) 60%,transparent);transition:transform .5s var(--ease),box-shadow .5s var(--ease)}
.lg-btn:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 18px 44px -14px color-mix(in srgb,var(--brand) 90%,transparent),0 0 0 1px var(--brand)}
.lg-btn-sm{min-height:44px;padding:0 18px;font-size:14px}
.lg-ico{width:20px;height:20px;flex:none}
.lg-ghost{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 24px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);text-decoration:none;font-weight:600;font-size:15px;transition:background-color .4s var(--ease),border-color .4s var(--ease)}
.lg-ghost:hover{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.28)}

/* Hero */
.lg-hero{display:grid;gap:40px;padding:clamp(40px,8vw,96px) var(--gut) clamp(40px,6vw,72px);align-items:center}
.lg-eyebrow{display:inline-flex;align-items:center;gap:10px;margin:0 0 22px;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:rgba(255,255,255,.04);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);font-size:12.5px;font-weight:600;letter-spacing:.04em;color:#CBD5E1}
.lg-eyebrow i{width:7px;height:7px;border-radius:50%;background:var(--brand);box-shadow:0 0 12px var(--brand)}
.lg-hero h1{font-size:clamp(42px,8.6vw,96px);max-width:13ch}
.lg-hero h1 em{font-size:1.08em;line-height:.9}
.lg-lead{color:var(--muted);font-size:clamp(16.5px,1.6vw,19px);max-width:52ch;margin:24px 0 34px}
.lg-actions{display:flex;flex-wrap:wrap;gap:12px}
.lg-actions>a{flex:1 1 auto}
@media(min-width:520px){.lg-actions>a{flex:0 0 auto}}
.lg-facts{list-style:none;margin:36px 0 0;padding:20px 0 0;border-top:1px solid var(--line);display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));font-size:14px;color:#CBD5E1}
.lg-facts b{display:block;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);font-weight:600;margin-bottom:2px}

.lg-visual{position:relative;padding:0 0 28px}
.lg-frame{position:relative;margin:0;border-radius:32px;padding:10px;background:linear-gradient(160deg,rgba(255,255,255,.14),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 40px 90px -40px color-mix(in srgb,var(--s1) 60%,transparent);aspect-ratio:4/5;overflow:hidden}
.lg-frame img{width:100%;height:100%;object-fit:cover;display:block;border-radius:24px;filter:saturate(1.02) contrast(1.03)}
.lg-frame::after{content:"";position:absolute;inset:10px;border-radius:24px;background:linear-gradient(180deg,transparent 55%,rgba(5,7,11,.55));pointer-events:none}
.lg-art{display:grid;place-items:center;background:radial-gradient(120% 90% at 30% 15%,color-mix(in srgb,var(--s2) 35%,transparent),transparent 60%),radial-gradient(90% 70% at 85% 90%,color-mix(in srgb,var(--brand) 30%,transparent),transparent 60%),linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.03))}
.lg-art::after{display:none}
.lg-ring{position:absolute;border-radius:50%;border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}
.lg-ring-1{width:78%;aspect-ratio:1;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.10),rgba(255,255,255,.01) 60%);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
.lg-ring-2{width:54%;aspect-ratio:1;border-color:color-mix(in srgb,var(--brand) 45%,transparent)}
.lg-ring-3{width:30%;aspect-ratio:1;background:radial-gradient(circle,color-mix(in srgb,var(--s3) 35%,transparent),transparent 70%);border:0;filter:blur(6px)}
.lg-mono{position:relative;font-family:var(--f-corm),serif;font-style:italic;font-weight:500;font-size:clamp(96px,16vw,190px);line-height:1;letter-spacing:-.03em;background:linear-gradient(140deg,#F8FAFC 20%,var(--brand) 60%,var(--s3));-webkit-background-clip:text;background-clip:text;color:transparent}
.lg-chip{position:absolute;display:flex;align-items:center;gap:10px;padding:10px 16px 10px 10px;border-radius:18px;background:rgba(11,15,23,.6);border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(20px) saturate(150%);backdrop-filter:blur(20px) saturate(150%);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 18px 40px -18px rgba(0,0,0,.9);font-size:12.5px;color:var(--muted);line-height:1.35;text-decoration:none;max-width:calc(100% - 24px)}
.lg-chip b{display:block;color:var(--ink);font-size:14px;font-weight:700}
.lg-chip-ico{width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;font-family:var(--f-corm),serif;font-style:italic;font-size:18px;color:var(--on-brand);background:var(--brand)}
.lg-chip-a{left:12px;bottom:0}
.lg-chip-b{right:12px;top:18px;min-height:44px}
.lg-chip-b .lg-ico{width:38px;height:38px;padding:9px;border-radius:12px;background:rgba(37,211,102,.16);color:#4ADE80}
@media(max-width:420px){.lg-chip-b span{display:none}.lg-chip-b{padding:6px}}

/* Cinta */
.lg-strip{border-block:1px solid var(--line);background:rgba(255,255,255,.025);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);overflow:hidden;padding:16px 0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.lg-strip-track{display:flex;width:max-content;animation:lg-marquee 38s linear infinite}
.lg-strip-track>span{display:flex}
.lg-strip-track>span>span{display:inline-flex;align-items:center;gap:28px;padding-right:28px;font-family:var(--f-corm),serif;font-style:italic;font-size:clamp(22px,2.6vw,32px);color:#CBD5E1;white-space:nowrap}
.lg-strip i{font-style:normal;font-size:14px;color:var(--accent)}
@keyframes lg-marquee{to{transform:translateX(-50%)}}

/* Secciones */
.lg-sec{padding:clamp(56px,9vw,120px) var(--gut) 0}
.lg-sec-head{display:grid;gap:14px;margin-bottom:clamp(28px,4vw,48px)}
.lg-sec h2{font-size:clamp(34px,5.4vw,68px);max-width:18ch}
.lg-intro{color:var(--muted);max-width:56ch;margin:0;font-size:clamp(16px,1.4vw,18px)}
@media(min-width:900px){.lg-sec-head{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:end;gap:48px}.lg-sec-head .lg-intro{justify-self:end}}

/* Bento */
.lg-bento{display:grid;gap:14px;grid-template-columns:1fr}
.lg-card{padding:28px 26px;min-height:200px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;transition:transform .6s var(--ease),border-color .6s var(--ease)}
.lg-card:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.2)}
.lg-n{font-family:var(--f-corm),serif;font-style:italic;font-size:28px;color:var(--accent);margin-bottom:auto}
.lg-card h3{font-size:22px}
.lg-card p{margin:0;color:var(--muted)}
@media(min-width:640px){.lg-bento{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){
  .lg-bento{grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(230px,auto)}
  .lg-card:first-child{grid-column:span 2;grid-row:span 2;background:radial-gradient(120% 100% at 0% 0%,color-mix(in srgb,var(--s1) 35%,transparent),transparent 60%),linear-gradient(160deg,var(--glass-hi),var(--glass))}
  .lg-card:first-child h3{font-size:clamp(30px,3vw,44px)}
  .lg-card:first-child .lg-n{font-size:56px}
  .lg-card:first-child p{font-size:18px;max-width:36ch}
  /* Sin huecos: 2, 3, 4 o 5 tarjetas llenan la cuadrícula completa */
  .lg-bento:has(> :nth-child(4):last-child) > :nth-child(2){grid-column:span 2}
  .lg-bento:has(> :nth-child(3):last-child) > :first-child{grid-row:span 1}
  .lg-bento:has(> :nth-child(2):last-child) > *{grid-column:span 2;grid-row:span 1}
}

/* Galería */
.lg-gal{display:grid;gap:12px;grid-template-columns:repeat(2,1fr);grid-auto-rows:clamp(150px,40vw,260px)}
.lg-gal figure{margin:0;overflow:hidden;border-radius:20px;border:1px solid var(--line);padding:6px;background:rgba(255,255,255,.04)}
.lg-gal figure:first-child{grid-column:span 2}
.lg-gal img{width:100%;height:100%;object-fit:cover;display:block;border-radius:15px;transition:transform 1.4s var(--ease)}
.lg-gal figure:hover img{transform:scale(1.04)}
@media(min-width:900px){.lg-gal{grid-template-columns:repeat(4,1fr);grid-auto-rows:240px;gap:16px}.lg-gal figure:first-child{grid-row:span 2}.lg-gal figure:nth-child(4){grid-column:span 2}}
.lg-credit{margin:16px 0 0;font-size:12px;letter-spacing:.08em;color:var(--muted)}

/* Servicios y preguntas: columna fija + lista */
.lg-split{display:grid;gap:28px}
.lg-split-aside{display:grid;gap:14px;align-content:start}
.lg-aside-cta{justify-self:start;margin-top:10px}
.lg-services{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.lg-services li{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:14px;padding:22px 22px;border-radius:20px;transition:border-color .5s var(--ease),background-color .5s var(--ease)}
.lg-services li:hover{border-color:color-mix(in srgb,var(--brand) 45%,transparent)}
.lg-services h3{font-size:19px;letter-spacing:-.01em}
.lg-services p{margin:4px 0 0;color:var(--muted);font-size:15px}
.lg-price{flex:none;padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:600;color:var(--accent);border:1px solid color-mix(in srgb,var(--brand) 40%,transparent);background:color-mix(in srgb,var(--brand) 10%,transparent);white-space:nowrap}
@media(max-width:560px){.lg-price{white-space:normal}}
@media(min-width:900px){
  .lg-split{grid-template-columns:minmax(0,.85fr) minmax(0,1.5fr);gap:clamp(40px,6vw,96px);align-items:start}
  .lg-split-aside{position:sticky;top:110px}
  .lg-services{grid-template-columns:repeat(2,1fr)}
}

/* Opiniones */
.lg-quotes{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.lg-quotes figure{margin:0;padding:28px 26px;display:flex;flex-direction:column;gap:14px;position:relative}
.lg-qmark{font-family:var(--f-corm),serif;font-size:84px;line-height:.6;height:34px;color:var(--accent);opacity:.9}
.lg-quotes blockquote{margin:0;font-family:var(--f-corm),serif;font-size:clamp(23px,2.2vw,28px);line-height:1.25;font-style:italic;color:var(--ink)}
.lg-quotes figcaption{margin-top:auto;padding-top:14px;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:13.5px;color:var(--muted)}
.lg-tag{font-size:10px;letter-spacing:.18em;padding:3px 9px;border-radius:999px;border:1px solid color-mix(in srgb,var(--brand) 50%,transparent);color:var(--accent)}

/* Preguntas */
.lg-faq{display:grid;gap:10px}
.lg-faq details{border-radius:18px;padding:0 20px;transition:border-color .4s var(--ease)}
.lg-faq details[open]{border-color:rgba(255,255,255,.2)}
.lg-faq summary{cursor:pointer;min-height:64px;display:flex;align-items:center;justify-content:space-between;gap:16px;font-weight:600;font-size:17px;list-style:none}
.lg-faq summary::-webkit-details-marker{display:none}
.lg-faq summary::after{content:"";flex:none;width:30px;height:30px;border-radius:50%;border:1px solid var(--line);background:linear-gradient(var(--brand),var(--brand)) center/12px 2px no-repeat,linear-gradient(var(--brand),var(--brand)) center/2px 12px no-repeat,rgba(255,255,255,.04);transition:transform .5s var(--ease)}
.lg-faq details[open] summary::after{transform:rotate(45deg)}
.lg-faq p{margin:0 0 22px;color:var(--muted);max-width:62ch}

/* Contacto */
.lg-contact{position:relative;overflow:hidden;border-radius:36px;padding:clamp(28px,5vw,64px);display:grid;gap:36px}
.lg-contact-glow{position:absolute;inset:auto -20% -60% auto;width:80%;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--s1) 55%,transparent),transparent);filter:blur(40px);pointer-events:none}
.lg-contact-main{position:relative;display:grid;gap:18px;justify-items:start}
.lg-contact h2{font-size:clamp(36px,5.6vw,72px)}
.lg-info{position:relative;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.lg-info p{margin:0;padding:16px 18px;border-radius:18px;background:rgba(5,7,11,.35);border:1px solid var(--line);color:#CBD5E1;font-size:14.5px;display:grid;gap:2px}
.lg-info b{color:var(--accent);font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;margin-bottom:4px}
@media(min-width:900px){.lg-contact{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center}.lg-info{grid-template-columns:1fr 1fr}}

/* Pie */
.lg-foot{margin-top:clamp(56px,8vw,100px);padding:32px var(--gut) 40px;border-top:1px solid var(--line);display:grid;gap:8px;color:var(--muted);font-size:14px}
.lg-foot p{margin:0}
.lg-foot-brand{display:flex;align-items:center;gap:10px;color:var(--ink);font-weight:600}
.lg-foot-brand span{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--line);font-family:var(--f-corm),serif;font-style:italic;color:var(--accent)}
.lg-soc{display:flex;gap:6px 18px;flex-wrap:wrap}
.lg-soc a{min-height:44px;display:inline-flex;align-items:center;text-decoration:none}
.lg-soc a:hover{color:var(--ink)}
@media(min-width:900px){.lg-foot{grid-template-columns:auto 1fr auto;align-items:center;gap:32px}}

/* Hero de escritorio: dos columnas a todo el ancho */
@media(min-width:900px){
  .lg-hero{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(40px,6vw,96px);min-height:min(820px,calc(100vh - 80px))}
  .lg-hero h1{font-size:clamp(52px,6.2vw,104px)}
  .lg-visual{padding:0 0 32px 32px}
  .lg-frame{aspect-ratio:auto;height:min(640px,72vh)}
  .lg-chip-a{left:0;bottom:0}
  .lg-chip-b{right:-12px;top:36px}
}

/* Aparición */
.tpl-lg [data-reveal]{opacity:0;transform:translateY(18px) scale(.985);transition:opacity 1s var(--ease),transform 1s var(--ease)}
.tpl-lg [data-reveal][data-visible="true"]{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){
  .tpl-lg [data-reveal]{opacity:1;transform:none;transition:none}
  .lg-strip-track{animation:none}
  .lg-btn,.lg-card,.lg-gal img{transition:none}
}
/* Planes */
.lg-planes{--pl-bg:linear-gradient(160deg,var(--glass-hi),var(--glass));--pl-line:var(--line);--pl-r:26px;--pl-muted:var(--muted);--pl-tick:var(--accent);--pl-tag:var(--ink);--pl-ontag:var(--bg);--pl-btn:var(--bg);--pl-onbtn:var(--ink)}
`;
