/**
 * Repositorio estrutural dos 6 Pilares de Servicos da `Dula.One`.
 *
 * Responsabilidade: armazenar identificadores canonicos, icones e vinculo com
 * categorias de portfolio para cada pilar, mantendo textos localizaveis no JSON.
 */

const SERVICE_PILLARS_DATA = Object.freeze([
  {
    id: 'process-consulting',
    icon: './assets/icons/ico-consult.webp',
    relatedCategory: 'industrial',
    isAllianceSpotlight: false,
  },
  {
    id: 'automation-rpa-ai',
    icon: './assets/icons/ico-autmo-400.webp',
    relatedCategory: 'systems-rpa',
    isAllianceSpotlight: false,
  },
  {
    id: 'web-systems-digital',
    icon: './assets/icons/ico-code-400.webp',
    relatedCategory: 'web-ux',
    isAllianceSpotlight: false,
  },
  {
    id: 'ux-ui-design-systems',
    icon: './assets/icons/ico-uiux-400.webp',
    relatedCategory: 'web-ux',
    isAllianceSpotlight: false,
  },
  {
    id: 'pmo-capex-engineering',
    icon: './assets/icons/ico-engr-400.webp',
    relatedCategory: 'industrial',
    isAllianceSpotlight: false,
  },
  {
    id: 'systems-plus-arts',
    icon: './assets/icons/ico-cube-400.webp',
    relatedCategory: '3d-ai-lab',
    isAllianceSpotlight: true,
  },
]);

/**
 * Repositorio somente leitura dos pilares de servico ofertados pela `Dula.One`.
 */
export class ServicesRepository {
  /**
   * Retorna os metadados estruturais dos 6 pilares de servico.
   *
   * @returns {typeof SERVICE_PILLARS_DATA} Lista congelada de pilares.
   */
  getPillars() {
    return SERVICE_PILLARS_DATA;
  }

  /**
   * Busca metadados de um pilar especifico pelo seu identificador.
   *
   * @param {string} pillarId Identificador do pilar.
   * @returns {(typeof SERVICE_PILLARS_DATA)[number] | null} Pilar encontrado ou `null`.
   */
  getPillarById(pillarId) {
    if (typeof pillarId !== 'string' || !pillarId.trim()) {
      return null;
    }
    return SERVICE_PILLARS_DATA.find((pillar) => pillar.id === pillarId.trim()) ?? null;
  }
}
