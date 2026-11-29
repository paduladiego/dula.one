/**
 * Suite de testes unitarios para dominio OOP de consultas, repositorios neutros,
 * barramento de eventos, servico de idiomas e funil de Servicos Rapidos (`src/js/`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EventBus, APP_EVENTS } from '../src/js/core/EventBus.js';
import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { QuickWinsRepository } from '../src/js/data/QuickWinsRepository.js';
import { ServicesRepository } from '../src/js/data/ServicesRepository.js';
import { PortfolioRepository } from '../src/js/data/PortfolioRepository.js';
import { I18nService } from '../src/js/i18n/I18nService.js';
import { PortfolioQueryService } from '../src/js/portfolio/PortfolioQueryService.js';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const PT_BR_DICT_PATH = path.join(PROJECT_ROOT, 'src', 'js', 'i18n', 'translations', 'pt-BR.json');

const ptBrDictionary = JSON.parse(await readFile(PT_BR_DICT_PATH, 'utf8'));
const i18nService = new I18nService({ locale: 'pt-BR', dictionary: ptBrDictionary });
const brandRepository = new BrandRepository();
const quickWinsRepository = new QuickWinsRepository();
const servicesRepository = new ServicesRepository();
const portfolioRepository = new PortfolioRepository();
const queryService = new PortfolioQueryService();

const localizedProjects = portfolioRepository.getLocalizedProjects(i18nService);
const localizedCategories = portfolioRepository.getLocalizedCategories(i18nService);

test('Catalogo localizado deve conter os 6 pilares de servicos, 6 cases ancora e >= 20 projetos', () => {
  assert.equal(servicesRepository.getPillars().length, 6);
  const featured = queryService.getFeaturedCases(localizedProjects);
  assert.equal(featured.length, 6);
  assert.ok(localizedProjects.length >= 20, 'Deve conter ao menos 20 projetos reais do dossie');
});

test('Indicadores de autoridade e contatos devem refletir o alinhamento aprovado da Dula.One', () => {
  const brandConfig = brandRepository.getConfig();
  const stats = brandRepository.getHeroStats();

  assert.equal(brandConfig.brandName, 'Dula.One');
  assert.equal(stats.length, 4);
  assert.equal(stats[0].targetValue, 22);
  assert.equal(brandConfig.email, 'ajudae@dula.one');
  assert.ok(!brandConfig.locationDisplay.includes('693'), 'Nao deve expor numero residencial na interface publica');

  const waUrl = brandRepository.buildWhatsAppUrl('Teste Ágil');
  assert.match(waUrl, /^https:\/\/wa\.me\/5511942659089\?text=Teste%20%C3%81gil$/);
});

test('Todos os projetos localizados devem possuir ID unico, categoria valida, traducao completa e URLs HTTPS', () => {
  const validCategories = new Set(localizedCategories.map((c) => c.id).filter((id) => id !== 'all'));
  const seenIds = new Set();

  for (const project of localizedProjects) {
    assert.ok(project.id && !seenIds.has(project.id), `ID duplicado ou invalido: ${project.id}`);
    seenIds.add(project.id);
    assert.ok(validCategories.has(project.category), `Categoria invalida em ${project.id}: ${project.category}`);
    assert.ok(project.title.length > 5, `Titulo ausente ou curto em ${project.id}`);
    assert.ok(project.summary.length > 20, `Resumo ausente ou curto em ${project.id}`);
    assert.ok(Array.isArray(project.solutionSteps) && project.solutionSteps.length > 0, `Passos ausentes em ${project.id}`);
    assert.ok(Array.isArray(project.tags) && project.tags.length > 0, `Tags ausentes em ${project.id}`);

    if (project.externalUrl !== null) {
      assert.match(project.externalUrl, /^https:\/\//, `URL externa deve ser estritamente HTTPS em ${project.id}`);
    }
  }
});

test('Filtragem por categoria e busca insensivel a acentos devem operar sem mutar colecao', () => {
  assert.equal(queryService.normalizeSearchText('Indústria 4.0 & Automação'), 'industria 4.0 & automacao');

  const industrialOnly = queryService.filterProjects(localizedProjects, 'industrial', '');
  assert.ok(industrialOnly.length >= 1);
  assert.ok(industrialOnly.every((p) => p.category === 'industrial'));

  const sapSearch = queryService.filterProjects(localizedProjects, 'all', 'sap s/4hana');
  assert.ok(sapSearch.some((p) => p.id === 'sap-cloud-inventory-multiunit'));

  const ayaSearch = queryService.filterProjects(localizedProjects, 'systems-rpa', 'pedido facil');
  assert.ok(ayaSearch.some((p) => p.id === 'aya-collection-pedido-facil'));

  const combined = queryService.filterProjects(localizedProjects, 'systems-rpa', 'lgpd');
  assert.equal(combined.length, 1);
  assert.equal(combined[0].id, 'aeropost-saas-lgpd');

  const emptyResult = queryService.filterProjects(localizedProjects, 'web-ux', 'termo-inexistente-xyz');
  assert.deepEqual(emptyResult, []);
});

test('Contagem por categoria e busca por ID devem ser exatas', () => {
  const counts = queryService.computeCategoryCounts(localizedProjects);
  const sumByCategories =
    (counts['industrial'] ?? 0) +
    (counts['systems-rpa'] ?? 0) +
    (counts['web-ux'] ?? 0) +
    (counts['3d-ai-lab'] ?? 0);

  assert.equal(counts.all, localizedProjects.length);
  assert.equal(sumByCategories, localizedProjects.length);

  const ndaSafeCase = queryService.findProjectById(localizedProjects, 'industrial-transformation-ndasafe');
  assert.ok(ndaSafeCase);
  assert.equal(queryService.findProjectById(localizedProjects, 'inexistente'), null);
});

test('EventBus, QuickWinsRepository e I18nService devem operar de forma deterministica para funil ?foco=', () => {
  const bus = new EventBus();
  const captured = [];
  const unsubscribe = bus.on(APP_EVENTS.QUICKWIN_OFFER_SELECTED, (payload) => {
    captured.push(payload);
  });

  bus.emit(APP_EVENTS.QUICKWIN_OFFER_SELECTED, { offerSlug: 'express-page' });
  unsubscribe();
  bus.emit(APP_EVENTS.QUICKWIN_OFFER_SELECTED, { offerSlug: 'admin-panel' });
  assert.deepEqual(captured, [{ offerSlug: 'express-page' }]);

  const offers = quickWinsRepository.getOffers();
  assert.equal(offers.length, 4);
  assert.equal(quickWinsRepository.getUrgencies().length, 3);
  assert.equal(quickWinsRepository.resolveFocusSlug('express-page'), 'express-page');
  assert.equal(quickWinsRepository.resolveFocusSlug('foco-desconhecido'), null);

  for (const offer of offers) {
    assert.ok(i18nService.hasKey(`quickWins.offers.${offer.slug}.title`), `Titulo ausente para oferta ${offer.slug}`);
    assert.ok(i18nService.hasKey(`quickWins.diagnostic.needs.${offer.slug}`), `Opcao diagnostico ausente para ${offer.slug}`);
    for (const relatedId of offer.relatedProjectIds) {
      assert.ok(
        queryService.findProjectById(localizedProjects, relatedId),
        `Projeto relacionado ${relatedId} inexistente no catalogo`
      );
    }
  }
});
