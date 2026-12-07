/**
 * Motor compartilhado de pre-renderizacao estatica multi-idioma e SEO/GEO (`Dula.One`).
 *
 * Responsabilidade: transformar os templates `src/home.html` e `src/index.html` usando os
 * dicionarios JSON (`pt-BR`, `en`, `es`) e os repositorios estruturais para gerar
 * paginas completas da Home (`/`, `/en/`, `/es/`) e de Projetos (`/projetos/`,
 * `/projetos/en/`, `/projetos/es/`) com funcionamento integral mesmo sem JavaScript,
 * preservando a marca bicolor `NewDreams`, zero CSS inline, tags `hreflang`, `canonical`,
 * Open Graph localizado e JSON-LD multi-entidade (`@graph`). Consumido igualmente pelo
 * `devServer.mjs` e pelo `build.mjs`.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const SUPPORTED_LOCALES = Object.freeze(['pt-BR', 'en', 'es']);

export const LOCALE_META = Object.freeze({
  'pt-BR': Object.freeze({
    locale: 'pt-BR',
    routePath: '/projetos/',
    canonicalUrl: 'https://dula.one/projetos/',
    ogLocale: 'pt_BR',
    ogAlternateLocales: ['en_US', 'es_ES'],
    assetPrefix: './',
    homeHref: '../',
    visualBase: '../visual/',
    relativeRoutes: Object.freeze({
      'pt-BR': './',
      en: './en/',
      es: './es/',
    }),
  }),
  en: Object.freeze({
    locale: 'en',
    routePath: '/projetos/en/',
    canonicalUrl: 'https://dula.one/projetos/en/',
    ogLocale: 'en_US',
    ogAlternateLocales: ['pt_BR', 'es_ES'],
    assetPrefix: '../',
    homeHref: '../../en/',
    visualBase: '../../visual/en/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: './',
      es: '../es/',
    }),
  }),
  es: Object.freeze({
    locale: 'es',
    routePath: '/projetos/es/',
    canonicalUrl: 'https://dula.one/projetos/es/',
    ogLocale: 'es_ES',
    ogAlternateLocales: ['pt_BR', 'en_US'],
    assetPrefix: '../',
    homeHref: '../../es/',
    visualBase: '../../visual/es/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: '../en/',
      es: './',
    }),
  }),
});

export const HOME_LOCALE_META = Object.freeze({
  'pt-BR': Object.freeze({
    locale: 'pt-BR',
    routePath: '/',
    canonicalUrl: 'https://dula.one/',
    ogLocale: 'pt_BR',
    ogAlternateLocales: ['en_US', 'es_ES'],
    assetPrefix: './',
    projectsBase: './projetos/',
    visualBase: './visual/',
    relativeRoutes: Object.freeze({
      'pt-BR': './',
      en: './en/',
      es: './es/',
    }),
  }),
  en: Object.freeze({
    locale: 'en',
    routePath: '/en/',
    canonicalUrl: 'https://dula.one/en/',
    ogLocale: 'en_US',
    ogAlternateLocales: ['pt_BR', 'es_ES'],
    assetPrefix: '../',
    projectsBase: '../projetos/en/',
    visualBase: '../visual/en/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: './',
      es: '../es/',
    }),
  }),
  es: Object.freeze({
    locale: 'es',
    routePath: '/es/',
    canonicalUrl: 'https://dula.one/es/',
    ogLocale: 'es_ES',
    ogAlternateLocales: ['pt_BR', 'en_US'],
    assetPrefix: '../',
    projectsBase: '../projetos/es/',
    visualBase: '../visual/es/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: '../en/',
      es: './',
    }),
  }),
});

export const FUNNEL_LOCALE_META = Object.freeze({
  'pt-BR': Object.freeze({
    locale: 'pt-BR',
    routePath: '/comecar/',
    canonicalUrl: 'https://dula.one/comecar/',
    ogLocale: 'pt_BR',
    ogAlternateLocales: ['en_US', 'es_ES'],
    assetPrefix: './',
    homeHref: '../',
    projectsBase: '../projetos/',
    visualBase: '../visual/',
    relativeRoutes: Object.freeze({
      'pt-BR': './',
      en: './en/',
      es: './es/',
    }),
  }),
  en: Object.freeze({
    locale: 'en',
    routePath: '/comecar/en/',
    canonicalUrl: 'https://dula.one/comecar/en/',
    ogLocale: 'en_US',
    ogAlternateLocales: ['pt_BR', 'es_ES'],
    assetPrefix: '../',
    homeHref: '../../en/',
    projectsBase: '../../projetos/en/',
    visualBase: '../../visual/en/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: './',
      es: '../es/',
    }),
  }),
  es: Object.freeze({
    locale: 'es',
    routePath: '/comecar/es/',
    canonicalUrl: 'https://dula.one/comecar/es/',
    ogLocale: 'es_ES',
    ogAlternateLocales: ['pt_BR', 'en_US'],
    assetPrefix: '../',
    homeHref: '../../es/',
    projectsBase: '../../projetos/es/',
    visualBase: '../../visual/es/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: '../en/',
      es: './',
    }),
  }),
});

export const VISUAL_LOCALE_META = Object.freeze({
  'pt-BR': Object.freeze({
    locale: 'pt-BR',
    routePath: '/visual/',
    canonicalUrl: 'https://dula.one/visual/',
    ogLocale: 'pt_BR',
    ogAlternateLocales: ['en_US', 'es_ES'],
    assetPrefix: './',
    homeHref: '../',
    projectsBase: '../projetos/',
    relativeRoutes: Object.freeze({
      'pt-BR': './',
      en: './en/',
      es: './es/',
    }),
  }),
  en: Object.freeze({
    locale: 'en',
    routePath: '/visual/en/',
    canonicalUrl: 'https://dula.one/visual/en/',
    ogLocale: 'en_US',
    ogAlternateLocales: ['pt_BR', 'es_ES'],
    assetPrefix: '../',
    homeHref: '../../en/',
    projectsBase: '../../projetos/en/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: './',
      es: '../es/',
    }),
  }),
  es: Object.freeze({
    locale: 'es',
    routePath: '/visual/es/',
    canonicalUrl: 'https://dula.one/visual/es/',
    ogLocale: 'es_ES',
    ogAlternateLocales: ['pt_BR', 'en_US'],
    assetPrefix: '../',
    homeHref: '../../es/',
    projectsBase: '../../projetos/es/',
    relativeRoutes: Object.freeze({
      'pt-BR': '../',
      en: '../en/',
      es: './',
    }),
  }),
});

/**
 * Escapa caracteres especiais para insercao segura em texto ou atributos HTML.
 *
 * @param {unknown} value Texto de entrada.
 * @returns {string} Texto escapado com entidades HTML seguras.
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Consulta diretamente uma chave pontuada em um objeto de dicionario.
 *
 * @param {Record<string, unknown> | null | undefined} dictionary Objeto consultado.
 * @param {string} key Caminho pontuado.
 * @returns {unknown} Valor bruto ou `undefined`.
 */
