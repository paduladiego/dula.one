/**
 * Controlador OOP da barra de navegacao, menu movel acessivel e seletor `PT | EN | ES`.
 *
 * Responsabilidade: gerenciar abertura/fechamento do menu em telas menores (`<= 960px`),
 * controle ARIA e atualizacao dos links do seletor de idiomas preservando `?foco=...`
 * e `?categoria=...` entre as rotas `/projetos/`, `/projetos/en/` e `/projetos/es/`.
 */

import { APP_EVENTS } from '../core/EventBus.js';
import { I18nService } from '../i18n/I18nService.js';

const LOCALE_SCROLL_STORAGE_KEY = 'dula_locale_scroll_v1';
const LOCALE_SCROLL_MAX_AGE_MS = 15000;

/**
 * Resolve o tipo de pagina atual (`home`, `funnel`, `visual` ou `projects`) para isolar restauracoes entre paginas distintas.
 *
 * @param {Document | null | undefined} root Documento analisado.
 * @returns {'home' | 'funnel' | 'visual' | 'projects'} Identificador da pagina.
 */
function resolvePageKind(root) {
  const pageType = root?.body?.dataset?.page;
  if (pageType === 'home' || pageType === 'funnel' || pageType === 'visual') {
    return pageType;
  }
  return 'projects';
}

/**
 * Le com seguranca o estado efemero de rolagem armazenado em `sessionStorage`.
 *
 * @param {Storage | null | undefined} storage Armazenamento de sessao.
 * @returns {{ pageKind?: string, scrollY?: number, anchorId?: string | null, anchorOffset?: number, ts?: number } | null}
 */
