'use strict';

function supportsWebSearch(model) {
  return /^qwen(?:3\.5-omni-(?:flash|plus)|3\.8-omni-flash)-realtime(?:-[\d-]+)?$/i.test(model);
}

// The documented usage counter is the evidence that this response searched.
// Realtime does not document a stable envelope for source lists. Accept only
// structured source rows, never URLs invented in a caption or extracted from it.
function readWebSearch(event) {
  const response = event.response;
  const count = response?.usage?.plugins?.search?.count;
  if (!Number.isSafeInteger(count) || count <= 0) return undefined;
  const sources = [];
  const seen = new Set();
  const containers = [response, event, response.usage.plugins.search];
  for (const item of Array.isArray(response.output) ? response.output.slice(0, 16) : []) {
    containers.push(item);
    if (Array.isArray(item?.content)) containers.push(...item.content.slice(0, 16));
  }
  for (const part of containers) {
    const rows = part?.search_info?.search_results ?? part?.search_results ?? part?.sources;
    if (!Array.isArray(rows)) continue;
    for (const row of rows.slice(0, 40)) {
      if (typeof row?.url !== 'string' || row.url.length > 2000) continue;
      let url;
      try { url = new URL(row.url); } catch { continue; }
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || seen.has(url.href) || url.href.length > 2000) continue;
      seen.add(url.href);
      const title = (typeof row.title === 'string' ? row.title.trim().slice(0, 160) : '') || url.hostname;
      sources.push({ url: url.href, title });
      if (sources.length === 6) return { count, sources };
    }
  }
  return { count, sources };
}

module.exports = { supportsWebSearch, readWebSearch };
