/**
 * Servico de internacionalizacao (i18n) da `Dula.One`.
 *
 * Responsabilidade: resolver idioma pela rota (`/projetos/`, `/projetos/en/`,
 * `/projetos/es/`), gerar links equivalentes preservando `?foco=` e `?categoria=`,
 * carregar dicionarios JSON com fallback automatico para o original `pt-BR` na
 * ausencia de idioma ou chave traduzida, interpolar parametros e atualizar DOM
 * e metadados sem uso de `innerHTML`.
 */

export const SUPPORTED_LOCALES = Object.freeze(['pt-BR', 'en', 'es']);

/**
 * Resolve uma chave pontuada diretamente em um objeto de dicionario.
 *
 * @param {Record<string, unknown> | null | undefined} sourceObj Dicionario consultado.
 * @param {string} key Caminho hierarquico separado por pontos.
 * @returns {unknown} Valor encontrado ou `undefined`.
 */
function lookupKeyInObject(sourceObj, key) {
  if (!sourceObj || typeof sourceObj !== 'object' || typeof key !== 'string' || !key.trim()) {
    return undefined;
  }

  const segments = key.split('.');
  let current = sourceObj;

  for (const segment of segments) {
    if (current === null || typeof current !== 'object' || !(segment in current)) {
      return undefined;
    }
    current = current[segment];
  }

  return current;
}

/**
 * Motor estruturado de traducoes e roteamento multi-idioma com fallback `pt-BR`.
 */
export class I18nService {
  /**
   * Determina o idioma ativo a partir do `pathname` da URL atual.
   *
   * @param {string} [pathname='/projetos/'] Caminho da URL atual.
   * @returns {'pt-BR' | 'en' | 'es'} Codigo canonico do idioma resolvido.
   */
  static resolveLocaleFromPath(pathname = '/projetos/') {
    const cleanPath = String(pathname || '/').toLowerCase();
    if (/\/en(?:\/index\.html)?\/?$/.test(cleanPath) || cleanPath.includes('/en/')) {
      return 'en';
    }
    if (/\/es(?:\/index\.html)?\/?$/.test(cleanPath) || cleanPath.includes('/es/')) {
      return 'es';
    }
    return 'pt-BR';
  }

  /**
   * Calcula o `href` relativo equivalente para outro idioma preservando parametros
   * comerciais ativos (`?foco=...`, `?categoria=...`) e ancora `#...`.
   *
   * @param {'pt-BR' | 'en' | 'es'} targetLocale Idioma de destino.
   * @param {{ pathname?: string, search?: string, hash?: string }} [currentLocation] Localizacao atual.
   * @param {string | null} [overrideFocusSlug=null] Slug `?foco=` selecionado interativamente.
   * @returns {string} Caminho relativo pronto para `<a href="...">`.
   */
  static buildLocaleHref(targetLocale, currentLocation = window.location, overrideFocusSlug = null) {
    const safeTarget = SUPPORTED_LOCALES.includes(targetLocale) ? targetLocale : 'pt-BR';
    const currentLocale = I18nService.resolveLocaleFromPath(currentLocation?.pathname || '/projetos/');

    let basePath = './';
    if (currentLocale === 'pt-BR') {
      basePath = safeTarget === 'pt-BR' ? './' : `./${safeTarget}/`;
    } else {
      basePath =
        safeTarget === 'pt-BR' ? '../' : safeTarget === currentLocale ? './' : `../${safeTarget}/`;
    }

    const searchParams = new URLSearchParams(currentLocation?.search || '');
    if (typeof overrideFocusSlug === 'string' && overrideFocusSlug.trim()) {
      searchParams.set('foco', overrideFocusSlug.trim());
    }

    const queryString = searchParams.toString();
    const hash = currentLocation?.hash || '';
    return `${basePath}${queryString ? `?${queryString}` : ''}${hash}`;
  }

  /**
   * Carrega de forma assincrona um arquivo JSON especifico em `./translations/`.
   *
   * @param {string} [locale='pt-BR'] Codigo do idioma (`pt-BR`, `en`, `es`).
   * @returns {Promise<Record<string, unknown>>} Objeto de traducoes analisado.
   */
  static async loadDictionary(locale = 'pt-BR') {
    const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
    const dictionaryUrl = new URL(`./translations/${safeLocale}.json`, import.meta.url);
    const response = await fetch(dictionaryUrl, { cache: 'default' });
    if (!response.ok) {
      throw new Error(`Falha ao carregar dicionario de idioma "${safeLocale}" (${response.status}).`);
    }
    return response.json();
  }

