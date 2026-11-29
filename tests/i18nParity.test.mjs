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
import { I18nService } from '../src/js/i18n/I18nService.js';
import {
  HOME_LOCALE_META,
  LOCALE_META,
  SUPPORTED_LOCALES,
  loadAllDictionaries,
  prerenderHomeHtml,
  prerenderProjectsHtml,
} from '../scripts/lib/i18nPrerender.mjs';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const TEMPLATE_PATH = path.join(PROJECT_ROOT, 'src', 'index.html');
const HOME_TEMPLATE_PATH = path.join(PROJECT_ROOT, 'src', 'home.html');

const dictionaries = await loadAllDictionaries(PROJECT_ROOT);
const templateHtml = await readFile(TEMPLATE_PATH, 'utf8');
const homeTemplateHtml = await readFile(HOME_TEMPLATE_PATH, 'utf8');

const brandRepository = new BrandRepository();
const quickWinsRepository = new QuickWinsRepository();
const servicesRepository = new ServicesRepository();
const portfolioRepository = new PortfolioRepository();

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

test('Dicionarios pt-BR.json, en.json e es.json devem ter 100% de paridade nas chaves de /projetos/ (regra PT-BR First para Home)', () => {
  const { home: ptHome, ...ptProjectsBaseline } = dictionaries['pt-BR'];
  assert.ok(ptHome && typeof ptHome === 'object', 'Namespace home obrigatorio em pt-BR.json');

  const homeKeys = flattenTranslationStructure(ptHome, 'home');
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
    assert.ok(homeKeys.has(requiredSection), `Chave obrigatoria ausente em pt-BR.json: ${requiredSection}`);
  }

  // Enquanto o site completo em PT-BR e finalizado antes da Milestone 11, a Home fica apenas em pt-BR.json
  // e os idiomas EN/ES herdam automaticamente `pt-BR` por fallback.
  const baseline = flattenTranslationStructure(ptProjectsBaseline);

  for (const locale of ['en', 'es']) {
    const { home: _ignoredHome, ...localeProjects } = dictionaries[locale];
    const candidate = flattenTranslationStructure(localeProjects);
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
    const rendered = prerenderProjectsHtml({
      templateHtml,
      locale,
      dictionary: dictionaries[locale],
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
      servicesRepository,
      portfolioRepository,
      quickWinsRepository,
    });

    assert.ok(rendered.includes(`<html lang="${meta.locale}">`), `Atributo lang incorreto para ${locale}`);
    assert.ok(rendered.includes(`<link rel="canonical" href="${meta.canonicalUrl}" />`), `Canonical incorreto em ${locale}`);
    assert.ok(rendered.includes(`hreflang="x-default"`), `Tag hreflang x-default ausente em ${locale}`);
    assert.ok(rendered.includes(`<meta property="og:locale" content="${meta.ogLocale}" />`), `og:locale incorreto em ${locale}`);

    const inlineStyles = rendered.match(/\sstyle\s*=\s*["'][^"']*["']/gi) ?? [];
    assert.equal(inlineStyles.length, 0, `Estilo inline encontrado no HTML pre-renderizado de ${locale}`);

    const badgeCount = rendered.split(newDreamsBadge).length - 1;
    assert.ok(badgeCount >= 4, `Componente .brand-newdreams ausente no HTML pre-renderizado de ${locale}`);

    const jsonLdMatch = rendered.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(jsonLdMatch, `JSON-LD ausente em ${locale}`);
    const graphObj = JSON.parse(jsonLdMatch[1]);
    assert.ok(Array.isArray(graphObj['@graph']) && graphObj['@graph'].length === 3, `Grafo JSON-LD invalido em ${locale}`);
    const webPageNode = graphObj['@graph'].find((node) => node['@type'] === 'WebPage');
    assert.equal(webPageNode?.inLanguage, meta.locale);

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
});

test('Home pre-renderizada deve atender /, /en/ e /es/ com SEO/GEO e fallback automatico para PT-BR', () => {
  const newDreamsBadge =
    '<span class="brand-newdreams"><span class="brand-newdreams__new">New</span><span class="brand-newdreams__dreams">Dreams</span></span>';

  for (const locale of SUPPORTED_LOCALES) {
    const meta = HOME_LOCALE_META[locale];
    const rendered = prerenderHomeHtml({
      templateHtml: homeTemplateHtml,
      locale,
      dictionary: dictionaries[locale],
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
    });

    assert.ok(rendered.includes(`<html lang="${meta.locale}">`), `lang incorreto na Home ${locale}`);
    assert.ok(rendered.includes(`<link rel="canonical" href="${meta.canonicalUrl}" />`), `Canonical incorreto na Home ${locale}`);
    assert.ok(rendered.includes(`<meta property="og:locale" content="${meta.ogLocale}" />`), `og:locale incorreto na Home ${locale}`);
    assert.ok(rendered.includes('Engenharia, Tecnologia e Design integrados para tirar'), `Copy PT-BR (ou fallback) ausente na Home ${locale}`);
    assert.ok(rendered.includes(newDreamsBadge), `Componente NewDreams ausente na Home ${locale}`);

    const jsonLdMatch = rendered.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(jsonLdMatch, `JSON-LD ausente na Home ${locale}`);
    const graphObj = JSON.parse(jsonLdMatch[1]);
    assert.ok(Array.isArray(graphObj['@graph']) && graphObj['@graph'].length === 3, `Grafo JSON-LD invalido na Home ${locale}`);
    const webPageNode = graphObj['@graph'].find((node) => node['@type'] === 'WebPage');
    assert.equal(webPageNode?.inLanguage, meta.locale);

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
