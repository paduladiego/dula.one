/**
 * Testes automatizados de padroes HTML, ergonomia tipografica, componente
 * bicolor NewDreams, estrutura de Servicos Rapidos, chaves data-i18n e barra LGPD.
 *
 * Responsabilidade: impedir regressoes de CSS inline no HTML, fontes abaixo
 * do piso minimo de leitura humana (14px / 0.875rem), vazamento de `innerHTML`,
 * perda da grafia oficial bicolor de NewDreams e grafia incorreta da marca `Dula.One`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { tokenizeBrandMentions } from '../src/js/core/DomSanitizer.js';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');
const STYLES_DIR = path.join(SRC_DIR, 'styles');
const JS_DIR = path.join(SRC_DIR, 'js');

const NEWDREAMS_BADGE_MARKUP =
  '<span class="brand-newdreams"><span class="brand-newdreams__new">New</span><span class="brand-newdreams__dreams">Dreams</span></span>';

/**
 * Lista recursivamente arquivos com extensoes especificadas dentro de um diretorio.
 *
 * @param {string} baseDir Diretorio raiz.
 * @param {Set<string>} allowedExtensions Extensoes aceitas com ponto inicial.
 * @returns {Promise<Array<string>>} Lista de caminhos absolutos.
 */
async function collectFilesByExtensions(baseDir, allowedExtensions) {
  const entries = await readdir(baseDir, { withFileTypes: true });
  const collected = [];

  for (const entry of entries) {
    const fullPath = path.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      collected.push(...(await collectFilesByExtensions(fullPath, allowedExtensions)));
    } else if (allowedExtensions.has(path.extname(entry.name).toLowerCase())) {
      collected.push(fullPath);
    }
  }

  return collected;
}

test('Documentos src/index.html, src/home.html, src/funnel.html, src/visual.html e src/404.html devem estar 100% livres de atributos style inline', async () => {
  for (const fileName of ['index.html', 'home.html', 'funnel.html', 'visual.html', '404.html']) {
    const html = await readFile(path.join(SRC_DIR, fileName), 'utf8');
    const inlineStyleMatches = html.match(/\sstyle\s*=\s*["'][^"']*["']/gi) ?? [];

    assert.equal(
      inlineStyleMatches.length,
      0,
      `Encontrados atributos style inline proibidos em src/${fileName}: ${inlineStyleMatches.join(', ')}`
    );
  }
});

