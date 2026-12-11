// Junta las series diarias de cada cuenta en filas {platform, account_id, day, followers, followers_gained, followers_lost}.
const cuentas = $('Una tarea por cuenta').all();
const resp = $input.all();
const rows = {};
resp.forEach((it, i) => {
  const meta = (cuentas[i] && cuentas[i].json) || {};
  const m = (it.json && it.json.metrics) || {};
  const put = (metric, field) => {
    const vals = (m[metric] && m[metric].values) || [];
    for (const v of vals) {
      const day = String(v.date || '').slice(0, 10);
      if (!day) continue;
      const key = meta.platform + '|' + meta.accountId + '|' + day;
      rows[key] = rows[key] || { platform: meta.platform, account_id: meta.accountId, day };
      rows[key][field] = Number(v.value);
    }
  };
  put('follower_count', 'followers');
  put('followers_gained', 'followers_gained');
  put('followers_lost', 'followers_lost');
});
return [{ json: { accounts: Object.values(rows) } }];