function lookupRawValue(dictionary, key) {
  if (!dictionary || typeof key !== 'string' || !key.trim()) {
    return undefined;
  }

  let current = dictionary;
  for (const segment of key.split('.')) {
    if (current === null || typeof current !== 'object' || !(segment in current)) {
      return undefined;
    }
    current = current[segment];
  }
  return current;
}

/**
 * Resolve uma chave pontuada no dicionario ativo, recorrendo automaticamente ao
 * `pt-BR` original (`fallbackDictionary`) caso a chave ou traducao esteja ausente.
 *
 * @param {Record<string, unknown>} dictionary Objeto de traducoes principal.
 * @param {string} key Caminho pontuado (ex.: `hero.title`).
 * @param {Record<string, string | number>} [params={}] Variaveis de interpolacao `{var}`.
 * @param {Record<string, unknown> | null} [fallbackDictionary=null] Dicionario fallback `pt-BR`.
 * @returns {string | null} Texto resolvido ou `null` caso ausente em ambos.
 */
function resolveTranslation(dictionary, key, params = {}, fallbackDictionary = null) {
  const primaryValue = lookupRawValue(dictionary, key);
  let resolved =
    typeof primaryValue === 'string' && primaryValue.length > 0 ? primaryValue : null;

  if (resolved === null && fallbackDictionary && fallbackDictionary !== dictionary) {
    const fallbackValue = lookupRawValue(fallbackDictionary, key);
    if (typeof fallbackValue === 'string' && fallbackValue.length > 0) {
      resolved = fallbackValue;
    }
  }

  if (resolved === null) {
    return null;
  }

  return resolved.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, tokenName) => {
    if (params && Object.prototype.hasOwnProperty.call(params, tokenName)) {
      return String(params[tokenName]);
    }
    return match;
  });
}

/**
 * Resolve um array localizado com fallback automatico para `pt-BR`.
 *
 * @param {Record<string, unknown>} dictionary Dicionario principal.
 * @param {string} key Caminho pontuado.
 * @param {Record<string, unknown> | null} [fallbackDictionary=null] Dicionario fallback `pt-BR`.
 * @returns {Array<string>} Array resolvido ou lista vazia.
 */
function resolveTranslationArray(dictionary, key, fallbackDictionary = null) {
  const primary = lookupRawValue(dictionary, key);
  if (Array.isArray(primary) && primary.length > 0) {
    return primary.map((item) => String(item));
  }
  if (fallbackDictionary && fallbackDictionary !== dictionary) {
    const fallback = lookupRawValue(fallbackDictionary, key);
    if (Array.isArray(fallback)) {
      return fallback.map((item) => String(item));
    }
  }
  return [];
}

/**
 * Formata texto puro para HTML escapado mantendo `NewDreams` no componente bicolor oficial.
 *
 * @param {string} text Texto plano localizado.
 * @param {boolean} formatNewDreams Quando `true`, envolve `NewDreams` em `.brand-newdreams`.
 * @returns {string} HTML seguro pronto para insercao entre tags.
 */
function renderLocalizedInnerHtml(text, formatNewDreams) {
  if (!formatNewDreams) {
    return escapeHtml(text);
  }

  const badgeHtml =
    '<span class="brand-newdreams"><span class="brand-newdreams__new">New</span><span class="brand-newdreams__dreams">Dreams</span></span>';

  return String(text ?? '')
    .split(/(NewDreams)/g)
    .filter((part) => part.length > 0)
    .map((part) => (part === 'NewDreams' ? badgeHtml : escapeHtml(part)))
    .join('');
}

/**
 * Carrega os dicionarios de idioma em `src/js/i18n/translations/`.
 * `pt-BR.json` e obrigatorio; idiomas secundarios ausentes retornam `{}` para
 * ativar o fallback automatico para `pt-BR` sem interromper o servidor ou o build.
 *
 * @param {string} projectRoot Caminho absoluto da raiz do repositorio.
 * @returns {Promise<Record<'pt-BR' | 'en' | 'es', Record<string, unknown>>>} Mapa de dicionarios.
 */
export async function loadAllDictionaries(projectRoot) {
  const translationsDir = path.join(projectRoot, 'src', 'js', 'i18n', 'translations');
  const loaded = {};

  const ptRaw = await readFile(path.join(translationsDir, 'pt-BR.json'), 'utf8');
  loaded['pt-BR'] = JSON.parse(ptRaw);

  for (const locale of SUPPORTED_LOCALES) {
    if (locale === 'pt-BR') {
      continue;
    }
    try {
      const raw = await readFile(path.join(translationsDir, `${locale}.json`), 'utf8');
      loaded[locale] = JSON.parse(raw);
    } catch {
      loaded[locale] = {};
    }
  }

  return loaded;
}

/**
 * Gera o grafo multi-entidade JSON-LD localizado (SEO tradicional + GEO/AEO).
 *
 * @param {{
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandConfig: { brandName: string, email: string, homeUrl: string },
 *   featuredProjects: Array<{ id: string }>,
 *   servicePillars: Array<{ id: string }>,
 *   quickWinOffers: Array<{ slug: string }>
 * }} options Parametros de composicao semantica.
 * @returns {Record<string, unknown>} Objeto JSON-LD `@graph` completo.
 */
