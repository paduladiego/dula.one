/**
 * Suite automatizada de paridade de traducoes (`pt-BR`, `en`, `es`),
 * pre-renderizacao estatica multi-idioma (SEO/GEO + HTML sem JS),
 * preservacao de `?foco=...` no seletor de idiomas e regras de preco/marca.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { QuickWinsRepository } from '../src/js/data/QuickWinsRepository.js';
import { ServicesRepository } from '../src/js/data/ServicesRepository.js';
import { PortfolioRepository } from '../src/js/data/PortfolioRepository.js';
import { VisualShowcaseRepository } from '../src/js/data/VisualShowcaseRepository.js';
import { HeaderController } from '../src/js/navigation/HeaderController.js';
import { I18nService } from '../src/js/i18n/I18nService.js';
import {
  FUNNEL_LOCALE_META,
  HOME_LOCALE_META,
  LOCALE_META,
  VISUAL_LOCALE_META,
  SUPPORTED_LOCALES,
  loadAllDictionaries,
  prerenderFunnelHtml,
  prerenderHomeHtml,
  prerenderNotFoundHtml,
  prerenderProjectsHtml,
  prerenderVisualHtml,
} from '../scripts/lib/i18nPrerender.mjs';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const TEMPLATE_PATH = path.join(PROJECT_ROOT, 'src', 'index.html');
const HOME_TEMPLATE_PATH = path.join(PROJECT_ROOT, 'src', 'home.html');
const FUNNEL_TEMPLATE_PATH = path.join(PROJECT_ROOT, 'src', 'funnel.html');
const VISUAL_TEMPLATE_PATH = path.join(PROJECT_ROOT, 'src', 'visual.html');
const NOT_FOUND_TEMPLATE_PATH = path.join(PROJECT_ROOT, 'src', '404.html');

const dictionaries = await loadAllDictionaries(PROJECT_ROOT);
const templateHtml = await readFile(TEMPLATE_PATH, 'utf8');
const homeTemplateHtml = await readFile(HOME_TEMPLATE_PATH, 'utf8');
const funnelTemplateHtml = await readFile(FUNNEL_TEMPLATE_PATH, 'utf8');
const visualTemplateHtml = await readFile(VISUAL_TEMPLATE_PATH, 'utf8');
const notFoundTemplateHtml = await readFile(NOT_FOUND_TEMPLATE_PATH, 'utf8');

const brandRepository = new BrandRepository();
const quickWinsRepository = new QuickWinsRepository();
const servicesRepository = new ServicesRepository();
const portfolioRepository = new PortfolioRepository();
const visualRepository = new VisualShowcaseRepository();

/**
 * Coleta todas as chaves folha pontuadas e tipos de estrutura (string vs array)
 * para validar paridade exata entre os idiomas.
 *
 * @param {unknown} node Objeto ou valor JSON atual.
 * @param {string} [prefix=''] Caminho acumulado.
 * @param {Map<string, string>} [acc=new Map()] Mapa `{ chave: 'string' | 'array:<len>' }`.
 * @returns {Map<string, string>} Estrutura achatada comparavel.
 */
function flattenTranslationStructure(node, prefix = '', acc = new Map()) {
  if (Array.isArray(node)) {
    acc.set(prefix, `array:${node.length}`);
    node.forEach((item, index) => {
      assert.equal(typeof item, 'string', `Item ${index} em ${prefix} deve ser string`);
      assert.ok(item.trim().length > 0, `Item vazio detectado em ${prefix}[${index}]`);
    });
    return acc;
  }

  if (node !== null && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      flattenTranslationStructure(value, nextKey, acc);
    }
    return acc;
  }

  assert.equal(typeof node, 'string', `Valor em ${prefix} deve ser string`);
  assert.ok(node.trim().length > 0, `String vazia detectada em ${prefix}`);
  acc.set(prefix, 'string');
  return acc;
}

/**
 * Escapa caracteres especiais como o pre-renderizador HTML para comparar valores em `<head>` e `href`.
 *
 * @param {unknown} value Texto plano de entrada.
 * @returns {string} Texto com entidades HTML equivalentes as geradas por `i18nPrerender.mjs`.
 */
