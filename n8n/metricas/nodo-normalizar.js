// Normaliza la respuesta de GET /v1/analytics (Zernio) a las filas que espera analytics_ingest.
// La documentación pública no fija el JSON de cada publicación de la lista, así que se leen varios nombres posibles;
// lo que no se reconoce se ignora y se deja en el resultado "ignorados" para revisar la primera ejecución.
const body = $input.first().json || {};
const list = Array.isArray(body.posts) ? body.posts : Array.isArray(body.data) ? body.data : [];
const pick = (...v) => v.find((x) => x !== undefined && x !== null && x !== '');
const num = (x) => (x === undefined || x === null || x === '' || isNaN(Number(x)) ? null : Number(x));
const normPlatform = (s) => {
  const t = String(s || '').toLowerCase();
  if (t.indexOf('instagram') !== -1) return 'instagram';
  if (t.indexOf('tiktok') !== -1) return 'tiktok';
  return null;
};
const posts = [];
let ignorados = 0;
const keys = new Set();
for (const p of list) {
  const copies = Array.isArray(p.platforms) ? p.platforms : Array.isArray(p.platformAnalytics) ? p.platformAnalytics : [p];
  for (const c of copies) {
    const a = c.analytics || c.metrics || p.analytics || p.metrics || c;
    const platform = normPlatform(pick(c.platform, p.platform));
    const external = pick(c.platformPostId, p.platformPostId, c.externalPostId, p.externalPostId, c.postId, p.postId, p._id, p.id);
    if (!platform || !external) { ignorados++; Object.keys(p).forEach((k) => keys.add(k)); continue; }
    let completion = num(pick(a.completionRate, a.videoCompletionRate));
    if (platform === 'instagram' && completion === 0) completion = null; // Instagram no entrega este dato: 0 = sin dato
    const watchMs = num(pick(a.igReelsAvgWatchTime, a.avgWatchTime, a.averageWatchTime)); // Zernio lo entrega en milisegundos
    let skip = num(a.reelsSkipRate);
    if (skip !== null && skip > 1) skip = skip / 100; // viene en porcentaje (38.6 = 38,6 %)
    if (platform === 'tiktok') skip = null; // TikTok no lo entrega (0 = sin dato)
    posts.push({
      platform,
      account_id: pick(c.accountId, p.accountId, c.account && c.account._id, p.account && p.account._id) || null,
      external_id: String(external),
      zernio_post_id: pick(p.postId, p._id, p.id) ? String(pick(p.postId, p._id, p.id)) : null,
      url: pick(c.platformPostUrl, p.platformPostUrl, c.url, p.url, c.permalink, p.permalink) || null,
      caption: pick(p.content, c.content, p.caption, c.caption, p.text) || null,
      published_at: pick(c.publishedAt, p.publishedAt, c.publishedDate, p.publishedDate, c.scheduledFor, p.scheduledFor) || null,
      duration_seconds: num(pick(a.videoDurationSeconds, c.videoDurationSeconds, p.videoDurationSeconds)),
      captured_at: pick(a.lastUpdated, c.lastUpdated, p.lastUpdated) || new Date().toISOString(),
      metrics: {
        views: num(pick(a.views, a.totalViews, a.videoViews, a.plays)),
        impressions: num(a.impressions),
        reach: num(a.reach),
        likes: num(pick(a.likes, a.totalLikes)),
        comments: num(pick(a.comments, a.totalComments)),
        shares: num(a.shares),
        saves: num(pick(a.saves, a.saved)),
        clicks: num(a.clicks),
        follows: num(a.follows),
        avg_watch_seconds: watchMs === null ? null : watchMs / 1000,
        completion_rate: completion === null ? null : (completion > 1 ? completion / 100 : completion),
        skip_rate: skip,
        retention: a.retentionCurve || null,
      },
    });
  }
}
const accounts = (Array.isArray(body.accounts) ? body.accounts : []).map((x) => ({
  id: pick(x._id, x.id, x.accountId),
  platform: normPlatform(pick(x.platform, x.type)),
})).filter((x) => x.id && x.platform);
return [{ json: { posts, accounts, ignorados, clavesIgnoradas: [...keys].slice(0, 30), recibidos: list.length } }];