function readScrollState(storage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return null;
  }

  try {
    const raw = storage.getItem(LOCALE_SCROLL_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Aplica instantaneamente a posicao vertical salva usando a secao ancora ou `scrollY` absoluto.
 *
 * @param {{ scrollY?: number, anchorId?: string | null, anchorOffset?: number }} state Estado recuperado.
 * @param {Document | null | undefined} root Documento alvo.
 * @param {Window | null | undefined} windowObj Objeto window com `scrollTo`.
 * @returns {boolean} `true` quando houve deslocamento valido aplicado.
 */
function applySavedScrollPosition(state, root, windowObj) {
  if (!state || !windowObj || typeof windowObj.scrollTo !== 'function') {
    return false;
  }

  const currentScrollY = Number(windowObj.scrollY) || 0;
  let targetY = Math.max(0, Math.round(Number(state.scrollY) || 0));

  if (state.anchorId && typeof root?.getElementById === 'function') {
    const anchorEl = root.getElementById(state.anchorId);
    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      const rectTop = anchorEl.getBoundingClientRect().top;
      const offset = Number(state.anchorOffset) || 0;
      targetY = Math.max(0, Math.round(rectTop + currentScrollY + offset));
    }
  }

  if (targetY <= 0) {
    return false;
  }

  windowObj.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
  return true;
}

/**
 * Resolve o identificador semantico da secao de origem de um clique para telemetria.
 *
 * @param {Element | null} element Elemento acionado pelo usuario.
 * @returns {string} ID da secao, landmark (`header`/`footer`/`aside`) ou `page`.
 */
function resolveSectionContext(element) {
  const sectionEl = element?.closest?.('section[id]');
  if (sectionEl?.getAttribute) {
    return sectionEl.getAttribute('id') || 'section';
  }
  const landmarkEl = element?.closest?.('header, footer, aside');
  if (landmarkEl?.tagName) {
    return landmarkEl.tagName.toLowerCase();
  }
  return 'page';
}

/**
 * Controlador de navegacao responsiva e alternancia de idiomas do cabecalho.
 */
export class HeaderController {
  /**
   * Reposiciona o scroll antes da hidratacao assincrona dos dicionarios para evitar salto visual ao topo.
   *
   * @param {Document | null} [root=document] Documento alvo.
   * @param {Window | null} [windowObj=window] Janela do navegador.
   * @returns {boolean} `true` quando um estado recente compativel foi aplicado.
   */
  static prepositionLocaleScroll(
    root = typeof document !== 'undefined' ? document : null,
    windowObj = typeof window !== 'undefined' ? window : null
  ) {
    let storage = null;
    try {
      storage = windowObj?.sessionStorage ?? null;
    } catch {
      return false;
    }

    const state = readScrollState(storage);
    if (!state) {
      return false;
    }

    const age = Date.now() - Number(state.ts || 0);
    if (age < 0 || age > LOCALE_SCROLL_MAX_AGE_MS || state.pageKind !== resolvePageKind(root)) {
      return false;
    }

    return applySavedScrollPosition(state, root, windowObj);
  }

  /**
   * Inicializa o controlador com botoes, menu e servicos opcionais de idioma/eventos.
   *
   * @param {{
   *   toggleButton: HTMLElement | null,
   *   navMenu: HTMLElement | null,
   *   i18nService?: I18nService | null,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   root?: Document | null,
   *   windowObj?: Window | null,
   *   locationObj?: Location | null,
   *   storage?: Storage | null
   * }} dependencies Elementos de controle da navegacao.
   */
  constructor({
    toggleButton,
    navMenu,
    i18nService = null,
    eventBus = null,
    root = typeof document !== 'undefined' ? document : null,
    windowObj = typeof window !== 'undefined' ? window : null,
    locationObj = windowObj?.location || null,
    storage = null,
  }) {
    this.toggleButton = toggleButton;
    this.navMenu = navMenu;
    this.i18nService = i18nService;
    this.eventBus = eventBus;
    this.root = root;
    this.windowObj = windowObj;
    this.locationObj = locationObj;
    this.storage = storage || this.resolveSessionStorage();
    this.activeFocusSlug = null;
  }

  /**
   * Obtem com seguranca `sessionStorage` para estado efemero funcional (nao rastreador).
   *
   * @returns {Storage | null} Armazenamento disponivel ou `null`.
   */
  resolveSessionStorage() {
    try {
      return this.windowObj?.sessionStorage ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Ativa menu movel acessivel e sincroniza links do seletor `PT | EN | ES`.
   *
   * @returns {void}
   */
  init() {
    this.initMobileNavigation();
    this.syncLanguageLinks();
    this.initInteractionTracking();

    this.eventBus?.on(APP_EVENTS.QUICKWIN_OFFER_SELECTED, (payload) => {
      if (payload && typeof payload === 'object' && 'offerSlug' in payload) {
        this.activeFocusSlug = String(payload.offerSlug || '');
        this.syncLanguageLinks(this.activeFocusSlug);
      }
    });

    this.eventBus?.on(APP_EVENTS.QUICKWIN_FOCUS_APPLIED, (payload) => {
      if (payload && typeof payload === 'object' && 'focusSlug' in payload) {
        this.activeFocusSlug = String(payload.focusSlug || '');
        this.syncLanguageLinks(this.activeFocusSlug);
      }
    });
  }

  /**
   * Configura o comportamento responsivo e teclado (`Escape`) do menu movel.
   *
   * @returns {void}
   */
  initMobileNavigation() {
    if (!this.toggleButton || !this.navMenu) {
      return;
    }

    const desktopQuery = window.matchMedia('(min-width: 961px)');

    const syncMenuByViewport = () => {
      if (desktopQuery.matches) {
        this.navMenu.hidden = false;
        this.toggleButton.setAttribute('aria-expanded', 'false');
      } else if (this.toggleButton.getAttribute('aria-expanded') !== 'true') {
        this.navMenu.hidden = true;
      }
    };

    syncMenuByViewport();
    desktopQuery.addEventListener('change', syncMenuByViewport);

    this.toggleButton.addEventListener('click', () => {
      const isExpanded = this.toggleButton.getAttribute('aria-expanded') === 'true';
      const nextState = !isExpanded;
      this.toggleButton.setAttribute('aria-expanded', String(nextState));
      this.navMenu.hidden = !nextState;
    });

    this.navMenu.addEventListener('click', (event) => {
      if (
        !desktopQuery.matches &&
        event.target instanceof HTMLElement &&
        event.target.closest('a')
      ) {
        this.closeMobileMenu();
      }
    });

    this.root.addEventListener('keydown', (event) => {
      if (
        event.key === 'Escape' &&
        !desktopQuery.matches &&
        this.toggleButton.getAttribute('aria-expanded') === 'true'
      ) {
        this.closeMobileMenu();
        this.toggleButton.focus();
      }
    });
  }

  /**
   * Atualiza os links `[data-lang-switch]` com rotas equivalentes e `?foco=` preservado.
   *
   * @param {string | null} [overrideFocusSlug=null] Foco ativo opcional selecionado na sessao.
   * @returns {void}
   */
  syncLanguageLinks(overrideFocusSlug = this.activeFocusSlug) {
    const activeLocale =
      this.i18nService?.getLocale() || I18nService.resolveLocaleFromPath(this.locationObj?.pathname);

    for (const langLink of this.root.querySelectorAll('[data-lang-switch]')) {
      const targetLocale = langLink.getAttribute('data-lang-switch');
      if (!targetLocale) {
        continue;
      }

      langLink.href = I18nService.buildLocaleHref(targetLocale, this.locationObj, overrideFocusSlug);
      if (targetLocale === activeLocale) {
        langLink.setAttribute('aria-current', 'true');
      } else {
        langLink.removeAttribute('aria-current');
      }
    }
  }

  /**
   * Recolhe o menu movel e atualiza o estado ARIA.
   *
   * @returns {void}
   */
  closeMobileMenu() {
    if (!this.toggleButton || !this.navMenu) {
      return;
    }
    this.toggleButton.setAttribute('aria-expanded', 'false');
    this.navMenu.hidden = true;
  }

  /**
   * Captura a secao ancora atual e a posicao vertical de rolagem antes da troca de rota por idioma.
   *
   * @returns {void}
   */
  captureScrollAnchorForLocaleSwitch() {
    if (!this.storage || !this.windowObj) {
      return;
    }

    const scrollY = Math.round(Number(this.windowObj.scrollY) || 0);
    let anchorId = null;
    let anchorOffset = 0;

    if (typeof this.root?.querySelectorAll === 'function') {
      for (const section of this.root.querySelectorAll('section[id]')) {
        if (typeof section.getBoundingClientRect !== 'function' || !section.id) {
          continue;
        }
        const elTop = Math.round(section.getBoundingClientRect().top + scrollY);
        if (elTop <= scrollY + 120) {
          anchorId = section.id;
          anchorOffset = Math.round(scrollY - elTop);
        }
      }
    }

    const payload = {
      pageKind: resolvePageKind(this.root),
      scrollY,
      anchorId,
      anchorOffset,
      ts: Date.now(),
    };

    try {
      this.storage.setItem(LOCALE_SCROLL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Silencioso quando o armazenamento estiver indisponivel
    }
  }

  /**
   * Restaura instantaneamente a posicao de visualizacao apos o carregamento do idioma alvo e limpa o estado.
   *
   * @returns {boolean} `true` quando um estado valido foi restaurado.
   */
  restoreScrollAfterLocaleSwitch() {
    const state = readScrollState(this.storage);
    if (!state) {
      return false;
    }

    try {
      this.storage?.removeItem?.(LOCALE_SCROLL_STORAGE_KEY);
    } catch {
      // Ignora erro de limpeza em armazenamentos restritos
    }

    const age = Date.now() - Number(state.ts || 0);
    if (age < 0 || age > LOCALE_SCROLL_MAX_AGE_MS || state.pageKind !== resolvePageKind(this.root)) {
      return false;
    }

    const applied = applySavedScrollPosition(state, this.root, this.windowObj);
    if (applied && typeof this.windowObj?.requestAnimationFrame === 'function') {
      this.windowObj.requestAnimationFrame(() => {
        applySavedScrollPosition(state, this.root, this.windowObj);
      });
    }
    return applied;
  }

  /**
   * Emite eventos desacoplados no `EventBus` ao alternar idioma (`PT | EN | ES`),
   * cruzar da Home para `/projetos/` (`data-projects-link`) ou clicar em CTAs de WhatsApp,
   * preservando a posicao visual na troca de idioma.
   *
   * @returns {void}
   */
  initInteractionTracking() {
    if (typeof this.root?.addEventListener !== 'function') {
      return;
    }

    this.root.addEventListener('click', (event) => {
      const target = event?.target;
      if (!target || typeof target.closest !== 'function') {
        return;
      }

      const langLink = target.closest('[data-lang-switch]');
      if (langLink) {
        if (langLink.getAttribute('aria-current') === 'true') {
          event.preventDefault?.();
          return;
        }
        this.captureScrollAnchorForLocaleSwitch();
        this.eventBus?.emit(APP_EVENTS.LOCALE_CHANGED, {
          locale: langLink.getAttribute('data-lang-switch') || '',
          fromLocale: this.i18nService?.getLocale() || 'pt-BR',
        });
      }

      const projectsBridge = target.closest('[data-projects-link]');
      if (projectsBridge) {
        this.eventBus?.emit(APP_EVENTS.PROJECTS_BRIDGE_CLICKED, {
          targetPath: projectsBridge.getAttribute('href') || '',
          sourceSection: resolveSectionContext(projectsBridge),
        });
      }

      const visualBridge = target.closest('[data-visual-link]');
      if (visualBridge) {
        this.eventBus?.emit(APP_EVENTS.VISUAL_BRIDGE_CLICKED, {
          targetPath: visualBridge.getAttribute('href') || '',
          sourceSection: resolveSectionContext(visualBridge),
        });
      }

      const whatsappCta = target.closest('[data-i18n-wa]');
      if (whatsappCta && !whatsappCta.closest('[data-diagnostic-whatsapp]')) {
        this.eventBus?.emit(APP_EVENTS.CTA_WHATSAPP_CLICKED, {
          ctaKey: whatsappCta.getAttribute('data-i18n-wa') || '',
          sourceSection: resolveSectionContext(whatsappCta),
        });
      }
    });
  }
}
