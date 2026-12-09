/**
 * Gestor OOP do Modo Visual Duplo (`Futurista` padrao | `Minimalista / Engenharia`).
 *
 * Responsabilidade: gerenciar a preferencia funcional de interface (`dula_one_visual_mode_v1`)
 * de forma independente do aceite analitico LGPD, atualizar `data-visual-mode` e
 * `<meta name="theme-color">`, coordenar a exibicao nao-bloqueante do card de escolha na
 * primeira visita, sincronizar o seletor do cabecalho e notificar o `EventBus`.
 */

import { APP_EVENTS } from '../core/EventBus.js';

export const VISUAL_MODE_STORAGE_KEY = 'dula_one_visual_mode_v1';

export const VISUAL_MODES = Object.freeze({
  FUTURISTIC: 'futuristic',
  MINIMAL: 'minimal',
});

export const VISUAL_THEME_COLORS = Object.freeze({
  futuristic: '#050617',
  minimal: '#1A2023',
});

/**
 * Controlador de alternancia entre o tema Futurista padrao e o tema Minimalista / Engenharia.
 */
export class VisualModeManager {
  /**
   * Inicializa o controlador visual com dependencias explicitas para testabilidade.
   *
   * @param {{
   *   storage?: Storage | null,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   i18nService?: import('../i18n/I18nService.js').I18nService | null,
   *   root?: Document | null,
   *   windowObj?: Window | null,
   *   onModeChange?: ((mode: 'futuristic' | 'minimal') => void) | null
   * }} [dependencies={}] Dependencias injetadas.
   */
  constructor({
    storage = null,
    eventBus = null,
    i18nService = null,
    root = null,
    windowObj = null,
    onModeChange = null,
  } = {}) {
    const resolvedWindow = windowObj ?? (typeof window !== 'undefined' ? window : null);
    const resolvedRoot = root ?? (typeof document !== 'undefined' ? document : null);
    let resolvedStorage = storage;

    if (resolvedStorage === null && resolvedWindow) {
      try {
        resolvedStorage = resolvedWindow.localStorage ?? null;
      } catch {
        resolvedStorage = null;
      }
    }

    this.storage = resolvedStorage;
    this.eventBus = eventBus;
    this.i18nService = i18nService;
    this.root = resolvedRoot;
    this.windowObj = resolvedWindow;
    this.onModeChange = typeof onModeChange === 'function' ? onModeChange : null;

    this.activeMode = VISUAL_MODES.FUTURISTIC;
    this.promptElement = null;
    this.headerToggleButtons = [];
  }

  /**
   * Normaliza qualquer valor candidato para um modo visual valido (`futuristic` por padrao).
   *
   * @param {unknown} candidateMode Valor lido ou recebido de evento.
   * @returns {'futuristic' | 'minimal'} Modo validado.
   */
  static normalizeMode(candidateMode) {
    return candidateMode === VISUAL_MODES.MINIMAL ? VISUAL_MODES.MINIMAL : VISUAL_MODES.FUTURISTIC;
  }

