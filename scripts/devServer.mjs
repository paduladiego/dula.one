/**
 * Servidor HTTP local de desenvolvimento para `src/` com pre-renderizacao multi-idioma
 * ao vivo nas rotas `/projetos/`, `/projetos/en/` e `/projetos/es/`.
 *
 * Responsabilidade: servir `src/` diretamente em tempo real com `Cache-Control: no-store`
 * reutilizando o motor compartilhado `scripts/lib/i18nPrerender.mjs`, sem gerar `00_Dist/`.
 */

import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BrandRepository } from '../src/js/data/BrandRepository.js';
import { QuickWinsRepository } from '../src/js/data/QuickWinsRepository.js';
import { ServicesRepository } from '../src/js/data/ServicesRepository.js';
import { PortfolioRepository } from '../src/js/data/PortfolioRepository.js';
import { VisualShowcaseRepository } from '../src/js/data/VisualShowcaseRepository.js';
import {
  loadAllDictionaries,
  prerenderFunnelHtml,
  prerenderHomeHtml,
  prerenderNotFoundHtml,
  prerenderProjectsHtml,
  prerenderVisualHtml,
} from './lib/i18nPrerender.mjs';
import { buildRobotsTxt, buildSitemapXml } from './lib/seoFilesGenerator.mjs';
import { buildVisualGalleryManifest } from './lib/visualManifestBuilder.mjs';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SOURCE_DIR = path.join(PROJECT_ROOT, 'src');
const PORT = Number(process.env.PORT || 4173);

const brandRepository = new BrandRepository();
const quickWinsRepository = new QuickWinsRepository();
const servicesRepository = new ServicesRepository();
const portfolioRepository = new PortfolioRepository();
const visualRepository = new VisualShowcaseRepository();

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
});

/**
 * Resolve uma requisicao HTTP para rotas pre-renderizadas da Home (`/`, `/en/`, `/es/`),
 * de Projetos (`/projetos/`, `/projetos/en/`, `/projetos/es/`) ou ativos estaticos em `src/`.
 *
 * @param {string} rawUrl URL bruta da requisicao HTTP.
 * @returns {{ redirectTo?: string, pageKind?: 'home' | 'projects', localeHtml?: 'pt-BR' | 'en' | 'es', filePath?: string }}
 */