function escapeHtmlForAssertion(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Extrai todas as chaves `data-i18n*` declaradas em um template HTML.
 *
 * @param {string} htmlSource Codigo HTML do template.
 * @returns {Set<string>} Conjunto de chaves de traducao referenciadas.
 */
function extractHtmlI18nKeys(htmlSource) {
  const keys = new Set();
  const attrRegex = /\sdata-i18n(?:-(?:aria-label|placeholder|alt|wa))?\s*=\s*(["'])([^"']+)\1/g;
  let match;
  while ((match = attrRegex.exec(htmlSource)) !== null) {
    keys.add(match[2]);
  }
  return keys;
}

/**
 * Consulta uma chave pontuada em um dicionario JSON para verificacoes de fallback residual.
 *
 * @param {Record<string, unknown>} dictionary Dicionario alvo.
 * @param {string} dottedKey Caminho pontuado.
 * @returns {unknown} Valor resolvido ou `undefined`.
 */
function lookupDottedValue(dictionary, dottedKey) {
  let current = dictionary;
  for (const segment of dottedKey.split('.')) {
    if (current === null || typeof current !== 'object' || !(segment in current)) {
      return undefined;
    }
    current = current[segment];
  }
  return current;
}

test('Dicionarios pt-BR.json, en.json e es.json devem ter 100% de paridade integral (Home + /projetos/) sem fallback residual', () => {
  const baseline = flattenTranslationStructure(dictionaries['pt-BR']);

  for (const requiredSection of [
    'home.meta.title',
    'home.hero.titleLead',
    'home.stats.years.label',
    'home.forWho.title',
    'home.services.title',
    'home.howWeWork.title',
    'home.results.title',
    'home.idealProjects.title',
    'home.ctaBanner.title',
    'home.seo.websiteName',
  ]) {
    assert.ok(baseline.has(requiredSection), `Chave obrigatoria ausente em pt-BR.json: ${requiredSection}`);
  }

  for (const templateKey of new Set([
    ...extractHtmlI18nKeys(homeTemplateHtml),
    ...extractHtmlI18nKeys(funnelTemplateHtml),
    ...extractHtmlI18nKeys(visualTemplateHtml),
    ...extractHtmlI18nKeys(notFoundTemplateHtml),
    ...extractHtmlI18nKeys(templateHtml),
  ])) {
    for (const locale of SUPPORTED_LOCALES) {
      const resolvedValue = lookupDottedValue(dictionaries[locale], templateKey);
      assert.equal(
        typeof resolvedValue,
        'string',
        `Chave data-i18n* declarada no HTML ausente ou invalida em ${locale}.json: ${templateKey}`
      );
      assert.ok(
        resolvedValue.trim().length > 0,
        `Chave data-i18n* declarada no HTML vazia em ${locale}.json: ${templateKey}`
      );
    }
  }

  const homeNoFallbackKeys = [
    'home.meta.title',
    'home.meta.description',
    'home.hero.titleLead',
    'home.hero.subtitle',
    'home.forWho.title',
    'home.services.title',
    'home.howWeWork.title',
    'home.results.title',
    'home.idealProjects.title',
    'home.visualBand.title',
    'home.ctaBanner.title',
    'home.seo.organizationDescription',
    'funnelPage.meta.title',
    'funnelPage.proofs.title',
    'funnelPage.steps.title',
    'funnelPage.faq.title',
    'funnelPage.ctaBanner.title',
    'visualPage.meta.title',
    'visualPage.hero.titleHighlight',
    'visualPage.stages.immersiveWeb.title',
    'visualPage.stages.aiVideo.title',
    'visualPage.stages.softwareUi.title',
    'visualPage.bridge.title',
    'notFound.meta.title',
    'notFound.title',
    'notFound.ctaHome',
  ];

  for (const locale of ['en', 'es']) {
    const candidate = flattenTranslationStructure(dictionaries[locale]);
    assert.deepEqual(
      [...candidate.keys()].sort(),
      [...baseline.keys()].sort(),
      `Diferenca de chaves encontrada no dicionario ${locale}.json em relacao a pt-BR.json`
    );

    for (const [key, expectedShape] of baseline.entries()) {
      assert.equal(
        candidate.get(key),
        expectedShape,
        `Tamanho ou tipo divergente em ${locale}.json na chave "${key}"`
      );
    }

    for (const checkKey of homeNoFallbackKeys) {
      assert.notEqual(
        lookupDottedValue(dictionaries[locale], checkKey),
        lookupDottedValue(dictionaries['pt-BR'], checkKey),
        `Fallback residual em portugues detectado em ${locale}.json para "${checkKey}"`
      );
    }
  }
});

test('Todos os dicionarios devem respeitar Dula.One, NewDreams e zero precos fixos em Servicos Rapidos', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const rawJson = JSON.stringify(dictionaries[locale]);
    assert.doesNotMatch(
      rawJson,
      /\bDula(?:\s+|%20)One\b/i,
      `Grafia incorreta "Dula One" detectada em ${locale}.json`
    );

    const quickWinsText = JSON.stringify(dictionaries[locale].quickWins);
    assert.doesNotMatch(
      quickWinsText,
      /(?:R\$|US\$|\$|€)\s*\d/,
      `Preco fixo detectado em quickWins de ${locale}.json`
    );
  }
});

test('Pre-renderizacao estatica e seletor PT | EN | ES devem entregar SEO/GEO e funcionamento sem JS', () => {
  const newDreamsBadge =
    '<span class="brand-newdreams"><span class="brand-newdreams__new">New</span><span class="brand-newdreams__dreams">Dreams</span></span>';

  for (const locale of SUPPORTED_LOCALES) {
    const meta = LOCALE_META[locale];
    const dict = dictionaries[locale];
    const rendered = prerenderProjectsHtml({
      templateHtml,
      locale,
      dictionary: dict,
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
      servicesRepository,
      portfolioRepository,
      quickWinsRepository,
    });

    assert.ok(rendered.includes(`<html lang="${meta.locale}">`), `Atributo lang incorreto para ${locale}`);
    assert.ok(
      rendered.includes(`<title>${escapeHtmlForAssertion(dict.meta.title)}</title>`),
      `Tag <title> incorreta em /projetos/ (${locale})`
    );
    assert.ok(
      rendered.includes(`<meta name="description" content="${escapeHtmlForAssertion(dict.meta.description)}" />`),
      `Meta description incorreta em /projetos/ (${locale})`
    );
    assert.ok(rendered.includes(`<link rel="canonical" href="${meta.canonicalUrl}" />`), `Canonical incorreto em ${locale}`);
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="pt-BR" href="https://dula.one/projetos/" />'),
      `Tag hreflang pt-BR ausente em ${locale}`
    );
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="en" href="https://dula.one/projetos/en/" />'),
      `Tag hreflang en ausente em ${locale}`
    );
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="es" href="https://dula.one/projetos/es/" />'),
      `Tag hreflang es ausente em ${locale}`
    );
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="x-default" href="https://dula.one/projetos/" />'),
      `Tag hreflang x-default ausente em ${locale}`
    );
    assert.ok(rendered.includes(`<meta property="og:locale" content="${meta.ogLocale}" />`), `og:locale incorreto em ${locale}`);
    for (const altLocale of meta.ogAlternateLocales) {
      assert.ok(
        rendered.includes(`<meta property="og:locale:alternate" content="${altLocale}" />`),
        `og:locale:alternate (${altLocale}) ausente em /projetos/ (${locale})`
      );
    }
    assert.ok(
      rendered.includes(`<meta property="og:title" content="${escapeHtmlForAssertion(dict.meta.ogTitle)}" />`),
      `og:title incorreto em /projetos/ (${locale})`
    );
    assert.ok(
      rendered.includes(`<meta property="og:description" content="${escapeHtmlForAssertion(dict.meta.ogDescription)}" />`),
      `og:description incorreto em /projetos/ (${locale})`
    );
    assert.ok(
      rendered.includes(`<meta property="og:url" content="${meta.canonicalUrl}" />`),
      `og:url incorreto em /projetos/ (${locale})`
    );

    const inlineStyles = rendered.match(/\sstyle\s*=\s*["'][^"']*["']/gi) ?? [];
    assert.equal(inlineStyles.length, 0, `Estilo inline encontrado no HTML pre-renderizado de ${locale}`);
    assert.equal(rendered.includes('&amp;amp;'), false, `Duplo escape HTML detectado em /projetos/ (${locale})`);
    assert.doesNotMatch(
      rendered,
      /\bDula(?:\s+|%20)One\b/i,
      `Grafia incorreta "Dula One" detectada no HTML pre-renderizado de /projetos/ (${locale})`
    );

    const badgeCount = rendered.split(newDreamsBadge).length - 1;
    assert.ok(badgeCount >= 4, `Componente .brand-newdreams ausente no HTML pre-renderizado de ${locale}`);

    const jsonLdMatch = rendered.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(jsonLdMatch, `JSON-LD ausente em ${locale}`);
    const graphObj = JSON.parse(jsonLdMatch[1]);
    assert.ok(Array.isArray(graphObj['@graph']) && graphObj['@graph'].length === 3, `Grafo JSON-LD invalido em ${locale}`);
    const profServiceNode = graphObj['@graph'].find((node) => node['@type'] === 'ProfessionalService');
    const webPageNode = graphObj['@graph'].find((node) => node['@type'] === 'WebPage');
    const itemListNode = graphObj['@graph'].find((node) => node['@type'] === 'ItemList');
    assert.equal(profServiceNode?.founder?.jobTitle, dict.seo.founderJobTitle);
    assert.equal(profServiceNode?.hasOfferCatalog?.name, dict.seo.serviceCatalogName);
    assert.equal(webPageNode?.url, meta.canonicalUrl);
    assert.equal(webPageNode?.name, dict.meta.title);
    assert.equal(webPageNode?.description, dict.meta.description);
    assert.equal(webPageNode?.inLanguage, meta.locale);
    assert.equal(itemListNode?.name, dict.seo.featuredListName);

    assert.ok(rendered.includes(`href="${meta.homeHref}"`), `Link data-home-link incorreto em /projetos/ (${locale})`);
    assert.ok(
      rendered.includes(escapeHtmlForAssertion(brandRepository.buildWhatsAppUrl(dict.hero.waMessage))),
      `CTA WhatsApp da Hero nao pre-renderizado em /projetos/ (${locale})`
    );
    const activeLangMatch = rendered.match(new RegExp(`<a\\b[^>]*data-lang-switch="${locale}"[^>]*>`));
    assert.ok(
      activeLangMatch && activeLangMatch[0].includes('aria-current="true"'),
      `Seletor ativo com aria-current="true" ausente em /projetos/ (${locale})`
    );

    if (locale !== 'pt-BR') {
      assert.ok(rendered.includes('href="../styles/tokens.css"'), `Caminho relativo CSS incorreto em ${locale}`);
      assert.ok(rendered.includes('src="../js/app.js"'), `Caminho relativo JS incorreto em ${locale}`);
    }
    if (locale === 'en') {
      assert.ok(rendered.includes('Dula.One Quick-Win Services'), 'Titulo #servicos-rapidos nao traduzido em /en/');
      assert.ok(rendered.includes('Express Page for my business'), 'Textarea inicial nao traduzido em /en/');
    }
    if (locale === 'es') {
      assert.ok(rendered.includes('Servicios Rápidos Dula.One'), 'Titulo #servicos-rapidos nao traduzido em /es/');
      assert.ok(rendered.includes('Página Express para mi negocio'), 'Textarea inicial nao traduzido em /es/');
    }
  }

  // Preservacao de `?foco=` na alternancia entre idiomas
  assert.equal(
    I18nService.buildLocaleHref('en', {
      pathname: '/projetos/',
      search: '?foco=express-page',
      hash: '',
    }),
    './en/?foco=express-page'
  );
  assert.equal(
    I18nService.buildLocaleHref('es', {
      pathname: '/projetos/en/',
      search: '?foco=admin-panel',
      hash: '',
    }),
    '../es/?foco=admin-panel'
  );
  assert.equal(
    I18nService.buildLocaleHref('pt-BR', {
      pathname: '/projetos/es/',
      search: '?foco=rpa-automation',
      hash: '',
    }),
    '../?foco=rpa-automation'
  );
});

