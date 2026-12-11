/* Vía Legal · prototipo solo front end. Todo es simulado: no hay backend ni ubicación real. */
(() => {
'use strict';
const D = window.DATA, I = window.icon;
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- utilidades geo ---------- */
const R = 6371000, rad = (d) => d * Math.PI / 180;
function hav(a, b) { const dLat = rad(b[1] - a[1]), dLng = rad(b[0] - a[0]); const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function bearing(a, b) { const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1])); const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0])); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; }
function prep(coords) { const cum = [0]; for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + hav(coords[i - 1], coords[i])); return { coords, cum, total: cum[cum.length - 1] }; }
function along(r, d) { d = Math.max(0, Math.min(r.total, d)); let i = 1; while (i < r.cum.length - 1 && r.cum[i] < d) i++; const a = r.coords[i - 1], b = r.coords[i]; const seg = r.cum[i] - r.cum[i - 1] || 1; const t = (d - r.cum[i - 1]) / seg; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], i, brg: bearing(a, b) }; }
function remaining(r, d) { const { p, i } = along(r, d); return [p, ...r.coords.slice(i)]; }
const km = (m) => m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
const clock = (min) => new Date(Date.now() + min * 60000).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }).replace(/\s?a\.?\s?m\.?/i, ' a. m.').replace(/\s?p\.?\s?m\.?/i, ' p. m.');
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/* ---------- estado ---------- */
const S = { role: 'abogado', avail: false, mode: 'idle', admin: 'idle', timers: [], navRaf: 0, snap: 0, snaps: [200] };
const ME = D.lawyers.find((l) => l.me);
const ROUTE = prep(D.routeMe.coords), ROUTE_A = prep(D.routeAndres.coords);
const inc = D.incident;
function clearTimers() { S.timers.forEach(clearTimeout); S.timers.forEach(clearInterval); S.timers = []; cancelAnimationFrame(S.navRaf); }
const later = (ms, fn) => { const t = setTimeout(fn, ms); S.timers.push(t); return t; };

/* ---------- mapa ---------- */
let map = null, ready = false, booted = false;
const markers = {};
try {
  if (!window.maplibregl) throw new Error('sin MapLibre');
  const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw new Error('sin WebGL');
  map = new maplibregl.Map({
    container: 'map', style: window.NOVEKA_MAP_STYLE, center: ME.lngLat, zoom: 15.2, minZoom: 10, maxZoom: 19,
    attributionControl: false, pitchWithRotate: true, fadeDuration: 150,
  });
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap · OpenFreeMap' }), 'bottom-left');
  map.on('load', onMapLoad); window.__map = map;
  const collapse = () => { const a = document.querySelector('.maplibregl-ctrl-attrib'); if (a) { a.classList.remove('maplibregl-compact-show'); a.removeAttribute('open'); } };
  map.on('load', () => { setTimeout(collapse, 400); setTimeout(collapse, 2500); });
  map.on('rotate', () => { $('fabCmp').firstChild && ($('fabCmp').firstChild.style.transform = `rotate(${-map.getBearing()}deg)`); });
  map.on('error', (e) => console.warn('mapa:', e && e.error && e.error.message));
} catch (e) { $('map').classList.add('nomap'); console.warn('Mapa no disponible:', e.message); }

function onMapLoad() {
  ready = true;
  const empty = { type: 'FeatureCollection', features: [] };
  ['route', 'routeA', 'radius'].forEach((id) => map.addSource(id, { type: 'geojson', data: empty }));
  const before = 'road-name';
  map.addLayer({ id: 'radius-fill', type: 'fill', source: 'radius', paint: { 'fill-color': '#3B82F6', 'fill-opacity': 0.07 } }, before);
  map.addLayer({ id: 'radius-line', type: 'line', source: 'radius', paint: { 'line-color': '#60A5FA', 'line-opacity': 0.5, 'line-width': 1.5, 'line-dasharray': [3, 3] } }, before);
  for (const [id, src] of [['route', 'route'], ['routeA', 'routeA']]) {
    map.addLayer({ id: id + '-case', type: 'line', source: src, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0B2A6F', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 6, 18, 18] } });
    map.addLayer({ id: id + '-line', type: 'line', source: src, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#3B82F6', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 4, 18, 13] } });
    map.addLayer({ id: id + '-dash', type: 'line', source: src, layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'none' }, paint: { 'line-color': '#93C5FD', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 3, 18, 8], 'line-dasharray': [0.1, 2] } });
  }
  addMe();
  syncMap();
}
// cuando el mapa termina de cargar, dibuja lo que corresponda a la pantalla actual
function syncMap() {
  if (!booted) return;
  if (S.role === 'admin') { if (markers.me) markers.me.getElement().style.display = 'none'; addLawyers(); if (S.admin === 'idle') fit(D.lawyers.map((l) => l.lngLat), { maxZoom: 14 }); return; }
  if (S.mode === 'idle') { meState(S.avail ? '' : 'off'); map.jumpTo({ center: ME.lngLat, zoom: 15.4, padding: padding() }); }
  else if (S.mode === 'offer') { meState(''); addIncident(); setRoute('route', ROUTE.coords, true); addEta(along(ROUTE, ROUTE.total * 0.45).p, '7 min', km(D.routeMe.distance)); setTimeout(() => fit([...ROUTE.coords, inc.lngLat], { duration: 600 }), 150); }
  else if (S.mode === 'nav') { addIncident(); meState('nav'); }
  else { addIncident(); meState(''); markers.me && markers.me.setLngLat(inc.lngLat); map.jumpTo({ center: inc.lngLat, zoom: 17.4 }); }
}
const line = (coords) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords } });
function setRoute(id, coords, dashed) {
  if (!ready) return;
  map.getSource(id).setData(coords ? line(coords) : { type: 'FeatureCollection', features: [] });
  map.setLayoutProperty(id + '-dash', 'visibility', dashed ? 'visible' : 'none');
  map.setPaintProperty(id + '-line', 'line-opacity', dashed ? 0 : 1);
  map.setPaintProperty(id + '-case', 'line-opacity', dashed ? 0.0 : 1);
}
function circle(center, meters) {
  const pts = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * 2 * Math.PI; const dx = meters * Math.cos(a), dy = meters * Math.sin(a); pts.push([center[0] + dx / (111320 * Math.cos(rad(center[1]))), center[1] + dy / 110540]); }
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } };
}
function setRadius(c, m) { if (ready) map.getSource('radius').setData(c ? circle(c, m) : { type: 'FeatureCollection', features: [] }); }