function resolveRequestTarget(rawUrl) {
  const parsed = new URL(rawUrl || '/', `http://127.0.0.1:${PORT}`);
  const pathname = decodeURIComponent(parsed.pathname);
  const querySuffix = parsed.search || '';

  if (pathname === '/robots.txt') {
    return { seoAsset: 'robots' };
  }
  if (pathname === '/sitemap.xml') {
    return { seoAsset: 'sitemap' };
  }

  if (
    pathname === '/en' ||
    pathname === '/es' ||
    pathname === '/comecar' ||
    pathname === '/comecar/en' ||
    pathname === '/comecar/es' ||
    pathname === '/visual' ||
    pathname === '/visual/en' ||
    pathname === '/visual/es' ||
    pathname === '/projetos' ||
    pathname === '/projetos/en' ||
    pathname === '/projetos/es'
  ) {
    return { redirectTo: `${pathname}/${querySuffix}` };
  }

  if (pathname === '/' || pathname === '/index.html') {
    return { pageKind: 'home', localeHtml: 'pt-BR' };
  }
  if (pathname === '/en/' || pathname === '/en/index.html') {
    return { pageKind: 'home', localeHtml: 'en' };
  }
  if (pathname === '/es/' || pathname === '/es/index.html') {
    return { pageKind: 'home', localeHtml: 'es' };
  }

  if (pathname === '/comecar/' || pathname === '/comecar/index.html') {
    return { pageKind: 'funnel', localeHtml: 'pt-BR' };
  }
  if (pathname === '/comecar/en/' || pathname === '/comecar/en/index.html') {
    return { pageKind: 'funnel', localeHtml: 'en' };
  }
  if (pathname === '/comecar/es/' || pathname === '/comecar/es/index.html') {
    return { pageKind: 'funnel', localeHtml: 'es' };
  }

  if (pathname === '/visual/' || pathname === '/visual/index.html') {
    return { pageKind: 'visual', localeHtml: 'pt-BR' };
  }
  if (pathname === '/visual/en/' || pathname === '/visual/en/index.html') {
    return { pageKind: 'visual', localeHtml: 'en' };
  }
  if (pathname === '/visual/es/' || pathname === '/visual/es/index.html') {
    return { pageKind: 'visual', localeHtml: 'es' };
  }

  if (pathname === '/projetos/' || pathname === '/projetos/index.html') {
    return { pageKind: 'projects', localeHtml: 'pt-BR' };
  }
  if (pathname === '/projetos/en/' || pathname === '/projetos/en/index.html') {
    return { pageKind: 'projects', localeHtml: 'en' };
  }
  if (pathname === '/projetos/es/' || pathname === '/projetos/es/index.html') {
    return { pageKind: 'projects', localeHtml: 'es' };
  }

  let relativeSubpath = '';
  if (pathname.startsWith('/comecar/')) {
    relativeSubpath = pathname.slice('/comecar/'.length);
    if (relativeSubpath.startsWith('en/')) {
      relativeSubpath = relativeSubpath.slice('en/'.length);
    } else if (relativeSubpath.startsWith('es/')) {
      relativeSubpath = relativeSubpath.slice('es/'.length);
    }
  } else if (pathname.startsWith('/visual/')) {
    relativeSubpath = pathname.slice('/visual/'.length);
    if (relativeSubpath.startsWith('en/')) {
      relativeSubpath = relativeSubpath.slice('en/'.length);
    } else if (relativeSubpath.startsWith('es/')) {
      relativeSubpath = relativeSubpath.slice('es/'.length);
    }
  } else if (pathname.startsWith('/projetos/')) {
    relativeSubpath = pathname.slice('/projetos/'.length);
    if (relativeSubpath.startsWith('en/')) {
      relativeSubpath = relativeSubpath.slice('en/'.length);
    } else if (relativeSubpath.startsWith('es/')) {
      relativeSubpath = relativeSubpath.slice('es/'.length);
    }
  } else if (pathname.startsWith('/en/')) {
    relativeSubpath = pathname.slice('/en/'.length);
  } else if (pathname.startsWith('/es/')) {
    relativeSubpath = pathname.slice('/es/'.length);
  } else {
    relativeSubpath = pathname.replace(/^\/+/, '');
  }

  if (!relativeSubpath) {
    return {};
  }

  const candidatePath = path.normalize(path.join(SOURCE_DIR, relativeSubpath));
  if (!candidatePath.startsWith(SOURCE_DIR)) {
    return {};
  }

  return { filePath: candidatePath };
}

