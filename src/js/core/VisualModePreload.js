/**
 * Pre-carregamento sincrono do modo visual da `Dula.One` para evitar flash (FOUC).
 *
 * Responsabilidade: quando o visitante ja escolheu o modo Minimalista (Engenharia),
 * aplica `data-visual-mode="minimal"`, atualiza `<meta name="theme-color">` e injeta
 * `<link rel="stylesheet" data-minimal-mode-sheet>` logo apos `effects.css` antes da
 * primeira pintura, mantendo zero peso extra de CSS no modo Futurista padrao.
 */
(function preloadVisualMode() {
  var STORAGE_KEY = 'dula_one_visual_mode_v1';
  var MINIMAL_THEME_COLOR = '#1A2023';

  try {
    var savedMode = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
    if (savedMode !== 'minimal') {
      return;
    }

    var docEl = document.documentElement;
    if (docEl) {
      docEl.setAttribute('data-visual-mode', 'minimal');
    }

    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', MINIMAL_THEME_COLOR);
    }

    if (!document.querySelector('link[data-minimal-mode-sheet]')) {
      var effectsLink = document.querySelector('link[rel="stylesheet"][href*="effects.css"]');
      var baseHref = effectsLink ? effectsLink.getAttribute('href') || '' : './styles/effects.css';
      var minimalHref = baseHref.replace(/effects\.css(?=[?#]|$)/i, 'minimal-mode.css');
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = minimalHref;
      link.setAttribute('data-minimal-mode-sheet', 'true');
      if (effectsLink && effectsLink.parentNode) {
        effectsLink.parentNode.insertBefore(link, effectsLink.nextSibling);
      } else if (document.head) {
        document.head.appendChild(link);
      }
    }
  } catch (_err) {
    // Segue silenciosamente no modo padrao quando storage estiver restrito
  }
})();
