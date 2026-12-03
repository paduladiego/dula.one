/**
 * Testes de integridade do codigo-fonte em `src/` e validacao condicional de `00_Dist/`.
 *
 * Regra operacional: `00_Dist/` so deve existir e ser validado quando o usuario
 * solicitar explicitamente sua geracao. Durante o desenvolvimento, a suite valida
 * integralmente `src/`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ServicesRepository } from '../src/js/data/ServicesRepository.js';
import { PortfolioRepository } from '../src/js/data/PortfolioRepository.js';
import { buildRobotsTxt, buildSitemapXml } from '../scripts/lib/seoFilesGenerator.mjs';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');
const DIST_ROOT_DIR = path.join(PROJECT_ROOT, '00_Dist');

const servicesRepository = new ServicesRepository();
const portfolioRepository = new PortfolioRepository();

/**
 * Verifica se um diretorio existe no sistema de arquivos.
 *
 * @param {string} dirPath Caminho absoluto avaliado.
 * @returns {Promise<boolean>}
 */
async function directoryExists(dirPath) {
  try {
    const info = await stat(dirPath);
    return info.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Lista recursivamente todos os arquivos relativos dentro de um diretorio.
 *
 * @param {string} baseDir Diretorio raiz da varredura.
 * @param {string} [prefix=''] Prefixo acumulado.
 * @returns {Promise<Array<string>>}
 */
async function listRelativeFiles(baseDir, prefix = '') {
  const entries = await readdir(baseDir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...(await listRelativeFiles(path.join(baseDir, entry.name), rel)));
    } else {
      results.push(rel);
    }
  }
  return results;
}