const server = http.createServer(async (req, res) => {
  try {
    const resolved = resolveRequestTarget(req.url || '/');
    if (resolved.redirectTo) {
      res.writeHead(302, { Location: resolved.redirectTo });
      res.end();
      return;
    }

    if (resolved.seoAsset) {
      const isSitemap = resolved.seoAsset === 'sitemap';
      const payload = isSitemap ? buildSitemapXml() : buildRobotsTxt();
      res.writeHead(200, {
        'Content-Type': isSitemap ? 'application/xml; charset=utf-8' : 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(payload, 'utf8');
      return;
    }

    if (resolved.localeHtml) {
      const templateName =
        resolved.pageKind === 'home'
          ? 'home.html'
          : resolved.pageKind === 'funnel'
            ? 'funnel.html'
            : resolved.pageKind === 'visual'
              ? 'visual.html'
              : 'index.html';
      const [templateHtml, dictionaries, visualManifest] = await Promise.all([
        readFile(path.join(SOURCE_DIR, templateName), 'utf8'),
        loadAllDictionaries(PROJECT_ROOT),
        resolved.pageKind === 'visual' ? buildVisualGalleryManifest(PROJECT_ROOT) : Promise.resolve(null),
      ]);

      const renderedHtml =
        resolved.pageKind === 'home'
          ? prerenderHomeHtml({
              templateHtml,
              locale: resolved.localeHtml,
              dictionary: dictionaries[resolved.localeHtml],
              fallbackDictionary: dictionaries['pt-BR'],
              brandRepository,
            })
          : resolved.pageKind === 'funnel'
            ? prerenderFunnelHtml({
                templateHtml,
                locale: resolved.localeHtml,
                dictionary: dictionaries[resolved.localeHtml],
                fallbackDictionary: dictionaries['pt-BR'],
                brandRepository,
                quickWinsRepository,
              })
            : resolved.pageKind === 'visual'
              ? prerenderVisualHtml({
                  templateHtml,
                  locale: resolved.localeHtml,
                  dictionary: dictionaries[resolved.localeHtml],
                  fallbackDictionary: dictionaries['pt-BR'],
                  brandRepository,
                  visualRepository,
                  visualManifest,
                })
              : prerenderProjectsHtml({
                  templateHtml,
                  locale: resolved.localeHtml,
                  dictionary: dictionaries[resolved.localeHtml],
                  fallbackDictionary: dictionaries['pt-BR'],
                  brandRepository,
                  servicesRepository,
                  portfolioRepository,
                  quickWinsRepository,
                });

      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(renderedHtml, 'utf8');
      return;
    }

    if (!resolved.filePath) {
      await sendInteractiveNotFound(req.url || '/', res);
      return;
    }

    if (resolved.filePath.endsWith(`${path.sep}js${path.sep}data${path.sep}visualGalleryManifest.json`)) {
      const liveManifest = await buildVisualGalleryManifest(PROJECT_ROOT);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(JSON.stringify(liveManifest, null, 2), 'utf8');
      return;
    }

    const fileInfo = await stat(resolved.filePath);
    if (!fileInfo.isFile()) {
      await sendInteractiveNotFound(req.url || '/', res);
      return;
    }

    const ext = path.extname(resolved.filePath).toLowerCase();
    const payload = await readFile(resolved.filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(payload);
  } catch {
    await sendInteractiveNotFound(req.url || '/', res);
  }
});

/**
 * Entrega a pagina 404 interativa (`src/404.html`) com status HTTP 404 para rotas inexistentes,
 * detectando automaticamente o idioma (`pt-BR`, `en`, `es`) pelo caminho requisitado.
 *
 * @param {string} rawUrl URL requisitada.
 * @param {import('node:http').ServerResponse} res Resposta HTTP.
 * @returns {Promise<void>}
 */
async function sendInteractiveNotFound(rawUrl, res) {
  try {
    const parsed = new URL(rawUrl || '/', `http://127.0.0.1:${PORT}`);
    const pathname = decodeURIComponent(parsed.pathname).toLowerCase();
    const ext = path.extname(pathname);

    if (ext && ext !== '.html' && ext !== '.htm') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const locale = pathname.includes('/en/')
      ? 'en'
      : pathname.includes('/es/')
        ? 'es'
        : 'pt-BR';

    const [templateHtml, dictionaries] = await Promise.all([
      readFile(path.join(SOURCE_DIR, '404.html'), 'utf8'),
      loadAllDictionaries(PROJECT_ROOT),
    ]);

    const rendered404 = prerenderNotFoundHtml({
      templateHtml,
      locale,
      dictionary: dictionaries[locale],
      fallbackDictionary: dictionaries['pt-BR'],
      brandRepository,
    });

    res.writeHead(404, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(rendered404, 'utf8');
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[dev-server] Home PT-BR:  http://127.0.0.1:${PORT}/`);
  console.log(`[dev-server] Home EN:     http://127.0.0.1:${PORT}/en/`);
  console.log(`[dev-server] Home ES:     http://127.0.0.1:${PORT}/es/`);
  console.log(`[dev-server] Funil PT-BR: http://127.0.0.1:${PORT}/comecar/`);
  console.log(`[dev-server] Funil EN:    http://127.0.0.1:${PORT}/comecar/en/`);
  console.log(`[dev-server] Funil ES:    http://127.0.0.1:${PORT}/comecar/es/`);
  console.log(`[dev-server] Visual PT: http://127.0.0.1:${PORT}/visual/`);
  console.log(`[dev-server] Visual EN: http://127.0.0.1:${PORT}/visual/en/`);
  console.log(`[dev-server] Visual ES: http://127.0.0.1:${PORT}/visual/es/`);
  console.log(`[dev-server] Proj PT-BR:  http://127.0.0.1:${PORT}/projetos/`);
  console.log(`[dev-server] Proj EN:     http://127.0.0.1:${PORT}/projetos/en/`);
  console.log(`[dev-server] Proj ES:     http://127.0.0.1:${PORT}/projetos/es/`);
});
