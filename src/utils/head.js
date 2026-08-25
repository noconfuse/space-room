/**
 * 轻量 SEO / GEO 头部管理器。
 * 为 hash 路由的 SPA 更新 document.title、meta description、Open Graph
 * 与 JSON-LD 结构化数据，改善搜索引擎（Google 渲染索引）与社交/AI 引擎的抓取质量。
 */

const upsertMeta = (attr, key, content) => {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertLink = (rel, href) => {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

let jsonLdEl = null;
const setJsonLd = (obj) => {
  if (!obj) return;
  if (!jsonLdEl) {
    jsonLdEl = document.createElement('script');
    jsonLdEl.type = 'application/ld+json';
    document.head.appendChild(jsonLdEl);
  }
  jsonLdEl.textContent = JSON.stringify(obj);
};

/**
 * 设置当前页面的 SEO 元信息。
 * @param {object} cfg { title, description, url, type, image, jsonLd }
 */
export function setHead(cfg) {
  const { title, description, url = '', type = 'website', robots = 'index,follow', jsonLd } = cfg || {};
  document.title = title ? `${title} · SpaceRoam 空间漫游` : 'SpaceRoam 空间漫游';

  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robots);
  upsertLink('canonical', url);

  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:site_name', 'SpaceRoam 空间漫游');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', url);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);

  setJsonLd(jsonLd);
}

export const fullUrl = (path) => (path ? `${location.origin}${path}` : '');
