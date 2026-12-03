/**
 * Pipeline nativo de build e distribuicao para https://dula.one/projetos.
 *
 * Responsabilidade: limpar `00_Dist/projetos/`, copiar seletivamente apenas os
 * arquivos de producao a partir de `src/`, otimizar/minificar HTML, CSS, JS,
 * JSON e SVG sem dependencias externas, e gerar o `.htaccess` de seguranca
 * compativel com hospedagem compartilhada Hostinger + WordPress.
 */

import { readdir, readFile, rm, mkdir, writeFile, copyFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { QuickWinsRepository } from '../src/js/data/QuickWinsRepository.js';
import { ServicesRepository } from '../src/js/data/ServicesRepository.js';
import { PortfolioRepository } from '../src/js/data/PortfolioRepository.js';
import {
  SUPPORTED_LOCALES,
  loadAllDictionaries,
  prerenderFunnelHtml,
  prerenderHomeHtml,
  prerenderNotFoundHtml,
  prerenderProjectsHtml,
} from './lib/i18nPrerender.mjs';
import { buildRobotsTxt, buildSitemapXml } from './lib/seoFilesGenerator.mjs';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SOURCE_DIR = path.join(PROJECT_ROOT, 'src');
const DIST_ROOT_DIR = path.join(PROJECT_ROOT, '00_Dist');
const DIST_TARGET_DIR = path.join(DIST_ROOT_DIR, 'projetos');
const DIST_FUNNEL_DIR = path.join(DIST_ROOT_DIR, 'comecar');

const FORBIDDEN_FILE_PATTERNS = [
  /^\.env/i,
  /\.test\./i,
  /\.spec\./i,
  /\.md$/i,
  /\.map$/i,
  /^Thumbs\.db$/i,
  /^\.DS_Store$/i,
];

/**
 * Verifica se um nome de arquivo viola a politica de publicacao limpa em `00_Dist/`.
 *
 * @param {string} fileName Nome do arquivo avaliado.
 * @returns {boolean} Retorna `true` caso o arquivo seja proibido no pacote final.
 */
function isForbiddenInDistribution(fileName) {
  return FORBIDDEN_FILE_PATTERNS.some((pattern) => pattern.test(fileName));
}

/**
 * Remove integralmente o diretorio de saida da distribuicao e recria a pasta limpa.
 *
 * @param {string} targetDirectory Caminho absoluto do diretorio de distribuicao alvo.
 * @returns {Promise<void>} Conclusao assincrona da limpeza.
 */
async function cleanDistributionDirectory(targetDirectory) {
  await rm(targetDirectory, { recursive: true, force: true });
  await mkdir(targetDirectory, { recursive: true });
}

/**
 * Minifica folhas de estilo CSS preservando espacos obrigatorios em `calc()` e `clamp()`.
 *
 * @param {string} cssSource Conteudo CSS original.
 * @returns {string} Conteudo CSS minificado e seguro para producao.
 */
function minifyCssContent(cssSource) {
  return cssSource
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}

/**
 * Minifica documentos HTML5 preservando conteudo textual e atributos.
 *
 * @param {string} htmlSource Conteudo HTML original.
 * @returns {string} Conteudo HTML otimizado para producao.
 */
function minifyHtmlContent(htmlSource) {
  return htmlSource
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Remove comentarios de linha e de bloco em JavaScript preservando literais de string,
 * template literals e URLs (como `https://dula.one`).
 *
 * @param {string} jsSource Codigo-fonte JavaScript ES Module.
 * @returns {string} Codigo JavaScript limpo e compactado por linha.
 */
function stripJsCommentsSafely(jsSource) {
  let result = '';
  let index = 0;
  const length = jsSource.length;
  let activeQuote = null;

  while (index < length) {
    const currentChar = jsSource[index];
    const nextChar = jsSource[index + 1] ?? '';

    if (activeQuote !== null) {
      result += currentChar;
      if (currentChar === '\\' && index + 1 < length) {
        result += nextChar;
        index += 2;
        continue;
      }
      if (currentChar === activeQuote) {
        activeQuote = null;
      }
      index += 1;
      continue;
    }

    if (currentChar === '"' || currentChar === "'" || currentChar === '`') {
      activeQuote = currentChar;
      result += currentChar;
      index += 1;
      continue;
    }

    if (currentChar === '/' && nextChar === '/') {
      index += 2;
      while (index < length && jsSource[index] !== '\n') {
        index += 1;
      }
      continue;
    }

    if (currentChar === '/' && nextChar === '*') {
      index += 2;
      while (index < length && !(jsSource[index] === '*' && jsSource[index + 1] === '/')) {
        index += 1;
      }
      index += 2;
      continue;
    }

    result += currentChar;
    index += 1;
  }

  return result
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n');
}

/**
 * Minifica arquivos SVG removendo comentarios XML e espacos redundantes entre tags.
 *
 * @param {string} svgSource Conteudo SVG original.
 * @returns {string} Conteudo SVG compactado.
 */
function minifySvgContent(svgSource) {
  return svgSource
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Gera o arquivo `.htaccess` de endurecimento HTTP (hardening) e cache para a subpasta
 * fisica `/projetos/` na Hostinger, bloqueando execucao de scripts e listagem de diretorios.
 *
 * @returns {string} Regras Apache `.htaccess` prontas para deploy.
 */
function buildHardenedHtaccessContent() {
  return [
    '# Dula.One - Hardening de Seguranca e Performance',
    'Options -Indexes -ExecCGI',
    'AddDefaultCharset UTF-8',
    'DirectoryIndex index.html',
    'ErrorDocument 404 /404.html',
    '',
    '<FilesMatch "\\.(php|phtml|phar|cgi|pl|py|sh|env|sql|sqlite|md|log)$">',
    '  Require all denied',
    '</FilesMatch>',
    '',
    '<IfModule mod_headers.c>',
    '  Header always set X-Content-Type-Options "nosniff"',
    '  Header always set X-Frame-Options "SAMEORIGIN"',
    '  Header always set Referrer-Policy "strict-origin-when-cross-origin"',
    '  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"',
    '</IfModule>',
    '',
    '<IfModule mod_expires.c>',
    '  ExpiresActive On',
    '  ExpiresByType text/html "access plus 0 seconds"',
    '  ExpiresByType text/css "access plus 1 month"',
    '  ExpiresByType application/javascript "access plus 1 month"',
    '  ExpiresByType image/webp "access plus 1 year"',
    '  ExpiresByType image/jpeg "access plus 1 year"',
    '  ExpiresByType image/avif "access plus 1 year"',
    '  ExpiresByType image/svg+xml "access plus 1 year"',
    '</IfModule>',
    '',
    '<IfModule mod_deflate.c>',
    '  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript application/json application/xml image/svg+xml',
    '</IfModule>',
    '',
  ].join('\n');
}

/**
 * Processa recursivamente um diretorio de origem copiando e otimizando apenas
 * arquivos permitidos para o diretorio de distribuicao correspondente.
 *
 * @param {string} currentSourceDir Diretorio atual de leitura dentro de `src/`.
 * @param {string} currentTargetDir Diretorio atual de escrita dentro de `00_Dist/projetos/`.
 * @returns {Promise<number>} Quantidade total de arquivos processados.
 */
async function copyAndOptimizeDirectory(currentSourceDir, currentTargetDir) {
  await mkdir(currentTargetDir, { recursive: true });
  const entries = await readdir(currentSourceDir, { withFileTypes: true });
  let processedCount = 0;

  for (const entry of entries) {
    if (isForbiddenInDistribution(entry.name)) {
      continue;
    }
    if (
      currentSourceDir === SOURCE_DIR &&
      (entry.name === 'index.html' ||
        entry.name === 'home.html' ||
        entry.name === 'funnel.html' ||
        entry.name === '404.html')
    ) {
      continue;
    }

    const sourcePath = path.join(currentSourceDir, entry.name);
    const targetPath = path.join(currentTargetDir, entry.name);

    if (entry.isDirectory()) {
      processedCount += await copyAndOptimizeDirectory(sourcePath, targetPath);
      continue;
    }

    const extension = path.extname(entry.name).toLowerCase();

    if (extension === '.html') {
      const raw = await readFile(sourcePath, 'utf8');
      await writeFile(targetPath, minifyHtmlContent(raw), 'utf8');
      processedCount += 1;
      continue;
    }

    if (extension === '.css') {
      const raw = await readFile(sourcePath, 'utf8');
      await writeFile(targetPath, minifyCssContent(raw), 'utf8');
      processedCount += 1;
      continue;
    }

    if (extension === '.js' || extension === '.mjs') {
      const raw = await readFile(sourcePath, 'utf8');
      await writeFile(targetPath, stripJsCommentsSafely(raw), 'utf8');
      processedCount += 1;
      continue;
    }

    if (extension === '.json') {
      const raw = await readFile(sourcePath, 'utf8');
      const parsed = JSON.parse(raw);
      await writeFile(targetPath, JSON.stringify(parsed), 'utf8');
      processedCount += 1;
      continue;
    }

    if (extension === '.svg') {
      const raw = await readFile(sourcePath, 'utf8');
      await writeFile(targetPath, minifySvgContent(raw), 'utf8');
      processedCount += 1;
      continue;
    }

    await copyFile(sourcePath, targetPath);
    processedCount += 1;
  }

  return processedCount;
}

/**
 *Verifica se o diretorio `src/` ja foi inicializado antes de empacotar.
 *
 * @param {string} directoryPath Caminho absoluto de `src/`.
 * @returns {Promise<boolean>} Retorna `true` se `src/` existir como diretorio.
 */
async function hasSourceDirectory(directoryPath) {
  try {
    const info = await stat(directoryPath);
    return info.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Executa o fluxo principal do pipeline de build (`--clean-only` ou build completo).
 *
 * Efeitos colaterais: limpa `00_Dist/projetos/` e grava artefatos finais prontos para deploy.
 * Excecoes: encerra com codigo de saida `1` em caso de ausencia de `src/` no modo build ou erro de I/O.
 *
 * @returns {Promise<void>}
 */
async function runBuildPipeline() {
  const isCleanOnly = process.argv.includes('--clean-only');

  await cleanDistributionDirectory(DIST_ROOT_DIR);
  if (isCleanOnly) {
    console.log('[build] Diretorio 00_Dist limpo com sucesso.');
    return;
  }

  const sourceExists = await hasSourceDirectory(SOURCE_DIR);
  if (!sourceExists) {
    console.error('[build] O diretorio src/ ainda nao foi criado. Conclua o Milestone 2 antes de gerar o pacote final.');
    process.exitCode = 1;
    return;
  }

  const [homeFiles, funnelFiles, projectFiles] = await Promise.all([
    copyAndOptimizeDirectory(SOURCE_DIR, DIST_ROOT_DIR),
    copyAndOptimizeDirectory(SOURCE_DIR, DIST_FUNNEL_DIR),
    copyAndOptimizeDirectory(SOURCE_DIR, DIST_TARGET_DIR),
  ]);

  // Gera as rotas estaticas pre-renderizadas da Home (`/`, `/en/`, `/es/`), Funil (`/comecar/`, `/comecar/en/`, `/comecar/es/`), Projetos (`/projetos/`, `/projetos/en/`, `/projetos/es/`) e `/404.html`
  const [homeTemplateHtml, funnelTemplateHtml, projectsTemplateHtml, notFoundTemplateHtml, dictionaries] =
    await Promise.all([
      readFile(path.join(SOURCE_DIR, 'home.html'), 'utf8'),
      readFile(path.join(SOURCE_DIR, 'funnel.html'), 'utf8'),
      readFile(path.join(SOURCE_DIR, 'index.html'), 'utf8'),
      readFile(path.join(SOURCE_DIR, '404.html'), 'utf8'),
      loadAllDictionaries(PROJECT_ROOT),
    ]);
  const brandRepository = new BrandRepository();
  const quickWinsRepository = new QuickWinsRepository();
  const servicesRepository = new ServicesRepository();
  const portfolioRepository = new PortfolioRepository();

  let prerenderedPages = 0;
  for (const locale of SUPPORTED_LOCALES) {
    const renderedHome = prerenderHomeHtml({
      templateHtml: homeTemplateHtml,
      locale,
      dictionary: dictionaries[locale],
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
    });
    const homeOutDir = locale === 'pt-BR' ? DIST_ROOT_DIR : path.join(DIST_ROOT_DIR, locale);
    await mkdir(homeOutDir, { recursive: true });
    await writeFile(path.join(homeOutDir, 'index.html'), minifyHtmlContent(renderedHome), 'utf8');
    prerenderedPages += 1;

    const renderedFunnel = prerenderFunnelHtml({
      templateHtml: funnelTemplateHtml,
      locale,
      dictionary: dictionaries[locale],
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
      quickWinsRepository,
    });
    const funnelOutDir = locale === 'pt-BR' ? DIST_FUNNEL_DIR : path.join(DIST_FUNNEL_DIR, locale);
    await mkdir(funnelOutDir, { recursive: true });
    await writeFile(path.join(funnelOutDir, 'index.html'), minifyHtmlContent(renderedFunnel), 'utf8');
    prerenderedPages += 1;

    const renderedProjects = prerenderProjectsHtml({
      templateHtml: projectsTemplateHtml,
      locale,
      dictionary: dictionaries[locale],
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
      servicesRepository,
      portfolioRepository,
      quickWinsRepository,
    });
    const projectOutDir = locale === 'pt-BR' ? DIST_TARGET_DIR : path.join(DIST_TARGET_DIR, locale);
    await mkdir(projectOutDir, { recursive: true });
    await writeFile(path.join(projectOutDir, 'index.html'), minifyHtmlContent(renderedProjects), 'utf8');
    prerenderedPages += 1;
  }

  const renderedNotFound = prerenderNotFoundHtml({
    templateHtml: notFoundTemplateHtml,
    locale: 'pt-BR',
    dictionary: dictionaries['pt-BR'],
    fallbackDictionary: dictionaries['pt-BR'],
    brandRepository,
  });
  await writeFile(path.join(DIST_ROOT_DIR, '404.html'), minifyHtmlContent(renderedNotFound), 'utf8');
  prerenderedPages += 1;

  const htaccessContent = buildHardenedHtaccessContent();
  const robotsTxtContent = buildRobotsTxt();
  const sitemapXmlContent = buildSitemapXml();
  await Promise.all([
    writeFile(path.join(DIST_ROOT_DIR, '.htaccess'), htaccessContent, 'utf8'),
    writeFile(path.join(DIST_FUNNEL_DIR, '.htaccess'), htaccessContent, 'utf8'),
    writeFile(path.join(DIST_TARGET_DIR, '.htaccess'), htaccessContent, 'utf8'),
    writeFile(path.join(DIST_ROOT_DIR, 'robots.txt'), robotsTxtContent, 'utf8'),
    writeFile(path.join(DIST_ROOT_DIR, 'sitemap.xml'), sitemapXmlContent, 'utf8'),
  ]);

  console.log(
    `[build] Pacote pronto em 00_Dist (${homeFiles + funnelFiles + projectFiles} arquivos estaticos + ${prerenderedPages} rotas i18n pre-renderizadas + robots.txt + sitemap.xml + .htaccess de seguranca).`
  );
}

runBuildPipeline().catch((error) => {
  console.error('[build] Falha inesperada durante a geracao do pacote:', error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
