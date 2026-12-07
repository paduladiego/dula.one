/**
 * Gerador compartilhado de `robots.txt` e `sitemap.xml` multi-idioma (`Dula.One`).
 *
 * Responsabilidade: manter como fonte unica de verdade as 12 rotas canonicas
 * (`Home`, `Projetos`, `Vitrine Visual /visual/` e `Funil /comecar/` em `pt-BR`, `en` e `es`) com matriz
 * `xhtml:link hreflang` completa (`pt-BR`, `en`, `es`, `x-default`) para indexacao
 * no Google Search Console e consumo consistente por `build.mjs` e `devServer.mjs`.
 */

const SITE_ORIGIN = 'https://dula.one';

export const SEO_ROUTE_CLUSTERS = Object.freeze([
  Object.freeze({
    key: 'home',
    changefreq: 'weekly',
    priority: '1.0',
    urls: Object.freeze({
      'pt-BR': `${SITE_ORIGIN}/`,
      en: `${SITE_ORIGIN}/en/`,
      es: `${SITE_ORIGIN}/es/`,
    }),
  }),
  Object.freeze({
    key: 'projects',
    changefreq: 'weekly',
    priority: '0.9',
    urls: Object.freeze({
      'pt-BR': `${SITE_ORIGIN}/projetos/`,
      en: `${SITE_ORIGIN}/projetos/en/`,
      es: `${SITE_ORIGIN}/projetos/es/`,
    }),
  }),
  Object.freeze({
    key: 'visual',
    changefreq: 'weekly',
    priority: '0.9',
    urls: Object.freeze({
      'pt-BR': `${SITE_ORIGIN}/visual/`,
      en: `${SITE_ORIGIN}/visual/en/`,
      es: `${SITE_ORIGIN}/visual/es/`,
    }),
  }),
  Object.freeze({
    key: 'funnel',
    changefreq: 'weekly',
    priority: '0.8',
    urls: Object.freeze({
      'pt-BR': `${SITE_ORIGIN}/comecar/`,
      en: `${SITE_ORIGIN}/comecar/en/`,
      es: `${SITE_ORIGIN}/comecar/es/`,
    }),
  }),
]);

/**
 * Escapa caracteres especiais para atributos/valores XML seguros.
 *
 * @param {unknown} value Valor textual de entrada.
 * @returns {string} Valor escapado para XML.
 */
function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Normaliza a data de modificacao no formato `YYYY-MM-DD`.
 *
 * @param {string} [lastModDate] Data opcional em formato ISO (`YYYY-MM-DD`).
 * @returns {string} Data formatada `YYYY-MM-DD`.
 */
function resolveIsoDate(lastModDate) {
  if (typeof lastModDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(lastModDate.trim())) {
    return lastModDate.trim();
  }
  return new Date().toISOString().slice(0, 10);
}

/**
 * Gera o conteudo oficial do arquivo `robots.txt` apontando para o `sitemap.xml`.
 *
 * @returns {string} Conteudo completo do `robots.txt`.
 */
export function buildRobotsTxt() {
  return [
    '# Dula.One - Diretrizes de rastreamento para buscadores e agentes',
    'User-agent: *',
    'Allow: /',
    'Disallow: /404.html',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

/**
 * Gera o arquivo `sitemap.xml` multi-idioma cobrindo todas as 9 rotas canonicas
 * com relacoes `xhtml:link hreflang` (`pt-BR`, `en`, `es`, `x-default`).
 *
 * @param {string} [lastModDate] Data opcional `YYYY-MM-DD` para `<lastmod>`.
 * @returns {string} Documento XML completo em UTF-8.
 */
export function buildSitemapXml(lastModDate) {
  const safeLastMod = resolveIsoDate(lastModDate);
  const urlBlocks = [];

  for (const cluster of SEO_ROUTE_CLUSTERS) {
    const alternates = [
      `<xhtml:link rel="alternate" hreflang="pt-BR" href="${escapeXml(cluster.urls['pt-BR'])}" />`,
      `<xhtml:link rel="alternate" hreflang="en" href="${escapeXml(cluster.urls.en)}" />`,
      `<xhtml:link rel="alternate" hreflang="es" href="${escapeXml(cluster.urls.es)}" />`,
      `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(cluster.urls['pt-BR'])}" />`,
    ];

    for (const locUrl of Object.values(cluster.urls)) {
      urlBlocks.push(
        [
          '  <url>',
          `    <loc>${escapeXml(locUrl)}</loc>`,
          `    <lastmod>${safeLastMod}</lastmod>`,
          `    <changefreq>${cluster.changefreq}</changefreq>`,
          `    <priority>${cluster.priority}</priority>`,
          ...alternates.map((linkTag) => `    ${linkTag}`),
          '  </url>',
        ].join('\n')
      );
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlBlocks,
    '</urlset>',
    '',
  ].join('\n');
}