test('Na ausencia de chaves ou idioma em EN/ES, I18nService e pre-renderizacao devem herdar automaticamente pt-BR', () => {
  const partialService = new I18nService({
    locale: 'en',
    dictionary: { hero: { eyebrow: 'Custom EN Eyebrow' } },
    fallbackDictionary: dictionaries['pt-BR'],
  });

  assert.equal(partialService.t('hero.eyebrow'), 'Custom EN Eyebrow');
  assert.equal(partialService.t('quickWins.title'), dictionaries['pt-BR'].quickWins.title);
  assert.equal(
    partialService.t('projects.aeropost-saas-lgpd.title'),
    dictionaries['pt-BR'].projects['aeropost-saas-lgpd'].title
  );

  const fallbackPrerendered = prerenderProjectsHtml({
    templateHtml,
    locale: 'es',
    dictionary: {},
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
    servicesRepository,
    portfolioRepository,
    quickWinsRepository,
  });

  assert.ok(fallbackPrerendered.includes('<html lang="es">'));
  assert.ok(fallbackPrerendered.includes('Serviços Rápidos Dula.One'));
  assert.ok(fallbackPrerendered.includes('Configure seu Diagnóstico Rápido e Abra no WhatsApp'));

  const fallbackHomePrerendered = prerenderHomeHtml({
    templateHtml: homeTemplateHtml,
    locale: 'en',
    dictionary: {},
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
  });

  assert.ok(fallbackHomePrerendered.includes('<html lang="en">'));
  assert.ok(fallbackHomePrerendered.includes('Engenharia, Tecnologia e Design integrados para tirar'));
});

