/**
 * Testes automatizados de animacoes e micro-interacoes GPU (`Issue 10.1`).
 *
 * Responsabilidade: validar presenca de `src/styles/effects.css` em Home e `/projetos/`,
 * ausencia de `transition: all`, trilha animada esquerda-direita em *Como Trabalhamos*,
 * bloqueio integral sob `prefers-reduced-motion: reduce` e ausencia de `innerHTML`
 * nos controladores OOP `MotionEffectsController` e `CosmicBackdropCanvas`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { MotionEffectsController } from '../src/js/effects/MotionEffectsController.js';
import { CosmicBackdropCanvas } from '../src/js/effects/CosmicBackdropCanvas.js';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');

test('Folha effects.css e folhas especificas devem estar vinculadas sem transition: all e com guard reduced-motion', async () => {
  const [
    effectsCss,
    projectsCss,
    funnelCss,
    visualCss,
    notFoundCss,
    homeHtml,
    funnelHtml,
    visualHtml,
    notFoundHtml,
    indexHtml,
  ] = await Promise.all([
    readFile(path.join(SRC_DIR, 'styles', 'effects.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'projects.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'funnel.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'visual.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'styles', 'notfound.css'), 'utf8'),
    readFile(path.join(SRC_DIR, 'home.html'), 'utf8'),
    readFile(path.join(SRC_DIR, 'funnel.html'), 'utf8'),
    readFile(path.join(SRC_DIR, 'visual.html'), 'utf8'),
    readFile(path.join(SRC_DIR, '404.html'), 'utf8'),
    readFile(path.join(SRC_DIR, 'index.html'), 'utf8'),
  ]);

  assert.ok(homeHtml.includes('href="./styles/effects.css"'), 'src/home.html deve carregar ./styles/effects.css');
  assert.ok(funnelHtml.includes('href="./styles/effects.css"'), 'src/funnel.html deve carregar ./styles/effects.css');
  assert.ok(visualHtml.includes('href="./styles/visual.css"'), 'src/visual.html deve carregar ./styles/visual.css');
  assert.ok(visualHtml.includes('href="./styles/effects.css"'), 'src/visual.html deve carregar ./styles/effects.css');
  assert.ok(notFoundHtml.includes('href="/styles/effects.css"'), 'src/404.html deve carregar /styles/effects.css');
  assert.ok(indexHtml.includes('href="./styles/projects.css"'), 'src/index.html deve carregar ./styles/projects.css');
  assert.ok(indexHtml.includes('href="./styles/effects.css"'), 'src/index.html deve carregar ./styles/effects.css');

  const effectsWithoutComments = effectsCss.replace(/\/\*[\s\S]*?\*\//g, '');
  const projectsWithoutComments = projectsCss.replace(/\/\*[\s\S]*?\*\//g, '');
  const funnelWithoutComments = funnelCss.replace(/\/\*[\s\S]*?\*\//g, '');
  const visualWithoutComments = visualCss.replace(/\/\*[\s\S]*?\*\//g, '');
  const notFoundWithoutComments = notFoundCss.replace(/\/\*[\s\S]*?\*\//g, '');

  assert.doesNotMatch(
    effectsWithoutComments,
    /transition\s*:\s*all\b/i,
    'src/styles/effects.css nao deve usar transition: all'
  );
  assert.doesNotMatch(
    projectsWithoutComments,
    /transition\s*:\s*all\b/i,
    'src/styles/projects.css nao deve usar transition: all'
  );
  assert.doesNotMatch(
    funnelWithoutComments,
    /transition\s*:\s*all\b/i,
    'src/styles/funnel.css nao deve usar transition: all'
  );
  assert.doesNotMatch(
    visualWithoutComments,
    /transition\s*:\s*all\b/i,
    'src/styles/visual.css nao deve usar transition: all'
  );
  assert.doesNotMatch(
    notFoundWithoutComments,
    /transition\s*:\s*all\b/i,
    'src/styles/notfound.css nao deve usar transition: all'
  );
  assert.ok(
    effectsCss.includes('prefers-reduced-motion: reduce') &&
      projectsCss.includes('prefers-reduced-motion: reduce') &&
      funnelCss.includes('prefers-reduced-motion: reduce') &&
      visualCss.includes('prefers-reduced-motion: reduce') &&
      notFoundCss.includes('prefers-reduced-motion: reduce'),
    'src/styles/effects.css, projects.css, funnel.css, visual.css e notfound.css devem respeitar prefers-reduced-motion: reduce'
  );
  assert.ok(
    effectsCss.includes('.home-process-track::after'),
    'src/styles/effects.css deve animar o feixe esquerdo-direito da trilha Como Trabalhamos'
  );
  assert.ok(
    effectsCss.includes('.glass-interactive::before') && effectsCss.includes('.glass-interactive::after'),
    'src/styles/effects.css deve declarar SpotlightCard e GlareHover sobre .glass-interactive'
  );
  assert.ok(
    effectsCss.includes('.gradient-text-hero'),
    'src/styles/effects.css deve estender ShinyText tambem ao Hero de /projetos/'
  );
});

test('Controladores OOP de efeitos nao devem usar innerHTML e devem respeitar prefers-reduced-motion: reduce', async () => {
  for (const relPath of [
    path.join('src', 'js', 'effects', 'MotionEffectsController.js'),
    path.join('src', 'js', 'effects', 'CosmicBackdropCanvas.js'),
    path.join('src', 'js', 'effects', 'NotFoundSceneController.js'),
  ]) {
    const source = await readFile(path.join(PROJECT_ROOT, relPath), 'utf8');
    assert.doesNotMatch(source, /\.innerHTML\s*=/, `Uso proibido de innerHTML em ${relPath}`);
  }

  const notFoundSource = await readFile(
    path.join(PROJECT_ROOT, 'src', 'js', 'effects', 'NotFoundSceneController.js'),
    'utf8'
  );
  assert.ok(
    notFoundSource.includes('prefers-reduced-motion: reduce'),
    'NotFoundSceneController deve respeitar prefers-reduced-motion: reduce'
  );

  const motionSource = await readFile(
    path.join(PROJECT_ROOT, 'src', 'js', 'effects', 'MotionEffectsController.js'),
    'utf8'
  );
  for (const selector of ['.method-grid', '.stack-grid', '.leadership-card']) {
    assert.ok(
      motionSource.includes(selector),
      `MotionEffectsController deve cobrir secao abaixo da dobra ${selector} em /projetos/`
    );
  }

  let listenerRegistered = false;
  let canvasPrepended = false;

  const mockRoot = {
    documentElement: { classList: { add: () => {} } },
    addEventListener: () => {
      listenerRegistered = true;
    },
    querySelector: () => ({
      prepend: () => {
        canvasPrepended = true;
      },
    }),
    querySelectorAll: () => [],
    createElement: () => {
      canvasPrepended = true;
      return {};
    },
  };

  const reducedMotionWindow = {
    matchMedia: (query) => ({ matches: query.includes('reduce') }),
    requestAnimationFrame: () => 1,
    requestIdleCallback: () => 1,
  };

  const motionController = new MotionEffectsController({
    root: mockRoot,
    windowObj: reducedMotionWindow,
  });
  motionController.init();

  const cosmicCanvas = new CosmicBackdropCanvas({
    root: mockRoot,
    windowObj: reducedMotionWindow,
  });
  cosmicCanvas.init();

  assert.equal(listenerRegistered, false, 'MotionEffectsController nao deve registrar efeitos em reduced-motion');
  assert.equal(canvasPrepended, false, 'CosmicBackdropCanvas nao deve montar canvas em reduced-motion');
});
