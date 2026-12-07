/**
 * Repositorio estrutural da vitrine visual `/visual/` da `Dula.One`.
 *
 * Responsabilidade: centralizar apenas identificadores neutros de idioma, categorias
 * de formato, metadados de midia (`tall-page`, `video-facade`, `image`), links externos
 * HTTPS e rotulos opcionais por projeto.
 *
 * Regra ADR-003 (Fonte Unica de Verdade): este repositorio NUNCA declara caminhos
 * hardcoded de `./assets/visual/...`; todas as imagens e dimensoes provem
 * exclusivamente do manifesto automatico `visualGalleryManifest.json` (gerado a partir
 * de `src/assets/visual/`) ou, em ultimo caso, do atributo `data-visual-cover` no DOM.
 */

const VISUAL_CATEGORIES_DATA = Object.freeze([
  { id: 'all' },
  { id: 'immersive-web' },
  { id: 'ai-video' },
  { id: 'software-ui' },
]);

const VISUAL_ITEMS_DATA = Object.freeze([
  {
    id: 'somos-oranges-menu',
    stage: 'immersive-web',
    layout: 'site-grid',
    mediaType: 'tall-page',
    externalUrl: 'https://somosoranges.com.br/',
    youtubeId: null,
  },
  {
    id: 'castelobruxo-iinocia',
    stage: 'immersive-web',
    layout: 'site-grid',
    mediaType: 'image',
    externalUrl: 'https://iinoc.com/',
    youtubeId: null,
  },
  {
    id: 'newdreams-gallery-web',
    stage: 'immersive-web',
    layout: 'site-grid',
    mediaType: 'image',
    externalUrl: 'https://newdreams.studio/',
    youtubeId: null,
  },
  {
    id: 'iinoc-portal',
    stage: 'immersive-web',
    layout: 'site-grid',
    mediaType: 'image',
    externalUrl: 'https://iinoc.com/',
    youtubeId: null,
  },
  {
    id: 'iinockids-youtube-ai',
    stage: 'ai-video',
    layout: 'cinema-lead',
    mediaType: 'video-facade',
    externalUrl: 'https://www.youtube.com/@dusztiinockids',
    youtubeId: null,
  },
  {
    id: 'kizuna-festival-japao',
    stage: 'ai-video',
    layout: 'cinema',
    mediaType: 'video-facade',
    externalUrl: 'https://see.newdreams.studio/app/kizuna2026/',
    youtubeId: 'WXmMPx1fg5U',
  },
  {
    id: 'ia-audiovisual-direction',
    stage: 'ai-video',
    layout: 'cinema',
    mediaType: 'image',
    externalUrl: null,
    youtubeId: null,
  },
  {
    id: 'fracta-media-studio',
    stage: 'software-ui',
    layout: 'app',
    mediaType: 'image',
    externalUrl: 'https://apps.dula.one/fracta/',
    youtubeId: null,
  },
  {
    id: 'iinockids-manager-app',
    stage: 'software-ui',
    layout: 'app',
    mediaType: 'image',
    externalUrl: null,
    youtubeId: null,
  },
  {
    id: 'neone-interactive-apps',
    stage: 'software-ui',
    layout: 'app',
    mediaType: 'image',
    externalUrl: 'https://apps.dula.one/pong/',
    youtubeId: null,
  },
  {
    id: 'whatslink-app',
    stage: 'software-ui',
    layout: 'app',
    mediaType: 'image',
    externalUrl: 'https://apps.dula.one/whatslink/',
    youtubeId: null,
  },
]);

/**
 * Converte caminhos relativos (`./assets/...`) na URL absoluta da secao atual,
 * funcionando tanto em `/visual/` quanto em `/visual/en/` e `/visual/es/`.
 *
 * @param {string} relativePath Caminho relativo salvo no manifesto.
 * @returns {string} URL resolvida para o navegador ou caminho original em SSR/Node.
 */