export function buildStructuredDataGraph({
  locale,
  dictionary,
  fallbackDictionary = null,
  brandConfig,
  featuredProjects,
  servicePillars,
  quickWinOffers,
}) {
  const meta = LOCALE_META[locale] || LOCALE_META['pt-BR'];
  const pageUrl = meta.canonicalUrl;

  const serviceOfferings = [
    ...(servicePillars || []).map((pillar) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name:
          resolveTranslation(
            dictionary,
            `services.pillars.${pillar.id}.title`,
            {},
            fallbackDictionary
          ) || pillar.id,
        description:
          resolveTranslation(
            dictionary,
            `services.pillars.${pillar.id}.summary`,
            {},
            fallbackDictionary
          ) || '',
      },
    })),
    ...(quickWinOffers || []).map((offer) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name:
          resolveTranslation(
            dictionary,
            `quickWins.offers.${offer.slug}.title`,
            {},
            fallbackDictionary
          ) || offer.slug,
        description:
          resolveTranslation(
            dictionary,
            `quickWins.offers.${offer.slug}.summary`,
            {},
            fallbackDictionary
          ) || '',
      },
    })),
  ];

  const featuredItems = (featuredProjects || []).map((project, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name:
      resolveTranslation(dictionary, `projects.${project.id}.title`, {}, fallbackDictionary) ||
      project.id,
    description:
      resolveTranslation(dictionary, `projects.${project.id}.summary`, {}, fallbackDictionary) || '',
    url: `${pageUrl}?case=${encodeURIComponent(project.id)}`,
  }));

  const knowsAbout = resolveTranslationArray(dictionary, 'seo.knowsAbout', fallbackDictionary);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': 'https://dula.one/#organization',
        name: brandConfig.brandName,
        url: brandConfig.homeUrl,
        mainEntityOfPage: pageUrl,
        logo: 'https://dula.one/assets/brand/logo-dula-one.svg',
        email: brandConfig.email,
        telephone: '+55-11-94265-9089',
        founder: {
          '@type': 'Person',
          name: 'Diego Agostinho Padula',
          jobTitle:
            resolveTranslation(dictionary, 'seo.founderJobTitle', {}, fallbackDictionary) ||
            'Engenheiro de Produção & Especialista em Engenharia de Software',
        },
        areaServed: ['BR', 'Worldwide'],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Praia Grande / São Paulo',
          addressRegion: 'SP',
          addressCountry: 'BR',
        },
        knowsAbout,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name:
            resolveTranslation(dictionary, 'seo.serviceCatalogName', {}, fallbackDictionary) ||
            'Serviços & Portfólio — Dula.One',
          itemListElement: serviceOfferings,
        },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name:
          resolveTranslation(dictionary, 'meta.title', {}, fallbackDictionary) ||
          brandConfig.brandName,
        description:
          resolveTranslation(dictionary, 'meta.description', {}, fallbackDictionary) || '',
        inLanguage: meta.locale,
        isPartOf: {
          '@id': 'https://dula.one/#organization',
        },
        about: {
          '@id': 'https://dula.one/#organization',
        },
        mainEntity: {
          '@id': `${pageUrl}#featured-cases`,
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${pageUrl}#featured-cases`,
        name:
          resolveTranslation(dictionary, 'seo.featuredListName', {}, fallbackDictionary) ||
          'Cases em Destaque — Dula.One',
        numberOfItems: featuredItems.length,
        itemListElement: featuredItems,
      },
    ],
  };
}

/**
 * Extrai o valor de um atributo em uma tag de abertura HTML.
 *
 * @param {string} openingTag Texto da tag `<tag ...>`.
 * @param {string} attrName Nome do atributo procurado.
 * @returns {string | null} Valor bruto do atributo ou `null`.
 */
