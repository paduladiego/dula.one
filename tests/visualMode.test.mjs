/**
 * Suite automatizada do Modo Duplo Visual (`Issue 16.4`).
 *
 * Responsabilidade: validar integridade estrutural de `VisualModePreload.js`,
 * `minimal-mode.css` (paleta Petroleo + Ambar sem `#FFFFFF`, zero `transition: all`),
 * seletores e popup nos 5 templates HTML, alem do comportamento deterministico OOP do
 * `VisualModeManager` independente do consentimento analitico LGPD.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { EventBus, APP_EVENTS } from "../src/js/core/EventBus.js";
import { I18nService } from "../src/js/i18n/I18nService.js";
import {
  VISUAL_MODES,
  VISUAL_MODE_STORAGE_KEY,
  VISUAL_THEME_COLORS,
  VisualModeManager,
} from "../src/js/ui/VisualModeManager.js";

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), "..");
const SRC_DIR = path.join(PROJECT_ROOT, "src");

/**
 * Cria ambiente DOM simulado enxuto para testar `VisualModeManager`.
 *
 * @param {string | null} [initialStoredMode=null] Valor inicial em localStorage.
 * @returns {Object} Mocks de documento, storage e controles interativos.
 */
function createVisualModeSandbox(initialStoredMode = null) {
  const store = new Map();
  if (initialStoredMode !== null) {
    store.set(VISUAL_MODE_STORAGE_KEY, initialStoredMode);
  }

  const storage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
  };

  function makeElement(initialAttrs = {}) {
    const attrs = new Map(Object.entries(initialAttrs));
    const listeners = new Map();
    const childrenMap = new Map();

    return {
      hidden: true,
      textContent: "",
      focused: false,
      setAttribute(name, value) {
        attrs.set(name, String(value));
      },
      getAttribute(name) {
        return attrs.has(name) ? attrs.get(name) : null;
      },
      removeAttribute(name) {
        attrs.delete(name);
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) {
          listeners.set(type, []);
        }
        listeners.get(type).push(fn);
      },
      click() {
        for (const fn of listeners.get("click") || []) {
          fn({ preventDefault: () => {} });
        }
      },
      focus() {
        this.focused = true;
      },
      registerChild(selector, node) {
        childrenMap.set(selector, node);
      },
      querySelector(selector) {
        return childrenMap.get(selector) ?? null;
      },
    };
  }

  const htmlEl = makeElement();
  const themeMeta = makeElement({
    name: "theme-color",
    content: VISUAL_THEME_COLORS.futuristic,
  });
  const promptEl = makeElement({ id: "visual-mode-prompt" });
  const headerToggleBtn = makeElement({ "aria-pressed": "false" });
  const headerToggleLabel = makeElement();
  headerToggleBtn.registerChild(
    "[data-visual-mode-toggle-label]",
    headerToggleLabel,
  );

  const mobileToggleBtn = makeElement({ "aria-pressed": "false" });
  const mobileToggleLabel = makeElement();
  mobileToggleBtn.registerChild(
    "[data-visual-mode-toggle-label]",
    mobileToggleLabel,
  );

  const futuristicChoiceBtn = makeElement({
    "data-visual-mode-choice": VISUAL_MODES.FUTURISTIC,
  });
  const minimalChoiceBtn = makeElement({
    "data-visual-mode-choice": VISUAL_MODES.MINIMAL,
  });
  const dismissBtn = makeElement();
  const docListeners = new Map();

  const headChildren = [];
  const effectsLink = {
    getAttribute: (name) => (name === "href" ? "../styles/effects.css" : null),
    nextSibling: null,
    parentNode: {
      insertBefore(node) {
        headChildren.push(node);
        return node;
      },
    },
  };

  const root = {
    documentElement: htmlEl,
    head: {
      appendChild(node) {
        headChildren.push(node);
        return node;
      },
    },
    createElement(tag) {
      return makeElement({ tagName: tag.toUpperCase() });
    },
    getElementById: (id) => (id === "visual-mode-prompt" ? promptEl : null),
    querySelector: (selector) => {
      if (selector === 'meta[name="theme-color"]') {
        return themeMeta;
      }
      if (selector === "[data-visual-mode-toggle]") {
        return headerToggleBtn;
      }
      if (selector === "link[data-minimal-mode-sheet]") {
        return (
          headChildren.find(
            (n) => n.getAttribute("data-minimal-mode-sheet") === "true",
          ) ?? null
        );
      }
      if (selector === 'link[rel="stylesheet"][href*="effects.css"]') {
        return effectsLink;
      }
      return null;
    },
    querySelectorAll: (selector) => {
      if (selector === "[data-visual-mode-toggle]") {
        return [headerToggleBtn, mobileToggleBtn];
      }
      if (selector === "[data-visual-mode-choice]") {
        return [futuristicChoiceBtn, minimalChoiceBtn];
      }
      if (selector === "[data-visual-prompt-dismiss]") {
        return [dismissBtn];
      }
      return [];
    },
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) {
        docListeners.set(type, []);
      }
      docListeners.get(type).push(fn);
    },
  };

  const windowObj = {
    localStorage: storage,
    requestIdleCallback: (cb) => {
      cb();
      return 1;
    },
  };

  const dispatchKeydown = (key) => {
    for (const fn of docListeners.get("keydown") || []) {
      fn({ key });
    }
  };

  return {
    storage,
    htmlEl,
    themeMeta,
    promptEl,
    headerToggleBtn,
    headerToggleLabel,
    mobileToggleBtn,
    mobileToggleLabel,
    futuristicChoiceBtn,
    minimalChoiceBtn,
    dismissBtn,
    headChildren,
    root,
    windowObj,
    dispatchKeydown,
  };
}