  /**
   * Carrega o dicionario do idioma solicitado e sempre carrega `pt-BR.json` como fallback,
   * garantindo funcionamento mesmo na ausencia parcial ou total de traducoes em `en`/`es`.
   *
   * @param {string} [locale='pt-BR'] Codigo do idioma desejado.
   * @returns {Promise<{ dictionary: Record<string, unknown>, fallbackDictionary: Record<string, unknown> }>}
   */
  static async loadWithFallback(locale = 'pt-BR') {
    const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';

    if (safeLocale === 'pt-BR') {
      try {
        const fallbackDictionary = await I18nService.loadDictionary('pt-BR');
        return { dictionary: fallbackDictionary, fallbackDictionary };
      } catch {
        return { dictionary: {}, fallbackDictionary: {} };
      }
    }

    const [fallbackResult, localeResult] = await Promise.allSettled([
      I18nService.loadDictionary('pt-BR'),
      I18nService.loadDictionary(safeLocale),
    ]);
    const fallbackDictionary = fallbackResult.status === 'fulfilled' ? fallbackResult.value : {};
    const dictionary = localeResult.status === 'fulfilled' ? localeResult.value : {};
    return { dictionary, fallbackDictionary };
  }

  /**
   * Instancia o servico com dicionario primario e dicionario fallback (`pt-BR`).
   *
   * @param {{
   *   locale?: string,
   *   dictionary?: Record<string, unknown>,
   *   fallbackDictionary?: Record<string, unknown> | null
   * }} [options]
   */
  constructor({ locale = 'pt-BR', dictionary = {}, fallbackDictionary = null } = {}) {
    this.locale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
    this.dictionary = dictionary && typeof dictionary === 'object' ? dictionary : {};
    this.fallbackDictionary =
      fallbackDictionary && typeof fallbackDictionary === 'object' ? fallbackDictionary : null;
  }

  /**
   * Retorna o codigo de idioma ativo na instancia.
   *
   * @returns {string} Codigo do idioma (`pt-BR`, `en`, `es`).
   */
  getLocale() {
    return this.locale;
  }

  /**
   * Atualiza o idioma, o dicionario primario e opcionalmente o fallback em tempo de execucao.
   *
   * @param {string} locale Novo codigo de idioma.
   * @param {Record<string, unknown>} dictionary Novo objeto de traducoes.
   * @param {Record<string, unknown> | null} [fallbackDictionary=this.fallbackDictionary] Fallback `pt-BR`.
   * @returns {void}
   */
  setDictionary(locale, dictionary, fallbackDictionary = this.fallbackDictionary) {
    this.locale = SUPPORTED_LOCALES.includes(locale) ? locale : 'pt-BR';
    this.dictionary = dictionary && typeof dictionary === 'object' ? dictionary : {};
    this.fallbackDictionary =
      fallbackDictionary && typeof fallbackDictionary === 'object' ? fallbackDictionary : null;
  }

  /**
   * Resolve um caminho pontuado no dicionario ativo, recorrendo ao `pt-BR` original
   * sempre que a chave estiver ausente ou vazia no idioma secundario.
   *
   * @param {string} key Chave hierarquica separada por pontos.
   * @returns {unknown} Valor encontrado no idioma ativo/fallback ou `undefined`.
   */
  resolveRaw(key) {
    const primaryValue = lookupKeyInObject(this.dictionary, key);
    if (
      primaryValue !== undefined &&
      primaryValue !== null &&
      !(typeof primaryValue === 'string' && primaryValue.length === 0)
    ) {
      return primaryValue;
    }

    if (this.fallbackDictionary && this.fallbackDictionary !== this.dictionary) {
      return lookupKeyInObject(this.fallbackDictionary, key);
    }

    return undefined;
  }

  /**
   * Verifica se uma chave existe no dicionario ativo ou no fallback `pt-BR`.
   *
   * @param {string} key Chave hierarquica avaliada.
   * @returns {boolean} `true` quando a chave esta definida.
   */
  hasKey(key) {
    return this.resolveRaw(key) !== undefined;
  }