function readTagAttribute(openingTag, attrName) {
  const regex = new RegExp(`\\s${attrName}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, 'i');
  const match = openingTag.match(regex);
  return match ? match[2] : null;
}

/**
 * Atualiza ou insere um atributo em uma tag de abertura HTML preservando estilo.
 *
 * @param {string} openingTag Tag `<tag ...>`.
 * @param {string} attrName Nome do atributo.
 * @param {string} newValue Valor ja plano (sera escapado).
 * @returns {string} Tag atualizada.
 */
function upsertTagAttribute(openingTag, attrName, newValue) {
  const escapedValue = escapeHtml(newValue);
  const regex = new RegExp(`(\\s${attrName}\\s*=\\s*)(["'])[\\s\\S]*?\\2`, 'i');
  if (regex.test(openingTag)) {
    return openingTag.replace(regex, `$1"${escapedValue}"`);
  }
  if (openingTag.endsWith('/>')) {
    return `${openingTag.slice(0, -2)} ${attrName}="${escapedValue}" />`;
  }
  return `${openingTag.slice(0, -1)} ${attrName}="${escapedValue}">`;
}

/**
 * Remove um atributo booleano ou valorado de uma tag de abertura HTML.
 *
 * @param {string} openingTag Tag `<tag ...>`.
 * @param {string} attrName Nome do atributo removido.
 * @returns {string} Tag sem o atributo.
 */
function removeTagAttribute(openingTag, attrName) {
  const regex = new RegExp(`\\s${attrName}(?:\\s*=\\s*(["'])[\\s\\S]*?\\1)?`, 'gi');
  return openingTag.replace(regex, '');
}

/**
 * Substitui deterministicamente o conteudo interno de todos os elementos que possuem
 * atributo `data-i18n="..."`, respeitando tags aninhadas de mesmo nome e fallback `pt-BR`.
 *
 * @param {string} html Documento HTML completo.
 * @param {Record<string, unknown>} dictionary Dicionario JSON do idioma alvo.
 * @param {Record<string, unknown> | null} [fallbackDictionary=null] Dicionario fallback `pt-BR`.
 * @returns {string} HTML com textos substituidos com seguranca.
 */
function applyDataI18nInnerContent(html, dictionary, fallbackDictionary = null) {
  let cursor = 0;
  let output = '';
  const attrRegex = /<([a-zA-Z0-9-]+)([^>]*\sdata-i18n=(["'])([^"']+)\3[^>]*)>/g;

  while (cursor < html.length) {
    attrRegex.lastIndex = cursor;
    const openMatch = attrRegex.exec(html);
    if (!openMatch) {
      output += html.slice(cursor);
      break;
    }

    const tagName = openMatch[1];
    const fullOpenTag = openMatch[0];
    const i18nKey = openMatch[4];
    const openStart = openMatch.index;
    const contentStart = openStart + fullOpenTag.length;

    output += html.slice(cursor, contentStart);

    // Procura tag de fechamento correspondente considerando aninhamento da mesma tag
    const tagScanRegex = new RegExp(`<(\\/?)${tagName}(?=[\\s>/])[^>]*>`, 'gi');
    tagScanRegex.lastIndex = contentStart;
    let depth = 1;
    let closeStart = -1;
    let scanMatch;

    while ((scanMatch = tagScanRegex.exec(html)) !== null) {
      const isClosing = scanMatch[1] === '/';
      if (isClosing) {
        depth -= 1;
        if (depth === 0) {
          closeStart = scanMatch.index;
          break;
        }
      } else if (!scanMatch[0].endsWith('/>')) {
        depth += 1;
      }
    }

    if (closeStart === -1) {
      cursor = contentStart;
      continue;
    }

    const translated = resolveTranslation(dictionary, i18nKey, {}, fallbackDictionary);
    if (translated !== null) {
      const isBrand = readTagAttribute(fullOpenTag, 'data-i18n-brand') === 'true';
      output += renderLocalizedInnerHtml(translated, isBrand);
    } else {
      output += html.slice(contentStart, closeStart);
    }

    cursor = closeStart;
  }

  return output;
}

/**
 * Monta o grafo JSON-LD (`WebSite`, `Organization`, `WebPage`) da Home oficial (`https://dula.one/`)
 * respeitando a regra `PT-BR First` e o fallback automatico para `pt-BR`.
 *
 * @param {{
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandConfig: ReturnType<import('../../src/js/data/BrandRepository.js').BrandRepository['getConfig']>,
 * }} params Dependencias de montagem semantica da Home.
 * @returns {Record<string, unknown>} Objeto JSON-LD pronto para serializacao.
 */
function buildHomeStructuredDataGraph({
  locale,
  dictionary,
  fallbackDictionary = null,
  brandConfig,
}) {
  const meta = HOME_LOCALE_META[locale] || HOME_LOCALE_META['pt-BR'];
  const pageUrl = meta.canonicalUrl;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://dula.one/#website',
        url: brandConfig.homeUrl,
        name:
          resolveTranslation(dictionary, 'home.seo.websiteName', {}, fallbackDictionary) ||
          brandConfig.brandName,
        inLanguage: meta.locale,
      },
      {
        '@type': 'Organization',
        '@id': 'https://dula.one/#organization',
        name: brandConfig.brandName,
        url: brandConfig.homeUrl,
        logo: 'https://dula.one/assets/brand/logo-dula-one.svg',
        email: brandConfig.email,
        telephone: '+55-11-94265-9089',
        description:
          resolveTranslation(
            dictionary,
            'home.seo.organizationDescription',
            {},
            fallbackDictionary
          ) || '',
        areaServed: ['BR', 'Worldwide'],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Praia Grande / São Paulo',
          addressRegion: 'SP',
          addressCountry: 'BR',
        },
        founder: {
          '@type': 'Person',
          name: 'Diego Agostinho Padula',
          jobTitle:
            resolveTranslation(dictionary, 'seo.founderJobTitle', {}, fallbackDictionary) ||
            'Engenheiro de Produção & Especialista em Engenharia de Software',
        },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name:
          resolveTranslation(dictionary, 'home.seo.homePageName', {}, fallbackDictionary) ||
          resolveTranslation(dictionary, 'home.meta.title', {}, fallbackDictionary) ||
          brandConfig.brandName,
        description:
          resolveTranslation(dictionary, 'home.meta.description', {}, fallbackDictionary) || '',
        isPartOf: {
          '@id': 'https://dula.one/#website',
        },
        about: {
          '@id': 'https://dula.one/#organization',
        },
        inLanguage: meta.locale,
      },
    ],
  };
}

/**
 * Aplica metadados `<head>`, grafo JSON-LD e prefixos relativos de ativos estaticos.
 *
 * @param {string} templateHtml HTML base de origem.
 * @param {{
 *   localeMeta: { locale: string, canonicalUrl: string, ogLocale: string, ogAlternateLocales: string[], assetPrefix: string },
 *   metaTitle: string,
 *   metaDescription: string,
 *   ogTitle: string,
 *   ogDescription: string,
 *   structuredData: Record<string, unknown>
 * }} options Parametros compartilhados entre Home e Projetos.
 * @returns {string} HTML com `<head>` e caminhos relativos atualizados.
 */
function applyHeadMetadataAndAssets(
  templateHtml,
  { localeMeta, metaTitle, metaDescription, ogTitle, ogDescription, structuredData }
) {
  let html = templateHtml;

  html = html.replace(/<html\s+lang=(["'])[^"']*\1>/i, `<html lang="${localeMeta.locale}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(metaTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/i,
    `<meta name="description" content="${escapeHtml(metaDescription)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${localeMeta.canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:locale" content="${localeMeta.ogLocale}" />`
  );

  let altLocaleIndex = 0;
  html = html.replace(/<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/>/gi, () => {
    const value = localeMeta.ogAlternateLocales[altLocaleIndex] || 'en_US';
    altLocaleIndex += 1;
    return `<meta property="og:locale:alternate" content="${value}" />`;
  });

  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:description" content="${escapeHtml(ogDescription)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${localeMeta.canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:alt" content="${escapeHtml(ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(ogDescription)}" />`
  );

  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n  ${JSON.stringify(structuredData, null, 2)}\n  </script>`
  );

  if (localeMeta.assetPrefix !== './') {
    html = html.replace(
      /(href|src)=(["'])\.\/(assets|styles|js)\//g,
      `$1=$2${localeMeta.assetPrefix}$3/`
    );
  }

  return html;
}

/**
 * Pre-renderiza atributos localizados (`aria-label`, `placeholder`, `alt`, WhatsApp),
 * seletor `PT | EN | ES` e links cruzados entre Home (`data-projects-link`) e Projetos (`data-home-link`).
 *
 * @param {string} html HTML parcial com `<head>` atualizado.
 * @param {{
 *   safeLocale: 'pt-BR' | 'en' | 'es',
 *   localeMeta: Record<string, any>,
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandRepository: import('../../src/js/data/BrandRepository.js').BrandRepository
 * }} params Parametros de localizacao em tags.
 * @returns {string} HTML com atributos atualizados.
 */
function applyLocalizedTagAttributes(
  html,
  { safeLocale, localeMeta, dictionary, fallbackDictionary, brandRepository }
) {
  return html.replace(/<[^>]+>/g, (tag) => {
    let updatedTag = tag;

    const ariaKey = readTagAttribute(updatedTag, 'data-i18n-aria-label');
    if (ariaKey) {
      const translated = resolveTranslation(dictionary, ariaKey, {}, fallbackDictionary);
      if (translated !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'aria-label', translated);
      }
    }

    const placeholderKey = readTagAttribute(updatedTag, 'data-i18n-placeholder');
    if (placeholderKey) {
      const translated = resolveTranslation(dictionary, placeholderKey, {}, fallbackDictionary);
      if (translated !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'placeholder', translated);
      }
    }

    const altKey = readTagAttribute(updatedTag, 'data-i18n-alt');
    if (altKey) {
      const translated = resolveTranslation(dictionary, altKey, {}, fallbackDictionary);
      if (translated !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'alt', translated);
      }
    }

    const waKey = readTagAttribute(updatedTag, 'data-i18n-wa');
    if (waKey) {
      const waMessage = resolveTranslation(dictionary, waKey, {}, fallbackDictionary);
      if (waMessage !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'href', brandRepository.buildWhatsAppUrl(waMessage));
      }
    }

    const langTarget = readTagAttribute(updatedTag, 'data-lang-switch');
    if (langTarget && langTarget in localeMeta.relativeRoutes) {
      updatedTag = upsertTagAttribute(updatedTag, 'href', localeMeta.relativeRoutes[langTarget]);
      if (langTarget === safeLocale) {
        updatedTag = upsertTagAttribute(updatedTag, 'aria-current', 'true');
      } else {
        updatedTag = removeTagAttribute(updatedTag, 'aria-current');
      }
    }

    if (localeMeta.homeHref && /\sdata-home-link(?:=|\s|>)/i.test(updatedTag)) {
      updatedTag = upsertTagAttribute(updatedTag, 'href', localeMeta.homeHref);
    }

    if (localeMeta.projectsBase && /\sdata-projects-link(?:=|\s|>)/i.test(updatedTag)) {
      const currentHref = readTagAttribute(updatedTag, 'href');
      if (currentHref && (currentHref.startsWith('./projetos/') || currentHref.startsWith('../projetos/'))) {
        const prefixLen = currentHref.startsWith('./projetos/')
          ? './projetos/'.length
          : '../projetos/'.length;
        let suffix = currentHref.slice(prefixLen).replaceAll('&amp;', '&');
        if (safeLocale === 'en') {
          suffix = suffix.replace('?busca=dados', '?busca=data');
        } else if (safeLocale === 'es') {
          suffix = suffix.replace('?busca=dados', '?busca=datos');
        }
        updatedTag = upsertTagAttribute(updatedTag, 'href', `${localeMeta.projectsBase}${suffix}`);
      }
    }

    if (localeMeta.visualBase && /\sdata-visual-link(?:=|\s|>)/i.test(updatedTag)) {
      const currentHref = readTagAttribute(updatedTag, 'href');
      if (currentHref && (currentHref.startsWith('./visual/') || currentHref.startsWith('../visual/'))) {
        const prefixLen = currentHref.startsWith('./visual/')
          ? './visual/'.length
          : '../visual/'.length;
        const suffix = currentHref.slice(prefixLen).replaceAll('&amp;', '&');
        updatedTag = upsertTagAttribute(updatedTag, 'href', `${localeMeta.visualBase}${suffix}`);
      }
    }

    const homeCounterPath = readTagAttribute(updatedTag, 'data-home-counter');
    if (homeCounterPath) {
      const counterPrefix = resolveTranslation(
        dictionary,
        `home.${homeCounterPath}.prefix`,
        {},
        fallbackDictionary
      );
      const counterSuffix = resolveTranslation(
        dictionary,
        `home.${homeCounterPath}.suffix`,
        {},
        fallbackDictionary
      );
      if (counterPrefix !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'data-counter-prefix', counterPrefix);
      }
      if (counterSuffix !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'data-counter-suffix', counterSuffix);
      }
    }

    const statId = readTagAttribute(updatedTag, 'data-stat-id');
    if (statId) {
      const statPrefix = resolveTranslation(
        dictionary,
        `hero.stats.${statId}.prefix`,
        {},
        fallbackDictionary
      );
      const statSuffix = resolveTranslation(
        dictionary,
        `hero.stats.${statId}.suffix`,
        {},
        fallbackDictionary
      );
      if (statPrefix !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'data-counter-prefix', statPrefix);
      }
      if (statSuffix !== null) {
        updatedTag = upsertTagAttribute(updatedTag, 'data-counter-suffix', statSuffix);
      }
    }

    return updatedTag;
  });
}

/**
 * Pre-renderiza `src/index.html` integralmente para o idioma solicitado,
 * usando automaticamente `fallbackDictionary` (`pt-BR`) na ausencia de chaves.
 *
 * @param {{
 *   templateHtml: string,
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandRepository: import('../../src/js/data/BrandRepository.js').BrandRepository,
 *   servicesRepository: import('../../src/js/data/ServicesRepository.js').ServicesRepository,
 *   portfolioRepository: import('../../src/js/data/PortfolioRepository.js').PortfolioRepository,
 *   quickWinsRepository: import('../../src/js/data/QuickWinsRepository.js').QuickWinsRepository,
 * }} params Dependencias de geracao estatica.
 * @returns {string} Documento HTML5 completo pronto para entrega HTTP ou minificacao.
 */
export function prerenderProjectsHtml({
  templateHtml,
  locale,
  dictionary,
  fallbackDictionary = null,
  brandRepository,
  servicesRepository,
  portfolioRepository,
  quickWinsRepository,
}) {
  const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
  const localeMeta = LOCALE_META[safeLocale];
  const brandConfig = brandRepository.getConfig();
  const projects = portfolioRepository.getProjects();
  const featuredProjects = projects.filter((item) => item.isFeatured);
  const servicePillars = servicesRepository.getPillars();
  const quickWinOffers = quickWinsRepository.getOffers();

  const metaTitle =
    resolveTranslation(dictionary, 'meta.title', {}, fallbackDictionary) || brandConfig.brandName;
  const metaDescription =
    resolveTranslation(dictionary, 'meta.description', {}, fallbackDictionary) || '';
  const ogTitle = resolveTranslation(dictionary, 'meta.ogTitle', {}, fallbackDictionary) || metaTitle;
  const ogDescription =
    resolveTranslation(dictionary, 'meta.ogDescription', {}, fallbackDictionary) || metaDescription;

  const structuredData = buildStructuredDataGraph({
    locale: safeLocale,
    dictionary,
    fallbackDictionary,
    brandConfig,
    featuredProjects,
    servicePillars,
    quickWinOffers,
  });

  let html = applyHeadMetadataAndAssets(templateHtml, {
    localeMeta,
    metaTitle,
    metaDescription,
    ogTitle,
    ogDescription,
    structuredData,
  });

  html = applyLocalizedTagAttributes(html, {
    safeLocale,
    localeMeta,
    dictionary,
    fallbackDictionary,
    brandRepository,
  });

  // Substituicao do texto inicial visivel dos 4 contadores `<strong data-stat-id="...">`
  html = html.replace(
    /(<strong\b[^>]*\sdata-stat-id=(["'])([^"']+)\2[^>]*>)([\s\S]*?)(<\/strong>)/gi,
    (fullMatch, openTag, _quote, statId, _inner, closeTag) => {
      const targetVal = readTagAttribute(openTag, 'data-counter-target') || '';
      const prefix =
        resolveTranslation(dictionary, `hero.stats.${statId}.prefix`, {}, fallbackDictionary) ?? '';
      const suffix =
        resolveTranslation(dictionary, `hero.stats.${statId}.suffix`, {}, fallbackDictionary) ?? '';
      return `${openTag}${escapeHtml(`${prefix}${targetVal}${suffix}`)}${closeTag}`;
    }
  );

  // Substituicao dos contadores rapidos iniciais por categoria no Hero (`5 entregas` / `5 deliveries`)
  const countsByCategory = projects.reduce((acc, project) => {
    acc[project.category] = (acc[project.category] ?? 0) + 1;
    return acc;
  }, {});

  html = html.replace(
    /(<button\b[^>]*\sdata-quick-category=(["'])([^"']+)\2[^>]*>[\s\S]*?<span\b[^>]*\sdata-quick-count[^>]*>)([\s\S]*?)(<\/span>)/gi,
    (fullMatch, prefixHtml, _quote, categoryId, _oldCount, closeSpan) => {
      const count = countsByCategory[categoryId] ?? 0;
      const tplKey = count === 1 ? 'hero.deliverySingular' : 'hero.deliveryPlural';
      const localizedCount =
        resolveTranslation(dictionary, tplKey, { count }, fallbackDictionary) ||
        (count === 1 ? '1 entrega' : `${count} entregas`);
      return `${prefixHtml}${escapeHtml(localizedCount)}${closeSpan}`;
    }
  );

  // Aplicacao de todos os elementos marcados com `data-i18n="..."`
  html = applyDataI18nInnerContent(html, dictionary, fallbackDictionary);

  return html;
}

/**
 * Pre-renderiza `src/home.html` para `/`, `/en/` e `/es/` usando o modelo `PT-BR First`
 * com fallback automatico integral para `pt-BR` na ausencia de chaves traduzidas.
 *
 * @param {{
 *   templateHtml: string,
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandRepository: import('../../src/js/data/BrandRepository.js').BrandRepository
 * }} params Dependencias de geracao estatica da Home.
 * @returns {string} Documento HTML5 completo da Home pronto para HTTP ou build.
 */
export function prerenderHomeHtml({
  templateHtml,
  locale,
  dictionary,
  fallbackDictionary = null,
  brandRepository,
}) {
  const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
  const localeMeta = HOME_LOCALE_META[safeLocale];
  const brandConfig = brandRepository.getConfig();

  const metaTitle =
    resolveTranslation(dictionary, 'home.meta.title', {}, fallbackDictionary) ||
    brandConfig.brandName;
  const metaDescription =
    resolveTranslation(dictionary, 'home.meta.description', {}, fallbackDictionary) || '';

  const structuredData = buildHomeStructuredDataGraph({
    locale: safeLocale,
    dictionary,
    fallbackDictionary,
    brandConfig,
  });

  let html = applyHeadMetadataAndAssets(templateHtml, {
    localeMeta,
    metaTitle,
    metaDescription,
    ogTitle: metaTitle,
    ogDescription: metaDescription,
    structuredData,
  });

  html = applyLocalizedTagAttributes(html, {
    safeLocale,
    localeMeta,
    dictionary,
    fallbackDictionary,
    brandRepository,
  });

  html = html.replace(
    /(<span\b[^>]*\sdata-home-counter=(["'])([^"']+)\2[^>]*>)([\s\S]*?)(<\/span>)/gi,
    (fullMatch, openTag, _quote, counterPath, _inner, closeTag) => {
      const targetVal = readTagAttribute(openTag, 'data-counter-target') || '';
      const prefix =
        resolveTranslation(dictionary, `home.${counterPath}.prefix`, {}, fallbackDictionary) ?? '';
      const suffix =
        resolveTranslation(dictionary, `home.${counterPath}.suffix`, {}, fallbackDictionary) ?? '';
      return `${openTag}${escapeHtml(`${prefix}${targetVal}${suffix}`)}${closeTag}`;
    }
  );

  html = applyDataI18nInnerContent(html, dictionary, fallbackDictionary);

  return html;
}

/**
 * Monta o grafo JSON-LD (`WebSite`, `ProfessionalService`, `WebPage`) da Pagina Funil (`/comecar/`).
 *
 * @param {{
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandConfig: ReturnType<import('../../src/js/data/BrandRepository.js').BrandRepository['getConfig']>,
 *   quickWinOffers: Array<{ slug: string }>
 * }} params Parametros semanticos da pagina funil.
 * @returns {Record<string, unknown>} Objeto JSON-LD `@graph`.
 */
function buildFunnelStructuredDataGraph({
  locale,
  dictionary,
  fallbackDictionary = null,
  brandConfig,
  quickWinOffers,
}) {
  const meta = FUNNEL_LOCALE_META[locale] || FUNNEL_LOCALE_META['pt-BR'];
  const pageUrl = meta.canonicalUrl;

  const serviceOfferings = (quickWinOffers || []).map((offer) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name:
        resolveTranslation(dictionary, `quickWins.offers.${offer.slug}.title`, {}, fallbackDictionary) ||
        offer.slug,
      description:
        resolveTranslation(dictionary, `quickWins.offers.${offer.slug}.summary`, {}, fallbackDictionary) ||
        '',
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://dula.one/#website',
        url: brandConfig.homeUrl,
        name:
          resolveTranslation(dictionary, 'home.seo.websiteName', {}, fallbackDictionary) ||
          brandConfig.brandName,
        inLanguage: meta.locale,
      },
      {
        '@type': 'ProfessionalService',
        '@id': 'https://dula.one/#organization',
        name: brandConfig.brandName,
        url: brandConfig.homeUrl,
        mainEntityOfPage: pageUrl,
        logo: 'https://dula.one/assets/brand/logo-dula-one.svg',
        email: brandConfig.email,
        telephone: '+55-11-94265-9089',
        areaServed: ['BR', 'Worldwide'],
        founder: {
          '@type': 'Person',
          name: 'Diego Agostinho Padula',
          jobTitle:
            resolveTranslation(dictionary, 'seo.founderJobTitle', {}, fallbackDictionary) ||
            'Engenheiro de Produção & Especialista em Engenharia de Software',
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name:
            resolveTranslation(dictionary, 'funnelPage.seo.serviceName', {}, fallbackDictionary) ||
            'Diagnóstico & Serviços Rápidos Dula.One',
          itemListElement: serviceOfferings,
        },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name:
          resolveTranslation(dictionary, 'funnelPage.seo.pageName', {}, fallbackDictionary) ||
          resolveTranslation(dictionary, 'funnelPage.meta.title', {}, fallbackDictionary) ||
          brandConfig.brandName,
        description:
          resolveTranslation(dictionary, 'funnelPage.meta.description', {}, fallbackDictionary) || '',
        isPartOf: {
          '@id': 'https://dula.one/#website',
        },
        about: {
          '@id': 'https://dula.one/#organization',
        },
        inLanguage: meta.locale,
      },
    ],
  };
}

/**
 * Pre-renderiza `src/funnel.html` para `/comecar/`, `/comecar/en/` e `/comecar/es/`
 * com SEO/GEO completo e fallback automatico para `pt-BR`.
 *
 * @param {{
 *   templateHtml: string,
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandRepository: import('../../src/js/data/BrandRepository.js').BrandRepository,
 *   quickWinsRepository: import('../../src/js/data/QuickWinsRepository.js').QuickWinsRepository
 * }} params Dependencias de pre-renderizacao da pagina funil.
 * @returns {string} HTML completo da pagina funil.
 */
export function prerenderFunnelHtml({
  templateHtml,
  locale,
  dictionary,
  fallbackDictionary = null,
  brandRepository,
  quickWinsRepository,
}) {
  const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
  const localeMeta = FUNNEL_LOCALE_META[safeLocale];
  const brandConfig = brandRepository.getConfig();
  const quickWinOffers = quickWinsRepository.getOffers();

  const metaTitle =
    resolveTranslation(dictionary, 'funnelPage.meta.title', {}, fallbackDictionary) ||
    brandConfig.brandName;
  const metaDescription =
    resolveTranslation(dictionary, 'funnelPage.meta.description', {}, fallbackDictionary) || '';
  const ogTitle =
    resolveTranslation(dictionary, 'funnelPage.meta.ogTitle', {}, fallbackDictionary) || metaTitle;
  const ogDescription =
    resolveTranslation(dictionary, 'funnelPage.meta.ogDescription', {}, fallbackDictionary) ||
    metaDescription;

  const structuredData = buildFunnelStructuredDataGraph({
    locale: safeLocale,
    dictionary,
    fallbackDictionary,
    brandConfig,
    quickWinOffers,
  });

  let html = applyHeadMetadataAndAssets(templateHtml, {
    localeMeta,
    metaTitle,
    metaDescription,
    ogTitle,
    ogDescription,
    structuredData,
  });

  html = applyLocalizedTagAttributes(html, {
    safeLocale,
    localeMeta,
    dictionary,
    fallbackDictionary,
    brandRepository,
  });

  html = applyDataI18nInnerContent(html, dictionary, fallbackDictionary);

  return html;
}

/**
 * Monta o grafo JSON-LD (`WebSite`, `Organization`, `CollectionPage`) da Vitrine Visual (`/visual/`).
 *
 * @param {{
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandConfig: ReturnType<import('../../src/js/data/BrandRepository.js').BrandRepository['getConfig']>,
 *   visualItems: Array<{ id: string }>
 * }} params Parametros semanticos da pagina visual.
 * @returns {Record<string, unknown>} Objeto JSON-LD `@graph`.
 */
function buildVisualStructuredDataGraph({
  locale,
  dictionary,
  fallbackDictionary = null,
  brandConfig,
  visualItems,
}) {
  const meta = VISUAL_LOCALE_META[locale] || VISUAL_LOCALE_META['pt-BR'];
  const pageUrl = meta.canonicalUrl;

  const listItems = (visualItems || []).map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name:
      resolveTranslation(dictionary, `visualPage.items.${item.id}.title`, {}, fallbackDictionary) ||
      item.id,
    description:
      resolveTranslation(dictionary, `visualPage.items.${item.id}.summary`, {}, fallbackDictionary) ||
      '',
    url: `${pageUrl}?item=${encodeURIComponent(item.id)}`,
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://dula.one/#website',
        url: brandConfig.homeUrl,
        name:
          resolveTranslation(dictionary, 'home.seo.websiteName', {}, fallbackDictionary) ||
          brandConfig.brandName,
        inLanguage: meta.locale,
      },
      {
        '@type': 'Organization',
        '@id': 'https://dula.one/#organization',
        name: brandConfig.brandName,
        url: brandConfig.homeUrl,
        logo: 'https://dula.one/assets/brand/logo-dula-one.svg',
        email: brandConfig.email,
        telephone: '+55-11-94265-9089',
        founder: {
          '@type': 'Person',
          name: 'Diego Agostinho Padula',
          jobTitle:
            resolveTranslation(dictionary, 'seo.founderJobTitle', {}, fallbackDictionary) ||
            'Engenheiro de Produção & Especialista em Engenharia de Software',
        },
      },
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name:
          resolveTranslation(dictionary, 'visualPage.seo.pageName', {}, fallbackDictionary) ||
          resolveTranslation(dictionary, 'visualPage.meta.title', {}, fallbackDictionary) ||
          brandConfig.brandName,
        description:
          resolveTranslation(dictionary, 'visualPage.meta.description', {}, fallbackDictionary) || '',
        isPartOf: {
          '@id': 'https://dula.one/#website',
        },
        about: {
          '@id': 'https://dula.one/#organization',
        },
        mainEntity: {
          '@type': 'ItemList',
          name:
            resolveTranslation(dictionary, 'visualPage.seo.collectionName', {}, fallbackDictionary) ||
            brandConfig.brandName,
          numberOfItems: listItems.length,
          itemListElement: listItems,
        },
        inLanguage: meta.locale,
      },
    ],
  };
}

/**
 * Injeta capas reais e contadores de galeria do manifesto visual nos cards de `src/visual.html`
 * antes do ajuste de prefixos de idioma (`/visual/`, `/visual/en/`, `/visual/es/`).
 *
 * @param {string} templateHtml HTML base de `src/visual.html`.
 * @param {{
 *   visualManifest?: { items?: Record<string, Array<{ src: string, width: number, height: number, isTallPage: boolean }>> } | null,
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null
 * }} params Manifesto visual e dicionarios de traducao.
 * @returns {string} HTML atualizado com capas, dimensoes e contadores.
 */
function applyVisualManifestToTemplate(templateHtml, { visualManifest, dictionary, fallbackDictionary }) {
  const manifestItems = visualManifest?.items;
  if (!manifestItems) {
    return templateHtml;
  }

  let html = templateHtml.replace(/<img\b[^>]*data-visual-cover=["']([^"']+)["'][^>]*>/gi, (imgTag, itemId) => {
    const photos = manifestItems[itemId];
    if (!Array.isArray(photos) || photos.length === 0) {
      return imgTag;
    }

    const cover = photos[0];
    let updatedTag = imgTag;
    updatedTag = upsertTagAttribute(updatedTag, 'src', cover.src);
    updatedTag = upsertTagAttribute(updatedTag, 'width', String(Number(cover.width) || 1280));
    updatedTag = upsertTagAttribute(updatedTag, 'height', String(Number(cover.height) || 800));

    const existingClass = readTagAttribute(updatedTag, 'class') || 'visual-card-img';
    const classSet = new Set(existingClass.split(/\s+/).filter(Boolean));
    if (cover.isTallPage) {
      classSet.add('visual-card-img--top');
    } else {
      classSet.delete('visual-card-img--top');
    }
    updatedTag = upsertTagAttribute(updatedTag, 'class', Array.from(classSet).join(' '));
    return updatedTag;
  });

  html = html.replace(
    /(<span\b[^>]*data-visual-count=["']([^"']+)["'][^>]*>)([\s\S]*?)(<\/span>)/gi,
    (_fullMatch, openTag, itemId, _inner, closeTag) => {
      const photos = manifestItems[itemId];
      const count = Array.isArray(photos) ? photos.length : 0;
      if (count <= 1) {
        const hiddenOpen = /\shidden(?==|\s|>|\/)/i.test(openTag)
          ? openTag
          : openTag.replace(/\s*>$/, ' hidden>');
        return `${hiddenOpen}${closeTag}`;
      }
      const cleanOpen = openTag.replace(/\s+hidden(?:=["'][^"']*["'])?(?=\s|>)/gi, '');
      const text =
        resolveTranslation(dictionary, 'visualPage.card.photosCount', { count }, fallbackDictionary) ||
        `${count} fotos`;
      return `${cleanOpen}${escapeHtml(text)}${closeTag}`;
    }
  );

  return html;
}

/**
 * Pre-renderiza `src/visual.html` para `/visual/`, `/visual/en/` e `/visual/es/`
 * com SEO/GEO completo e fallback automatico para `pt-BR`.
 *
 * @param {{
 *   templateHtml: string,
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandRepository: import('../../src/js/data/BrandRepository.js').BrandRepository,
 *   visualRepository: import('../../src/js/data/VisualShowcaseRepository.js').VisualShowcaseRepository,
 *   visualManifest?: { items?: Record<string, Array<any>> } | null
 * }} params Dependencias de pre-renderizacao da vitrine visual.
 * @returns {string} HTML completo da vitrine visual.
 */
export function prerenderVisualHtml({
  templateHtml,
  locale,
  dictionary,
  fallbackDictionary = null,
  brandRepository,
  visualRepository,
  visualManifest = null,
}) {
  const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
  const localeMeta = VISUAL_LOCALE_META[safeLocale];
  const brandConfig = brandRepository.getConfig();
  const visualItems = visualRepository.getItems();
  const hydratedTemplate = applyVisualManifestToTemplate(templateHtml, {
    visualManifest,
    dictionary,
    fallbackDictionary,
  });

  const metaTitle =
    resolveTranslation(dictionary, 'visualPage.meta.title', {}, fallbackDictionary) ||
    brandConfig.brandName;
  const metaDescription =
    resolveTranslation(dictionary, 'visualPage.meta.description', {}, fallbackDictionary) || '';
  const ogTitle =
    resolveTranslation(dictionary, 'visualPage.meta.ogTitle', {}, fallbackDictionary) || metaTitle;
  const ogDescription =
    resolveTranslation(dictionary, 'visualPage.meta.ogDescription', {}, fallbackDictionary) ||
    metaDescription;

  const structuredData = buildVisualStructuredDataGraph({
    locale: safeLocale,
    dictionary,
    fallbackDictionary,
    brandConfig,
    visualItems,
  });

  let html = applyHeadMetadataAndAssets(hydratedTemplate, {
    localeMeta,
    metaTitle,
    metaDescription,
    ogTitle,
    ogDescription,
    structuredData,
  });

  html = applyLocalizedTagAttributes(html, {
    safeLocale,
    localeMeta,
    dictionary,
    fallbackDictionary,
    brandRepository,
  });

  html = applyDataI18nInnerContent(html, dictionary, fallbackDictionary);

  const visualStatusText =
    resolveTranslation(
      dictionary,
      'visualPage.hero.statusAll',
      { count: visualItems.length },
      fallbackDictionary
    ) || `Exibindo todas as ${visualItems.length} peças visuais.`;
  html = html.replace(
    /(<p\b[^>]*data-visual-status[^>]*>)[\s\S]*?(<\/p>)/i,
    `$1${escapeHtml(visualStatusText)}$2`
  );

  return html;
}

const NOT_FOUND_ROUTE_MAP = Object.freeze({
  'pt-BR': Object.freeze({ home: '/', projects: '/projetos/', funnel: '/comecar/' }),
  en: Object.freeze({ home: '/en/', projects: '/projetos/en/', funnel: '/comecar/en/' }),
  es: Object.freeze({ home: '/es/', projects: '/projetos/es/', funnel: '/comecar/es/' }),
});

/**
 * Pre-renderiza `src/404.html` para `pt-BR`, `en` ou `es` com links de recuperacao localizados.
 *
 * @param {{
 *   templateHtml: string,
 *   locale: 'pt-BR' | 'en' | 'es',
 *   dictionary: Record<string, unknown>,
 *   fallbackDictionary?: Record<string, unknown> | null,
 *   brandRepository: import('../../src/js/data/BrandRepository.js').BrandRepository
 * }} params Dependencias de geracao da pagina 404.
 * @returns {string} Documento HTML5 completo da pagina 404.
 */
export function prerenderNotFoundHtml({
  templateHtml,
  locale,
  dictionary,
  fallbackDictionary = null,
  brandRepository,
}) {
  const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
  const brandConfig = brandRepository.getConfig();
  const routes = NOT_FOUND_ROUTE_MAP[safeLocale] || NOT_FOUND_ROUTE_MAP['pt-BR'];

  const metaTitle =
    resolveTranslation(dictionary, 'notFound.meta.title', {}, fallbackDictionary) ||
    brandConfig.brandName;
  const metaDescription =
    resolveTranslation(dictionary, 'notFound.meta.description', {}, fallbackDictionary) || '';

  let html = templateHtml;
  html = html.replace(/<html\s+lang=(["'])[^"']*\1>/i, `<html lang="${safeLocale}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(metaTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/i,
    `<meta name="description" content="${escapeHtml(metaDescription)}" />`
  );

  html = html.replace(/<[^>]+>/g, (tag) => {
    let updated = tag;
    const hashSuffix = readTagAttribute(updated, 'data-notfound-hash') || '';
    if (/\sdata-notfound-home(?:=|\s|>)/i.test(updated)) {
      updated = upsertTagAttribute(updated, 'href', `${routes.home}${hashSuffix}`);
    }
    if (/\sdata-notfound-projects(?:=|\s|>)/i.test(updated)) {
      updated = upsertTagAttribute(updated, 'href', `${routes.projects}${hashSuffix}`);
    }
    if (/\sdata-notfound-funnel(?:=|\s|>)/i.test(updated)) {
      updated = upsertTagAttribute(updated, 'href', `${routes.funnel}${hashSuffix}`);
    }
    const langBtn = readTagAttribute(updated, 'data-notfound-lang');
    if (langBtn) {
      if (langBtn === safeLocale) {
        updated = upsertTagAttribute(updated, 'aria-current', 'true');
      } else {
        updated = removeTagAttribute(updated, 'aria-current');
      }
    }
    return updated;
  });

  html = applyLocalizedTagAttributes(html, {
    safeLocale,
    localeMeta: {
      locale: safeLocale,
      relativeRoutes: { 'pt-BR': '/', en: '/en/', es: '/es/' },
      assetPrefix: '/',
    },
    dictionary,
    fallbackDictionary,
    brandRepository,
  });

  html = applyDataI18nInnerContent(html, dictionary, fallbackDictionary);

  return html;
}