test("Issue 16.4: Folha minimal-mode.css e preload anti-FOUC devem respeitar paleta sem branco puro e orcamento", async () => {
  const [minimalCss, preloadJs, bgStats, bgMobileStats] = await Promise.all([
    readFile(path.join(SRC_DIR, "styles", "minimal-mode.css"), "utf8"),
    readFile(path.join(SRC_DIR, "js", "core", "VisualModePreload.js"), "utf8"),
    stat(
      path.join(
        SRC_DIR,
        "assets",
        "backgrounds",
        "bg-engineering-minimal.webp",
      ),
    ),
    stat(
      path.join(
        SRC_DIR,
        "assets",
        "backgrounds",
        "bg-engineering-minimal-mobile.webp",
      ),
    ),
  ]);

  assert.ok(
    bgStats.isFile() && bgStats.size > 0,
    "Fundo bg-engineering-minimal.webp ausente em src/assets/backgrounds/",
  );
  assert.ok(
    bgMobileStats.isFile() && bgMobileStats.size > 0,
    "Fundo vertical bg-engineering-minimal-mobile.webp ausente em src/assets/backgrounds/",
  );
  assert.ok(
    minimalCss.includes('html[data-visual-mode="minimal"]'),
    'minimal-mode.css deve escopar tema em data-visual-mode="minimal"',
  );
  assert.ok(
    minimalCss.includes("../assets/backgrounds/bg-engineering-minimal.webp"),
    "minimal-mode.css deve aplicar fundo sobrio de engenharia",
  );
  assert.ok(
    minimalCss.includes(
      "../assets/backgrounds/bg-engineering-minimal-mobile.webp",
    ),
    "minimal-mode.css deve aplicar fundo vertical dedicado em mobile/portrait",
  );
  assert.ok(
    minimalCss.includes("#1a2023"),
    "minimal-mode.css deve usar grafite tecnico #1a2023",
  );
  assert.ok(
    minimalCss.includes("#222a2e"),
    "minimal-mode.css deve usar superficie grafite #222a2e",
  );
  assert.ok(
    minimalCss.includes("#e6ecee"),
    "minimal-mode.css deve usar off-white mineral #e6ecee",
  );
  assert.ok(
    minimalCss.includes("#044f58"),
    "minimal-mode.css deve usar petroleo estrutural #044f58",
  );
  assert.ok(
    minimalCss.includes("#fc931f"),
    "minimal-mode.css deve usar ambar #fc931f para CTAs",
  );
  assert.ok(
    minimalCss.includes("prefers-reduced-motion: reduce"),
    "minimal-mode.css deve declarar guard reduced-motion",
  );
  for (const requiredSelector of [
    ".projects-metrics-band",
    ".projects-case-card",
    ".projects-case-metric",
    ".funnel-trust-band",
    ".visual-lightbox",
    ".site-footer",
    ".gradient-text-section",
  ]) {
    assert.ok(
      minimalCss.includes(requiredSelector),
      `minimal-mode.css deve cobrir cores legadas de ${requiredSelector}`,
    );
  }

  const cssWithoutComments = minimalCss.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(
    cssWithoutComments,
    /#ffffff\b|#fff\b/i,
    "minimal-mode.css nao deve usar branco 100% (#FFFFFF)",
  );
  assert.doesNotMatch(
    cssWithoutComments,
    /transition\s*:\s*all\b/i,
    "minimal-mode.css nao deve usar transition: all",
  );
  assert.ok(
    preloadJs.includes("dula_one_visual_mode_v1"),
    "VisualModePreload.js deve ler chave oficial de storage",
  );
  assert.ok(
    preloadJs.includes("minimal-mode.css"),
    "VisualModePreload.js deve injetar minimal-mode.css sob demanda",
  );

  for (const fileName of [
    "home.html",
    "index.html",
    "funnel.html",
    "visual.html",
    "404.html",
  ]) {
    const html = await readFile(path.join(SRC_DIR, fileName), "utf8");
    assert.ok(
      html.includes("VisualModePreload.js"),
      `src/${fileName} deve carregar VisualModePreload.js`,
    );
    assert.equal(
      html.includes('href="./styles/minimal-mode.css"') ||
        html.includes('href="/styles/minimal-mode.css"'),
      false,
      `src/${fileName} nao deve bloquear o carregamento inicial do modo Futurista com minimal-mode.css`,
    );
    assert.ok(
      html.includes("data-visual-mode-toggle"),
      `src/${fileName} deve incluir seletor no header`,
    );
    assert.ok(
      html.includes('id="visual-mode-prompt"'),
      `src/${fileName} deve incluir #visual-mode-prompt`,
    );
    if (fileName !== "funnel.html") {
      assert.ok(
        html.includes('class="nav-mobile-controls"'),
        `src/${fileName} deve mover idioma e modo visual para o menu mobile <= 960px`,
      );
    }
  }
});