function el(html, cls) { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; return d; }
function addMe() {
  const e = el(`<div class="acc"></div><div class="cone"></div><div class="dot"></div>
    <svg class="arrow" viewBox="0 0 34 34"><circle cx="17" cy="17" r="16" fill="#fff"/><circle cx="17" cy="17" r="13.5" fill="#3B82F6"/><path d="M17 7l7 17-7-4-7 4z" fill="#fff"/></svg>`, 'mk-me off');
  markers.me = new maplibregl.Marker({ element: e, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat(ME.lngLat).addTo(map);
  markers.me.getElement().querySelector('.cone').style.transform = 'rotate(200deg)';
}
// cambia clases propias sin borrar las que MapLibre usa para posicionar el marcador
function setCls(e, cls) { const keep = [...e.classList].filter((c) => c.startsWith('maplibregl')); e.className = [...keep, ...cls.split(' ').filter(Boolean)].join(' '); }
function meState(cls) { if (markers.me) setCls(markers.me.getElement(), 'mk-me ' + cls); }
function addIncident() {
  if (!ready || markers.inc) return;
  const e = el(`<div class="mk-inc-in"><div class="ring"></div><div class="halo"></div>
    <svg width="44" height="56" viewBox="0 0 44 56" style="position:relative"><path d="M22 2C11 2 3 10.4 3 21c0 13.6 16.2 29.6 17.6 31a2 2 0 0 0 2.8 0C24.8 50.6 41 34.6 41 21 41 10.4 33 2 22 2z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.5"/>
    <circle cx="22" cy="21" r="10" fill="#fff"/><g transform="translate(13 12) scale(.75)" fill="none" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${window.ICONS.car}</g></svg></div>`, 'mk-inc');
  markers.inc = new maplibregl.Marker({ element: e, anchor: 'bottom' }).setLngLat(inc.lngLat).addTo(map);
}
function rmMarker(k) { if (markers[k]) { markers[k].remove(); delete markers[k]; } }
function addEta(lngLat, text, sub) {
  rmMarker('eta'); if (!ready) return;
  markers.eta = new maplibregl.Marker({ element: el(`${text}<small>${sub || ''}</small>`, 'mk-eta'), anchor: 'bottom', offset: [0, -10] }).setLngLat(lngLat).addTo(map);
}
function addLawyers() {
  if (!ready) return;
  D.lawyers.forEach((l) => {
    if (markers['l_' + l.id]) return;
    const e = el(`<div class="av">${l.ini}</div><div class="nm">${l.name.split(' ')[0]}</div>`, 'mk-law ' + l.st);
    e.onclick = () => snack(`${l.name} · ${stLabel(l.st)}`, 'user');
    markers['l_' + l.id] = new maplibregl.Marker({ element: e, anchor: 'top', offset: [0, -19] }).setLngLat(l.lngLat).addTo(map);
  });
}
function lawCls(id, cls) { const m = markers['l_' + id]; if (!m) return; const l = D.lawyers.find((x) => x.id === id); setCls(m.getElement(), 'mk-law ' + l.st + (cls ? ' ' + cls : '')); }
function rmLawyers() { D.lawyers.forEach((l) => rmMarker('l_' + l.id)); }
const stLabel = (s) => ({ on: 'Disponible', busy: 'En servicio', off: 'Desconectado' }[s]);

function padding() { const v = Math.min(S.snaps[S.snap] || 200, innerHeight * 0.6); return { top: S.mode === 'nav' ? 170 : 140, bottom: v + 56, left: 48, right: 48 }; }
function fit(coords, opts = {}) {
  if (!ready) return; const b = coords.reduce((bb, c) => bb.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
  // MapLibre suma el padding del mapa al de fitBounds: se fija el del mapa y se deja un margen pequeño
  map.stop(); map.setPadding(padding());
  map.fitBounds(b, { padding: 24, duration: REDUCED ? 0 : 1200, maxZoom: 16.5, bearing: 0, pitch: 0, ...opts });
}

/* ---------- hoja inferior ---------- */
const sheet = $('sheet'), sbody = $('sbody');
function render(html, { snap = 0, extra = false } = {}) {
  sbody.innerHTML = html; sbody.scrollTop = 0;
  S.extra = extra;
  setTimeout(() => recalc(snap), 0);
}
function recalc(snap = S.snap, extra = S.extra) {
  {
    const H = sheet.offsetHeight, grab = $('grab').offsetHeight;
    const peekEl = sbody.querySelector('.peek');
    const peek = Math.round(grab + (peekEl ? peekEl.offsetHeight : 160) + 18);
    const contentH = grab + sbody.scrollHeight;
    const snaps = [Math.min(peek, H)];
    if (extra) { const half = Math.min(Math.round(innerHeight * (S.halfFrac || 0.58)), contentH); if (half > peek + 40) snaps.push(half); if (contentH > (snaps[snaps.length - 1] + 40)) snaps.push(Math.min(contentH, H)); }
    S.snaps = snaps; setSnap(Math.min(snap, snaps.length - 1));
  }
}
function setSnap(i, animateMap = true) {
  S.snap = i; const H = sheet.offsetHeight, v = S.snaps[i];
  sheet.style.setProperty('--sheetY', `${H - v}px`); sheet.style.transform = '';
  document.documentElement.style.setProperty('--vis', `${Math.min(v, innerHeight * 0.62)}px`);
  sheet.classList.toggle('full', i === S.snaps.length - 1 && S.snaps.length > 1);
  const hideFabs = v > innerHeight * 0.62; $('fabLoc').classList.toggle('hide', hideFabs); $('fabCmp').classList.toggle('hide', hideFabs || S.mode === 'nav');
  if (ready && animateMap && S.mode !== 'nav' && !map.isMoving()) map.easeTo({ padding: padding(), duration: 450 });
}
// arrastre
(() => {
  let y0 = 0, t0 = 0, base = 0, dragging = false, moved = false;
  sheet.addEventListener('pointerdown', (e) => {
    const inGrab = e.target.closest('#grab');
    if (!inGrab && (e.target.closest('button,a,input,.nodrag') || (sheet.classList.contains('full')))) return;
    dragging = true; moved = false; y0 = e.clientY; t0 = performance.now();
    base = sheet.offsetHeight - S.snaps[S.snap]; sheet.classList.add('drag'); sheet.setPointerCapture(e.pointerId);
  });
  sheet.addEventListener('pointermove', (e) => {
    if (!dragging) return; const dy = e.clientY - y0; if (Math.abs(dy) > 4) moved = true;
    const H = sheet.offsetHeight, minY = H - S.snaps[S.snaps.length - 1], maxY = H - S.snaps[0];
    let y = base + dy; if (y < minY) y = minY - (minY - y) * 0.25; if (y > maxY) y = maxY + (y - maxY) * 0.25;
    sheet.style.transform = `translateY(${y}px)`;
  });
  const end = (e) => {
    if (!dragging) return; dragging = false; sheet.classList.remove('drag');
    const dy = e.clientY - y0, v = dy / Math.max(1, performance.now() - t0);
    if (!moved) { if (e.target.closest('#grab') && S.snaps.length > 1) setSnap(S.snap === 0 ? 1 : 0); else setSnap(S.snap); return; }
    const H = sheet.offsetHeight, cur = H - (base + dy);
    let best = 0; S.snaps.forEach((s, i) => { if (Math.abs(s - cur) < Math.abs(S.snaps[best] - cur)) best = i; });
    if (Math.abs(v) > 0.5) best = v < 0 ? Math.min(S.snap + 1, S.snaps.length - 1) : Math.max(S.snap - 1, 0);
    setSnap(best);
  };
  sheet.addEventListener('pointerup', end); sheet.addEventListener('pointercancel', end);
})();

/* ---------- snackbar, sonido, vibración ---------- */
let snT; function snack(msg, ic = 'info', ms = 2800) { const s = $('snack'); s.innerHTML = I(ic, 18) + `<span>${msg}</span>`; s.classList.add('on'); clearTimeout(snT); snT = setTimeout(() => s.classList.remove('on'), ms); }
let actx; function chime() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime;
  [[0, 988], [0.16, 1319], [0.42, 988], [0.58, 1319]].forEach(([d, f]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.22, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.22); o.connect(g).connect(actx.destination); o.start(t + d); o.stop(t + d + 0.25); }); } catch (e) {} }
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

