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
import {
  loadAllDictionaries,
  prerenderHomeHtml,
  prerenderProjectsHtml,
} from './lib/i18nPrerender.mjs';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SOURCE_DIR = path.join(PROJECT_ROOT, 'src');
const PORT = Number(process.env.PORT || 4173);

const brandRepository = new BrandRepository();
const quickWinsRepository = new QuickWinsRepository();
const servicesRepository = new ServicesRepository();
const portfolioRepository = new PortfolioRepository();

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

  if (pathname === '/en' || pathname === '/es' || pathname === '/projetos' || pathname === '/projetos/en' || pathname === '/projetos/es') {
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
  if (pathname.startsWith('/projetos/')) {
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

    if (resolved.localeHtml) {
      const templateName = resolved.pageKind === 'home' ? 'home.html' : 'index.html';
      const [templateHtml, dictionaries] = await Promise.all([
        readFile(path.join(SOURCE_DIR, templateName), 'utf8'),
        loadAllDictionaries(PROJECT_ROOT),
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
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const fileInfo = await stat(resolved.filePath);
    if (!fileInfo.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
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
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[dev-server] Home PT-BR: http://127.0.0.1:${PORT}/`);
  console.log(`[dev-server] Home EN:    http://127.0.0.1:${PORT}/en/`);
  console.log(`[dev-server] Home ES:    http://127.0.0.1:${PORT}/es/`);
  console.log(`[dev-server] Proj PT-BR: http://127.0.0.1:${PORT}/projetos/`);
  console.log(`[dev-server] Proj EN:    http://127.0.0.1:${PORT}/projetos/en/`);
  console.log(`[dev-server] Proj ES:    http://127.0.0.1:${PORT}/projetos/es/`);
});