function resolveVisualAssetUrl(relativePath) {
  if (typeof window === 'undefined' || !relativePath) {
    return relativePath;
  }
  const cleanRel = String(relativePath).replace(/^\.\//, '');
  try {
    return new URL(`../../${cleanRel}`, import.meta.url).href;
  } catch {
    return relativePath;
  }
}

/**
 * Le os metadados de fallback diretamente do `<img data-visual-cover="...">` renderizado no DOM
 * quando o ambiente ainda nao carregou o JSON do manifesto.
 *
 * @param {string} itemId Identificador da peca visual.
 * @param {string} defaultMediaType Tipo padrao de midia do item.
 * @returns {Array<{ src: string, width: number, height: number, isTallPage: boolean, isRealCapture: boolean }>}
 */
function readCoverFromDomFallback(itemId, defaultMediaType) {
  if (typeof document !== 'undefined') {
    const imgNode = document.querySelector(`[data-visual-cover="${itemId}"]`);
    if (imgNode instanceof HTMLImageElement && imgNode.getAttribute('src')) {
      const width = Number(imgNode.getAttribute('width')) || 1280;
      const height = Number(imgNode.getAttribute('height')) || 800;
      return [
        {
          src: imgNode.getAttribute('src') || '',
          width,
          height,
          isTallPage: height > width || imgNode.classList.contains('visual-card-img--top'),
          isRealCapture: !/\.svg(?:$|\?)/i.test(imgNode.getAttribute('src') || ''),
        },
      ];
    }
  }

  return [
    {
      src: '',
      width: 1280,
      height: 800,
      isTallPage: defaultMediaType === 'tall-page',
      isRealCapture: false,
    },
  ];
}

/**
 * Repositorio de pecas visuais localizadas para a vitrine `/visual/`.
 */
export class VisualShowcaseRepository {
  /**
   * Carrega em runtime o manifesto automatico `visualGalleryManifest.json`.
   * Retorna `null` com seguranca se o ambiente nao suportar `fetch` (ex.: testes Node).
   *
   * @returns {Promise<{ items?: Record<string, Array<any>> } | null>} Manifesto ou `null`.
   */
  static async loadGalleryManifest() {
    if (typeof fetch !== 'function') {
      return null;
    }
    try {
      const manifestUrl = new URL('./visualGalleryManifest.json', import.meta.url).href;
      const response = await fetch(manifestUrl, { cache: 'default' });
      if (!response.ok) {
        return null;
      }
      return await response.json();
    } catch {
      return null;
    }
  }

  /**
   * Retorna os identificadores estruturais das categorias de formato.
   *
   * @returns {typeof VISUAL_CATEGORIES_DATA} Lista congelada de categorias.
   */
  getCategories() {
    return VISUAL_CATEGORIES_DATA;
  }

  /**
   * Retorna os metadados estruturais das 11 pecas visuais da vitrine.
   *
   * @returns {typeof VISUAL_ITEMS_DATA} Lista congelada de pecas visuais.
   */
  getItems() {
    return VISUAL_ITEMS_DATA;
  }

  /**
   * Compila categorias com rotulos traduzidos pelo `I18nService`.
   *
   * @param {{ t: (key: string) => string }} i18nService Servico de traducoes ativo.
   * @returns {Array<{ id: string, label: string }>} Categorias prontas para filtros.
   */
  getLocalizedCategories(i18nService) {
    return VISUAL_CATEGORIES_DATA.map((category) => ({
      id: category.id,
      label: i18nService.t(`visualPage.categories.${category.id}`) || category.id,
    }));
  }

  /**
   * Compila todas as pecas mesclando metadados estruturais, manifesto dinamico de
   * galeria (`visualGalleryManifest.json`) e textos localizados.
   *
   * @param {{ t: (key: string) => string, hasKey: (key: string) => boolean }} i18nService Servico de traducoes ativo.
   * @param {{ items?: Record<string, Array<any>> } | null} [galleryManifest=null] Manifesto de multiplas fotos.
   * @returns {Array<Object>} Pecas visuais prontas para filtragem e Lightbox.
   */
  getLocalizedItems(i18nService, galleryManifest = null) {
    const manifestMap = galleryManifest?.items || {};

    return VISUAL_ITEMS_DATA.map((meta) => {
      const prefix = `visualPage.items.${meta.id}`;
      const externalLabel = i18nService.hasKey(`${prefix}.externalLabel`)
        ? i18nService.t(`${prefix}.externalLabel`)
        : null;
      const visualLabel = i18nService.hasKey(`${prefix}.visualLabel`)
        ? i18nService.t(`${prefix}.visualLabel`)
        : null;
      const engineeringLabel = i18nService.hasKey(`${prefix}.engineeringLabel`)
        ? i18nService.t(`${prefix}.engineeringLabel`)
        : null;
      const statusBadge = i18nService.hasKey(`${prefix}.statusBadge`)
        ? i18nService.t(`${prefix}.statusBadge`)
        : null;

      const rawPhotos =
        Array.isArray(manifestMap[meta.id]) && manifestMap[meta.id].length > 0
          ? manifestMap[meta.id]
          : readCoverFromDomFallback(meta.id, meta.mediaType);

      const photos = rawPhotos.map((photo) => ({
        src: resolveVisualAssetUrl(photo.src),
        rawSrc: photo.src,
        width: Number(photo.width) || 1280,
        height: Number(photo.height) || 800,
        isTallPage: Boolean(photo.isTallPage),
        isRealCapture: Boolean(photo.isRealCapture),
      }));

      const cover = photos[0];
      const computedMediaType =
        meta.mediaType === 'video-facade'
          ? 'video-facade'
          : cover.isTallPage
            ? 'tall-page'
            : meta.mediaType;

      return {
        id: meta.id,
        stage: meta.stage,
        layout: meta.layout,
        mediaType: computedMediaType,
        image: cover.src,
        rawImage: cover.rawSrc,
        width: cover.width,
        height: cover.height,
        photos,
        externalUrl: meta.externalUrl,
        externalLabel,
        visualLabel,
        engineeringLabel,
        statusBadge,
        youtubeId: meta.youtubeId,
        isRealCapture: cover.isRealCapture,
        title: i18nService.t(`${prefix}.title`),
        formatLabel: i18nService.t(`${prefix}.formatLabel`),
        summary: i18nService.t(`${prefix}.summary`),
        visualAngle: i18nService.t(`${prefix}.visualAngle`),
        engineeringAngle: i18nService.t(`${prefix}.engineeringAngle`),
        imageAlt: i18nService.t(`${prefix}.imageAlt`),
      };
    });
  }

  /**
   * Busca uma peca localizada especifica pelo identificador.
   *
   * @param {string} itemId Identificador da peca visual.
   * @param {{ t: (key: string) => string, hasKey: (key: string) => boolean }} i18nService Servico de traducoes ativo.
   * @param {{ items?: Record<string, Array<any>> } | null} [galleryManifest=null] Manifesto opcional de multiplas fotos.
   * @returns {Object | null} Objeto localizado ou `null` quando nao encontrado.
   */
  getLocalizedItemById(itemId, i18nService, galleryManifest = null) {
    if (!itemId) {
      return null;
    }
    return this.getLocalizedItems(i18nService, galleryManifest).find((item) => item.id === itemId) ?? null;
  }
}