/* ---------- barra superior ---------- */
function top({ dot, text, sub, ava }) {
  $('stDot').className = 'sdot ' + (dot || ''); $('stText').textContent = text; $('stSub').textContent = sub;
  $('avatarBtn').className = 'avatar ' + (ava || ''); $('avatarIni').textContent = S.role === 'admin' ? 'CT' : ME.ini;
}
function chips(list) {
  $('chips').innerHTML = list.map((c) => `<button class="chip ${c.cls || ''}" data-k="${c.k}">${c.dot ? `<i style="background:${c.dot}"></i>` : I(c.ic, 16)}${c.t}</button>`).join('');
  $('chips').querySelectorAll('.chip').forEach((b) => (b.onclick = () => chipAction(b.dataset.k)));
}
function chipAction(k) {
  if (k === 'sim') return S.role === 'admin' ? adminCall() : simulate();
  if (k === 'hist') return openPage('hist');
  if (k === 'perm') return openPage('perm');
  if (k === 'radio') return snack('Recibes servicios hasta 6 km a la redonda', 'radio');
  if (k === 'peers') return snack('3 colegas disponibles en Cali ahora', 'users');
  if (k === 'law') return setSnap(S.snaps.length - 1);
}
function lawyerChips() { chips([{ k: 'sim', ic: 'play', t: 'Simular llamada', cls: 'demo' }, { k: 'hist', ic: 'history', t: 'Historial' }, { k: 'peers', ic: 'users', t: '3 colegas activos' }, { k: 'radio', ic: 'radio', t: 'Radio 6 km' }, { k: 'perm', ic: 'shield-check', t: 'Permisos' }]); }
function adminChips() {
  const n = (s) => D.lawyers.filter((l) => l.st === s).length;
  chips([{ k: 'sim', ic: 'play', t: 'Simular llamada', cls: 'demo' }, { k: 'law', dot: '#22C55E', t: `${n('on')} disponibles` }, { k: 'law', dot: '#60A5FA', t: `${n('busy')} en servicio` }, { k: 'law', dot: '#64748B', t: `${n('off')} desconectados` }]);
}