test('Home pre-renderizada deve atender /, /en/ e /es/ com SEO/GEO completo e funcionamento sem JS', () => {
  const newDreamsBadge =
    '<span class="brand-newdreams"><span class="brand-newdreams__new">New</span><span class="brand-newdreams__dreams">Dreams</span></span>';

  for (const locale of SUPPORTED_LOCALES) {
    const meta = HOME_LOCALE_META[locale];
    const dict = dictionaries[locale];
    const rendered = prerenderHomeHtml({
      templateHtml: homeTemplateHtml,
      locale,
      dictionary: dict,
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
    });

    assert.ok(rendered.includes(`<html lang="${meta.locale}">`), `lang incorreto na Home ${locale}`);
    assert.ok(
      rendered.includes(`<title>${escapeHtmlForAssertion(dict.home.meta.title)}</title>`),
      `Tag <title> incorreta na Home ${locale}`
    );
    assert.ok(
      rendered.includes(`<meta name="description" content="${escapeHtmlForAssertion(dict.home.meta.description)}" />`),
      `Meta description incorreta na Home ${locale}`
    );
    assert.ok(rendered.includes(`<link rel="canonical" href="${meta.canonicalUrl}" />`), `Canonical incorreto na Home ${locale}`);
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="pt-BR" href="https://dula.one/" />'),
      `Tag hreflang pt-BR ausente na Home ${locale}`
    );
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="en" href="https://dula.one/en/" />'),
      `Tag hreflang en ausente na Home ${locale}`
    );
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="es" href="https://dula.one/es/" />'),
      `Tag hreflang es ausente na Home ${locale}`
    );
    assert.ok(
      rendered.includes('<link rel="alternate" hreflang="x-default" href="https://dula.one/" />'),
      `Tag hreflang x-default ausente na Home ${locale}`
    );
    assert.ok(rendered.includes(`<meta property="og:locale" content="${meta.ogLocale}" />`), `og:locale incorreto na Home ${locale}`);
    for (const altLocale of meta.ogAlternateLocales) {
      assert.ok(
        rendered.includes(`<meta property="og:locale:alternate" content="${altLocale}" />`),
        `og:locale:alternate (${altLocale}) ausente na Home ${locale}`
      );
    }
    assert.ok(
      rendered.includes(`<meta property="og:title" content="${escapeHtmlForAssertion(dict.home.meta.title)}" />`),
      `og:title incorreto na Home ${locale}`
    );
    assert.ok(
      rendered.includes(`<meta property="og:description" content="${escapeHtmlForAssertion(dict.home.meta.description)}" />`),
      `og:description incorreto na Home ${locale}`
    );
    assert.ok(
      rendered.includes(`<meta property="og:url" content="${meta.canonicalUrl}" />`),
      `og:url incorreto na Home ${locale}`
    );

    const inlineStyles = rendered.match(/\sstyle\s*=\s*["'][^"']*["']/gi) ?? [];
    assert.equal(inlineStyles.length, 0, `Estilo inline encontrado na Home pre-renderizada de ${locale}`);
    assert.equal(rendered.includes('&amp;amp;'), false, `Duplo escape HTML detectado na Home (${locale})`);
    assert.doesNotMatch(
      rendered,
      /\bDula(?:\s+|%20)One\b/i,
      `Grafia incorreta "Dula One" detectada na Home pre-renderizada de ${locale}`
    );
    assert.ok(rendered.includes(newDreamsBadge), `Componente NewDreams ausente na Home ${locale}`);

    if (locale === 'pt-BR') {
      assert.ok(rendered.includes('Engenharia, Tecnologia e Design integrados para tirar'));
      assert.ok(rendered.includes('ATÉ 88%'));
    } else if (locale === 'en') {
      assert.ok(rendered.includes('Engineering, Technology, and Design integrated to bring'));
      assert.ok(rendered.includes('UP TO 88%'));
      assert.ok(rendered.includes('?busca=data#catalogo'));
    } else if (locale === 'es') {
      assert.ok(rendered.includes('Ingeniería, Tecnología y Diseño integrados para llevar'));
      assert.ok(rendered.includes('HASTA 88%'));
      assert.ok(rendered.includes('?busca=datos#catalogo'));
    }

    const jsonLdMatch = rendered.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(jsonLdMatch, `JSON-LD ausente na Home ${locale}`);
    const graphObj = JSON.parse(jsonLdMatch[1]);
    assert.ok(Array.isArray(graphObj['@graph']) && graphObj['@graph'].length === 3, `Grafo JSON-LD invalido na Home ${locale}`);
    const webSiteNode = graphObj['@graph'].find((node) => node['@type'] === 'WebSite');
    const organizationNode = graphObj['@graph'].find((node) => node['@type'] === 'Organization');
    const webPageNode = graphObj['@graph'].find((node) => node['@type'] === 'WebPage');
    assert.equal(webSiteNode?.inLanguage, meta.locale);
    assert.equal(webSiteNode?.name, dict.home.seo.websiteName);
    assert.equal(organizationNode?.description, dict.home.seo.organizationDescription);
    assert.equal(organizationNode?.founder?.jobTitle, dict.seo.founderJobTitle);
    assert.equal(webPageNode?.url, meta.canonicalUrl);
    assert.equal(webPageNode?.name, dict.home.seo.homePageName);
    assert.equal(webPageNode?.description, dict.home.meta.description);
    assert.equal(webPageNode?.inLanguage, meta.locale);

    assert.ok(
      rendered.includes(escapeHtmlForAssertion(brandRepository.buildWhatsAppUrl(dict.home.hero.defaultWaMessage))),
      `CTA WhatsApp da Hero nao pre-renderizado na Home ${locale}`
    );
    const activeLangMatch = rendered.match(new RegExp(`<a\\b[^>]*data-lang-switch="${locale}"[^>]*>`));
    assert.ok(
      activeLangMatch && activeLangMatch[0].includes('aria-current="true"'),
      `Seletor ativo com aria-current="true" ausente na Home ${locale}`
    );

    if (locale === 'pt-BR') {
      assert.ok(rendered.includes('href="./projetos/"'), 'Link de Projetos incorreto na Home pt-BR');
    } else {
      assert.ok(rendered.includes('href="../styles/home.css"'), `Caminho CSS relativo incorreto na Home ${locale}`);
      assert.ok(rendered.includes(`href="../projetos/${locale}/"`), `Link localizado de Projetos incorreto na Home ${locale}`);
    }
  }

  assert.equal(
    I18nService.buildLocaleHref('en', { pathname: '/', search: '', hash: '' }),
    './en/'
  );
  assert.equal(
    I18nService.buildLocaleHref('pt-BR', { pathname: '/es/', search: '', hash: '' }),
    '../'
  );

  let appliedHref = '';
  const mockWaAnchor = {
    getAttribute: (name) => (name === 'data-i18n-wa' ? 'home.hero.defaultWaMessage' : null),
    setAttribute: (name, value) => {
      if (name === 'href') {
        appliedHref = value;
      }
    },
  };
  const mockWaRoot = {
    querySelectorAll: (selector) => (selector === '[data-i18n-wa]' ? [mockWaAnchor] : []),
  };
  const fallbackClientService = new I18nService({
    locale: 'en',
    dictionary: {},
    fallbackDictionary: dictionaries['pt-BR'],
  });
  fallbackClientService.applyToDocument(mockWaRoot, null, brandRepository);
  assert.equal(
    appliedHref,
    brandRepository.buildWhatsAppUrl(dictionaries['pt-BR'].home.hero.defaultWaMessage)
  );
});

