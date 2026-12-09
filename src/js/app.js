/**
 * Composition Root da aplicacao cliente `Dula.One` (`https://dula.one/projetos`).
 *
 * Responsabilidade: resolver o idioma pela rota (`/projetos/`, `/projetos/en/`,
 * `/projetos/es/`), instanciar e conectar `EventBus`, `DomSanitizer`, `I18nService`,
 * gestao LGPD (`ConsentManager`) e telemetria pos-LCP (`TelemetryService` GA4/Clarity),
 * repositorios estruturais, navegacao, portfolio, modal `<dialog>`, animacoes
 * e funil B2B de Servicos Rapidos por injecao explicita de dependencias.
 */

import { EventBus } from './core/EventBus.js';
import { DomSanitizer } from './core/DomSanitizer.js';
import { I18nService } from './i18n/I18nService.js';
import { BrandRepository } from './data/BrandRepository.js';
import { HeaderController } from './navigation/HeaderController.js';
import { CounterAnimator } from './effects/CounterAnimator.js';
import { MotionEffectsController } from './effects/MotionEffectsController.js';
import { CosmicBackdropCanvas } from './effects/CosmicBackdropCanvas.js';
import { ConsentManager } from './telemetry/ConsentManager.js';
import { TelemetryService } from './telemetry/TelemetryService.js';
import { VisualModeManager, VISUAL_MODES } from './ui/VisualModeManager.js';

/**
 * Inicializa todos os modulos da aplicacao de forma desacoplada, progressiva e sob demanda.
 *
 * @returns {Promise<void>}
 */