/* =================== VISTA ABOGADO =================== */
function lawyerIdle(snap = 0) {
  S.mode = 'idle'; clearTimers(); setRoute('route', null); rmMarker('inc'); rmMarker('eta'); $('navbar').classList.remove('on'); $('top').classList.remove('hide');
  ME.st = S.avail ? 'on' : 'off'; meState(S.avail ? '' : 'off'); if (markers.me) { markers.me.setLngLat(ME.lngLat).setRotation(0); }
  top(S.avail ? { dot: 'ok', text: 'Disponible', sub: 'Cali · GPS en vivo ±8 m', ava: 'ok' } : { dot: '', text: 'Desconectado', sub: 'Cali · GPS en pausa' });
  lawyerChips();
  const today = D.history.filter((h) => h.meta.startsWith('Hoy'));
  render(`
  <div class="peek">
    <div class="availrow">
      <div class="txt"><div class="h1">${S.avail ? 'Estás disponible' : 'Estás desconectado'}</div>
      <div class="sub">${S.avail ? 'Te avisamos apenas entre un servicio cerca de ti.' : 'Conéctate para recibir servicios cercanos.'}</div></div>
      <button class="tog ${S.avail ? 'on' : ''}" id="tog" role="switch" aria-checked="${S.avail}" aria-label="Disponible"></button>
    </div>
    <div class="kpis"><div class="kpi"><b class="tnum">${today.length}</b><span>Servicios hoy</span></div><div class="kpi"><b class="tnum">9 min</b><span>Llegada prom.</span></div><div class="kpi"><b class="tnum">3</b><span>Colegas activos</span></div></div>
  </div>
  <div class="sec">Hoy</div>
  <div class="list">${today.map(histRow).join('')}</div>
  <button class="btn out full" style="margin-top:12px" id="seeAll">${I('history', 18)}Ver todo el historial</button>
  <div class="sec">Estado del celular</div>
  <div class="list">${permRows()}</div>
  <p class="sub" style="text-align:center;font-size:12px;margin:18px 0 6px">Prototipo con datos ficticios · sin ubicación real</p>`, { snap, extra: true });
  setTimeout(() => {
    $('tog') && ($('tog').onclick = () => { S.avail = !S.avail; buzz(S.avail ? [20, 40, 20] : 20); snack(S.avail ? 'Quedaste disponible. La central ya te ve en el mapa.' : 'Quedaste desconectado. No te llegarán servicios.', S.avail ? 'check' : 'circle-pause'); lawyerIdle(0); });
    $('seeAll') && ($('seeAll').onclick = () => openPage('hist'));
  }, 0);
  if (ready) map.easeTo({ center: ME.lngLat, zoom: 15.4, pitch: 0, bearing: 0, duration: 900, padding: padding() });
}
const histRow = (h) => `<div class="li"><div class="ic ${h.st === 'Finalizado' ? 'ok' : 'gray'}">${I(h.st === 'Finalizado' ? 'check' : 'x', 18)}</div><div class="tx"><b>${h.addr}</b><span>${h.meta}</span></div><div class="end">${h.dur || '—'}</div></div>`;
const permRows = () => [['map-pin', 'Ubicación en segundo plano', 'Permitir siempre'], ['bell-ring', 'Alertas de servicio', 'Suenan aunque esté en silencio'], ['zap', 'Batería', 'Sin restricciones para la app'], ['signal', 'Conexión', '4G · señal buena']]
  .map(([ic, t, s]) => `<div class="li"><div class="ic ok">${I(ic, 18)}</div><div class="tx"><b>${t}</b><span>${s}</span></div>${I('check', 18)}</div>`).join('');

function simulate() {
  if (S.mode !== 'idle') return snack('Ya tienes un servicio en curso', 'info');
  if (!S.avail) { snack('Conéctate primero: desconectado no te llegan servicios', 'circle-pause'); return; }
  snack('La IA está atendiendo una llamada del operador…', 'phone-call', 2300);
  later(2300, offer);
}

function offer() {
  S.mode = 'offer'; chime(); buzz([500, 200, 500, 200, 500]);
  const mins = 7, dist = D.routeMe.distance;
  top({ dot: 'live', text: 'Nuevo servicio', sub: `${inc.addr} · ${km(dist)}`, ava: 'ok' });
  addIncident(); setRoute('route', ROUTE.coords, true);
  addEta(along(ROUTE, ROUTE.total * 0.45).p, `${mins} min`, km(dist));
  render(`<div class="peek">
    <div class="offerbar"><i id="obar"></i></div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <span class="tag warn">${I('siren', 14)}Accidente de tránsito</span><span class="sub tnum" style="margin:0" id="osec">30 s</span></div>
    <div class="eta" style="margin-top:12px"><b class="tnum">${mins} min</b><span>${km(dist)} · llegarías ${clock(mins)}</span></div>
    <div class="h2" style="margin-top:6px">${inc.addr}</div>
    <div class="sub" style="margin-top:2px">${inc.barrio}</div>
    <div class="facts"><span class="tag gray">${inc.type}</span><span class="tag gray">${inc.injuries}</span><span class="tag gray">${inc.vehicles}</span></div>
    <div class="sub" style="font-size:13px;margin-top:12px">${I('users', 14)} Enviado a 3 abogados cercanos. Lo toma el primero que acepte.</div>
    <div class="offer-btns"><button class="btn out" id="oNo">Rechazar</button><button class="btn ok" id="oYes">${I('check', 20, 2.5)}Aceptar</button></div>
  </div>`);
  setTimeout(() => fit([...ROUTE.coords, inc.lngLat]), 60);
  let s = 30; const bar = () => $('obar') && ($('obar').style.transform = `scaleX(${s / 30})`);
  const iv = setInterval(() => { s--; bar(); $('osec') && ($('osec').textContent = s + ' s'); if (s === 10) buzz([200]); if (s <= 0) { clearInterval(iv); snack('Otro colega tomó el servicio', 'users'); lawyerIdle(); } }, 1000); S.timers.push(iv);
  setTimeout(() => { $('oNo').onclick = () => { snack('Listo, se lo ofrecemos a otro colega', 'info'); lawyerIdle(); }; $('oYes').onclick = accept; }, 0);
}

function accept() {
  clearTimers(); buzz([30, 50, 30]);
  snack('¡El servicio es tuyo! La IA ya le confirmó al operador.', 'check');
  ME.st = 'busy'; startNav(0);
}

