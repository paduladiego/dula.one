/**
 * Suite automatizada de conformidade NDA Zero-Leak e integridade de marcas/projetos.
 *
 * Responsabilidade: impedir qualquer vazamento de empresas sob sigilo contratual
 * (Alpha Color, Syphra, Nals, JJJ Air Software e sistemas legados citados) e garantir
 * a ocultacao nominal de empregadores previos (Dexco e marcas do grupo, Puket / IMB Textil)
 * em todo o codigo-fonte publico e na distribuicao final quando gerada.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PortfolioRepository } from '../src/js/data/PortfolioRepository.js';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');
const DIST_DIR = path.join(PROJECT_ROOT, '00_Dist');

const TEXT_FILE_EXTENSIONS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg']);

const FORBIDDEN_NDA_PATTERNS = Object.freeze([
  { label: 'Alpha Color', regex: /\bAlpha\s*Color\b/i },
  { label: 'slug alpha-color', regex: /alpha[-_]?color/i },
  { label: 'Syphra', regex: /\bSyphra\b/i },
  { label: 'Nals', regex: /\bNals\b/i },
  { label: 'JJJ Air Software', regex: /\bJJJ\s*Air(?:\s*Software)?\b/i },
  { label: 'ACESYS', regex: /\bACESYS\b/i },
]);

const FORBIDDEN_PREVIOUS_EMPLOYER_PATTERNS = Object.freeze([
  { label: 'Dexco', regex: /\bDexco\b/i },
  { label: 'Duratex', regex: /\bDuratex\b/i },
  { label: 'Deca', regex: /\bDeca\b/i },
  { label: 'Hydra Corona', regex: /\bHydra\s*Corona\b/i },
  { label: 'Ceusa', regex: /\bCeusa\b/i },
  { label: 'Cecrisa', regex: /\bCecrisa\b/i },
  { label: 'Portinari', regex: /\bPortinari\b/i },
  { label: 'Puket', regex: /\bPuket\b/i },
  { label: 'IMB Textil', regex: /\bIMB\s*T[êe]xtil\b/i },
]);

/**
 * Lista recursivamente todos os arquivos textuais dentro de um diretorio.
 *
 * @param {string} baseDir Diretorio raiz da varredura.
 * @returns {Promise<Array<string>>} Caminhos absolutos encontrados.
 */
async function collectTextFiles(baseDir) {
  const entries = await readdir(baseDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectTextFiles(fullPath)));
    } else if (TEXT_FILE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * Verifica se um diretorio existe antes de iniciar a varredura.
 *
 * @param {string} dirPath Caminho absoluto verificado.
 * @returns {Promise<boolean>}
 */
async function directoryExists(dirPath) {
  try {
    const info = await stat(dirPath);
    return info.isDirectory();
  } catch {
    return false;
  }
}

test('Codigo-fonte em src/ e pacote 00_Dist/ (quando existir) devem estar 100% livres de marcas NDA e empregadores ocultos', async () => {
  const dirsToScan = [SRC_DIR];
  if (await directoryExists(DIST_DIR)) {
    dirsToScan.push(DIST_DIR);
  }

  const allRules = [...FORBIDDEN_NDA_PATTERNS, ...FORBIDDEN_PREVIOUS_EMPLOYER_PATTERNS];

  for (const targetDir of dirsToScan) {
    const files = await collectTextFiles(targetDir);
    assert.ok(files.length > 0, `Esperados arquivos textuais em ${targetDir}`);

    for (const filePath of files) {
      const content = await readFile(filePath, 'utf8');
      const relativePath = path.relative(PROJECT_ROOT, filePath);

      for (const rule of allRules) {
        assert.doesNotMatch(
          content,
          rule.regex,
          `Violacao de NDA ou ocultacao nominal ("${rule.label}") detectada em ${relativePath}`
        );
      }
    }
  }
});

test('Catalogo deve conter o case industrial anonimizado e os projetos publicos atualizados da Dula.One', () => {
  const portfolioRepository = new PortfolioRepository();
  const byId = new Map(portfolioRepository.getProjects().map((project) => [project.id, project]));

  assert.ok(
    byId.has('industrial-transformation-ndasafe'),
    'Case industrial anonimizado industrial-transformation-ndasafe ausente'
  );
  assert.ok(byId.has('aya-collection-pedido-facil'), 'Projeto aya-collection-pedido-facil ausente');
  assert.ok(byId.has('somos-oranges-web'), 'Projeto somos-oranges-web ausente');
  assert.ok(byId.has('iinoc-ia-portal'), 'Projeto iinoc-ia-portal ausente');
  assert.ok(byId.has('rosimere-pereira-web'), 'Projeto rosimere-pereira-web ausente');

  assert.equal(byId.get('somos-oranges-web')?.externalUrl, 'https://somosoranges.com.br');
  assert.equal(byId.get('iinoc-ia-portal')?.externalUrl, 'https://iinoc.com');
  assert.equal(byId.get('studio-alta-vista')?.externalUrl, 'https://studioaltavista.com.br');
  assert.equal(byId.get('newdreams-studio-web')?.externalUrl, 'https://newdreams.studio');
  assert.equal(byId.get('neone-pong-arcade')?.externalUrl, 'https://apps.dula.one/pong/');
  assert.equal(byId.get('whatslink-me-generator')?.externalUrl, 'https://whatslink.me/');
  assert.equal(byId.get('fracta-media-processor')?.externalUrl, 'https://apps.dula.one/fracta/');
  assert.equal(
    byId.get('kizuna-2026-newdreams')?.externalUrl,
    'https://see.newdreams.studio/app/kizuna2026/'
  );
});
