/**
 * Repositorio estrutural de configuracoes institucionais e indicadores da `Dula.One`.
 *
 * Responsabilidade: fornecer metadados neutros de idioma da marca (telefone comercial,
 * redes sociais, CNPJ, URL canonica e valores numericos dos indicadores) sem logica de DOM.
 */

import { DomSanitizer } from '../core/DomSanitizer.js';

const BRAND_CONFIG_DATA = Object.freeze({
  brandName: 'Dula.One',
  domainDisplay: 'dula.one',
  homeUrl: 'https://dula.one/',
  canonicalUrl: 'https://dula.one/projetos/',
  email: 'ajudae@dula.one',
  locationDisplay: 'Praia Grande – SP · São Paulo – SP',
  cnpjDisplay: '67.981.718/0001-87',
  whatsappPrimaryPhone: '5511942659089',
  phones: Object.freeze([
    { id: 'sp', label: '+55 11 9 4265-9089', telHref: 'tel:+5511942659089' },
    { id: 'bs', label: '+55 13 9 9970-4564', telHref: 'tel:+5513999704564' },
  ]),
  socialLinks: Object.freeze([
    { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/paduladiego' },
    { id: 'github', label: 'GitHub', url: 'https://github.com/paduladiego' },
    { id: 'behance', label: 'Behance', url: 'https://www.behance.net/paduladiego' },
  ]),
  telemetry: Object.freeze({
    ga4MeasurementId: 'G-LZFS6811MH',
    clarityProjectId: 'xnmi1497iy',
  }),
});

const HERO_STATS_DATA = Object.freeze([
  { id: 'experience-years', targetValue: 22 },
  { id: 'capex-governance', targetValue: 2 },
  { id: 'inventory-efficiency', targetValue: 88 },
  { id: 'rpa-productivity', targetValue: 100 },
]);

/**
 * Repositorio somente leitura para dados institucionais e construcao de links WhatsApp.
 */
export class BrandRepository {
  /**
   * Inicializa o repositorio com higienizador de URLs opcional por injecao de dependencia.
   *
   * @param {{ domSanitizer?: DomSanitizer }} [options]
   */
  constructor({ domSanitizer = new DomSanitizer() } = {}) {
    this.domSanitizer = domSanitizer;
  }

  /**
   * Retorna as configuracoes institucionais imutaveis da `Dula.One`.
   *
   * @returns {typeof BRAND_CONFIG_DATA} Configuracoes oficiais da marca.
   */
  getConfig() {
    return BRAND_CONFIG_DATA;
  }

  /**
   * Retorna os metadados numericos da barra de autoridade do Hero.
   *
   * @returns {typeof HERO_STATS_DATA} Lista congelada dos 4 indicadores.
   */
  getHeroStats() {
    return HERO_STATS_DATA;
  }

  /**
   * Gera URL oficial `https://wa.me/...` utilizando o telefone principal da `Dula.One`.
   *
   * @param {string | null | undefined} message Texto inicial para atendimento no WhatsApp.
   * @returns {string} URL completa e codificada com seguranca.
   */
  buildWhatsAppUrl(message) {
    return this.domSanitizer.buildWhatsAppUrl(BRAND_CONFIG_DATA.whatsappPrimaryPhone, message);
  }
}