function startNav(fromFrac = 0) {
  S.mode = 'nav'; $('top').classList.add('hide'); $('navbar').classList.add('on'); rmMarker('eta'); addIncident();
  meState('nav'); setRoute('route', ROUTE.coords, false);
  const dur = 38000; const t0 = performance.now() - fromFrac * dur;
  render(navSheet(), { extra: true });
  setTimeout(bindNavSheet, 0);
  let lastBrg = along(ROUTE, ROUTE.total * fromFrac).brg;
  const tick = (now) => {
    const f = Math.min(1, (now - t0) / dur); const d = f * ROUTE.total; const a = along(ROUTE, d);
    lastBrg = lastBrg + ((((a.brg - lastBrg) % 360) + 540) % 360 - 180) * 0.08;
    if (markers.me) markers.me.setLngLat(a.p).setRotation(lastBrg);
    if (ready) { map.getSource('route').setData(line(remaining(ROUTE, d))); map.jumpTo({ center: a.p, bearing: lastBrg, pitch: 55, zoom: 17.2, padding: { top: 220, bottom: Math.min(S.snaps[S.snap], innerHeight * .6) + 30, left: 0, right: 0 } }); }
    navUpdate(d);
    if (f < 1) S.navRaf = requestAnimationFrame(tick); else arrived();
  };
  if (ready) map.easeTo({ center: along(ROUTE, ROUTE.total * fromFrac).p, zoom: 17.2, pitch: 55, bearing: lastBrg, duration: REDUCED ? 0 : 1100 });
  later(REDUCED ? 0 : 1100, () => { S.navRaf = requestAnimationFrame(tick); });
  navUpdate(ROUTE.total * fromFrac);
}
const turnIcon = (mod, type) => type === 'arrive' ? 'flag' : /left/.test(mod) ? 'corner-up-left' : /right/.test(mod) ? 'corner-up-right' : 'arrow-up';
const turnTxt = (mod) => ({ right: 'Gira a la derecha', 'sharp right': 'Gira a la derecha', 'slight right': 'Mantente a la derecha', left: 'Gira a la izquierda', 'sharp left': 'Gira a la izquierda', 'slight left': 'Mantente a la izquierda' }[mod] || 'Sigue derecho');
function navUpdate(d) {
  const st = D.routeMe.steps; let acc = 0, i = 0;
  for (; i < st.length; i++) { if (d < acc + st[i].d) break; acc += st[i].d; }
  const next = st[i + 1]; const toTurn = Math.max(0, acc + (st[i] ? st[i].d : 0) - d);
  if (next) { $('navIcon').innerHTML = I(turnIcon(next.mod, next.type), 44, 2.6); $('navDist').textContent = km(toTurn); $('navStreet').innerHTML = `${turnTxt(next.mod)} hacia <b style="color:#fff">${next.name}</b>`; }
  else { $('navIcon').innerHTML = I('flag', 40, 2.4); $('navDist').textContent = km(Math.max(0, ROUTE.total - d)); $('navStreet').innerHTML = `Destino a la derecha · <b style="color:#fff">${inc.addr}</b>`; }
  const after = st[i + 2]; $('navNext').style.display = after ? '' : 'none';
  if (after) $('navNext').innerHTML = `Luego ${I(turnIcon(after.mod, after.type), 16, 2.4)} ${after.name}`;
  const left = Math.max(0, ROUTE.total - d), mins = Math.max(1, Math.round(7 * left / ROUTE.total));
  $('nEta') && ($('nEta').textContent = `${mins} min`); $('nSub') && ($('nSub').textContent = `${km(left)} · llegada ${clock(mins)}`);
}
function plateBox() { return `<div class="platebox"><div class="plate"><b>${inc.plate}</b><small>CALI</small></div><div class="spell">${inc.spell.map((s) => `<span>${/de/.test(s) ? `<b>${s[0]}</b>${s.slice(1)}` : `<b>${s}</b>`}</span>`).join('')}</div></div>`; }
function kv() { return `<div class="kv">${[['Asegurado', inc.insured], ['Póliza', inc.policy], ['Vehículo', inc.vehicle], ['Servicio', `${inc.type} · ${inc.injuries}`], ['Referencia', inc.ref], ['Reportó', `${inc.reportedBy} · ${clock(-3)}`]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`; }
function navSheet() {
  return `<div class="peek">
    <div style="display:flex;align-items:center;gap:12px"><div style="flex:1"><div class="eta"><b class="tnum" id="nEta">7 min</b></div><div class="sub tnum" id="nSub" style="margin-top:0">1,9 km · llegada ${clock(7)}</div></div>
    <span class="tag blue">#${inc.code}</span></div>
    <div class="acts"><button class="act pri" data-a="call">${I('phone', 16)}Asegurado</button><button class="act" data-a="central">${I('headphones', 16)}Central</button><button class="act" data-a="share">${I('share-2', 16)}Compartir llegada</button></div>
  </div>
  <div class="sec">Vehículo asegurado</div>${plateBox()}
  <div class="sec">Detalle del servicio</div>${kv()}
  <button class="btn ton full" style="margin-top:16px" id="skip">${I('flag', 18)}Ya llegué al sitio</button>`;
}
function bindNavSheet() {
  sbody.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => snack({ call: `Llamando a ${inc.insured.split(' ')[0]} (simulado)`, central: 'Llamando a la central (simulado)', share: 'Enlace de seguimiento enviado al asegurado (simulado)' }[b.dataset.a], b.dataset.a === 'share' ? 'share-2' : 'phone')));
  $('skip') && ($('skip').onclick = () => { cancelAnimationFrame(S.navRaf); arrived(); });
}
function arrived() {
  cancelAnimationFrame(S.navRaf); S.mode = 'arrived'; buzz([60, 60, 60]);
  $('navbar').classList.remove('on'); $('top').classList.remove('hide'); setRoute('route', null);
  meState(''); if (markers.me) markers.me.setLngLat(inc.lngLat).setRotation(0);
  top({ dot: 'busy', text: `En servicio · #${inc.code}`, sub: inc.addr, ava: 'busy' }); lawyerChips();
  if (ready) map.easeTo({ center: inc.lngLat, zoom: 17.4, pitch: 0, bearing: 0, duration: 900 });
  render(`<div class="peek">
    <span class="tag ok">${I('map-pin', 14)}Llegaste</span>
    <div class="h1" style="margin-top:10px">${inc.addr}</div><div class="sub">Confirma la llegada para avisarle a la central y al asegurado.</div>
    <div style="margin-top:14px">${plateBox()}</div>
    <button class="btn pri full" style="margin-top:14px" id="conf">Confirmar llegada</button>
  </div>`);
  setTimeout(() => ($('conf').onclick = onsite), 0);
}
function onsite() {
  S.mode = 'onsite'; let s = 0; snack('Llegada registrada a las ' + clock(0), 'check');
  render(`<div class="peek">
    <div style="display:flex;align-items:center;justify-content:space-between"><span class="tag blue">${I('timer', 14)}En el sitio · <span class="tnum" id="ot">00:00</span></span><span class="sub" style="margin:0">#${inc.code}</span></div>
    <div class="h1" style="margin-top:10px">${inc.addr}</div>
    <div class="acts"><button class="act pri" data-a="call">${I('phone', 16)}Asegurado</button><button class="act" data-a="central">${I('headphones', 16)}Central</button><button class="act" data-a="doc">${I('file-text', 16)}Acta</button></div>
  </div>
  <div class="sec">Vehículo asegurado</div>${plateBox()}
  <div class="sec">Detalle del servicio</div>${kv()}
  <button class="btn ok full" style="margin-top:16px" id="fin">${I('check', 18, 2.5)}Finalizar servicio</button>`, { extra: true });
  const iv = setInterval(() => { s++; $('ot') && ($('ot').textContent = mmss(s)); }, 1000); S.timers.push(iv);
  setTimeout(() => {
    sbody.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => snack(b.dataset.a === 'doc' ? 'Abriendo formato de acta (simulado)' : 'Llamando (simulado)', b.dataset.a === 'doc' ? 'file-text' : 'phone')));
    $('fin').onclick = done;
  }, 0);
}
function done() {
  clearTimers(); S.mode = 'done';
  D.history.unshift({ addr: inc.addr, meta: `Hoy · ${clock(0)} · ${inc.type}`, st: 'Finalizado', dur: '42 min' });
  render(`<div class="peek" style="text-align:center;padding:8px 0 4px">
    <div style="width:64px;height:64px;border-radius:50%;margin:4px auto 12px;display:grid;place-items:center;background:rgba(34,197,94,.14);color:#4ADE80">${I('check', 32, 2.6)}</div>
    <div class="h1">Servicio finalizado</div><div class="sub">${inc.addr} · 42 min · quedó en tu historial</div>
    <button class="btn pri full" style="margin-top:18px" id="back">Volver a estar disponible</button>
    <button class="btn out full" style="margin-top:10px" id="pause">Desconectarme</button></div>`);
  setTimeout(() => { $('back').onclick = () => { S.avail = true; rmMarker('inc'); lawyerIdle(); }; $('pause').onclick = () => { S.avail = false; rmMarker('inc'); lawyerIdle(); }; }, 0);
}

