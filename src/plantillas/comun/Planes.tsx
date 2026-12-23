import type { BusinessData } from "../types";
import { WhatsAppIcon } from "./WhatsAppIcon";

function cop(n: number): string {
  return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function hrefPlan(data: BusinessData, plan: string): string {
  const phone = data.contact.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(`Hola ${data.name}, me interesa ${plan}.`)}`;
}

/**
 * Tabla de planes de un negocio (opcional: solo se dibuja si `data.plans` existe).
 * El más completo va primero, el recomendado al centro y más grande, y el precio total
 * siempre acompaña al valor por día. Cada estilo le da su forma con las variables --pl-*.
 */
export function Planes({ data, className }: { data: BusinessData; className: string }) {
  const plans = data.plans;
  if (!plans || plans.items.length === 0) return null;
  return (
    <section id="planes" className={`${className} tpl-planes`}>
      <style>{CSS}</style>
      <h2 data-reveal>{plans.title}</h2>
      <p className="tpl-pl-intro" data-reveal>{plans.intro}</p>
      <div className="tpl-pl-grid">
        {plans.items.map((p) => (
          <article key={p.name} className={p.featured ? "tpl-pl tpl-pl-top" : "tpl-pl"}>
            {p.featured && <p className="tpl-pl-tag">{plans.featuredLabel ?? "El que recomendamos"}</p>}
            <h3>{p.name}</h3>
            <p className="tpl-pl-desc">{p.description}</p>
            <p className="tpl-pl-price">
              <strong>{cop(p.price)}</strong> <span>{p.period}</span>
            </p>
            {p.unit && <p className="tpl-pl-unit">Son unos {cop(Math.round(p.price / p.unit.count / 100) * 100)} por {p.unit.name}</p>}
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <a href={hrefPlan(data, p.name)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="tpl-pl-ico" />{p.cta}
            </a>
          </article>
        ))}
      </div>
      {data.isDemo && <p className="tpl-pl-note">Planes y precios de ejemplo.</p>}
    </section>
  );
}

const CSS = `
.tpl-planes{--_bg:var(--pl-bg,transparent);--_line:var(--pl-line,currentColor);--_r:var(--pl-r,0px);--_mut:var(--pl-muted,inherit)}
.tpl-pl-intro{margin:14px 0 0;max-width:56ch;color:var(--_mut)}
.tpl-pl-grid{display:grid;gap:22px;margin-top:44px}
.tpl-pl{position:relative;display:flex;flex-direction:column;gap:12px;padding:28px 24px;background:var(--_bg);border:var(--pl-bw,1px) solid var(--_line);border-radius:var(--_r);box-shadow:var(--pl-shadow,none)}
.tpl-planes .tpl-pl h3{font-size:26px}
.tpl-planes .tpl-pl p{margin:0}
.tpl-planes .tpl-pl-desc{color:var(--_mut)}
.tpl-pl-price strong{display:block;font-family:var(--pl-num,inherit);font-weight:var(--pl-numw,600);font-variant-numeric:lining-nums;font-size:clamp(38px,3.6vw,48px);line-height:1.05;letter-spacing:-.03em}
.tpl-planes .tpl-pl-price{margin-top:10px}
.tpl-pl-price span{color:var(--_mut)}
.tpl-planes .tpl-pl-unit{font-weight:600}
.tpl-pl ul{list-style:none;margin:6px 0 10px;padding:0;display:grid;gap:9px}
.tpl-pl li{position:relative;padding-left:24px;line-height:1.4}
.tpl-pl li::before{content:"";position:absolute;left:3px;top:.32em;width:6px;height:11px;border:solid var(--pl-tick,var(--brand));border-width:0 2px 2px 0;transform:rotate(42deg)}
.tpl-pl>a{margin-top:auto;display:flex;align-items:center;justify-content:center;gap:10px;min-height:50px;padding:0 18px;text-decoration:none;font-weight:700;border:var(--pl-bw,1px) solid var(--_line);border-radius:var(--pl-br,999px);transition:background-color .3s,color .3s}
.tpl-pl>a:hover{background:var(--brand);color:var(--on-brand)}
.tpl-pl-ico{width:20px;height:20px;flex:none}
.tpl-pl-top{background:var(--pl-top,var(--brand));color:var(--pl-ontop,var(--on-brand));border-color:var(--pl-topline,var(--brand));padding-top:40px;--_mut:currentColor;--pl-tick:currentColor}
.tpl-pl-top>a,.tpl-pl-top>a:hover{background:var(--pl-btn,var(--on-brand));color:var(--pl-onbtn,var(--brand));border-color:transparent}
.tpl-pl-tag{position:absolute;top:-17px;left:24px;background:var(--pl-tag,var(--ink));color:var(--pl-ontag,#fff);font-size:14.5px;font-weight:700;line-height:34px;padding:0 14px;border-radius:min(var(--_r),10px)}
.tpl-pl-note{margin:26px 0 0;font-size:15px;color:var(--_mut)}
@media(max-width:899px){.tpl-pl-top{margin:12px 0}}
@media(min-width:900px){
  .tpl-pl-grid{grid-template-columns:minmax(0,1fr) minmax(0,1.12fr) minmax(0,1fr);gap:var(--pl-gap,18px);margin-top:76px}
  .tpl-pl-top{margin:-24px 0;padding:52px 32px 40px;z-index:1}
  .tpl-planes .tpl-pl-top h3{font-size:31px}
  .tpl-pl-top .tpl-pl-price strong{font-size:clamp(46px,4.6vw,60px)}
  .tpl-pl-tag{left:32px}
  .tpl-pl-note{margin-top:52px}
}
@media(prefers-reduced-motion:reduce){.tpl-pl>a{transition:none}}
`;
