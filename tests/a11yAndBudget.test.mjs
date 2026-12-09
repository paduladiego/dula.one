/**
 * Auditoria automatizada de orcamento de peso JS/CSS, fluidez movel (`Issue 10.3`)
 * e conformidade estrutural WCAG 2.2 AA (`Issue 10.4`) em Home e `/projetos/`.
 *
 * Responsabilidade: assegurar zero dependencias externas em runtime, pacotes leves
 * de scripts/folhas de estilo, regras mobile-native e aderencia a landmarks, hierarquia
 * de titulos, rotulos de formularios, `aria-live`, alvos minimos de toque e foco visivel.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');

// Tetos agregados das 5 paginas + tema sob demanda em src/js/ e src/styles/
const MAX_JS_RAW_BYTES = 250 * 1024;
const MAX_JS_GZIP_BYTES = 75 * 1024;
const MAX_CSS_RAW_BYTES = 160 * 1024;
const MAX_CSS_GZIP_BYTES = 38 * 1024;
const MAX_ROUTE_CSS_RAW_BYTES = 85 * 1024;
const MAX_ROUTE_CSS_GZIP_BYTES = 22 * 1024;
const MAX_MINIMAL_THEME_RAW_BYTES = 16 * 1024;
const MAX_MINIMAL_THEME_GZIP_BYTES = Math.round(4.5 * 1024);

/**
 * Soma os bytes brutos e comprimidos (Gzip) de todos os arquivos com determinada extensao.
 *
 * @param {string} baseDir Diretorio raiz da varredura.
 * @param {string} targetExt Extensao alvo com ponto inicial (ex.: `.js`).
 * @returns {Promise<{ totalBytes: number, gzipBytes: number, fileCount: number }>} Medicao agregada.
 */
async function measureBytesByExtension(baseDir, targetExt) {
  const entries = await readdir(baseDir, { withFileTypes: true });
  let totalBytes = 0;
  let gzipBytes = 0;
  let fileCount = 0;

  for (const entry of entries) {
    const fullPath = path.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      const sub = await measureBytesByExtension(fullPath, targetExt);
      totalBytes += sub.totalBytes;
      gzipBytes += sub.gzipBytes;
      fileCount += sub.fileCount;
    } else if (path.extname(entry.name).toLowerCase() === targetExt) {
      const content = await readFile(fullPath);
      totalBytes += content.length;
      gzipBytes += gzipSync(content).length;
      fileCount += 1;
    }
  }

  return { totalBytes, gzipBytes, fileCount };
}

