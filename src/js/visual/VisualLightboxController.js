/**
 * Controlador OOP do Lightbox nativo Top-Layer (`<dialog>`) da vitrine `/visual/`.
 *
 * Responsabilidade: exibir a galeria ampliada de 1 ou mais imagens com alta nitidez
 * e zero `innerHTML`, oferecendo quadro rolavel de largura integral para paginas
 * completas (`isTallPage`), navegacao por setas/miniaturas/teclado quando houver
 * multiplas fotos, fachada sob clique para YouTube (`youtube-nocookie.com`), rotulos
 * editoriais customizaveis e badge de status ("Em desenvolvimento").
 */

import { APP_EVENTS } from '../core/EventBus.js';

let cachedDisplayTransitionSupport;

/**
 * Detecta suporte real a transicoes discretas em `display` na Top-Layer.
 *
 * @returns {boolean} `true` quando o navegador suporta nativamente.
 */
function canTransitionDisplayProperty() {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    cachedDisplayTransitionSupport = false;
    return false;
  }

  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

/**
 * Verifica se a animacao nativa de saida via `overlay` + `display` esta disponivel.
 *
 * @returns {boolean} `true` quando nao precisa de fallback `[data-closing]`.
 */
function supportsNativeTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplayProperty();
}

/**
 * Valida identificadores simples de video do YouTube para uso em `youtube-nocookie.com`.
 *
 * @param {string | null | undefined} youtubeId ID candidato do video.
 * @returns {string | null} ID higienizado ou `null`.
 */
function sanitizeYoutubeId(youtubeId) {
  if (typeof youtubeId !== 'string') {
    return null;
  }
  const clean = youtubeId.trim();
  return /^[a-zA-Z0-9_-]{6,20}$/.test(clean) ? clean : null;
}

/**
 * Garante carregamento da capa do YouTube em alta nitidez, alternando para
 * `hqdefault.jpg` se `maxresdefault.jpg` retornar erro ou placeholder pequeno (120px).
 *
 * @param {HTMLImageElement} imgElement Elemento de imagem alvo.
 * @param {string | undefined} fallbackSrc URL de fallback da miniatura.
 * @returns {void}
 */
function attachYoutubeThumbFallback(imgElement, fallbackSrc) {
  if (!fallbackSrc) {
    return;
  }
  imgElement.referrerPolicy = 'no-referrer';
  let appliedFallback = false;

  const swapToFallback = () => {
    if (appliedFallback) {
      return;
    }
    appliedFallback = true;
    imgElement.src = fallbackSrc;
  };

  imgElement.addEventListener('error', swapToFallback, { once: true });
  imgElement.addEventListener(
    'load',
    () => {
      if (imgElement.naturalWidth > 0 && imgElement.naturalWidth <= 120) {
        swapToFallback();
      }
    },
    { once: true }
  );
}

/**
 * Controlador acessivel para abertura, galeria multi-imagem e fechamento do Lightbox.
 */
export class VisualLightboxController {
  /**
   * Inicializa o controlador do Lightbox visual com dependencias injetadas.
   *
   * @param {{
   *   dialogElement: HTMLDialogElement | null,
   *   domSanitizer: import('../core/DomSanitizer.js').DomSanitizer,
   *   i18nService: import('../i18n/I18nService.js').I18nService,
   *   brandRepository: import('../data/BrandRepository.js').BrandRepository,
   *   eventBus?: import('../core/EventBus.js').EventBus | null
   * }} dependencies Dependencias injetadas pelo Composition Root.
   */
  constructor({ dialogElement, domSanitizer, i18nService, brandRepository, eventBus = null }) {
    this.dialogElement = dialogElement;
    this.domSanitizer = domSanitizer;
    this.i18nService = i18nService;
    this.brandRepository = brandRepository;
    this.eventBus = eventBus;
    this.lastTriggerElement = null;
    this.currentItem = null;
    this.currentItemId = null;
    this.currentPhotos = [];
    this.currentPhotoIndex = 0;
    this.onKeyDown = (event) => this.handleGalleryKeydown(event);
  }