async function bootstrapApplication() {
  HeaderController.prepositionLocaleScroll(document, window);

  const eventBus = new EventBus();
  const domSanitizer = new DomSanitizer();
  const brandRepository = new BrandRepository({ domSanitizer });
  const brandConfig = brandRepository.getConfig();

  const pageType = document.body?.dataset?.page;
  const resolvedLocale = I18nService.resolveLocaleFromPath(window.location.pathname);
  const htmlLang = document.documentElement.getAttribute('lang');
  const activeLocale = pageType === 'not-found' ? resolvedLocale : htmlLang || resolvedLocale;

  const counterAnimator = new CounterAnimator({ root: document });
  counterAnimator.init();

  const motionEffectsController = new MotionEffectsController({
    root: document,
    windowObj: window,
  });

  const cosmicBackdrop =
    pageType === 'home' || pageType === 'projects' || pageType === 'funnel' || pageType === 'visual'
      ? new CosmicBackdropCanvas({
          hostSelector: 'body',
          heroSelector: pageType === 'projects' || pageType === 'visual' ? '#topo' : '#inicio',
          root: document,
          windowObj: window,
        })
      : null;

  let areFuturisticEffectsActive = false;
  const syncVisualEngines = (mode) => {
    const wantsFuturistic = mode !== VISUAL_MODES.MINIMAL;
    if (wantsFuturistic && !areFuturisticEffectsActive) {
      motionEffectsController.init();
      cosmicBackdrop?.init();
      areFuturisticEffectsActive = true;
    } else if (!wantsFuturistic && areFuturisticEffectsActive) {
      motionEffectsController.destroy();
      cosmicBackdrop?.destroy();
      areFuturisticEffectsActive = false;
    }
  };

  const preloadedVisualMode =
    document.documentElement?.getAttribute('data-visual-mode') === VISUAL_MODES.MINIMAL
      ? VISUAL_MODES.MINIMAL
      : VISUAL_MODES.FUTURISTIC;
  syncVisualEngines(preloadedVisualMode);

  const catalogGrid = document.querySelector('[data-portfolio-grid]');
  const dialogElement = document.getElementById('case-detail-dialog');
  const quickFunnelEl = document.getElementById('diagnostico-rapido');
  const needsPortfolioRepo = Boolean(catalogGrid || pageType === 'funnel');
  const needsQuickWinsRepo = Boolean(pageType === 'funnel' || quickFunnelEl);

  // Carrega dicionarios e modulos exclusivos da rota ativa em paralelo (sem baixar codigo ocioso)
  const [
    i18nPayload,
    caseDialogMod,
    portfolioRepoMod,
    quickWinsRepoMod,
    queryServiceMod,
    catalogViewMod,
    funnelViewMod,
    quickWinFunnelMod,
    visualRepoMod,
    visualLightboxMod,
    visualShowcaseMod,
    visualManifest,
    notFoundSceneMod,
  ] = await Promise.all([
    I18nService.loadWithFallback(activeLocale),
    dialogElement ? import('./portfolio/CaseDialogController.js') : null,
    needsPortfolioRepo ? import('./data/PortfolioRepository.js') : null,
    needsQuickWinsRepo ? import('./data/QuickWinsRepository.js') : null,
    catalogGrid ? import('./portfolio/PortfolioQueryService.js') : null,
    catalogGrid ? import('./portfolio/PortfolioCatalogView.js') : null,
    pageType === 'funnel' ? import('./funnel/FunnelPageView.js') : null,
    quickFunnelEl ? import('./funnel/QuickWinFunnelController.js') : null,
    pageType === 'visual' ? import('./data/VisualShowcaseRepository.js') : null,
    pageType === 'visual' ? import('./visual/VisualLightboxController.js') : null,
    pageType === 'visual' ? import('./visual/VisualShowcaseView.js') : null,
    pageType === 'visual'
      ? import('./data/VisualShowcaseRepository.js').then((mod) =>
          mod.VisualShowcaseRepository.loadGalleryManifest()
        )
      : null,
    pageType === 'not-found' ? import('./effects/NotFoundSceneController.js') : null,
  ]);

  const { dictionary, fallbackDictionary } = i18nPayload;
  const i18nService = new I18nService({
    locale: activeLocale,
    dictionary,
    fallbackDictionary,
  });
  i18nService.applyDocumentMetadata(document);

  // Pula reescrita completa de textos quando o HTML estatico ja chegou pre-renderizado no idioma correto
  const needsClientDocumentTranslation =
    pageType === 'not-found' || !htmlLang || htmlLang !== resolvedLocale;
  if (needsClientDocumentTranslation) {
    i18nService.applyToDocument(document, domSanitizer, brandRepository);
  }

  const consentManager = new ConsentManager({
    eventBus,
    root: document,
    windowObj: window,
  });

  const telemetryService = new TelemetryService({
    ga4MeasurementId: brandConfig.telemetry.ga4MeasurementId,
    clarityProjectId: brandConfig.telemetry.clarityProjectId,
    consentManager,
    i18nService,
    eventBus,
    documentObj: document,
    windowObj: window,
  });

  // Inicializa Consent Mode v2 (`denied` por padrao) e assinaturas no EventBus antes do funil/catalogo
  telemetryService.init();
  consentManager.init();

  const headerController = new HeaderController({
    toggleButton: document.querySelector('[data-nav-toggle]'),
    navMenu: document.getElementById('primary-navigation'),
    i18nService,
    eventBus,
    root: document,
    windowObj: window,
    locationObj: window.location,
  });
  headerController.init();

  const visualModeManager = new VisualModeManager({
    eventBus,
    i18nService,
    root: document,
    windowObj: window,
    onModeChange: syncVisualEngines,
  });
  visualModeManager.init();

  if (notFoundSceneMod) {
    const notFoundScene = new notFoundSceneMod.NotFoundSceneController({
      i18nService,
      domSanitizer,
      brandRepository,
      root: document,
      windowObj: window,
    });
    notFoundScene.init();
  }

  const quickWinsRepository = quickWinsRepoMod ? new quickWinsRepoMod.QuickWinsRepository() : null;
  const portfolioRepository = portfolioRepoMod ? new portfolioRepoMod.PortfolioRepository() : null;

  let dialogController = null;
  let portfolioView = null;

  if (dialogElement && caseDialogMod) {
    dialogController = new caseDialogMod.CaseDialogController({
      dialogElement,
      domSanitizer,
      i18nService,
      brandRepository,
      eventBus,
    });
    dialogController.init();
  }

  if (catalogGrid && dialogController && portfolioRepository && queryServiceMod && catalogViewMod) {
    const queryService = new queryServiceMod.PortfolioQueryService();
    portfolioView = new catalogViewMod.PortfolioCatalogView({
      portfolioRepository,
      queryService,
      i18nService,
      domSanitizer,
      dialogController,
      eventBus,
      root: document,
    });
    portfolioView.init();
  }

  if (pageType === 'funnel' && funnelViewMod && quickWinsRepository && portfolioRepository) {
    const funnelPageView = new funnelViewMod.FunnelPageView({
      quickWinsRepository,
      portfolioRepository,
      i18nService,
      domSanitizer,
      dialogController,
      eventBus,
      root: document,
      windowObj: window,
    });
    funnelPageView.init();
  }

  if (pageType === 'visual' && visualRepoMod && visualLightboxMod && visualShowcaseMod) {
    const visualRepository = new visualRepoMod.VisualShowcaseRepository();
    const visualDialogElement = document.getElementById('visual-lightbox-dialog');
    const visualLightboxController = new visualLightboxMod.VisualLightboxController({
      dialogElement: visualDialogElement,
      domSanitizer,
      i18nService,
      brandRepository,
      eventBus,
    });
    visualLightboxController.init();

    const visualShowcaseView = new visualShowcaseMod.VisualShowcaseView({
      visualRepository,
      i18nService,
      lightboxController: visualLightboxController,
      eventBus,
      visualManifest,
      root: document,
      windowObj: window,
    });
    visualShowcaseView.init();
  }

  if (quickFunnelEl && quickWinFunnelMod && quickWinsRepository) {
    const funnelController = new quickWinFunnelMod.QuickWinFunnelController({
      quickWinsRepository,
      brandRepository,
      i18nService,
      eventBus,
      portfolioView,
      root: document,
      locationObj: window.location,
    });
    funnelController.init();
  }

  const restoredLocaleScroll = headerController.restoreScrollAfterLocaleSwitch();
  if (!restoredLocaleScroll && window.location.hash.length > 1) {
    try {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      const hashTarget = targetId ? document.getElementById(targetId) : null;
      if (hashTarget && typeof hashTarget.scrollIntoView === 'function') {
        requestAnimationFrame(() => {
          hashTarget.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
      }
    } catch {
      // Ignora fragmentos de URL malformados sem interromper a aplicacao
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  bootstrapApplication();
});
