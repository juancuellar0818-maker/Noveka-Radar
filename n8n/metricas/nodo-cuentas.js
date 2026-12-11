// Una tarea por cuenta: Instagram usa follower-history y TikTok account-insights (series diarias de 30 días).
const d = $input.first().json;
const out = [];
for (const a of d.accounts || []) {
  const url = a.platform === 'instagram'
    ? 'https://zernio.com/api/v1/analytics/instagram/follower-history?metricType=time_series&metrics=follower_count,followers_gained,followers_lost&accountId=' + encodeURIComponent(a.id)
    : 'https://zernio.com/api/v1/analytics/tiktok/account-insights?metricType=time_series&metrics=follower_count,followers_gained,followers_lost&accountId=' + encodeURIComponent(a.id);
  out.push({ json: { accountId: a.id, platform: a.platform, url } });
}
return out;