test('Seletor PT | EN | ES deve preservar a secao/posicao visual ao trocar idioma sem voltar ao topo', () => {
  const storageMap = new Map();
  const mockStorage = {
    getItem: (key) => storageMap.get(key) ?? null,
    setItem: (key, value) => storageMap.set(key, String(value)),
    removeItem: (key) => storageMap.delete(key),
  };

  let clickHandler = null;
  const sectionsSource = [
    { id: 'inicio', getBoundingClientRect: () => ({ top: -1640 }) },
    { id: 'resultados', getBoundingClientRect: () => ({ top: -120 }) },
    { id: 'contato', getBoundingClientRect: () => ({ top: 480 }) },
  ];

  const sourceDoc = {
    body: { dataset: { page: 'home' } },
    querySelectorAll: (selector) => {
      if (selector === '[data-lang-switch]') {
        return [];
      }
      if (selector === 'section[id]') {
        return sectionsSource;
      }
      return [];
    },
    addEventListener: (eventName, handler) => {
      if (eventName === 'click') {
        clickHandler = handler;
      }
    },
  };

  const sourceController = new HeaderController({
    toggleButton: null,
    navMenu: null,
    i18nService: new I18nService({ locale: 'pt-BR', dictionary: {} }),
    root: sourceDoc,
    windowObj: { scrollY: 1640, location: { pathname: '/', search: '', hash: '' } },
    storage: mockStorage,
  });
  sourceController.init();

  let prevented = false;
  const currentLangLink = {
    getAttribute: (name) => {
      if (name === 'data-lang-switch') {
        return 'pt-BR';
      }
      if (name === 'aria-current') {
        return 'true';
      }
      return null;
    },
    closest: (selector) => (selector === '[data-lang-switch]' ? currentLangLink : null),
  };
  clickHandler({ target: currentLangLink, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true, 'Clique no idioma ativo nao deve recarregar a pagina');
  assert.equal(storageMap.size, 0);

  const nextLangLink = {
    getAttribute: (name) => (name === 'data-lang-switch' ? 'en' : null),
    closest: (selector) => (selector === '[data-lang-switch]' ? nextLangLink : null),
  };
  clickHandler({ target: nextLangLink });
  assert.equal(storageMap.size, 1);

  const scrollCalls = [];
  const targetSectionsById = new Map([
    ['resultados', { id: 'resultados', getBoundingClientRect: () => ({ top: 1580 }) }],
  ]);
  const targetDoc = {
    body: { dataset: { page: 'home' } },
    getElementById: (id) => targetSectionsById.get(id) ?? null,
    querySelectorAll: () => [],
  };
  const targetWindow = {
    scrollY: 0,
    sessionStorage: mockStorage,
    location: { pathname: '/en/', search: '', hash: '' },
    scrollTo: (opts) => scrollCalls.push(opts),
    requestAnimationFrame: (cb) => cb(),
  };

  assert.equal(HeaderController.prepositionLocaleScroll(targetDoc, targetWindow), true);
  assert.deepEqual(scrollCalls[0], { top: 1700, left: 0, behavior: 'instant' });

  const targetController = new HeaderController({
    toggleButton: null,
    navMenu: null,
    root: targetDoc,
    windowObj: targetWindow,
    storage: mockStorage,
  });
  assert.equal(targetController.restoreScrollAfterLocaleSwitch(), true);
  assert.equal(storageMap.size, 0, 'Estado efemero de scroll deve ser removido apos restaurar');
});

test('Pagina Funil pre-renderizada deve atender /comecar/, /comecar/en/ e /comecar/es/ com SEO/GEO completo e fallback PT-BR', () => {
  const newDreamsBadge =
    '<span class="brand-newdreams"><span class="brand-newdreams__new">New</span><span class="brand-newdreams__dreams">Dreams</span></span>';

  for (const locale of SUPPORTED_LOCALES) {
    const meta = FUNNEL_LOCALE_META[locale];
    const dict = dictionaries[locale];
    const rendered = prerenderFunnelHtml({
      templateHtml: funnelTemplateHtml,
      locale,
      dictionary: dict,
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
      quickWinsRepository,
    });

    assert.ok(rendered.includes(`<html lang="${meta.locale}">`), `lang incorreto no Funil ${locale}`);
    assert.ok(
      rendered.includes(`<title>${escapeHtmlForAssertion(dict.funnelPage.meta.title)}</title>`),
      `Tag <title> incorreta no Funil ${locale}`
    );
    assert.ok(
      rendered.includes(`<meta name="description" content="${escapeHtmlForAssertion(dict.funnelPage.meta.description)}" />`),
      `Meta description incorreta no Funil ${locale}`
    );
    assert.ok(rendered.includes(`<link rel="canonical" href="${meta.canonicalUrl}" />`), `Canonical incorreto no Funil ${locale}`);
    assert.ok(rendered.includes('<link rel="alternate" hreflang="pt-BR" href="https://dula.one/comecar/" />'));
    assert.ok(rendered.includes('<link rel="alternate" hreflang="en" href="https://dula.one/comecar/en/" />'));
    assert.ok(rendered.includes('<link rel="alternate" hreflang="es" href="https://dula.one/comecar/es/" />'));
    assert.ok(rendered.includes('<link rel="alternate" hreflang="x-default" href="https://dula.one/comecar/" />'));
    assert.ok(rendered.includes(`<meta property="og:locale" content="${meta.ogLocale}" />`));
    for (const altLocale of meta.ogAlternateLocales) {
      assert.ok(rendered.includes(`<meta property="og:locale:alternate" content="${altLocale}" />`));
    }
    assert.ok(rendered.includes(`<meta property="og:title" content="${escapeHtmlForAssertion(dict.funnelPage.meta.ogTitle)}" />`));
    assert.ok(rendered.includes(`<meta property="og:description" content="${escapeHtmlForAssertion(dict.funnelPage.meta.ogDescription)}" />`));
    assert.ok(rendered.includes(`<meta property="og:url" content="${meta.canonicalUrl}" />`));

    const inlineStyles = rendered.match(/\sstyle\s*=\s*["'][^"']*["']/gi) ?? [];
    assert.equal(inlineStyles.length, 0, `Estilo inline encontrado no Funil pre-renderizado (${locale})`);
    assert.equal(rendered.includes('&amp;amp;'), false, `Duplo escape HTML detectado no Funil (${locale})`);
    assert.doesNotMatch(rendered, /\bDula(?:\s+|%20)One\b/i);
    assert.ok(rendered.includes(newDreamsBadge), `Componente NewDreams ausente no Funil (${locale})`);

    const jsonLdMatch = rendered.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(jsonLdMatch, `JSON-LD ausente no Funil (${locale})`);
    const graphObj = JSON.parse(jsonLdMatch[1]);
    assert.ok(Array.isArray(graphObj['@graph']) && graphObj['@graph'].length === 3);
    const webPageNode = graphObj['@graph'].find((node) => node['@type'] === 'WebPage');
    assert.equal(webPageNode?.url, meta.canonicalUrl);
    assert.equal(webPageNode?.name, dict.funnelPage.seo.pageName);
    assert.equal(webPageNode?.description, dict.funnelPage.meta.description);
    assert.equal(webPageNode?.inLanguage, meta.locale);

    assert.ok(rendered.includes(`href="${meta.homeHref}"`), `Link data-home-link incorreto no Funil (${locale})`);
    assert.ok(rendered.includes(`href="${meta.projectsBase}"`), `Link data-projects-link incorreto no Funil (${locale})`);
    assert.ok(
      rendered.includes(escapeHtmlForAssertion(brandRepository.buildWhatsAppUrl(dict.funnelPage.ctaBanner.waMessage))),
      `CTA WhatsApp final nao pre-renderizado no Funil (${locale})`
    );
    const activeLangMatch = rendered.match(new RegExp(`<a\\b[^>]*data-lang-switch="${locale}"[^>]*>`));
    assert.ok(activeLangMatch && activeLangMatch[0].includes('aria-current="true"'));
  }

  const fallbackFunnelRendered = prerenderFunnelHtml({
    templateHtml: funnelTemplateHtml,
    locale: 'es',
    dictionary: {},
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
    quickWinsRepository,
  });
  assert.ok(fallbackFunnelRendered.includes('<html lang="es">'));
  assert.ok(fallbackFunnelRendered.includes(dictionaries['pt-BR'].quickWins.offers['express-page'].title));
});

test('Pagina 404 pre-renderizada deve atender PT, EN e ES com rotas localizadas, zero inline CSS e CTA WhatsApp', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const dict = dictionaries[locale];
    const rendered = prerenderNotFoundHtml({
      templateHtml: notFoundTemplateHtml,
      locale,
      dictionary: dict,
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
    });

    assert.ok(rendered.includes(`<html lang="${locale}">`), `lang incorreto na 404 (${locale})`);
    assert.ok(
      rendered.includes(`<title>${escapeHtmlForAssertion(dict.notFound.meta.title)}</title>`),
      `Titulo incorreto na 404 (${locale})`
    );
    assert.ok(
      rendered.includes(`<meta name="description" content="${escapeHtmlForAssertion(dict.notFound.meta.description)}" />`)
    );

    const inlineStyles = rendered.match(/\sstyle\s*=\s*["'][^"']*["']/gi) ?? [];
    assert.equal(inlineStyles.length, 0);
    assert.doesNotMatch(rendered, /\bDula(?:\s+|%20)One\b/i);

    const expectedHomeHref = locale === 'pt-BR' ? '/' : `/${locale}/`;
    const expectedProjectsHref = locale === 'pt-BR' ? '/projetos/' : `/projetos/${locale}/`;
    const expectedFunnelHref = locale === 'pt-BR' ? '/comecar/' : `/comecar/${locale}/`;

    assert.ok(rendered.includes(`href="${expectedHomeHref}"`), `Home link incorreto na 404 (${locale})`);
    assert.ok(rendered.includes(`href="${expectedProjectsHref}"`), `Projects link incorreto na 404 (${locale})`);
    assert.ok(
      rendered.includes(`href="${expectedProjectsHref}#servicos-rapidos"`),
      `Quick Wins link incorreto na 404 (${locale})`
    );
    assert.ok(rendered.includes(`href="${expectedFunnelHref}"`), `Funnel link incorreto na 404 (${locale})`);
    assert.ok(
      rendered.includes(escapeHtmlForAssertion(brandRepository.buildWhatsAppUrl(dict.notFound.waMessage))),
      `CTA WhatsApp ausente na 404 (${locale})`
    );
  }
});

