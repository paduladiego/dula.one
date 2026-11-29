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

test('Todos os ativos referenciados em src/home.html e src/index.html devem existir em src/assets/', async () => {
  for (const fileName of ['home.html', 'index.html']) {
    const html = await readFile(path.join(SRC_DIR, fileName), 'utf8');
    const matches = [...html.matchAll(/(?:\.\/)(assets\/[^"'\s)]+)/g)];
    assert.ok(matches.length > 0, `Esperados caminhos ./assets/ em src/${fileName}`);

    const uniqueRelAssets = new Set(matches.map((match) => match[1]));
    for (const relAsset of uniqueRelAssets) {
      const fullPath = path.join(SRC_DIR, ...relAsset.split('/'));
      const info = await stat(fullPath);
      assert.ok(info.isFile() && info.size > 0, `Ativo ausente ou vazio em src/${fileName}: ${relAsset}`);
    }
  }
});

test('Composition Root src/js/app.js, dicionario pt-BR.json, index.html e home.html devem estar presentes e integros', async () => {
  const indexHtml = await readFile(path.join(SRC_DIR, 'index.html'), 'utf8');
  const homeHtml = await readFile(path.join(SRC_DIR, 'home.html'), 'utf8');
  const homeCssStats = await stat(path.join(SRC_DIR, 'styles', 'home.css'));
  const componentsCss = await readFile(path.join(SRC_DIR, 'styles', 'components.css'), 'utf8');
  const appStats = await stat(path.join(SRC_DIR, 'js', 'app.js'));
  const dictStats = await stat(path.join(SRC_DIR, 'js', 'i18n', 'translations', 'pt-BR.json'));

  assert.ok(appStats.isFile() && appStats.size > 0, 'Composition Root src/js/app.js ausente');
  assert.ok(dictStats.isFile() && dictStats.size > 0, 'Dicionario src/js/i18n/translations/pt-BR.json ausente');
  assert.ok(homeCssStats.isFile() && homeCssStats.size > 0, 'Folha src/styles/home.css ausente');
  assert.ok(indexHtml.includes('src="./js/app.js"'), 'src/index.html deve importar ./js/app.js');
  assert.ok(homeHtml.includes('src="./js/app.js"'), 'src/home.html deve importar ./js/app.js');
  assert.ok(homeHtml.includes('href="./styles/home.css"'), 'src/home.html deve importar ./styles/home.css');
  assert.ok(indexHtml.includes('closedby="any"'), 'Dialog deve declarar closedby="any"');
  assert.ok(indexHtml.includes('fetchpriority="high"'), 'Preload do Hero deve declarar fetchpriority="high" em src/index.html');
  assert.ok(homeHtml.includes('fetchpriority="high"'), 'Preload do Hero deve declarar fetchpriority="high" em src/home.html');
  assert.ok(componentsCss.includes('backdrop-filter:'), 'Classe .glass deve aplicar backdrop-filter de desfoque');
});

test('Se 00_Dist existir, deve conter Home + /projetos/ nos 3 idiomas, minificados e livres de templates/dev', async (t) => {
  if (!(await directoryExists(DIST_ROOT_DIR))) {
    t.skip('00_Dist ausente (gerado apenas sob comando explicito do usuario).');
    return;
  }

  const distFiles = await listRelativeFiles(DIST_ROOT_DIR);
  for (const requiredFile of [
    'index.html',
    'en/index.html',
    'es/index.html',
    '.htaccess',
    'projetos/index.html',
    'projetos/en/index.html',
    'projetos/es/index.html',
    'projetos/.htaccess',
  ]) {
    assert.ok(distFiles.includes(requiredFile), `Artefato obrigatorio ausente em 00_Dist: ${requiredFile}`);
  }

  assert.equal(distFiles.includes('home.html'), false, 'Template bruto home.html nao deve vazar para 00_Dist/');
  assert.equal(
    distFiles.includes('projetos/home.html'),
    false,
    'Template bruto home.html nao deve vazar para 00_Dist/projetos/'
  );

  for (const file of distFiles) {
    assert.doesNotMatch(file, /\.(md|test\.mjs|spec\.mjs|cdr|zip)$/i, `Arquivo proibido em 00_Dist: ${file}`);
  }
});