  /**
   * Conecta os ouvintes de fechamento, restauracao de foco e light-dismiss.
   *
   * @returns {void}
   */
  init() {
    if (!this.dialogElement) {
      return;
    }

    const closeButton = this.dialogElement.querySelector('[data-visual-dialog-close]');
    closeButton?.addEventListener('click', () => {
      this.closeModal();
    });

    this.dialogElement.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.closeModal();
    });

    this.dialogElement.addEventListener('close', () => {
      this.dialogElement.removeAttribute('data-closing');
      document.removeEventListener('keydown', this.onKeyDown);
      const stageNode = this.dialogElement.querySelector('[data-visual-dialog-stage]');
      stageNode?.replaceChildren();

      const closedItemId = this.currentItemId;
      this.currentItem = null;
      this.currentItemId = null;
      this.currentPhotos = [];
      this.currentPhotoIndex = 0;

      if (this.lastTriggerElement && typeof this.lastTriggerElement.focus === 'function') {
        this.lastTriggerElement.focus();
      }
      if (closedItemId) {
        this.eventBus?.emit(APP_EVENTS.VISUAL_LIGHTBOX_CLOSED, { itemId: closedItemId });
      }
    });

    // Fallback de light-dismiss para navegadores sem `HTMLDialogElement.prototype.closedBy`
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      this.dialogElement.addEventListener('click', (event) => {
        if (event.target !== this.dialogElement) {
          return;
        }
        const rect = this.dialogElement.getBoundingClientRect();
        const clickedInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;

        if (!clickedInside) {
          this.closeModal();
        }
      });
    }
  }

  /**
   * Permite navegar entre fotos da galeria com as setas esquerda e direita do teclado.
   *
   * @param {KeyboardEvent} event Evento de teclado capturado no documento.
   * @returns {void}
   */
  handleGalleryKeydown(event) {
    if (!this.dialogElement?.open || this.currentPhotos.length <= 1) {
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.stepPhoto(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.stepPhoto(-1);
    }
  }

  /**
   * Avanca ou recua o indice da foto ativa com ciclo continuo.
   *
   * @param {number} delta Deslocamento (`-1` ou `+1`).
   * @returns {void}
   */
  stepPhoto(delta) {
    if (this.currentPhotos.length <= 1) {
      return;
    }
    const total = this.currentPhotos.length;
    const nextIndex = (this.currentPhotoIndex + delta + total) % total;
    this.setActivePhoto(nextIndex);
  }

  /**
   * Atualiza o slide ativo no palco e sincroniza contador e miniaturas.
   *
   * @param {number} index Indice da foto na galeria do projeto.
   * @returns {void}
   */
  setActivePhoto(index) {
    const stageNode = this.dialogElement?.querySelector('[data-visual-dialog-stage]');
    if (!stageNode || !this.currentItem || this.currentPhotos.length === 0) {
      return;
    }

    const boundedIndex = Math.max(0, Math.min(index, this.currentPhotos.length - 1));
    this.currentPhotoIndex = boundedIndex;
    this.renderMediaStage(stageNode, this.currentItem, boundedIndex);
  }

  /**
   * Constroi a sequencia de slides da galeria combinando imagens locais e eventuais
   * videos do YouTube como quadros dedicados no fim da fila.
   *
   * @param {Object} item Peca visual localizada.
   * @returns {Array<Object>} Slides normalizados com `kind: 'image' | 'video'`.
   */
  buildGallerySlides(item) {
    const basePhotos =
      Array.isArray(item.photos) && item.photos.length > 0
        ? item.photos
        : [
            {
              src: item.image,
              width: item.width,
              height: item.height,
              isTallPage: item.mediaType === 'tall-page',
            },
          ];

    const slides = basePhotos.map((photo) => ({ ...photo, kind: 'image' }));
    const seenVideoIds = new Set();
    const rawVideos = Array.isArray(item.youtubeVideos) ? [...item.youtubeVideos] : [];
    if (item.youtubeId) {
      rawVideos.push(item.youtubeId);
    }

    for (const entry of rawVideos) {
      const candidateId = typeof entry === 'string' ? entry : entry?.id;
      const safeId = sanitizeYoutubeId(candidateId);
      if (!safeId || seenVideoIds.has(safeId)) {
        continue;
      }
      seenVideoIds.add(safeId);
      const customLabel = typeof entry === 'object' && entry?.label ? entry.label : item.title;
      slides.push({
        kind: 'video',
        youtubeId: safeId,
        label: customLabel,
        src: `https://i.ytimg.com/vi/${safeId}/maxresdefault.jpg`,
        fallbackSrc: `https://i.ytimg.com/vi/${safeId}/hqdefault.jpg`,
        width: 1280,
        height: 720,
        isTallPage: false,
      });
    }

    return slides;
  }

  /**
   * Determina se o slide atual deve abrir no quadro rolavel vertical em largura integral.
   * Qualquer captura vertical (`altura > largura`) usa rolagem vertical ajustada na horizontal;
   * capturas horizontais ajustam-se integralmente ao quadro sem barra de rolagem.
   *
   * @param {Object} item Peca visual localizada.
   * @param {Object} slide Metadados do slide atual.
   * @param {number} slideIndex Indice do slide atual.
   * @returns {boolean} `true` quando o slide e vertical/pagina inteira.
   */
  isVerticalSlide(item, slide, slideIndex) {
    if (!slide || slide.kind === 'video') {
      return false;
    }
    const width = Number(slide.width) || 0;
    const height = Number(slide.height) || 0;
    if (width > 0 && height > 0) {
      return height > width;
    }
    return Boolean(slide.isTallPage) || (item.mediaType === 'tall-page' && slideIndex === 0);
  }

  /**
   * Constroi o elemento de midia principal do slide ativo (`video`, `tall-page` ou `image`).
   *
   * @param {Object} item Peca visual localizada.
   * @param {Object} slide Metadados do slide atual.
   * @param {number} slideIndex Indice ativo.
   * @returns {HTMLElement} Container visual da imagem/fachada.
   */
  buildPrimaryFrame(item, slide, slideIndex) {
    const imgElement = document.createElement('img');
    imgElement.src = slide.src;
    imgElement.alt =
      this.currentPhotos.length > 1
        ? `${item.imageAlt || item.title} (${slideIndex + 1}/${this.currentPhotos.length})`
        : item.imageAlt || item.title;
    imgElement.width = Number(slide.width) || 1280;
    imgElement.height = Number(slide.height) || 800;
    imgElement.decoding = 'async';

    if (slide.kind === 'video' && slide.youtubeId) {
      attachYoutubeThumbFallback(imgElement, slide.fallbackSrc);
      const facadeWrap = document.createElement('div');
      facadeWrap.className = 'visual-lightbox-video-facade';
      imgElement.className = 'visual-lightbox-media-img';
      facadeWrap.appendChild(imgElement);

      const playTrigger = document.createElement('button');
      playTrigger.type = 'button';
      playTrigger.className = 'btn-primary visual-facade-play-btn';
      const playLabel =
        this.i18nService.t('visualPage.dialog.playVideoBtn') || 'Reproduzir Vídeo';
      playTrigger.textContent = `▶ ${playLabel}`;

      playTrigger.addEventListener('click', () => {
        const iframe = document.createElement('iframe');
        iframe.className = 'visual-lightbox-iframe';
        iframe.src = `https://www.youtube-nocookie.com/embed/${slide.youtubeId}?rel=0&autoplay=1&playsinline=1`;
        iframe.title = slide.label || item.title;
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allow =
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        facadeWrap.replaceChildren(iframe);
      });

      facadeWrap.appendChild(playTrigger);
      return facadeWrap;
    }

    if (this.isVerticalSlide(item, slide, slideIndex)) {
      const scrollFrame = document.createElement('div');
      scrollFrame.className = 'visual-lightbox-scroll-frame';
      imgElement.className = 'visual-lightbox-tall-img';
      scrollFrame.appendChild(imgElement);
      return scrollFrame;
    }

    const mediaFrame = document.createElement('div');
    mediaFrame.className = 'visual-lightbox-media-frame';
    imgElement.className = 'visual-lightbox-media-img';
    mediaFrame.appendChild(imgElement);
    return mediaFrame;
  }

  /**
   * Constroi o palco de midia completo, incluindo barra de controle e tira de miniaturas
   * quando o projeto possuir 2 ou mais slides (fotos + videos).
   *
   * @param {HTMLElement} stageNode Container do palco no modal.
   * @param {Object} item Peca visual localizada.
   * @param {number} [photoIndex=0] Indice do slide selecionado.
   * @returns {void}
   */
  renderMediaStage(stageNode, item, photoIndex = 0) {
    stageNode.replaceChildren();

    const photos =
      this.currentItem?.id === item.id && this.currentPhotos.length > 0
        ? this.currentPhotos
        : this.buildGallerySlides(item);

    const activePhoto = photos[photoIndex] || photos[0];
    const primaryFrame = this.buildPrimaryFrame(item, activePhoto, photoIndex);
    stageNode.appendChild(primaryFrame);

    if (this.isVerticalSlide(item, activePhoto, photoIndex)) {
      const hint = document.createElement('p');
      hint.className = 'visual-lightbox-hint';
      hint.textContent =
        this.i18nService.t('visualPage.dialog.tallHint') ||
        'Role dentro da moldura para explorar a estrutura completa da página.';
      stageNode.appendChild(hint);
    }

    if (photos.length <= 1) {
      return;
    }

    const navBar = document.createElement('div');
    navBar.className = 'visual-gallery-nav';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'visual-gallery-arrow';
    prevBtn.textContent = '‹';
    prevBtn.setAttribute(
      'aria-label',
      this.i18nService.t('visualPage.dialog.prevPhotoAria') || 'Imagem anterior'
    );
    prevBtn.addEventListener('click', () => this.stepPhoto(-1));

    const counter = document.createElement('span');
    counter.className = 'visual-gallery-counter';
    counter.setAttribute('aria-live', 'polite');
    counter.textContent =
      this.i18nService.t('visualPage.dialog.galleryCounter', {
        current: photoIndex + 1,
        total: photos.length,
      }) || `${photoIndex + 1} / ${photos.length}`;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'visual-gallery-arrow';
    nextBtn.textContent = '›';
    nextBtn.setAttribute(
      'aria-label',
      this.i18nService.t('visualPage.dialog.nextPhotoAria') || 'Próxima imagem'
    );
    nextBtn.addEventListener('click', () => this.stepPhoto(1));

    navBar.append(prevBtn, counter, nextBtn);
    stageNode.appendChild(navBar);

    const thumbsStrip = document.createElement('div');
    thumbsStrip.className = 'visual-gallery-thumbs';

    photos.forEach((photo, idx) => {
      const thumbBtn = document.createElement('button');
      thumbBtn.type = 'button';
      const classes = ['visual-gallery-thumb'];
      if (photo.kind === 'video') {
        classes.push('visual-gallery-thumb--video');
      }
      if (idx === photoIndex) {
        classes.push('is-active');
      }
      thumbBtn.className = classes.join(' ');
      thumbBtn.setAttribute('aria-pressed', String(idx === photoIndex));
      thumbBtn.setAttribute(
        'aria-label',
        this.i18nService.t('visualPage.dialog.galleryThumbAria', {
          index: idx + 1,
          total: photos.length,
        }) || `Ver imagem ${idx + 1} de ${photos.length}`
      );
      thumbBtn.addEventListener('click', () => this.setActivePhoto(idx));

      const thumbImg = document.createElement('img');
      thumbImg.src = photo.src;
      thumbImg.alt = '';
      thumbImg.width = Number(photo.width) || 1280;
      thumbImg.height = Number(photo.height) || 800;
      thumbImg.loading = 'lazy';
      thumbImg.decoding = 'async';
      if (photo.kind === 'video') {
        attachYoutubeThumbFallback(thumbImg, photo.fallbackSrc);
      }
      thumbImg.className = photo.isTallPage ? 'visual-gallery-thumb-img is-top' : 'visual-gallery-thumb-img';

      thumbBtn.appendChild(thumbImg);

      if (photo.kind === 'video') {
        const playBadge = document.createElement('span');
        playBadge.className = 'visual-gallery-thumb-play';
        playBadge.setAttribute('aria-hidden', 'true');
        playBadge.textContent = '▶';
        thumbBtn.appendChild(playBadge);
      }

      thumbsStrip.appendChild(thumbBtn);
    });

    stageNode.appendChild(thumbsStrip);
  }

  /**
   * Abre o Lightbox com todos os detalhes visuais e de engenharia da peca selecionada.
   *
   * @param {Object} item Peca localizada retornada pelo `VisualShowcaseRepository`.
   * @param {HTMLElement | null} [triggerElement=null] Botao acionador para restauracao de foco.
   * @returns {void}
   */
  openItem(item, triggerElement = null) {
    if (!this.dialogElement || !item) {
      return;
    }

    this.lastTriggerElement =
      triggerElement instanceof HTMLElement ? triggerElement : document.activeElement;
    this.currentItem = item;
    this.currentItemId = item.id;
    this.currentPhotos = this.buildGallerySlides(item);
    this.currentPhotoIndex = 0;
    this.dialogElement.removeAttribute('data-closing');

    const stageNode = this.dialogElement.querySelector('[data-visual-dialog-stage]');
    const formatNode = this.dialogElement.querySelector('[data-visual-dialog-format]');
    const statusNode = this.dialogElement.querySelector('[data-visual-dialog-status]');
    const titleNode = this.dialogElement.querySelector('[data-visual-dialog-title]');
    const summaryNode = this.dialogElement.querySelector('[data-visual-dialog-summary]');
    const visualLabelNode = this.dialogElement.querySelector('[data-visual-dialog-visual-label]');
    const visualAngleNode = this.dialogElement.querySelector('[data-visual-dialog-visual]');
    const engineeringLabelNode = this.dialogElement.querySelector('[data-visual-dialog-engineering-label]');
    const engineeringAngleNode = this.dialogElement.querySelector('[data-visual-dialog-engineering]');
    const externalLinkNode = this.dialogElement.querySelector('[data-visual-dialog-external]');
    const whatsappLinkNode = this.dialogElement.querySelector('[data-visual-dialog-whatsapp]');

    if (stageNode) {
      this.renderMediaStage(stageNode, item, 0);
    }
    if (formatNode) {
      this.domSanitizer.setFormattedText(formatNode, item.formatLabel || '');
    }
    if (statusNode) {
      if (item.statusBadge) {
        this.domSanitizer.setFormattedText(statusNode, item.statusBadge);
        statusNode.hidden = false;
      } else {
        statusNode.textContent = '';
        statusNode.hidden = true;
      }
    }
    if (titleNode) {
      this.domSanitizer.setFormattedText(titleNode, item.title || '');
    }
    if (summaryNode) {
      this.domSanitizer.setFormattedText(summaryNode, item.summary || '');
    }
    if (visualLabelNode) {
      visualLabelNode.textContent =
        item.visualLabel ||
        this.i18nService.t('visualPage.dialog.visualAngleLabel') ||
        'Direção Visual & Experiência';
    }
    if (visualAngleNode) {
      this.domSanitizer.setFormattedText(visualAngleNode, item.visualAngle || '');
    }
    if (engineeringLabelNode) {
      engineeringLabelNode.textContent =
        item.engineeringLabel ||
        this.i18nService.t('visualPage.dialog.engineeringAngleLabel') ||
        'Engenharia & Gestão';
    }
    if (engineeringAngleNode) {
      this.domSanitizer.setFormattedText(engineeringAngleNode, item.engineeringAngle || '');
    }

    const safeExternalUrl = this.domSanitizer.validateHttpsUrl(item.externalUrl);
    if (externalLinkNode) {
      if (safeExternalUrl) {
        externalLinkNode.href = safeExternalUrl;
        externalLinkNode.textContent =
          item.externalLabel || this.i18nService.t('visualPage.dialog.ctaLive') || 'Abrir Projeto ↗';
        externalLinkNode.hidden = false;
        externalLinkNode.removeAttribute('aria-hidden');
      } else {
        externalLinkNode.removeAttribute('href');
        externalLinkNode.textContent = '';
        externalLinkNode.hidden = true;
        externalLinkNode.setAttribute('aria-hidden', 'true');
      }
    }

    if (whatsappLinkNode) {
      const waMessage =
        this.i18nService.t('visualPage.dialog.waTemplate', { title: item.title }) ||
        `Olá! Vi "${item.title}" em dula.one/visual e quero conversar sobre um projeto semelhante.`;
      whatsappLinkNode.href = this.brandRepository.buildWhatsAppUrl(waMessage);
    }

    document.addEventListener('keydown', this.onKeyDown);

    if (!this.dialogElement.open) {
      this.dialogElement.showModal();
      this.dialogElement.scrollTop = 0;
    }

    this.eventBus?.emit(APP_EVENTS.VISUAL_LIGHTBOX_OPENED, {
      itemId: item.id,
      stage: item.stage,
    });
  }

  /**
   * Fecha o Lightbox respeitando animacoes discretas na Top-Layer e restaurando o foco.
   *
   * @returns {Promise<void>}
   */
  async closeModal() {
    if (!this.dialogElement || !this.dialogElement.open) {
      return;
    }

    if (!supportsNativeTopLayerExit()) {
      this.dialogElement.setAttribute('data-closing', '');
      const runningAnimations = this.dialogElement.getAnimations({ subtree: true });
      if (runningAnimations.length > 0) {
        await Promise.race([
          Promise.allSettled(runningAnimations.map((anim) => anim.finished)),
          new Promise((resolve) => setTimeout(resolve, 400)),
        ]);
      }
      if (!this.dialogElement.hasAttribute('data-closing')) {
        return;
      }
      this.dialogElement.removeAttribute('data-closing');
    }

    this.dialogElement.close();
  }
}