test('Issue 10.3: Orcamento enxuto de scripts JS, CSS modular, zero dependencias externas e fluidez movel', async () => {
  const [pkgRaw, baseCss, jsStats, cssStats] = await Promise.all([
    readFile(path.join(PROJECT_ROOT, 'package.json'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'base.css'), 'utf8'),
    measureBytesByExtension(path.join(SRC_DIR, 'js'), '.js'),
    measureBytesByExtension(path.join(SRC_DIR, 'styles'), '.css'),
  ]);

  const pkg = JSON.parse(pkgRaw);
  assert.equal(
    Object.keys(pkg.dependencies || {}).length,
    0,
    'Aplicacao deve manter zero dependencias externas em runtime'
  );

  assert.ok(jsStats.fileCount >= 10, 'Esperados modulos ES em src/js/');
  assert.ok(
    jsStats.totalBytes <= MAX_JS_RAW_BYTES,
    `Pacote JS fonte (${jsStats.totalBytes} B) excede orcamento bruto (${MAX_JS_RAW_BYTES} B)`
  );
  assert.ok(
    jsStats.gzipBytes <= MAX_JS_GZIP_BYTES,
    `Pacote JS comprimido (${jsStats.gzipBytes} B) excede teto de transferencia (${MAX_JS_GZIP_BYTES} B)`
  );

  assert.ok(cssStats.fileCount >= 5, 'Esperadas folhas CSS modulares em src/styles/');
  assert.ok(
    cssStats.totalBytes <= MAX_CSS_RAW_BYTES,
    `Folhas CSS brutas (${cssStats.totalBytes} B) excedem orcamento (${MAX_CSS_RAW_BYTES} B)`
  );
  assert.ok(
    cssStats.gzipBytes <= MAX_CSS_GZIP_BYTES,
    `Folhas CSS comprimidas (${cssStats.gzipBytes} B) excedem teto de transferencia (${MAX_CSS_GZIP_BYTES} B)`
  );

  assert.ok(baseCss.includes('touch-action: manipulation;'), 'base.css deve prevenir delay de duplo toque');
  assert.ok(baseCss.includes('-webkit-tap-highlight-color: transparent;'), 'base.css deve remover flash de toque');
  assert.ok(baseCss.includes('overscroll-behavior-x: none;'), 'base.css deve bloquear rubber-band horizontal');
  assert.ok(baseCss.includes('font-size: 16px;'), 'Campos de formulario devem usar >= 16px sem auto-zoom iOS');

  for (const pageFile of ['home.html', 'index.html', 'funnel.html', 'visual.html', '404.html']) {
    const html = await readFile(path.join(SRC_DIR, pageFile), 'utf8');
    const sheetRefs = [
      ...html.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?:\.?\/)styles\/([^"']+\.css)["'][^>]*>/gi),
    ].map((match) => match[1]);

    assert.ok(sheetRefs.length >= 3, `Esperadas folhas CSS locais em src/${pageFile}`);

    let routeRawBytes = 0;
    const routeCombinedChunks = [];
    for (const sheetName of sheetRefs) {
      const sheetBuffer = await readFile(path.join(SRC_DIR, 'styles', sheetName));
      routeRawBytes += sheetBuffer.length;
      routeCombinedChunks.push(sheetBuffer);
    }
    const routeGzipBytes = gzipSync(Buffer.concat(routeCombinedChunks)).length;

    assert.ok(
      routeRawBytes <= MAX_ROUTE_CSS_RAW_BYTES,
      `CSS carregado por src/${pageFile} (${routeRawBytes} B) excede teto por rota (${MAX_ROUTE_CSS_RAW_BYTES} B)`
    );
    assert.ok(
      routeGzipBytes <= MAX_ROUTE_CSS_GZIP_BYTES,
      `CSS comprimido carregado por src/${pageFile} (${routeGzipBytes} B) excede teto por rota (${MAX_ROUTE_CSS_GZIP_BYTES} B)`
    );
  }

  const minimalThemeBuffer = await readFile(path.join(SRC_DIR, 'styles', 'minimal-mode.css'));
  const minimalThemeGzipBytes = gzipSync(minimalThemeBuffer).length;
  assert.ok(
    minimalThemeBuffer.length <= MAX_MINIMAL_THEME_RAW_BYTES,
    `Tema sob demanda minimal-mode.css (${minimalThemeBuffer.length} B) excede orcamento bruto (${MAX_MINIMAL_THEME_RAW_BYTES} B)`
  );
  assert.ok(
    minimalThemeGzipBytes <= MAX_MINIMAL_THEME_GZIP_BYTES,
    `Tema sob demanda minimal-mode.css comprimido (${minimalThemeGzipBytes} B) excede orcamento (${MAX_MINIMAL_THEME_GZIP_BYTES} B)`
  );
});

test('Issue 10.4: Auditoria WCAG 2.2 AA (landmarks, hierarquia de headings, alvos >= 44px, labels, foco e aria-live)', async () => {
  const [homeHtml, funnelHtml, visualHtml, notFoundHtml, indexHtml, baseCss, layoutCss] = await Promise.all([
    readFile(path.join(SRC_DIR, 'home.html'), 'utf8'),
    readFile(path.join(SRC_DIR, 'funnel.html'), 'utf8'),
    readFile(path.join(SRC_DIR, 'visual.html'), 'utf8'),
    readFile(path.join(SRC_DIR, '404.html'), 'utf8'),
    readFile(path.join(SRC_DIR, 'index.html'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'base.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'layout.css'), 'utf8'),
  ]);

  for (const [fileName, html] of [
    ['home.html', homeHtml],
    ['funnel.html', funnelHtml],
    ['visual.html', visualHtml],
    ['404.html', notFoundHtml],
    ['index.html', indexHtml],
  ]) {
    assert.ok(html.includes('<a class="skip-link" href="#conteudo-principal"'), `Skip-link ausente em ${fileName}`);
    assert.ok(html.includes('<header'), `Landmark <header> ausente em ${fileName}`);
    assert.ok(html.includes('<main id="conteudo-principal"'), `Landmark <main> com ID alvo ausente em ${fileName}`);
    if (fileName !== '404.html') {
      assert.ok(html.includes('<footer'), `Landmark <footer> ausente em ${fileName}`);
    }

    // Hierarquia semantica continua de titulos (um <h1> e zero saltos de nivel como h2 -> h4)
    const headingMatches = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
    const h1Count = headingMatches.filter((level) => level === 1).length;
    assert.equal(h1Count, 1, `Esperado exatamente 1 <h1> em ${fileName}`);
    for (let i = 1; i < headingMatches.length; i += 1) {
      const diff = headingMatches[i] - headingMatches[i - 1];
      assert.ok(
        diff <= 1,
        `Salto de nivel de titulo (h${headingMatches[i - 1]} -> h${headingMatches[i]}) detectado em ${fileName}`
      );
    }

    // Todos os botoes estaticos declaram type="button" explicito
    for (const [, attrs] of html.matchAll(/<button\b([^>]*)>/gi)) {
      assert.match(attrs, /\btype=["']button["']/i, `Botao sem type="button" em ${fileName}: <button ${attrs}>`);
    }

    // Links externos target="_blank" garantem rel="noopener noreferrer"
    for (const [, attrs] of html.matchAll(/<a\b([^>]*target=["']_blank["'][^>]*)>/gi)) {
      assert.match(
        attrs,
        /\brel=["'][^"']*noopener[^"']*noreferrer[^"']*["']/i,
        `Link _blank sem rel="noopener noreferrer" em ${fileName}`
      );
    }

    // Imagens sempre possuem atributo alt (vazio apenas se decorativas)
    for (const [, attrs] of html.matchAll(/<img\b([^>]*)>/gi)) {
      assert.match(attrs, /\balt=/i, `Imagem sem atributo alt em ${fileName}: <img ${attrs}>`);
    }

    // Inputs e textareas declarados com id devem possuir <label for="id">
    for (const [, attrs] of html.matchAll(/<(?:input|textarea)\b([^>]*)>/gi)) {
      const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      if (idMatch) {
        assert.ok(
          html.includes(`for="${idMatch[1]}"`),
          `Controle #${idMatch[1]} sem <label for="${idMatch[1]}"> em ${fileName}`
        );
      }
    }
  }

  assert.ok(
    indexHtml.includes('role="status" aria-live="polite" data-catalog-status'),
    'Regiao aria-live="polite" ausente em #catalogo de src/index.html'
  );
  assert.ok(
    visualHtml.includes('role="status" aria-live="polite" data-visual-status'),
    'Regiao aria-live="polite" ausente em #topo de src/visual.html'
  );
  assert.ok(baseCss.includes(':focus-visible'), 'Estilo :focus-visible ausente em base.css');
  assert.match(baseCss, /:focus-visible\s*\{[^}]*outline:\s*2px solid/i, 'Contorno de foco insuficiente');

  assert.match(layoutCss, /\.nav-link\s*\{[^}]*min-height:\s*44px;/i, '.nav-link exige min-height >= 44px');
  assert.match(layoutCss, /\.footer-link\s*\{[^}]*min-height:\s*44px;/i, '.footer-link exige min-height >= 44px');
  assert.match(
    layoutCss,
    /@media\s*\(pointer:\s*coarse\)\s*\{\s*\.lang-switcher-link\s*\{[^}]*min-height:\s*44px;/i,
    'Seletor de idioma precisa garantir min-height 44px em telas de toque'
  );
});
