/**
 * Testes automatizados de Core Web Vitals (`Issue 10.2`: LCP, CLS e INP).
 *
 * Responsabilidade: assegurar dimensoes explicitas (`width`/`height`) em 100% das
 * imagens da Home e de `/projetos/`, `decoding="async"` em imagens `loading="lazy"`,
 * carregamento unificado de fontes com `dns-prefetch`/`preconnect`/`display=swap`,
 * `content-visibility: auto` nas secoes diferidas e protecao de INP no filtro por busca.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');

test('Home, Funil, /visual/ e /projetos/ devem declarar width, height, decoding e preload critico para LCP e CLS zero', async () => {
  for (const fileName of ['home.html', 'funnel.html', 'visual.html', 'index.html']) {
    const html = await readFile(path.join(SRC_DIR, fileName), 'utf8');

    assert.ok(
      html.includes('<link rel="dns-prefetch" href="https://fonts.googleapis.com" />'),
      `src/${fileName} deve declarar dns-prefetch para fonts.googleapis.com`
    );
    assert.ok(
      html.includes('display=swap'),
      `src/${fileName} deve usar display=swap no carregamento de fontes`
    );
    assert.ok(
      html.includes('<link rel="preload" as="image" href="./assets/backgrounds/bg-hero-d.webp" fetchpriority="high" />'),
      `src/${fileName} deve priorizar preload da imagem critica de Hero`
    );
    assert.ok(
      html.includes('class="brand-logo"') && html.includes('decoding="sync"'),
      `src/${fileName} deve decodificar logo acima da dobra com decoding="sync"`
    );
    assert.ok(
      html.includes('<script type="module" src="./js/app.js"></script>'),
      `src/${fileName} deve carregar app.js via ES module nao-bloqueante`
    );

    const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attrs, inlineContent] of scriptTags) {
      if (!/type=["']application\/ld\+json["']/i.test(attrs) && !/\ssrc=/i.test(attrs)) {
        assert.equal(
          inlineContent.trim().length,
          0,
          `Script executavel inline proibido encontrado em src/${fileName}`
        );
      }
    }

    const imgTags = [...html.matchAll(/<img\b([^>]*)>/gi)];
    assert.ok(imgTags.length >= 10, `Esperadas imagens em src/${fileName}`);

    for (const [, attrs] of imgTags) {
      assert.match(attrs, /\bwidth="\d+"/i, `Imagem sem width numerico em src/${fileName}: <img ${attrs}>`);
      assert.match(attrs, /\bheight="\d+"/i, `Imagem sem height numerico em src/${fileName}: <img ${attrs}>`);
      if (/\bloading="lazy"/i.test(attrs)) {
        assert.match(
          attrs,
          /\bdecoding="async"/i,
          `Imagem loading="lazy" sem decoding="async" em src/${fileName}: <img ${attrs}>`
        );
      }
    }
  }
});

test('CSS e PortfolioCatalogView devem proteger CLS (font-synthesis-weight) e INP (DocumentFragment + busca sem ViewTransition)', async () => {
  const [baseCss, layoutCss, catalogViewJs] = await Promise.all([
    readFile(path.join(SRC_DIR, 'styles', 'base.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'layout.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'js', 'portfolio', 'PortfolioCatalogView.js'), 'utf8'),
  ]);

  assert.ok(
    baseCss.includes('font-synthesis-weight: none;'),
    'src/styles/base.css deve declarar font-synthesis-weight: none'
  );
  assert.ok(
    layoutCss.includes('content-visibility: auto;'),
    'src/styles/layout.css deve manter content-visibility: auto em secoes diferidas'
  );
  assert.ok(
    catalogViewJs.includes('createDocumentFragment'),
    'PortfolioCatalogView deve agrupar cards em DocumentFragment para reduzir reflow'
  );

  const searchListenerMatch = catalogViewJs.match(
    /this\.searchInput\?\.addEventListener\('input'[\s\S]*?\}\);/
  );
  assert.ok(searchListenerMatch, 'Listener de input em #portfolio-search nao encontrado');
  assert.doesNotMatch(
    searchListenerMatch[0],
    /runWithOptionalViewTransition/,
    'Busca por digitacao nao deve acionar ViewTransition a cada tecla para proteger o INP'
  );
});
