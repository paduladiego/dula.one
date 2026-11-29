/**
 * Sincronizador deterministico de ativos visuais para `src/assets/`.
 *
 * Responsabilidade: copiar seletivamente apenas os SVGs e WebPs otimizados
 * utilizados em producao a partir do acervo bruto em `00_DevInfo/Assets/`,
 * padronizando nomes em `kebab-case` (US-EN) e evitando que arquivos editaveis
 * pesados (.cdr, .zip, .png brutos) entrem na arvore de codigo-fonte.
 */

import { copyFile, mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), '..');
const DEV_ASSETS_ROOT = path.join(PROJECT_ROOT, '00_DevInfo', 'Assets');
const TARGET_ASSETS_ROOT = path.join(PROJECT_ROOT, 'src', 'assets');

/**
 * Manifesto imutavel de mapeamento entre origem em `00_DevInfo/Assets/` e destino em `src/assets/`.
 */
const CURATED_ASSET_MANIFEST = Object.freeze([
  // Identidade de marca (SVGs vetoriais)
  { source: 'Logos/svg/Logo-Dula-One3-negative.svg', target: 'brand/logo-dula-one.svg' },
  { source: 'Logos/svg/Logo-Dula-One.svg', target: 'brand/logo-dula-one-mono.svg' },
  { source: 'Logos/svg/Logo-RD-D-3.svg', target: 'brand/favicon-dula.svg' },

  // Fundos espaciais e ornamentos (.webp oficiais do WordPress)
  { source: 'assets/img/bg-hero-d.webp', target: 'backgrounds/bg-hero-d.webp' },
  { source: 'assets/img/bg-loop.webp', target: 'backgrounds/bg-loop.webp' },
  { source: 'assets/img/bg_Lines_400.webp', target: 'backgrounds/bg-lines-400.webp' },
  { source: 'assets/img/D-space.webp', target: 'backgrounds/d-space.webp' },

  // Icones dos 6 pilares de servicos
  { source: 'assets/img/ico-consult.webp', target: 'icons/ico-consult.webp' },
  { source: 'assets/img/ico-autmo-400.webp', target: 'icons/ico-autmo-400.webp' },
  { source: 'assets/img/ico-code-400.webp', target: 'icons/ico-code-400.webp' },
  { source: 'assets/img/ico-uiux-400.webp', target: 'icons/ico-uiux-400.webp' },
  { source: 'assets/img/ico-engr-400.webp', target: 'icons/ico-engr-400.webp' },
  { source: 'assets/img/ico-cube-400.webp', target: 'icons/ico-cube-400.webp' },

  // Icones das 5 etapas do Metodo Dula One
  { source: 'assets/img/ico-lupa-400.webp', target: 'icons/ico-lupa-400.webp' },
  { source: 'assets/img/ico-alvo-400.webp', target: 'icons/ico-alvo-400.webp' },
  { source: 'assets/img/ico-chip-400.webp', target: 'icons/ico-chip-400.webp' },
  { source: 'assets/img/ico-rocket-400.webp', target: 'icons/ico-rocket-400.webp' },
  { source: 'assets/img/ico-cresc-400.webp', target: 'icons/ico-cresc-400.webp' },

  // Icones de indicadores, categorias de portfolio, credenciais e canais
  { source: 'assets/img/ico-ind-400.webp', target: 'icons/ico-ind-400.webp' },
  { source: 'assets/img/ico-barras-400.webp', target: 'icons/ico-barras-400.webp' },
  { source: 'assets/img/ico-clock-400.webp', target: 'icons/ico-clock-400.webp' },
  { source: 'assets/img/ico-shild-400.webp', target: 'icons/ico-shild-400.webp' },
  { source: 'assets/img/ico-integra-400.webp', target: 'icons/ico-integra-400.webp' },
  { source: 'assets/img/ico-server-400.webp', target: 'icons/ico-server-400.webp' },
  { source: 'assets/img/ico-world.webp', target: 'icons/ico-world.webp' },
  { source: 'assets/img/ico-champion.webp', target: 'icons/ico-champion.webp' },
  { source: 'assets/img/ico-mail-400.webp', target: 'icons/ico-mail-400.webp' },
  { source: 'assets/img/ico-phone-400.webp', target: 'icons/ico-phone-400.webp' },
  { source: 'assets/img/ico-local-400.webp', target: 'icons/ico-local-400.webp' },
]);

/**
 * Executa a sincronizacao limpa dos ativos curados para `src/assets/`.
 *
 * Efeitos colaterais: recria `src/assets/` contendo estritamente os itens do manifesto.
 * Excecoes: lanca erro caso algum arquivo-fonte esperado nao exista em `00_DevInfo/Assets/`.
 *
 * @returns {Promise<void>}
 */
async function syncCuratedAssets() {
  await rm(TARGET_ASSETS_ROOT, { recursive: true, force: true });

  let totalBytes = 0;

  for (const item of CURATED_ASSET_MANIFEST) {
    const sourcePath = path.join(DEV_ASSETS_ROOT, ...item.source.split('/'));
    const targetPath = path.join(TARGET_ASSETS_ROOT, ...item.target.split('/'));

    const fileInfo = await stat(sourcePath);
    if (!fileInfo.isFile()) {
      throw new Error(`Ativo esperado nao e um arquivo valido: ${sourcePath}`);
    }

    await mkdir(path.dirname(targetPath), { recursive: true });
    await copyFile(sourcePath, targetPath);
    totalBytes += fileInfo.size;
  }

  const totalKb = (totalBytes / 1024).toFixed(1);
  console.log(`[sync-assets] ${CURATED_ASSET_MANIFEST.length} ativos sincronizados em src/assets (${totalKb} KB totais).`);
}

syncCuratedAssets().catch((error) => {
  console.error('[sync-assets] Falha ao sincronizar ativos:', error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