test('Vitrine Visual (/visual/) pre-renderizada deve atender /visual/, /visual/en/ e /visual/es/ com SEO/GEO completo e fallback PT-BR', () => {
  const newDreamsBadge =
    '<span class="brand-newdreams"><span class="brand-newdreams__new">New</span><span class="brand-newdreams__dreams">Dreams</span></span>';

  for (const locale of SUPPORTED_LOCALES) {
    const meta = VISUAL_LOCALE_META[locale];
    const dict = dictionaries[locale];
    const rendered = prerenderVisualHtml({
      templateHtml: visualTemplateHtml,
      locale,
      dictionary: dict,
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
      visualRepository,
    });

    assert.ok(rendered.includes(`<html lang="${meta.locale}">`), `lang incorreto em /visual/ (${locale})`);
    assert.ok(
      rendered.includes(`<title>${escapeHtmlForAssertion(dict.visualPage.meta.title)}</title>`),
      `Tag <title> incorreta em /visual/ (${locale})`
    );
    assert.ok(
      rendered.includes(`<meta name="description" content="${escapeHtmlForAssertion(dict.visualPage.meta.description)}" />`),
      `Meta description incorreta em /visual/ (${locale})`
    );
    assert.ok(rendered.includes(`<link rel="canonical" href="${meta.canonicalUrl}" />`), `Canonical incorreto em /visual/ (${locale})`);
    assert.ok(rendered.includes('<link rel="alternate" hreflang="pt-BR" href="https://dula.one/visual/" />'));
    assert.ok(rendered.includes('<link rel="alternate" hreflang="en" href="https://dula.one/visual/en/" />'));
    assert.ok(rendered.includes('<link rel="alternate" hreflang="es" href="https://dula.one/visual/es/" />'));
    assert.ok(rendered.includes('<link rel="alternate" hreflang="x-default" href="https://dula.one/visual/" />'));
    assert.ok(rendered.includes(`<meta property="og:locale" content="${meta.ogLocale}" />`));
    for (const altLocale of meta.ogAlternateLocales) {
      assert.ok(rendered.includes(`<meta property="og:locale:alternate" content="${altLocale}" />`));
    }
    assert.ok(rendered.includes(`<meta property="og:title" content="${escapeHtmlForAssertion(dict.visualPage.meta.ogTitle)}" />`));
    assert.ok(rendered.includes(`<meta property="og:description" content="${escapeHtmlForAssertion(dict.visualPage.meta.ogDescription)}" />`));
    assert.ok(rendered.includes(`<meta property="og:url" content="${meta.canonicalUrl}" />`));

    const inlineStyles = rendered.match(/\sstyle\s*=\s*["'][^"']*["']/gi) ?? [];
    assert.equal(inlineStyles.length, 0, `Estilo inline encontrado em /visual/ pre-renderizado (${locale})`);
    assert.equal(rendered.includes('&amp;amp;'), false, `Duplo escape HTML em /visual/ (${locale})`);
    assert.doesNotMatch(rendered, /\bDula(?:\s+|%20)One\b/i);
    assert.ok(rendered.includes(newDreamsBadge), `Componente NewDreams ausente em /visual/ (${locale})`);

    const jsonLdMatch = rendered.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(jsonLdMatch, `JSON-LD ausente em /visual/ (${locale})`);
    const graphObj = JSON.parse(jsonLdMatch[1]);
    assert.ok(Array.isArray(graphObj['@graph']) && graphObj['@graph'].length === 3);
    const collectionNode = graphObj['@graph'].find((node) => node['@type'] === 'CollectionPage');
    assert.equal(collectionNode?.url, meta.canonicalUrl);
    assert.equal(collectionNode?.name, dict.visualPage.seo.pageName);
    assert.equal(collectionNode?.description, dict.visualPage.meta.description);
    assert.equal(collectionNode?.inLanguage, meta.locale);
    assert.equal(collectionNode?.mainEntity?.numberOfItems, 11);
    assert.ok(rendered.includes('data-visual-open="iinoc-portal"'), `Item iinoc-portal ausente em /visual/ (${locale})`);
    assert.ok(
      rendered.includes('data-visual-open="iinockids-manager-app"'),
      `Item iinockids-manager-app ausente em /visual/ (${locale})`
    );
    assert.ok(
      rendered.includes('data-visual-open="whatslink-app"'),
      `Item whatslink-app ausente em /visual/ (${locale})`
    );
    assert.equal(
      rendered.includes('data-visual-open="aeropost-saas-ui"'),
      false,
      `Item removido aeropost-saas-ui nao deve constar em /visual/ (${locale})`
    );

    assert.ok(rendered.includes(`href="${meta.homeHref}"`), `Link data-home-link incorreto em /visual/ (${locale})`);
    assert.ok(rendered.includes(`href="${meta.projectsBase}"`), `Link data-projects-link incorreto em /visual/ (${locale})`);
    const activeLangMatch = rendered.match(new RegExp(`<a\\b[^>]*data-lang-switch="${locale}"[^>]*>`));
    assert.ok(activeLangMatch && activeLangMatch[0].includes('aria-current="true"'));

    if (locale !== 'pt-BR') {
      assert.ok(rendered.includes('href="../styles/visual.css"'));
      assert.ok(rendered.includes('src="../js/app.js"'));
    }
    if (locale === 'en') {
      assert.ok(rendered.includes('convince at first glance.'));
    }
    if (locale === 'es') {
      assert.ok(rendered.includes('convencen a primera vista.'));
    }
  }

  const fallbackVisualRendered = prerenderVisualHtml({
    templateHtml: visualTemplateHtml,
    locale: 'en',
    dictionary: {},
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
    visualRepository,
  });
  assert.ok(fallbackVisualRendered.includes('<html lang="en">'));
  assert.ok(fallbackVisualRendered.includes('convencem no primeiro olhar.'));
});

