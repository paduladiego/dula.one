/**
 * Servico puro de consultas sobre o portfolio da `Dula.One` (CQS).
 *
 * Responsabilidade: processar filtragens por categoria, busca textual insensivel
 * a acentos, selecao de cases ancora, contagem agregada por categoria e busca por
 * identificador sem mutar colecoes ou tocar o DOM.
 */

/**
 * Classe de consultas deterministas sobre a colecao de projetos.
 */
export class PortfolioQueryService {
  /**
   * Normaliza texto removendo marcas diacriticas e convertendo para caixa baixa.
   *
   * @param {unknown} rawText Texto de entrada.
   * @returns {string} Texto normalizado para comparacao.
   */
  normalizeSearchText(rawText) {
    if (typeof rawText !== 'string') {
      return '';
    }

    return rawText
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  /**
   * Verifica se o projeto contem o termo normalizado nos campos indexaveis.
   *
   * @param {Object} project Objeto de projeto localizado.
   * @param {string} normalizedQuery Termo de busca normalizado.
   * @returns {boolean} `true` quando ha correspondencia.
   */
  matchesQuery(project, normalizedQuery) {
    if (!normalizedQuery) {
      return true;
    }

    const searchableContent = [
      project.title,
      project.clientOrContext,
      project.summary,
      project.impactMetric,
      project.impactHighlight,
      project.categoryLabel,
      ...(Array.isArray(project.tags) ? project.tags : []),
    ]
      .map((field) => this.normalizeSearchText(field))
      .join(' ');

    return searchableContent.includes(normalizedQuery);
  }

  /**
   * Filtra projetos por categoria e busca livre sem mutar o array original.
   *
   * @param {ReadonlyArray<Object>} projects Colecao de projetos.
   * @param {string} [activeCategory='all'] Categoria selecionada.
   * @param {string} [searchTerm=''] Termo livre de busca.
   * @returns {Array<Object>} Lista filtrada em nova referencia.
   */
  filterProjects(projects, activeCategory = 'all', searchTerm = '') {
    if (!Array.isArray(projects)) {
      return [];
    }

    const cleanCategory =
      typeof activeCategory === 'string' && activeCategory.trim() ? activeCategory.trim() : 'all';
    const normalizedQuery = this.normalizeSearchText(searchTerm);

    return projects.filter((project) => {
      const categoryMatch = cleanCategory === 'all' || project.category === cleanCategory;
      if (!categoryMatch) {
        return false;
      }
      return this.matchesQuery(project, normalizedQuery);
    });
  }

  /**
   * Retorna exclusivamente os cases marcados como destaque principal.
   *
   * @param {ReadonlyArray<Object>} projects Colecao de projetos.
   * @returns {Array<Object>} Subconjunto dos cases ancora.
   */
  getFeaturedCases(projects) {
    if (!Array.isArray(projects)) {
      return [];
    }
    return projects.filter((project) => Boolean(project.isFeatured));
  }

  /**
   * Calcula a quantidade exata de projetos por categoria, incluindo `all`.
   *
   * @param {ReadonlyArray<Object>} projects Colecao de projetos.
   * @returns {Record<string, number>} Mapa de contagens por identificador de categoria.
   */
  computeCategoryCounts(projects) {
    const counts = { all: 0 };
    if (!Array.isArray(projects)) {
      return counts;
    }

    counts.all = projects.length;
    for (const project of projects) {
      const key = project.category || 'uncategorized';
      counts[key] = (counts[key] ?? 0) + 1;
    }

    return counts;
  }

  /**
   * Localiza um projeto pelo identificador unico (`id`).
   *
   * @param {ReadonlyArray<Object>} projects Colecao de projetos.
   * @param {string} projectId Identificador buscado.
   * @returns {Object | null} Projeto encontrado ou `null`.
   */
  findProjectById(projects, projectId) {
    if (!Array.isArray(projects) || typeof projectId !== 'string' || !projectId.trim()) {
      return null;
    }
    const cleanId = projectId.trim();
    return projects.find((project) => project.id === cleanId) ?? null;
  }

  /**
   * Localiza multiplos projetos preservando a ordem da lista de IDs solicitada.
   *
   * @param {ReadonlyArray<Object>} projects Colecao de projetos.
   * @param {ReadonlyArray<string>} projectIds Lista de IDs desejados.
   * @returns {Array<Object>} Lista dos projetos encontrados.
   */
  findProjectsByIds(projects, projectIds) {
    if (!Array.isArray(projects) || !Array.isArray(projectIds)) {
      return [];
    }

    const byId = new Map(projects.map((project) => [project.id, project]));
    return projectIds.map((id) => byId.get(id)).filter(Boolean);
  }
}