  /**
   * Le a preferencia persistida pelo visitante, retornando `null` quando ainda nao escolhida.
   *
   * @returns {'futuristic' | 'minimal' | null} Modo armazenado ou `null`.
   */
  getStoredPreference() {
    if (!this.storage || typeof this.storage.getItem !== 'function') {
      return null;
    }

    try {
      const rawValue = this.storage.getItem(VISUAL_MODE_STORAGE_KEY);
      if (rawValue === VISUAL_MODES.MINIMAL || rawValue === VISUAL_MODES.FUTURISTIC) {
        return rawValue;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Persiste de forma resiliente o modo escolhido no `localStorage`.
   *
   * @param {'futuristic' | 'minimal'} mode Modo visual ativo.
   * @returns {void}
   */
  persistMode(mode) {
    if (!this.storage || typeof this.storage.setItem !== 'function') {
      return;
    }

    try {
      this.storage.setItem(VISUAL_MODE_STORAGE_KEY, VisualModeManager.normalizeMode(mode));
    } catch {
      // Silencioso em navegacao privada ou armazenamento bloqueado
    }
  }

  /**
   * Retorna o modo visual ativo no momento.
   *
   * @returns {'futuristic' | 'minimal'} Modo ativo.
   */
  getActiveMode() {
    return this.activeMode;
  }

  /**
   * Injeta sob demanda a folha `minimal-mode.css` logo apos `effects.css` evitando
   * custo de CSS bloqueante para visitantes no modo Futurista padrao.
   *
   * @returns {void}
   */
  ensureMinimalStylesheetLoaded() {
    if (!this.root || typeof this.root.createElement !== 'function') {
      return;
    }
    if (this.root.querySelector?.('link[data-minimal-mode-sheet]')) {
      return;
    }

    const effectsLink = this.root.querySelector?.('link[rel="stylesheet"][href*="effects.css"]');
    const baseHref = effectsLink?.getAttribute?.('href') || './styles/effects.css';
    const minimalHref = baseHref.replace(/effects\.css(?=[?#]|$)/i, 'minimal-mode.css');

    const link = this.root.createElement('link');
    link.rel = 'stylesheet';
    link.href = minimalHref;
    link.setAttribute?.('data-minimal-mode-sheet', 'true');

    if (effectsLink?.parentNode?.insertBefore) {
      effectsLink.parentNode.insertBefore(link, effectsLink.nextSibling || null);
    } else if (this.root.head?.appendChild) {
      this.root.head.appendChild(link);
    }
  }

  /**
   * Aplica o modo visual ao documento, atualiza controles e notifica assinantes.
   *
   * @param {'futuristic' | 'minimal'} candidateMode Modo alvo.
   * @param {{
   *   persist?: boolean,
   *   emitEvent?: boolean,
   *   dismissPrompt?: boolean,
   *   source?: string
   * }} [options={}] Opcoes de efeito colateral.
   * @returns {'futuristic' | 'minimal'} Modo efetivamente aplicado.
   */
  setMode(
    candidateMode,
    { persist = true, emitEvent = true, dismissPrompt = false, source = 'programmatic' } = {}
  ) {
    const resolvedMode = VisualModeManager.normalizeMode(candidateMode);
    const previousMode = this.activeMode;
    this.activeMode = resolvedMode;

    if (resolvedMode === VISUAL_MODES.MINIMAL) {
      this.ensureMinimalStylesheetLoaded();
    }

    const docEl = this.root?.documentElement;
    if (docEl) {
      if (resolvedMode === VISUAL_MODES.MINIMAL) {
        docEl.setAttribute('data-visual-mode', VISUAL_MODES.MINIMAL);
      } else {
        docEl.removeAttribute('data-visual-mode');
      }
    }

    const themeMeta = this.root?.querySelector?.('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', VISUAL_THEME_COLORS[resolvedMode]);
    }

    if (persist) {
      this.persistMode(resolvedMode);
    }

    if (dismissPrompt) {
      this.hidePrompt();
    }

    this.syncControlsState();

    if (previousMode !== resolvedMode || source === 'init') {
      this.onModeChange?.(resolvedMode);
    }

    if (emitEvent) {
      this.eventBus?.emit(APP_EVENTS.VISUAL_MODE_CHANGED, {
        mode: resolvedMode,
        previousMode,
        source,
      });
    }

    return resolvedMode;
  }

  /**
   * Alterna imediatamente entre Futurista (padrao) e Minimalista (Engenharia).
   *
   * @param {string} [source='header-toggle'] Origem da acao para telemetria opcional.
   * @returns {'futuristic' | 'minimal'} Novo modo ativo.
   */
  toggleMode(source = 'header-toggle') {
    const nextMode =
      this.activeMode === VISUAL_MODES.MINIMAL ? VISUAL_MODES.FUTURISTIC : VISUAL_MODES.MINIMAL;
    return this.setMode(nextMode, {
      persist: true,
      emitEvent: true,
      dismissPrompt: true,
      source,
    });
  }

  /**
   * Inicializa estado visual a partir do armazenamento local, conecta botoes e
   * agenda o card discreto de escolha na primeira visita sem atrasar o LCP.
   *
   * @returns {void}
   */
  init() {
    if (!this.root) {
      return;
    }

    this.promptElement = this.root.getElementById?.('visual-mode-prompt') ?? null;
    const foundToggles = [...(this.root.querySelectorAll?.('[data-visual-mode-toggle]') || [])];
    if (foundToggles.length === 0) {
      const singleToggle = this.root.querySelector?.('[data-visual-mode-toggle]');
      if (singleToggle) {
        foundToggles.push(singleToggle);
      }
    }
    this.headerToggleButtons = foundToggles;

    const storedPreference = this.getStoredPreference();
    const initialMode = storedPreference ?? VISUAL_MODES.FUTURISTIC;

    this.setMode(initialMode, {
      persist: false,
      emitEvent: false,
      dismissPrompt: storedPreference !== null,
      source: 'init',
    });

    this.bindControls();

    if (storedPreference === null) {
      this.scheduleInitialPrompt();
    }
  }

  /**
   * Conecta os acionadores do cabecalho e do card flutuante de escolha inicial.
   *
   * @returns {void}
   */
  bindControls() {
    for (const toggleBtn of this.headerToggleButtons) {
      toggleBtn.addEventListener('click', () => {
        this.toggleMode('header-toggle');
      });
    }

    for (const choiceBtn of this.root.querySelectorAll?.('[data-visual-mode-choice]') || []) {
      choiceBtn.addEventListener('click', () => {
        const chosenMode = choiceBtn.getAttribute('data-visual-mode-choice');
        this.setMode(chosenMode, {
          persist: true,
          emitEvent: true,
          dismissPrompt: true,
          source: 'welcome-prompt',
        });
      });
    }

    for (const dismissBtn of this.root.querySelectorAll?.('[data-visual-prompt-dismiss]') || []) {
      dismissBtn.addEventListener('click', () => {
        this.setMode(this.activeMode, {
          persist: true,
          emitEvent: false,
          dismissPrompt: true,
          source: 'welcome-dismiss',
        });
      });
    }

    this.root.addEventListener?.('keydown', (event) => {
      if (event.key === 'Escape' && this.promptElement && !this.promptElement.hidden) {
        this.setMode(this.activeMode, {
          persist: true,
          emitEvent: false,
          dismissPrompt: true,
          source: 'welcome-escape',
        });
        this.headerToggleButtons[0]?.focus?.();
      }
    });
  }

  /**
   * Sincroniza textos, atributos ARIA e estado visual do alternador no cabecalho e popup.
   *
   * @returns {void}
   */
  syncControlsState() {
    const isMinimal = this.activeMode === VISUAL_MODES.MINIMAL;
    const activeModeLabel = isMinimal
      ? this.i18nService?.t?.('visualMode.header.minimalLabel') || 'Minimal'
      : this.i18nService?.t?.('visualMode.header.futuristicLabel') || 'Futurista';
    const ariaLabel = isMinimal
      ? this.i18nService?.t?.('visualMode.header.switchToFuturisticAria') ||
        'Modo Minimalista ativo. Alternar para modo Futurista'
      : this.i18nService?.t?.('visualMode.header.switchToMinimalAria') ||
        'Modo Futurista ativo. Alternar para modo Minimalista (Engenharia)';

    for (const toggleBtn of this.headerToggleButtons) {
      toggleBtn.setAttribute('aria-pressed', String(isMinimal));
      toggleBtn.setAttribute('data-active-mode', this.activeMode);

      const labelNode = toggleBtn.querySelector?.('[data-visual-mode-toggle-label]');
      if (labelNode) {
        labelNode.textContent = activeModeLabel;
      }

      toggleBtn.setAttribute('aria-label', ariaLabel);
      toggleBtn.setAttribute('title', ariaLabel);
    }

    for (const choiceBtn of this.root?.querySelectorAll?.('[data-visual-mode-choice]') || []) {
      const targetMode = choiceBtn.getAttribute('data-visual-mode-choice');
      choiceBtn.setAttribute('aria-pressed', String(targetMode === this.activeMode));
    }
  }

  /**
   * Agenda exibicao discreta do card de boas-vindas apos a pintura inicial (sem bloquear LCP).
   *
   * @returns {void}
   */
  scheduleInitialPrompt() {
    if (!this.promptElement) {
      return;
    }

    const reveal = () => {
      if (this.getStoredPreference() === null) {
        this.showPrompt();
      }
    };

    if (typeof this.windowObj?.requestIdleCallback === 'function') {
      this.windowObj.requestIdleCallback(reveal, { timeout: 650 });
      return;
    }

    if (typeof this.windowObj?.setTimeout === 'function') {
      this.windowObj.setTimeout(reveal, 320);
      return;
    }

    reveal();
  }

  /**
   * Exibe o card flutuante de selecao visual.
   *
   * @returns {void}
   */
  showPrompt() {
    if (this.promptElement) {
      this.promptElement.hidden = false;
    }
  }

  /**
   * Oculta o card flutuante de selecao visual.
   *
   * @returns {void}
   */
  hidePrompt() {
    if (this.promptElement) {
      this.promptElement.hidden = true;
    }
  }
}