test('Folhas CSS devem respeitar o piso ergonomico minimo de 0.875rem (14px) para leitura humana', async () => {
  const styleFiles = (await readdir(STYLES_DIR)).filter((fileName) => fileName.endsWith('.css'));
  assert.ok(styleFiles.length >= 4, 'Esperadas folhas CSS modulares em src/styles/');

  for (const fileName of styleFiles) {
    const cssRaw = await readFile(path.join(STYLES_DIR, fileName), 'utf8');
    const cssWithoutComments = cssRaw.replace(/\/\*[\s\S]*?\*\//g, '');

    const fontDeclarations = [
      ...cssWithoutComments.matchAll(/(?:font-size|--text-[a-z0-9-]+)\s*:\s*([^;]+);/gi),
    ];

    for (const declaration of fontDeclarations) {
      const valueExpr = declaration[1].trim();
      for (const unitMatch of valueExpr.matchAll(/(\d+(?:\.\d+)?)(rem|px)\b/gi)) {
        const numericValue = Number(unitMatch[1]);
        const unit = unitMatch[2].toLowerCase();
        const pixelEquivalent = unit === 'rem' ? numericValue * 16 : numericValue;

        assert.ok(
          pixelEquivalent >= 14,
          `Tamanho de fonte abaixo de 14px (${valueExpr}) detectado em src/styles/${fileName}`
        );
      }
    }
  }
});

test('Marca parceira NewDreams deve usar grafia bicolor oficial (#00d4ff e #ff245c) sem innerHTML', async () => {
  const tokensCss = await readFile(path.join(STYLES_DIR, 'tokens.css'), 'utf8');
  const componentsCss = await readFile(path.join(STYLES_DIR, 'components.css'), 'utf8');
  const html = await readFile(path.join(SRC_DIR, 'index.html'), 'utf8');

  assert.match(tokensCss, /--brand-newdreams-cyan\s*:\s*#00d4ff\b/i);
  assert.match(tokensCss, /--brand-newdreams-magenta\s*:\s*#ff245c\b/i);
  assert.ok(componentsCss.includes('.brand-newdreams__new'), 'Classe .brand-newdreams__new ausente');
  assert.ok(componentsCss.includes('.brand-newdreams__dreams'), 'Classe .brand-newdreams__dreams ausente');

  for (const [fileName, minBadges] of [
    ['index.html', 4],
    ['home.html', 1],
    ['funnel.html', 1],
    ['visual.html', 1],
  ]) {
    const htmlDoc = await readFile(path.join(SRC_DIR, fileName), 'utf8');
    const docBodyMatch = htmlDoc.match(/<body[\s\S]*?<\/body>/i);
    assert.ok(docBodyMatch, `Elemento <body> ausente em src/${fileName}`);

    const badgeOccurrences = docBodyMatch[0].split(NEWDREAMS_BADGE_MARKUP).length - 1;
    assert.ok(
      badgeOccurrences >= minBadges,
      `Esperadas pelo menos ${minBadges} ocorrencia(s) formatada(s) de NewDreams em src/${fileName}`
    );

    const bodyWithBadgeReplaced = docBodyMatch[0].replaceAll(NEWDREAMS_BADGE_MARKUP, ' ');
    const visibleTextOnly = bodyWithBadgeReplaced.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(
      visibleTextOnly,
      /NewDreams/,
      `Ocorrencia visivel de NewDreams fora de .brand-newdreams em src/${fileName}`
    );
  }

  const tokens = tokenizeBrandMentions('Parceria NewDreams Studio™ (newdreams.studio)');
  assert.deepEqual(tokens, [
    { type: 'text', value: 'Parceria ' },
    { type: 'brand-newdreams', value: 'NewDreams' },
    { type: 'text', value: ' Studio™ (newdreams.studio)' },
  ]);

  const jsFiles = await collectFilesByExtensions(JS_DIR, new Set(['.js']));
  assert.ok(jsFiles.length >= 8, 'Esperados modulos OOP em src/js/');
  for (const jsPath of jsFiles) {
    const jsSource = await readFile(jsPath, 'utf8');
    const relPath = path.relative(PROJECT_ROOT, jsPath);
    assert.doesNotMatch(jsSource, /\.innerHTML\s*=/, `Uso proibido de innerHTML em ${relPath}`);
  }
});

test('Esqueleto de Servicos Rapidos (#servicos-rapidos), data-i18n e barra LGPD devem estar presentes sem precos fixos', async () => {
  const html = await readFile(path.join(SRC_DIR, 'index.html'), 'utf8');

  assert.ok(html.includes('data-hero-quickwin-link'), 'Atalho de Servicos Rapidos ausente no Hero');
  assert.ok(html.includes('Preciso de um site para meu negócio'), 'Texto oficial do atalho ausente no Hero');
  assert.ok(html.includes('id="servicos-rapidos"'), 'Secao #servicos-rapidos ausente');
  assert.ok(html.includes('id="diagnostico-rapido"'), 'Bloco #diagnostico-rapido ausente');
  assert.ok(html.includes('data-i18n="quickWins.title"'), 'Chave data-i18n ausente em #servicos-rapidos');
  assert.ok(html.includes('data-i18n="quickWins.diagnostic.title"'), 'Chave data-i18n ausente em #diagnostico-rapido');
  assert.ok(html.includes('data-i18n="consent.text"'), 'Chave data-i18n ausente na barra LGPD');

  for (const offerSlug of ['express-page', 'admin-panel', 'rpa-automation', 'data-cleanup']) {
    assert.ok(
      html.includes(`data-quickwin-offer="${offerSlug}"`),
      `Oferta rapida obrigatoria ausente: ${offerSlug}`
    );
  }

  const quickWinsSection = html.match(/<section id="servicos-rapidos"[\s\S]*?<\/section>/i);
  assert.ok(quickWinsSection, 'Conteudo da secao #servicos-rapidos nao encontrado');
  assert.doesNotMatch(
    quickWinsSection[0],
    /R\$\s*\d/,
    'Secao #servicos-rapidos nao deve exibir valores fixos em reais na tela'
  );

  assert.ok(html.includes('id="lgpd-consent-bar"'), 'Barra discreta LGPD (#lgpd-consent-bar) ausente');
  assert.ok(html.includes('data-open-consent'), 'Botao de preferencias LGPD no rodape ausente');
});

test('Home src/home.html deve replicar as 7 secoes oficiais em PT-BR com ponte para /projetos/ e barra LGPD', async () => {
  const homeHtml = await readFile(path.join(SRC_DIR, 'home.html'), 'utf8');

  assert.ok(homeHtml.includes('data-page="home"'), 'Atributo data-page="home" ausente em <body>');
  for (const sectionId of [
    'inicio',
    'para-todos',
    'servicos',
    'como-trabalhamos',
    'resultados',
    'projetos-ideais',
    'contato',
  ]) {
    assert.ok(homeHtml.includes(`id="${sectionId}"`), `Secao obrigatoria ausente na Home: #${sectionId}`);
  }

  assert.ok(
    homeHtml.includes('href="./projetos/#servicos-rapidos"'),
    'Atalho da Home para ./projetos/#servicos-rapidos ausente'
  );
  assert.ok(homeHtml.includes('data-projects-link'), 'Links com data-projects-link ausentes na Home');
  assert.ok(
    homeHtml.includes('Preciso de um site para meu negócio'),
    'Atalho rapido oficial ausente no Hero da Home'
  );
  assert.ok(homeHtml.includes('id="lgpd-consent-bar"'), 'Barra discreta LGPD (#lgpd-consent-bar) ausente na Home');
  assert.ok(homeHtml.includes('data-open-consent'), 'Botao de preferencias LGPD ausente no rodape da Home');
});

test('Marca oficial deve ser grafada estritamente como Dula.One (nunca Dula One) em todo o codigo-fonte', async () => {
  const brandRepository = new BrandRepository();
  assert.equal(brandRepository.getConfig().brandName, 'Dula.One');

  const forbiddenBrandPattern = /\bDula(?:\s+|%20)One\b/i;
  for (const fileName of ['index.html', 'home.html', 'funnel.html', 'visual.html', '404.html']) {
    const html = await readFile(path.join(SRC_DIR, fileName), 'utf8');
    assert.ok(html.includes('Dula.One'), `Grafia oficial Dula.One esperada em src/${fileName}`);
    assert.doesNotMatch(
      html,
      forbiddenBrandPattern,
      `Encontrada grafia antiga "Dula One" em src/${fileName}; utilize sempre "Dula.One"`
    );
  }

  const jsAndJsonFiles = await collectFilesByExtensions(JS_DIR, new Set(['.js', '.json']));
  for (const filePath of jsAndJsonFiles) {
    const source = await readFile(filePath, 'utf8');
    const relPath = path.relative(PROJECT_ROOT, filePath);
    assert.doesNotMatch(
      source,
      forbiddenBrandPattern,
      `Encontrada grafia antiga "Dula One" em ${relPath}; utilize sempre "Dula.One"`
    );
  }

  const styleFiles = (await readdir(STYLES_DIR)).filter((fileName) => fileName.endsWith('.css'));
  for (const styleName of styleFiles) {
    const cssSource = await readFile(path.join(STYLES_DIR, styleName), 'utf8');
    assert.doesNotMatch(
      cssSource,
      forbiddenBrandPattern,
      `Encontrada grafia antiga "Dula One" em src/styles/${styleName}; utilize sempre "Dula.One"`
    );
  }
});
