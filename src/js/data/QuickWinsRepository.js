/**
 * Repositorio estrutural das ofertas de Servicos Rapidos (`#servicos-rapidos`)
 * e opcoes do diagnostico em 3 cliques (`#diagnostico-rapido`).
 *
 * Responsabilidade: manter slugs estaveis de campanha (`?foco=...`), ordem das
 * ofertas, urgencias disponiveis e vinculo com cases autorizados do catalogo,
 * sem textos fixos de exibicao nem precos embutidos.
 */

const QUICKWIN_OFFERS_DATA = Object.freeze([
  {
    slug: 'express-page',
    icon: './assets/icons/ico-rocket-400.webp',
    isFeatured: true,
    relatedCategory: 'web-ux',
    relatedProjectIds: Object.freeze([
      'somos-oranges-web',
      'rosimere-pereira-web',
      'blossom-consulting-web',
      'studio-alta-vista',
    ]),
  },
  {
    slug: 'admin-panel',
    icon: './assets/icons/ico-code-400.webp',
    isFeatured: false,
    relatedCategory: 'systems-rpa',
    relatedProjectIds: Object.freeze([
      'aya-collection-pedido-facil',
      'aeropost-saas-lgpd',
      'aerocar-trackone',
    ]),
  },
  {
    slug: 'rpa-automation',
    icon: './assets/icons/ico-autmo-400.webp',
    isFeatured: false,
    relatedCategory: 'systems-rpa',
    relatedProjectIds: Object.freeze([
      'pycorreio-rpa-invoices',
      'dula-one-open-lab',
    ]),
  },
  {
    slug: 'data-cleanup',
    icon: './assets/icons/ico-server-400.webp',
    isFeatured: false,
    relatedCategory: 'industrial',
    relatedProjectIds: Object.freeze([
      'pdm-wms-textile-industry',
      'sap-cloud-inventory-multiunit',
      'industrial-transformation-ndasafe',
    ]),
  },
]);

const QUICKWIN_URGENCIES_DATA = Object.freeze([
  { id: 'immediate' },
  { id: 'this-month' },
  { id: 'planning' },
]);

/**
 * Repositorio imutavel de configuracoes do funil de Servicos Rapidos.
 */
export class QuickWinsRepository {
  /**
   * Retorna todas as ofertas estruturais de Servicos Rapidos.
   *
   * @returns {typeof QUICKWIN_OFFERS_DATA} Lista congelada de ofertas.
   */
  getOffers() {
    return QUICKWIN_OFFERS_DATA;
  }

  /**
   * Retorna o slug padrao selecionado quando nao ha parametro `?foco=` valido na URL.
   *
   * @returns {string} Slug da oferta de entrada (`express-page`).
   */
  getDefaultOfferSlug() {
    return 'express-page';
  }

  /**
   * Retorna o identificador de urgencia inicial padrao do diagnostico rapido.
   *
   * @returns {string} Identificador de urgencia (`immediate`).
   */
  getDefaultUrgencyId() {
    return 'immediate';
  }

  /**
   * Busca uma oferta rapida pelo seu slug canonico.
   *
   * @param {string | null | undefined} slug Identificador da oferta (`?foco=...`).
   * @returns {(typeof QUICKWIN_OFFERS_DATA)[number] | null} Oferta correspondente ou `null`.
   */
  getOfferBySlug(slug) {
    if (typeof slug !== 'string' || !slug.trim()) {
      return null;
    }
    const cleanSlug = slug.trim().toLowerCase();
    return QUICKWIN_OFFERS_DATA.find((offer) => offer.slug === cleanSlug) ?? null;
  }

  /**
   * Valida um parametro `?foco=` bruto e retorna o slug valido ou `null` (fallback seguro).
   *
   * @param {string | null | undefined} rawFocusParam Valor lido da query string.
   * @returns {string | null} Slug canonico valido ou `null`.
   */
  resolveFocusSlug(rawFocusParam) {
    const matched = this.getOfferBySlug(rawFocusParam);
    return matched ? matched.slug : null;
  }

  /**
   * Retorna as opcoes estruturais de urgencia do diagnostico rapido.
   *
   * @returns {typeof QUICKWIN_URGENCIES_DATA} Lista congelada de urgencias.
   */
  getUrgencies() {
    return QUICKWIN_URGENCIES_DATA;
  }

  /**
   * Localiza uma urgencia pelo identificador.
   *
   * @param {string | null | undefined} urgencyId Identificador da urgencia.
   * @returns {(typeof QUICKWIN_URGENCIES_DATA)[number] | null} Urgencia encontrada ou `null`.
   */
  getUrgencyById(urgencyId) {
    if (typeof urgencyId !== 'string' || !urgencyId.trim()) {
      return null;
    }
    const cleanId = urgencyId.trim().toLowerCase();
    return QUICKWIN_URGENCIES_DATA.find((item) => item.id === cleanId) ?? null;
  }
}