  /**
   * Traduz uma chave textual aplicando interpolacao opcional `{variavel}`.
   *
   * @param {string} key Chave hierarquica do texto no JSON.
   * @param {Record<string, string | number>} [params={}] Mapa de variaveis de substituicao.
   * @returns {string} Texto traduzido (ou fallback `pt-BR`) ou string vazia se inexistente.
   */
  t(key, params = {}) {
    const rawValue = this.resolveRaw(key);
    if (typeof rawValue !== 'string') {
      return '';
    }

    return rawValue.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, tokenName) => {
      if (params && Object.prototype.hasOwnProperty.call(params, tokenName)) {
        return String(params[tokenName]);
      }
      return match;
    });
  }

  /**
   * Retorna uma lista imutavel de textos associada a uma chave de array no JSON.
   *
   * @param {string} key Chave hierarquica apontando para um array de strings.
   * @returns {Array<string>} Copia do array ou lista vazia.
   */
  tArray(key) {
    const rawValue = this.resolveRaw(key);
    if (!Array.isArray(rawValue)) {
      return [];
    }
    return rawValue.map((item) => String(item));
  }

  /**
   * Sincroniza `lang`, `<title>` e `<meta name="description">` no documento atual.
   *
   * @param {Document} [doc=document] Documento alvo.
   * @returns {void}
   */
  applyDocumentMetadata(doc = document) {
    if (!doc) {
      return;
    }
    doc.documentElement.setAttribute('lang', this.locale);
    const pageType = doc.body?.dataset?.page;
    const metaPrefix =
      pageType === 'home'
        ? 'home.meta'
        : pageType === 'funnel'
          ? 'funnelPage.meta'
          : pageType === 'visual'
            ? 'visualPage.meta'
            : pageType === 'not-found'
              ? 'notFound.meta'
              : 'meta';
    const metaTitle = this.t(`${metaPrefix}.title`);
    if (metaTitle) {
      doc.title = metaTitle;
    }
    const metaDesc = this.t(`${metaPrefix}.description`);
    const descTag = doc.querySelector('meta[name="description"]');
    if (metaDesc && descTag) {
      descTag.setAttribute('content', metaDesc);
    }
  }

  /**
   * Aplica todas as chaves `data-i18n*` declaradas em um escopo DOM, incluindo
   * sincronizacao opcional de links comerciais WhatsApp (`data-i18n-wa`).
   *
   * @param {ParentNode} [root=document] Raiz de busca DOM.
   * @param {{ setFormattedText: (el: HTMLElement, text: string) => void } | null} [domSanitizer=null] Formatador seguro.
   * @param {{ buildWhatsAppUrl: (message: string) => string } | null} [brandRepository=null] Construtor seguro de URLs WhatsApp.
   * @returns {void}
   */
  applyToDocument(root = document, domSanitizer = null, brandRepository = null) {
    if (!root) {
      return;
    }

    for (const element of root.querySelectorAll('[data-i18n]')) {
      const key = element.getAttribute('data-i18n');
      if (!key || !this.hasKey(key)) {
        continue;
      }

      const translated = this.t(key);
      if (element.dataset.i18nBrand === 'true' && domSanitizer) {
        domSanitizer.setFormattedText(element, translated);
      } else {
        element.textContent = translated;
      }
    }

    for (const element of root.querySelectorAll('[data-i18n-aria-label]')) {
      const key = element.getAttribute('data-i18n-aria-label');
      if (key && this.hasKey(key)) {
        element.setAttribute('aria-label', this.t(key));
      }
    }

    for (const element of root.querySelectorAll('[data-i18n-placeholder]')) {
      const key = element.getAttribute('data-i18n-placeholder');
      if (key && this.hasKey(key)) {
        element.setAttribute('placeholder', this.t(key));
      }
    }

    for (const element of root.querySelectorAll('[data-i18n-alt]')) {
      const key = element.getAttribute('data-i18n-alt');
      if (key && this.hasKey(key)) {
        element.setAttribute('alt', this.t(key));
      }
    }

    if (brandRepository && typeof brandRepository.buildWhatsAppUrl === 'function') {
      for (const element of root.querySelectorAll('[data-i18n-wa]')) {
        const key = element.getAttribute('data-i18n-wa');
        if (key && this.hasKey(key)) {
          element.setAttribute('href', brandRepository.buildWhatsAppUrl(this.t(key)));
        }
      }
    }
  }
}
