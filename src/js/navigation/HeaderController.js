/**
 * Controlador OOP da barra de navegacao, menu movel acessivel e seletor `PT | EN | ES`.
 *
 * Responsabilidade: gerenciar abertura/fechamento do menu em telas menores (`<= 960px`),
 * controle ARIA e atualizacao dos links do seletor de idiomas preservando `?foco=...`
 * e `?categoria=...` entre as rotas `/projetos/`, `/projetos/en/` e `/projetos/es/`.
 */

import { APP_EVENTS } from '../core/EventBus.js';
import { I18nService } from '../i18n/I18nService.js';

/**
 * Controlador de navegacao responsiva e alternancia de idiomas do cabecalho.
 */
export class HeaderController {
  /**
   * Inicializa o controlador com botoes, menu e servicos opcionais de idioma/eventos.
   *
   * @param {{
   *   toggleButton: HTMLElement | null,
   *   navMenu: HTMLElement | null,
   *   i18nService?: I18nService | null,
   *   eventBus?: import('../core/EventBus.js').EventBus | null,
   *   root?: Document,
   *   locationObj?: Location
   * }} dependencies Elementos de controle da navegacao.
   */
  constructor({
    toggleButton,
    navMenu,
    i18nService = null,
    eventBus = null,
    root = document,
    locationObj = window.location,
  }) {
    this.toggleButton = toggleButton;
    this.navMenu = navMenu;
    this.i18nService = i18nService;
    this.eventBus = eventBus;
    this.root = root;
    this.locationObj = locationObj;
    this.activeFocusSlug = null;
  }

  /**
   * Ativa menu movel acessivel e sincroniza links do seletor `PT | EN | ES`.
   *
   * @returns {void}
   */
  init() {
    this.initMobileNavigation();
    this.syncLanguageLinks();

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
}