/* =================== VISTA COORDINADOR =================== */
function adminIdle() {
  S.halfFrac = 0;
  S.mode = 'admin'; S.admin = 'idle'; clearTimers(); setRoute('route', null); setRoute('routeA', null); setRadius(null); rmMarker('inc'); rmMarker('eta');
  $('navbar').classList.remove('on'); $('top').classList.remove('hide'); if (markers.me) markers.me.getElement().style.display = 'none';
  D.lawyers.find((l) => l.id === 'andres').st = 'on'; D.lawyers.find((l) => l.id === 'andres').lngLat = D.routeAndres.coords[0];
  rmLawyers(); addLawyers();
  top({ dot: 'ok', text: 'Central de asignación', sub: 'IA atendiendo 24/7 · Cali', ava: '' }); adminChips();
  const ref = D.center;
  const list = [...D.lawyers].sort((a, b) => ({ on: 0, busy: 1, off: 2 }[a.st] - { on: 0, busy: 1, off: 2 }[b.st]) || hav(a.lngLat, ref) - hav(b.lngLat, ref));
  render(`<div class="peek">
    <div class="h1">Sin llamadas activas</div><div class="sub">Cuando el operador llame, la IA contesta, busca abogados cerca y asigna el servicio.</div>
    <div class="kpis"><div class="kpi"><b class="tnum" style="color:#4ADE80">${D.lawyers.filter((l) => l.st === 'on').length}</b><span>Disponibles</span></div><div class="kpi"><b class="tnum" style="color:#93C5FD">${D.lawyers.filter((l) => l.st === 'busy').length}</b><span>En servicio</span></div><div class="kpi"><b class="tnum">5</b><span>Llamadas hoy</span></div></div>
    <button class="btn pri full" style="margin-top:14px" id="simA">${I('phone-call', 18)}Simular llamada del operador</button>
  </div>
  <div class="sec">Abogados</div><div class="list">${list.map(lawRow).join('')}</div>`, { extra: true });
  setTimeout(() => ($('simA').onclick = adminCall), 0);
  setTimeout(() => fit(D.lawyers.map((l) => l.lngLat), { maxZoom: 14 }), 80);
}
function lawRow(l, ref) {
  const d = hav(l.lngLat, inc.lngLat);
  const t = l.st === 'off' ? 'Última conexión hace 2 h' : `${km(d)} del accidente · ${Math.max(3, Math.round(d / 260))} min`;
  const tg = l.st === 'on' ? 'ok' : l.st === 'busy' ? 'blue' : 'gray';
  return `<div class="li"><div class="ic ${l.st === 'on' ? 'ok' : l.st === 'busy' ? '' : 'gray'}" style="font-size:13px;font-weight:700">${l.ini}</div><div class="tx"><b>${l.name}</b><span>${t}</span></div><span class="tag ${tg}">${stLabel(l.st)}</span></div>`;
}
async function adminCall() {
  if (S.admin !== 'idle') { adminIdle(); await sleep(300); }
  S.admin = 'call'; clearTimers(); S.halfFrac = 0;
  top({ dot: 'live', text: 'Llamada en curso', sub: 'Operador central · IA contestando', ava: '' });
  let secs = 0;
  render(`<div class="peek">
    <div class="callhead"><div class="callic" id="cic">${I('phone-call', 22)}</div>
      <div style="flex:1"><div class="h2" id="ctitle">Llamada del operador</div><div class="sub tnum" style="margin-top:2px" id="csub">La IA contestó · 00:00</div></div>
      <div class="wave" id="cwave"><i></i><i></i><i></i><i></i><i></i></div></div>
  </div>
  <div class="chatbox nodrag" id="chatbox"><div class="chat" id="chat"></div></div>
  <div id="assign"></div>`, { extra: true });
  later(80, () => setSnap(Math.min(1, S.snaps.length - 1)));
  const iv = setInterval(() => { secs++; $('csub') && S.admin === 'call' && ($('csub').textContent = `La IA contestó · ${mmss(secs)}`); }, 1000); S.timers.push(iv);
  const say = async (m) => {
    const chat = $('chat'); if (!chat) return;
    const ty = el('<i></i><i></i><i></i>', 'typing'); if (m.who === 'ia') ty.style.alignSelf = 'flex-end'; chat.appendChild(ty); grow();
    await wait(REDUCED ? 100 : 900);
    ty.remove(); chat.insertAdjacentHTML('beforeend', `<div class="bub ${m.who}"><small>${m.who === 'ia' ? 'IA de la firma' : 'Operador'}</small>${m.t}</div>`); grow();
  };
  const run = S.runId = Math.random();
  const wait = (ms) => new Promise((r) => later(ms, r));
  const alive = () => S.runId === run && S.role === 'admin';
  const grow = () => { const cb = $('chatbox'); if (cb) cb.scrollTop = cb.scrollHeight; recalc(1); };

  await wait(500); if (!alive()) return; await say(D.call[0]);
  await wait(500); if (!alive()) return; await say(D.call[1]);
  await wait(400); if (!alive()) return; await say(D.call[2]);
  // la IA ubica la dirección y busca abogados cerca
  addIncident(); setRadius(inc.lngLat, 4000);
  if (ready) map.flyTo({ center: inc.lngLat, zoom: 13.4, duration: REDUCED ? 0 : 1600, padding: padding() });
  const cands = D.lawyers.filter((l) => l.st === 'on' && hav(l.lngLat, inc.lngLat) < 4000).sort((a, b) => hav(a.lngLat, inc.lngLat) - hav(b.lngLat, inc.lngLat));
  D.lawyers.forEach((l) => lawCls(l.id, cands.includes(l) ? '' : 'dim'));
  $('assign').innerHTML = `<div class="sec">${I('search', 14)} ${cands.length} abogados disponibles a menos de 4 km</div><div class="list" id="alist">${cands.map((l) => {
    const d = hav(l.lngLat, inc.lngLat); return `<div class="li" id="c_${l.id}"><div class="ic ok" style="font-size:13px;font-weight:700">${l.ini}</div><div class="tx"><b>${l.name}</b><span>${km(d)} · ${Math.max(3, Math.round(d / 220))} min</span></div><span class="tag gray" id="t_${l.id}">En espera</span></div>`; }).join('')}</div>`;
  grow();
  await wait(700); if (!alive()) return; await say(D.call[3]);
  await wait(400); if (!alive()) return; await say(D.call[4]);
  await wait(300); if (!alive()) return; await say(D.call[5]);
  // alerta a los abogados
  cands.forEach((l) => { lawCls(l.id, 'ping'); const t = $('t_' + l.id); if (t) { t.className = 'tag warn'; t.textContent = 'Alerta enviada'; } });
  await wait(2600); if (!alive()) return;
  const win = cands[0];
  if (win) {
    win.st = 'busy'; lawCls(win.id, 'win'); const t = $('t_' + win.id); if (t) { t.className = 'tag ok'; t.textContent = 'Aceptó · 3 s'; }
    cands.slice(1).forEach((l) => { lawCls(l.id, ''); const t2 = $('t_' + l.id); if (t2) { t2.className = 'tag gray'; t2.textContent = 'Cerrada'; } });
    setRoute('routeA', ROUTE_A.coords, false); setRadius(null);
    addEta(along(ROUTE_A, ROUTE_A.total * 0.5).p, '5 min', km(D.routeAndres.distance));
  }
  S.admin = 'done';
  $('cic').classList.add('end'); $('cwave').classList.add('off'); $('ctitle').textContent = 'Servicio asignado'; $('csub').textContent = `Llamada finalizada · ${mmss(secs)}`;
  top({ dot: 'ok', text: 'Servicio asignado', sub: `${win ? win.name : ''} · llega en 5 min`, ava: '' }); adminChips();
  $('assign').insertAdjacentHTML('beforeend', `<div class="sec">Resumen</div><div class="kv">${[['Servicio', `#${inc.code} · ${inc.type}`], ['Dirección', inc.addr], ['Placa', inc.plate + ' · confirmada letra por letra'], ['Asignado', `${win ? win.name : '—'} · ${km(D.routeAndres.distance)}`], ['Duración', `${mmss(secs)} de llamada`]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
  <button class="btn out full" style="margin:14px 0 4px" id="again">${I('phone-call', 18)}Simular otra llamada</button>`);
  const cb = $('chatbox'); if (cb) { cb.classList.add('min'); cb.insertAdjacentHTML('afterend', `<button class="btn out sm" id="tr" style="margin-top:12px">${I('file-text', 16)}Ver transcripción · ${D.call.length} mensajes</button>`); $('tr').onclick = () => { cb.classList.toggle('min'); recalc(S.snap); }; }
  S.halfFrac = 0.42; later(80, () => { recalc(1); later(120, () => win && fit([...ROUTE_A.coords, inc.lngLat], { maxZoom: 16 })); });
  $('again').onclick = adminCall;
  // el abogado se mueve hacia el sitio
  if (win && ready) { let d = 0; const step = () => { if (!alive()) return; d += 6; const a = along(ROUTE_A, d); const m = markers['l_' + win.id]; if (m) m.setLngLat(a.p); if (d < ROUTE_A.total * 0.92) S.timers.push(setTimeout(step, 120)); }; step(); }
}

/* =================== menú, páginas y rol =================== */
function openMenu() {
  const admin = S.role === 'admin';
  $('menu').innerHTML = `
    <div class="who"><div class="big">${admin ? 'CT' : ME.ini}</div><div><b style="font-size:16px">${admin ? 'Coordinador de turno' : ME.name}</b><div class="sub" style="margin-top:2px">${admin ? 'Central de la firma' : 'Abogada · Cali'}</div></div></div>
    <div class="seg"><button data-r="abogado" class="${admin ? '' : 'on'}">${I('user', 16)}Abogado</button><button data-r="admin" class="${admin ? 'on' : ''}">${I('map', 16)}Coordinador</button></div>
    <button class="mi" data-p="hist">${I('history', 20)}Historial de servicios</button>
    <button class="mi" data-p="perm">${I('shield-check', 20)}Permisos y ubicación</button>
    <button class="mi" data-p="about">${I('info', 20)}Acerca del prototipo</button>
    <div class="foot">Vía Legal · prototipo con datos ficticios.<br>Mapa © OpenStreetMap · OpenFreeMap</div>`;
  $('menu').classList.add('on'); $('scrim').classList.add('on');
  $('menu').querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { closeMenu(); setRole(b.dataset.r); }));
  $('menu').querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { closeMenu(); openPage(b.dataset.p); }));
}
function closeMenu() { $('menu').classList.remove('on'); $('scrim').classList.remove('on'); }
$('scrim').onclick = closeMenu; $('avatarBtn').onclick = openMenu;
function openPage(p) {
  const title = { hist: 'Historial', perm: 'Permisos y ubicación', about: 'Acerca del prototipo' }[p];
  $('pageTitle').textContent = title;
  $('pageBody').innerHTML = p === 'hist'
    ? `<div class="kpis" style="margin-top:0"><div class="kpi"><b class="tnum">${D.history.filter((h) => h.st === 'Finalizado').length}</b><span>Finalizados</span></div><div class="kpi"><b class="tnum">9 min</b><span>Llegada prom.</span></div><div class="kpi"><b class="tnum">1 h 12</b><span>Duración prom.</span></div></div>
       <div class="sec">Diciembre</div><div class="list">${D.history.map(histRow).join('')}</div>`
    : p === 'perm'
      ? `<p class="sub" style="margin:0 0 14px">Para recibir servicios con la pantalla apagada, la app necesita estos permisos. En la versión real se piden una sola vez al instalar.</p><div class="list">${permRows()}</div>
         <div class="sec">Cuándo se comparte tu ubicación</div><div class="list"><div class="li"><div class="ic">${I('map-pin', 18)}</div><div class="tx"><b>Solo si estás disponible o en servicio</b><span>Al desconectarte, el GPS se apaga</span></div></div><div class="li"><div class="ic">${I('users', 18)}</div><div class="tx"><b>Solo la central te ve</b><span>Los colegas no ven tu ubicación</span></div></div></div>`
      : `<p class="sub" style="margin:0;line-height:1.6">Prototipo visual para mostrar cómo funcionaría la app de abogados con la IA que contesta las llamadas del operador. Los nombres, placas y personas son ficticios. Las calles y rutas sí son reales de Cali.<br><br>La versión final será una app Android instalable por APK, con ubicación en segundo plano, alertas que suenan en silencio y conexión en tiempo real con la central.</p>`;
  $('page').classList.add('on');
}
$('pageBack').innerHTML = I('arrow-left', 22); $('pageBack').onclick = () => $('page').classList.remove('on');
function setRole(r) {
  S.role = r; clearTimers(); S.runId = 0;
  if (r === 'admin') { adminIdle(); }
  else { rmLawyers(); setRoute('routeA', null); setRadius(null); if (markers.me) markers.me.getElement().style.display = ''; lawyerIdle(); }
}

/* ---------- botones flotantes ---------- */
$('fabLoc').innerHTML = I('locate-fixed', 22); $('fabCmp').innerHTML = `<span style="display:grid;transition:transform .2s">${I('compass', 20)}</span>`;
$('fabLoc').onclick = () => { if (!ready) return; if (S.role === 'admin') fit(D.lawyers.map((l) => l.lngLat), { maxZoom: 14 }); else map.easeTo({ center: S.mode === 'arrived' || S.mode === 'onsite' ? inc.lngLat : ME.lngLat, zoom: 16, duration: 800, padding: padding() }); };
$('fabCmp').onclick = () => ready && map.easeTo({ bearing: 0, pitch: 0, duration: 600 });
$('logo').innerHTML = I('shield-check', 17, 2.4);
addEventListener('resize', () => setSnap(S.snap));

/* ---------- arranque (con atajos para capturas: ?v=...) ---------- */
function boot() {
  if (booted) return; booted = true;
  const v = new URLSearchParams(location.search).get('v');
  if (v === 'admin' || v === 'admincall') { setRole('admin'); if (v === 'admincall') later(1500, adminCall); return; }
  if (['online', 'offer', 'nav', 'arrived', 'onsite'].includes(v)) S.avail = true;
  lawyerIdle(v === 'expand' ? 1 : 0);
  if (v === 'offer') later(900, offer);
  if (v === 'nav') later(900, () => { ME.st = 'busy'; startNav(0.42); });
  if (v === 'arrived') later(900, arrived);
  if (v === 'onsite') later(900, () => { arrived(); later(300, onsite); });
  if (v === 'hist') openPage('hist');
  if (v === 'menu') later(600, openMenu);
}
boot();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
