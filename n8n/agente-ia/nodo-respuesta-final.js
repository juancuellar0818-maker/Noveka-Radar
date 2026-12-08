const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const hora12 = (h) => (h % 12 === 0 ? 12 : h % 12) + ':00' + (h < 12 ? ' a. m.' : ' p. m.');
const label = (iso, hh) => { const d = new Date(iso + 'T12:00:00Z'); return DIAS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' de ' + MESES[d.getUTCMonth()] + ' a las ' + hora12(parseInt(hh, 10)); };

const p = $('Procesar respuesta').first().json;
const res = { json: { conversationId: p.conversationId, accountId: p.accountId, conversationUuid: p.conversationUuid, eventId: p.eventId, reply: p.reply, escalate: p.escalate, reason: p.reason, source: p.source } };
if (!p.bookingReady) return [res];

const r = $input.first().json || {};
const b = p.booking;
const first = String(b.name || '').replace(/[^\p{L}\s'-]/gu, '').trim().split(/\s+/)[0].slice(0, 30);
const hi = first ? first + ', ' : '';
if (r.ok === true) {
  const when = label(b.date, b.time.slice(0, 2));
  res.json.reply = (r.duplicate ? 'Tu llamada ya estaba agendada, ' : 'Listo, ' + hi + 'quedó agendada tu llamada de 15 minutos para el ') + when + ' (hora de Colombia). El equipo de Noveka te contacta a ese número. ¡Gracias por escribirnos!';
  res.json.escalate = true; res.json.reason = 'cita agendada ' + b.date + ' ' + b.time; res.json.source = 'booking';
  return [res];
}
const sug = Array.isArray(r.suggestions) ? r.suggestions.filter((s) => s && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && /^\d{2}:00$/.test(s.time)).slice(0, 3) : [];
if (r.reason === 'slot_unavailable' && sug.length) {
  res.json.reply = 'Ese horario ya no está libre. Tengo estas opciones: ' + sug.map((s) => label(s.date, s.time.slice(0, 2))).join('; ') + ' ¿Cuál te queda mejor?';
  res.json.escalate = false; res.json.reason = 'cita: horario ocupado, se ofrecieron alternativas'; res.json.source = 'booking';
  return [res];
}
res.json.reply = 'Gracias, ' + hi + 'ya le pasé tus datos al equipo de Noveka para confirmarte la llamada de 15 minutos. Te escriben por aquí muy pronto.';
res.json.escalate = true; res.json.reason = 'cita: no se pudo registrar (' + String(r.reason || (r.error && r.error.message) || 'error') .slice(0, 80) + ')'; res.json.source = 'booking';
return [res];