test('Todos os icones referenciados nos repositorios OOP devem existir em src/assets/', async () => {
  const referencedPaths = new Set([
    ...servicesRepository.getPillars().map((item) => item.icon),
    ...portfolioRepository.getProjects().map((item) => item.icon),
    ...portfolioRepository.getMethodSteps().map((item) => item.icon),
  ]);

  for (const relAsset of referencedPaths) {
    const cleanRel = relAsset.replace(/^\.\//, '');
    const fullPath = path.join(SRC_DIR, ...cleanRel.split('/'));
    const info = await stat(fullPath);
    assert.ok(info.isFile() && info.size > 0, `Ativo ausente ou vazio: ${relAsset}`);
  }
});

test('Todos os ativos referenciados em src/home.html, src/funnel.html, src/404.html e src/index.html devem existir em src/assets/', async () => {
  for (const fileName of ['home.html', 'funnel.html', '404.html', 'index.html']) {
    const html = await readFile(path.join(SRC_DIR, fileName), 'utf8');
    const matches = [...html.matchAll(/(?:\.\/|\/)(assets\/[^"'\s)]+)/g)];
    assert.ok(matches.length > 0, `Esperados caminhos de assets/ em src/${fileName}`);

    const uniqueRelAssets = new Set(matches.map((match) => match[1]));
    for (const relAsset of uniqueRelAssets) {
      const fullPath = path.join(SRC_DIR, ...relAsset.split('/'));
      const info = await stat(fullPath);
      assert.ok(info.isFile() && info.size > 0, `Ativo ausente ou vazio em src/${fileName}: ${relAsset}`);
    }
  }
});

test('Composition Root src/js/app.js, dicionario pt-BR.json, index.html, home.html, funnel.html e 404.html devem estar presentes e integros', async () => {
  const indexHtml = await readFile(path.join(SRC_DIR, 'index.html'), 'utf8');
  const homeHtml = await readFile(path.join(SRC_DIR, 'home.html'), 'utf8');
  const funnelHtml = await readFile(path.join(SRC_DIR, 'funnel.html'), 'utf8');
  const notFoundHtml = await readFile(path.join(SRC_DIR, '404.html'), 'utf8');
  const homeCssStats = await stat(path.join(SRC_DIR, 'styles', 'home.css'));
  const funnelCssStats = await stat(path.join(SRC_DIR, 'styles', 'funnel.css'));
  const notFoundCssStats = await stat(path.join(SRC_DIR, 'styles', 'notfound.css'));
  const funnelViewStats = await stat(path.join(SRC_DIR, 'js', 'funnel', 'FunnelPageView.js'));
  const notFoundControllerStats = await stat(
    path.join(SRC_DIR, 'js', 'effects', 'NotFoundSceneController.js')
  );
  const componentsCss = await readFile(path.join(SRC_DIR, 'styles', 'components.css'), 'utf8');
  const appStats = await stat(path.join(SRC_DIR, 'js', 'app.js'));
  const dictStats = await stat(path.join(SRC_DIR, 'js', 'i18n', 'translations', 'pt-BR.json'));

  assert.ok(appStats.isFile() && appStats.size > 0, 'Composition Root src/js/app.js ausente');
  assert.ok(dictStats.isFile() && dictStats.size > 0, 'Dicionario src/js/i18n/translations/pt-BR.json ausente');
  assert.ok(homeCssStats.isFile() && homeCssStats.size > 0, 'Folha src/styles/home.css ausente');
  assert.ok(funnelCssStats.isFile() && funnelCssStats.size > 0, 'Folha src/styles/funnel.css ausente');
  assert.ok(notFoundCssStats.isFile() && notFoundCssStats.size > 0, 'Folha src/styles/notfound.css ausente');
  assert.ok(funnelViewStats.isFile() && funnelViewStats.size > 0, 'Modulo src/js/funnel/FunnelPageView.js ausente');
  assert.ok(
    notFoundControllerStats.isFile() && notFoundControllerStats.size > 0,
    'Modulo src/js/effects/NotFoundSceneController.js ausente'
  );
  assert.ok(indexHtml.includes('src="./js/app.js"'), 'src/index.html deve importar ./js/app.js');
  assert.ok(homeHtml.includes('src="./js/app.js"'), 'src/home.html deve importar ./js/app.js');
  assert.ok(funnelHtml.includes('src="./js/app.js"'), 'src/funnel.html deve importar ./js/app.js');
  assert.ok(notFoundHtml.includes('src="/js/app.js"'), 'src/404.html deve importar /js/app.js');
  assert.ok(homeHtml.includes('href="./styles/home.css"'), 'src/home.html deve importar ./styles/home.css');
  assert.ok(funnelHtml.includes('href="./styles/funnel.css"'), 'src/funnel.html deve importar ./styles/funnel.css');
  assert.ok(notFoundHtml.includes('href="/styles/notfound.css"'), 'src/404.html deve importar /styles/notfound.css');
  assert.ok(indexHtml.includes('closedby="any"'), 'Dialog deve declarar closedby="any"');
  assert.ok(funnelHtml.includes('closedby="any"'), 'Dialog em funnel.html deve declarar closedby="any"');
  assert.ok(indexHtml.includes('fetchpriority="high"'), 'Preload do Hero deve declarar fetchpriority="high" em src/index.html');
  assert.ok(homeHtml.includes('fetchpriority="high"'), 'Preload do Hero deve declarar fetchpriority="high" em src/home.html');
  assert.ok(funnelHtml.includes('fetchpriority="high"'), 'Preload do Hero deve declarar fetchpriority="high" em src/funnel.html');
  assert.ok(componentsCss.includes('backdrop-filter:'), 'Classe .glass deve aplicar backdrop-filter de desfoque');
});

test('Se 00_Dist existir, deve conter Home + /comecar/ + /projetos/ + 404 nos 3 idiomas, minificados e livres de templates/dev', async (t) => {
  if (!(await directoryExists(DIST_ROOT_DIR))) {
    t.skip('00_Dist ausente (gerado apenas sob comando explicito do usuario).');
    return;
  }

  const distFiles = await listRelativeFiles(DIST_ROOT_DIR);
  for (const requiredFile of [
    'index.html',
    'en/index.html',
    'es/index.html',
    '404.html',
    'assets/brand/og-dula-one.jpg',
    'robots.txt',
    'sitemap.xml',
    '.htaccess',
    'comecar/index.html',
    'comecar/en/index.html',
    'comecar/es/index.html',
    'comecar/.htaccess',
    'projetos/index.html',
    'projetos/en/index.html',
    'projetos/es/index.html',
    'projetos/.htaccess',
  ]) {
    assert.ok(distFiles.includes(requiredFile), `Artefato obrigatorio ausente em 00_Dist: ${requiredFile}`);
  }

  assert.equal(distFiles.includes('home.html'), false, 'Template bruto home.html nao deve vazar para 00_Dist/');
  assert.equal(distFiles.includes('funnel.html'), false, 'Template bruto funnel.html nao deve vazar para 00_Dist/');
  assert.equal(
    distFiles.includes('comecar/home.html') ||
      distFiles.includes('comecar/funnel.html') ||
      distFiles.includes('comecar/404.html'),
    false,
    'Templates brutos nao devem vazar para 00_Dist/comecar/'
  );
  assert.equal(
    distFiles.includes('projetos/home.html') ||
      distFiles.includes('projetos/funnel.html') ||
      distFiles.includes('projetos/404.html'),
    false,
    'Templates brutos nao devem vazar para 00_Dist/projetos/'
  );

  for (const file of distFiles) {
    assert.doesNotMatch(file, /\.(md|test\.mjs|spec\.mjs|cdr|zip)$/i, `Arquivo proibido em 00_Dist: ${file}`);
  }

  for (const htaccessRelPath of ['.htaccess', 'comecar/.htaccess', 'projetos/.htaccess']) {
    const htaccessContent = await readFile(path.join(DIST_ROOT_DIR, ...htaccessRelPath.split('/')), 'utf8');
    for (const directive of [
      'Options -Indexes -ExecCGI',
      'AddDefaultCharset UTF-8',
      'ErrorDocument 404 /404.html',
      'X-Content-Type-Options',
      'X-Frame-Options',
      'Referrer-Policy',
      'mod_deflate.c',
    ]) {
      assert.ok(
        htaccessContent.includes(directive),
        `Diretiva de seguranca "${directive}" ausente em 00_Dist/${htaccessRelPath}`
      );
    }
  }

  const prerenderedHtmlPaths = [
    'index.html',
    'en/index.html',
    'es/index.html',
    'comecar/index.html',
    'comecar/en/index.html',
    'comecar/es/index.html',
    'projetos/index.html',
    'projetos/en/index.html',
    'projetos/es/index.html',
    '404.html',
  ];

  for (const htmlRelPath of prerenderedHtmlPaths) {
    const htmlContent = await readFile(path.join(DIST_ROOT_DIR, ...htmlRelPath.split('/')), 'utf8');
    assert.ok(htmlContent.trim().length > 0, `HTML vazio em 00_Dist/${htmlRelPath}`);
    assert.ok(htmlContent.includes('Dula.One'), `Marca Dula.One ausente em 00_Dist/${htmlRelPath}`);
    assert.doesNotMatch(htmlContent, /\bDula(?:\s+|%20)One\b/i, `Grafia incorreta Dula One em 00_Dist/${htmlRelPath}`);
    assert.doesNotMatch(
      htmlContent,
      /\sstyle\s*=\s*["'][^"']*["']/i,
      `Atributo style inline proibido em 00_Dist/${htmlRelPath}`
    );
    assert.equal(
      htmlContent.includes('&amp;amp;'),
      false,
      `Duplo escape HTML (&amp;amp;) proibido em 00_Dist/${htmlRelPath}`
    );
  }

  const distNotFoundHtml = await readFile(path.join(DIST_ROOT_DIR, '404.html'), 'utf8');
  assert.ok(distNotFoundHtml.includes('notfound-section'), 'Secao 404 ausente em 00_Dist/404.html');
  assert.ok(distNotFoundHtml.includes('data-notfound-canvas'), 'Canvas 404 ausente em 00_Dist/404.html');
  assert.ok(
    distNotFoundHtml.includes('href="/projetos/#servicos-rapidos"'),
    'Atalho /projetos/#servicos-rapidos ausente em 00_Dist/404.html'
  );

  for (const socialHtmlPath of ['index.html', 'comecar/index.html', 'projetos/index.html']) {
    const socialHtml = await readFile(path.join(DIST_ROOT_DIR, ...socialHtmlPath.split('/')), 'utf8');
    assert.ok(
      socialHtml.includes('https://dula.one/assets/brand/og-dula-one.jpg'),
      `Card og:image dedicado ausente em 00_Dist/${socialHtmlPath}`
    );
    assert.ok(
      socialHtml.includes('property="og:image:secure_url"'),
      `Tag og:image:secure_url ausente em 00_Dist/${socialHtmlPath}`
    );
    assert.ok(
      socialHtml.includes('property="og:image:width" content="1200"') ||
        socialHtml.includes('content="1200" property="og:image:width"'),
      `og:image:width 1200 ausente em 00_Dist/${socialHtmlPath}`
    );
    assert.ok(
      socialHtml.includes('property="og:image:height" content="630"') ||
        socialHtml.includes('content="630" property="og:image:height"'),
      `og:image:height 630 ausente em 00_Dist/${socialHtmlPath}`
    );
    assert.ok(
      socialHtml.includes('name="twitter:image"'),
      `Meta twitter:image ausente em 00_Dist/${socialHtmlPath}`
    );
  }

  for (const localeFile of ['pt-BR.json', 'en.json', 'es.json']) {
    const jsonRaw = await readFile(
      path.join(DIST_ROOT_DIR, 'js', 'i18n', 'translations', localeFile),
      'utf8'
    );
    const parsed = JSON.parse(jsonRaw);
    assert.ok(
      parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0,
      `Dicionario JSON invalido em 00_Dist/js/i18n/translations/${localeFile}`
    );
  }

  const [distRobotsTxt, distSitemapXml] = await Promise.all([
    readFile(path.join(DIST_ROOT_DIR, 'robots.txt'), 'utf8'),
    readFile(path.join(DIST_ROOT_DIR, 'sitemap.xml'), 'utf8'),
  ]);
  assert.ok(
    distRobotsTxt.includes('Sitemap: https://dula.one/sitemap.xml'),
    'Sitemap ausente em 00_Dist/robots.txt'
  );
  for (const canonicalUrl of [
    'https://dula.one/',
    'https://dula.one/en/',
    'https://dula.one/es/',
    'https://dula.one/projetos/',
    'https://dula.one/projetos/en/',
    'https://dula.one/projetos/es/',
    'https://dula.one/comecar/',
    'https://dula.one/comecar/en/',
    'https://dula.one/comecar/es/',
  ]) {
    assert.ok(
      distSitemapXml.includes(`<loc>${canonicalUrl}</loc>`),
      `Rota canonica ausente em 00_Dist/sitemap.xml: ${canonicalUrl}`
    );
  }
});

test('Gerador SEO deve produzir robots.txt e sitemap.xml multi-idioma valido com as 9 rotas canonicas', () => {
  const robots = buildRobotsTxt();
  assert.ok(robots.includes('User-agent: *'), 'robots.txt deve declarar User-agent: *');
  assert.ok(robots.includes('Allow: /'), 'robots.txt deve permitir rastreamento da raiz');
  assert.ok(robots.includes('Disallow: /404.html'), 'robots.txt deve excluir /404.html');
  assert.ok(robots.includes('Sitemap: https://dula.one/sitemap.xml'), 'robots.txt deve apontar para sitemap.xml');

  const sitemap = buildSitemapXml('2026-11-30');
  assert.ok(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'Cabecalho XML ausente em sitemap.xml');
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), 'Namespace xhtml ausente');
  assert.equal((sitemap.match(/<url>/g) ?? []).length, 9, 'sitemap.xml deve listar exatamente 9 entradas <url>');

  for (const expectedUrl of [
    'https://dula.one/',
    'https://dula.one/en/',
    'https://dula.one/es/',
    'https://dula.one/projetos/',
    'https://dula.one/projetos/en/',
    'https://dula.one/projetos/es/',
    'https://dula.one/comecar/',
    'https://dula.one/comecar/en/',
    'https://dula.one/comecar/es/',
  ]) {
    assert.ok(sitemap.includes(`<loc>${expectedUrl}</loc>`), `Rota ausente no sitemap.xml: ${expectedUrl}`);
  }

  for (const hreflang of ['pt-BR', 'en', 'es', 'x-default']) {
    assert.ok(
      sitemap.includes(`hreflang="${hreflang}"`),
      `Relacao hreflang="${hreflang}" ausente no sitemap.xml`
    );
  }
});
