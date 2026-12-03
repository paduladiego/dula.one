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
import { DomSanitizer } from '../src/js/core/DomSanitizer.js';
import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { QuickWinsRepository } from '../src/js/data/QuickWinsRepository.js';
import { ServicesRepository } from '../src/js/data/ServicesRepository.js';
import { PortfolioRepository } from '../src/js/data/PortfolioRepository.js';
import { I18nService } from '../src/js/i18n/I18nService.js';
import { CaseDialogController } from '../src/js/portfolio/CaseDialogController.js';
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

test('CaseDialogController deve ocultar link externo residual quando projeto nao possui URL e ativos removidos nao devem existir no HTML/CSS', async () => {
  const [baseCss, componentsCss, homeHtml, indexHtml] = await Promise.all([
    readFile(path.join(PROJECT_ROOT, 'src', 'styles', 'base.css'), 'utf8'),
    readFile(path.join(PROJECT_ROOT, 'src', 'styles', 'components.css'), 'utf8'),
    readFile(path.join(PROJECT_ROOT, 'src', 'home.html'), 'utf8'),
    readFile(path.join(PROJECT_ROOT, 'src', 'index.html'), 'utf8'),
  ]);

  assert.match(baseCss, /\[hidden\]\s*\{\s*display:\s*none\s*!important;/);
  for (const [label, content] of [
    ['src/styles/components.css', componentsCss],
    ['src/home.html', homeHtml],
    ['src/index.html', indexHtml],
  ]) {
    assert.equal(content.includes('d-space.webp'), false, `Emblema d-space.webp ainda referenciado em ${label}`);
    assert.equal(content.includes('bg-lines-400.webp'), false, `Ornamento bg-lines-400.webp ainda referenciado em ${label}`);
  }

  const counts = queryService.computeCategoryCounts(localizedProjects);
  for (const catId of ['industrial', 'systems-rpa', 'web-ux', '3d-ai-lab']) {
    const match = indexHtml.match(
      new RegExp(`<button[^>]*data-quick-category="${catId}"[^>]*>[\\s\\S]*?<span[^>]*data-quick-count[^>]*>(\\d+)\\s+entregas?<\\/span>`)
    );
    assert.ok(match, `Contador inicial da categoria ${catId} ausente em src/index.html`);
    assert.equal(
      Number(match[1]),
      counts[catId],
      `Contador estatico de ${catId} em src/index.html divergente do catalogo`
    );
  }

  class MockElement {
    constructor(tagName, ownerDocument) {
      this.tagName = tagName;
      this.ownerDocument = ownerDocument;
      this.attributes = new Map();
      this.children = [];
      this.className = '';
      this.textContent = '';
      this.hidden = false;
      this.open = false;
      this.scrollTop = 0;
    }

    setAttribute(name, value) {
      this.attributes.set(name, String(value));
    }

    getAttribute(name) {
      return this.attributes.get(name) ?? null;
    }

    removeAttribute(name) {
      this.attributes.delete(name);
    }

    hasAttribute(name) {
      return this.attributes.has(name);
    }

    set href(value) {
      this.setAttribute('href', value);
    }

    get href() {
      return this.getAttribute('href') || '';
    }

    appendChild(node) {
      this.children.push(node);
      return node;
    }

    append(...nodes) {
      this.children.push(...nodes);
    }

    replaceChildren(...nodes) {
      this.children = [...nodes];
    }

    showModal() {
      this.open = true;
    }
  }

  const mockDoc = {
    activeElement: null,
    createElement: (tag) => new MockElement(tag, mockDoc),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text) }),
  };

  const slotNodes = new Map([
    ['[data-dialog-category]', new MockElement('span', mockDoc)],
    ['[data-dialog-title]', new MockElement('h2', mockDoc)],
    ['[data-dialog-client]', new MockElement('p', mockDoc)],
    ['[data-dialog-metric]', new MockElement('span', mockDoc)],
    ['[data-dialog-challenge]', new MockElement('p', mockDoc)],
    ['[data-dialog-steps]', new MockElement('ul', mockDoc)],
    ['[data-dialog-results]', new MockElement('p', mockDoc)],
    ['[data-dialog-tags]', new MockElement('div', mockDoc)],
    ['[data-dialog-external]', new MockElement('a', mockDoc)],
    ['[data-dialog-whatsapp]', new MockElement('a', mockDoc)],
  ]);

  const dialogMock = new MockElement('dialog', mockDoc);
  dialogMock.querySelector = (selector) => slotNodes.get(selector) ?? null;

  const previousHTMLElement = globalThis.HTMLElement;
  const previousDocument = globalThis.document;
  globalThis.HTMLElement = MockElement;
  globalThis.document = mockDoc;

  try {
    const controller = new CaseDialogController({
      dialogElement: dialogMock,
      domSanitizer: new DomSanitizer(),
      i18nService,
      brandRepository,
    });

    const mvpProject = queryService.findProjectById(localizedProjects, 'mvp-it-corporate');
    const aiProject = queryService.findProjectById(localizedProjects, 'ia-audiovisual-pipelines');
    assert.ok(mvpProject && aiProject);

    controller.openProjectModal(mvpProject);
    const externalLink = slotNodes.get('[data-dialog-external]');
    assert.equal(externalLink.hidden, false);
    assert.equal(externalLink.href, 'https://mvpit.com.br/');
    assert.equal(externalLink.textContent, 'Visitar mvpit.com.br');
    assert.equal(externalLink.getAttribute('aria-hidden'), null);

    controller.openProjectModal(aiProject);
    assert.equal(externalLink.hidden, true);
    assert.equal(externalLink.hasAttribute('href'), false);
    assert.equal(externalLink.textContent, '');
    assert.equal(externalLink.getAttribute('aria-hidden'), 'true');
  } finally {
    globalThis.HTMLElement = previousHTMLElement;
    globalThis.document = previousDocument;
  }
});