test("Issue 16.4: VisualModeManager deve iniciar em Futurista por padrao, exibir prompt na 1a visita e alternar para Minimalista", () => {
  const sandbox = createVisualModeSandbox(null);
  const eventBus = new EventBus();
  const engineTransitions = [];
  const emittedEvents = [];

  eventBus.on(APP_EVENTS.VISUAL_MODE_CHANGED, (payload) =>
    emittedEvents.push(payload),
  );

  const manager = new VisualModeManager({
    storage: sandbox.storage,
    eventBus,
    i18nService: new I18nService({
      locale: "pt-BR",
      dictionary: {
        visualMode: {
          header: {
            futuristicLabel: "Futurista",
            minimalLabel: "Minimal",
          },
        },
      },
    }),
    root: sandbox.root,
    windowObj: sandbox.windowObj,
    onModeChange: (mode) => engineTransitions.push(mode),
  });

  manager.init();

  assert.equal(manager.getActiveMode(), VISUAL_MODES.FUTURISTIC);
  assert.equal(sandbox.htmlEl.getAttribute("data-visual-mode"), null);
  assert.equal(
    sandbox.themeMeta.getAttribute("content"),
    VISUAL_THEME_COLORS.futuristic,
  );
  assert.equal(
    sandbox.promptEl.hidden,
    false,
    "Card de escolha deve aparecer na primeira visita",
  );
  assert.equal(sandbox.headerToggleLabel.textContent, "Futurista");
  assert.deepEqual(engineTransitions, ["futuristic"]);

  sandbox.minimalChoiceBtn.click();

  assert.equal(manager.getActiveMode(), VISUAL_MODES.MINIMAL);
  assert.equal(sandbox.htmlEl.getAttribute("data-visual-mode"), "minimal");
  assert.equal(
    sandbox.headChildren.length,
    1,
    "Folha minimal-mode.css deve ser injetada sob demanda",
  );
  assert.equal(sandbox.headChildren[0].href, "../styles/minimal-mode.css");
  assert.equal(
    sandbox.themeMeta.getAttribute("content"),
    VISUAL_THEME_COLORS.minimal,
  );
  assert.equal(sandbox.promptEl.hidden, true, "Card deve ocultar apos escolha");
  assert.equal(sandbox.storage.getItem(VISUAL_MODE_STORAGE_KEY), "minimal");
  assert.equal(sandbox.headerToggleBtn.getAttribute("aria-pressed"), "true");
  assert.equal(sandbox.headerToggleLabel.textContent, "Minimal");
  assert.equal(sandbox.mobileToggleBtn.getAttribute("aria-pressed"), "true");
  assert.equal(sandbox.mobileToggleLabel.textContent, "Minimal");
  assert.deepEqual(engineTransitions, ["futuristic", "minimal"]);
  assert.equal(emittedEvents.length, 1);
  assert.deepEqual(emittedEvents[0], {
    mode: "minimal",
    previousMode: "futuristic",
    source: "welcome-prompt",
  });

  sandbox.mobileToggleBtn.click();
  assert.equal(manager.getActiveMode(), VISUAL_MODES.FUTURISTIC);
  assert.equal(sandbox.headerToggleBtn.getAttribute("aria-pressed"), "false");
  assert.equal(sandbox.mobileToggleBtn.getAttribute("aria-pressed"), "false");
  assert.equal(sandbox.mobileToggleLabel.textContent, "Futurista");
  assert.equal(sandbox.htmlEl.getAttribute("data-visual-mode"), null);
  assert.equal(
    sandbox.themeMeta.getAttribute("content"),
    VISUAL_THEME_COLORS.futuristic,
  );
  assert.equal(sandbox.storage.getItem(VISUAL_MODE_STORAGE_KEY), "futuristic");
  assert.deepEqual(engineTransitions, ["futuristic", "minimal", "futuristic"]);
});

test("Issue 16.4: VisualModeManager deve ocultar prompt ao dispensar com Escape e respeitar preferencia previa", () => {
  const firstVisit = createVisualModeSandbox(null);
  const managerFirst = new VisualModeManager({
    storage: firstVisit.storage,
    root: firstVisit.root,
    windowObj: firstVisit.windowObj,
  });
  managerFirst.init();
  assert.equal(firstVisit.promptEl.hidden, false);

  firstVisit.dispatchKeydown("Escape");
  assert.equal(firstVisit.promptEl.hidden, true);
  assert.equal(
    firstVisit.storage.getItem(VISUAL_MODE_STORAGE_KEY),
    "futuristic",
  );
  assert.equal(firstVisit.headerToggleBtn.focused, true);

  const returningMinimal = createVisualModeSandbox("minimal");
  const managerReturning = new VisualModeManager({
    storage: returningMinimal.storage,
    root: returningMinimal.root,
    windowObj: returningMinimal.windowObj,
  });
  managerReturning.init();
  assert.equal(managerReturning.getActiveMode(), "minimal");
  assert.equal(
    returningMinimal.promptEl.hidden,
    true,
    "Visitante recorrente nao deve ver popup novamente",
  );
});
