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
import { QuickWinsRepository } from './data/QuickWinsRepository.js';
import { PortfolioRepository } from './data/PortfolioRepository.js';
import { PortfolioQueryService } from './portfolio/PortfolioQueryService.js';
import { CaseDialogController } from './portfolio/CaseDialogController.js';
import { PortfolioCatalogView } from './portfolio/PortfolioCatalogView.js';
import { HeaderController } from './navigation/HeaderController.js';
import { CounterAnimator } from './effects/CounterAnimator.js';
import { MotionEffectsController } from './effects/MotionEffectsController.js';
import { CosmicBackdropCanvas } from './effects/CosmicBackdropCanvas.js';
import { NotFoundSceneController } from './effects/NotFoundSceneController.js';
import { FunnelPageView } from './funnel/FunnelPageView.js';
import { QuickWinFunnelController } from './funnel/QuickWinFunnelController.js';
import { ConsentManager } from './telemetry/ConsentManager.js';
import { TelemetryService } from './telemetry/TelemetryService.js';

/**
 * Inicializa todos os modulos da aplicacao de forma desacoplada e segura.
 *
 * @returns {Promise<void>}
 */
async function bootstrapApplication() {
  HeaderController.prepositionLocaleScroll(document, window);

  const eventBus = new EventBus();
  const domSanitizer = new DomSanitizer();

  const resolvedLocale = I18nService.resolveLocaleFromPath(window.location.pathname);
  const activeLocale =
    document.body?.dataset?.page === 'not-found'
      ? resolvedLocale
      : document.documentElement.getAttribute('lang') || resolvedLocale;

  const { dictionary, fallbackDictionary } = await I18nService.loadWithFallback(activeLocale);

  const brandRepository = new BrandRepository({ domSanitizer });
  const brandConfig = brandRepository.getConfig();

  const i18nService = new I18nService({
    locale: activeLocale,
    dictionary,
    fallbackDictionary,
  });
  i18nService.applyDocumentMetadata(document);
  i18nService.applyToDocument(document, domSanitizer, brandRepository);

  const quickWinsRepository = new QuickWinsRepository();
  const portfolioRepository = new PortfolioRepository();
  const queryService = new PortfolioQueryService();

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

  const counterAnimator = new CounterAnimator({ root: document });
  counterAnimator.init();

  const motionEffectsController = new MotionEffectsController({
    root: document,
    windowObj: window,
  });
  motionEffectsController.init();

  const pageType = document.body?.dataset?.page;
  if (pageType === 'home' || pageType === 'projects' || pageType === 'funnel') {
    const cosmicBackdrop = new CosmicBackdropCanvas({
      hostSelector: 'body',
      heroSelector: pageType === 'projects' ? '#topo' : '#inicio',
      root: document,
      windowObj: window,
    });
    cosmicBackdrop.init();
  }

  if (document.body?.dataset?.page === 'not-found') {
    const notFoundScene = new NotFoundSceneController({
      i18nService,
      domSanitizer,
      brandRepository,
      root: document,
      windowObj: window,
    });
    notFoundScene.init();
  }

  const catalogGrid = document.querySelector('[data-portfolio-grid]');
  const dialogElement = document.getElementById('case-detail-dialog');
  let dialogController = null;
  let portfolioView = null;

  if (dialogElement) {
    dialogController = new CaseDialogController({
      dialogElement,
      domSanitizer,
      i18nService,
      brandRepository,
      eventBus,
    });
    dialogController.init();
  }

  if (catalogGrid && dialogController) {
    portfolioView = new PortfolioCatalogView({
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

  if (document.body?.dataset?.page === 'funnel') {
    const funnelPageView = new FunnelPageView({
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

  if (document.getElementById('diagnostico-rapido')) {
    const funnelController = new QuickWinFunnelController({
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