test('EN e ES nao devem manter resquicios em portugues nem lacunas de status/stack/twitter nas rotas pre-renderizadas', async () => {
  const enRaw = await readFile(path.join(PROJECT_ROOT, 'src', 'js', 'i18n', 'translations', 'en.json'), 'utf8');
  const esRaw = await readFile(path.join(PROJECT_ROOT, 'src', 'js', 'i18n', 'translations', 'es.json'), 'utf8');

  assert.equal(enRaw.includes('Dula, Ajudae!'), false, 'en.json nao deve manter saudacao "Dula, Ajudae!"');
  assert.equal(esRaw.includes('Dula, Ajudae!'), false, 'es.json nao deve manter saudacao "Dula, Ajudae!"');
  assert.equal(enRaw.includes('Revista Universo'), false, 'en.json nao deve misturar "Revista" com "Annual"');
  assert.equal(esRaw.includes('la frente ideal'), false, 'es.json deve usar masculino "el frente ideal"');

  const projectsEn = prerenderProjectsHtml({
    templateHtml,
    locale: 'en',
    dictionary: dictionaries.en,
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
    servicesRepository,
    portfolioRepository,
    quickWinsRepository,
  });
  assert.ok(projectsEn.includes('PDM / Taxonomy'), '/projetos/en/ deve traduzir PDM / Taxonomy');
  assert.ok(projectsEn.includes('Generative AI'), '/projetos/en/ deve traduzir Generative AI');
  assert.ok(projectsEn.includes('Computer Vision'), '/projetos/en/ deve traduzir Computer Vision');
  assert.ok(projectsEn.includes('name="twitter:title"'), '/projetos/en/ deve conter twitter:title localizado');

  const funnelEn = prerenderFunnelHtml({
    templateHtml: funnelTemplateHtml,
    locale: 'en',
    dictionary: dictionaries.en,
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
    quickWinsRepository,
  });
  assert.ok(
    funnelEn.includes('Showing real case proofs selected for the current focus.'),
    '/comecar/en/ deve localizar status inicial de provas reais'
  );

  const visualEn = prerenderVisualHtml({
    templateHtml: visualTemplateHtml,
    locale: 'en',
    dictionary: dictionaries.en,
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
    visualRepository,
  });
  assert.ok(
    visualEn.includes('Showing all 11 visual showcase items.'),
    '/visual/en/ deve localizar o status sr-only da vitrine visual'
  );
});
