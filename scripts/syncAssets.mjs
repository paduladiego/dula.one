/**
 * Sincronizador deterministico de ativos visuais para `src/assets/`.
 *
 * Responsabilidade: copiar seletivamente apenas os SVGs, WebPs e JPG social
 * (`og-dula-one.jpg`) otimizados utilizados em producao a partir do acervo bruto
 * em `00_DevInfo/Assets/`, padronizando nomes em `kebab-case` (US-EN) e evitando
 * que arquivos editaveis pesados (.cdr, .zip, .png brutos) entrem na arvore de codigo-fonte.
 */

import { copyFile, mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeVisualGalleryManifest } from "./lib/visualManifestBuilder.mjs";

const CURRENT_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(CURRENT_FILE), "..");
const DEV_ASSETS_ROOT = path.join(PROJECT_ROOT, "00_DevInfo", "Assets");
const TARGET_ASSETS_ROOT = path.join(PROJECT_ROOT, "src", "assets");

/**
 * Manifesto imutavel de mapeamento entre origem em `00_DevInfo/Assets/` e destino em `src/assets/`.
 */
const CURATED_ASSET_MANIFEST = Object.freeze([
  // Identidade de marca (SVGs vetoriais + card social Open Graph)
  {
    source: "Logos/svg/Logo-Dula-One3-negative.svg",
    target: "brand/logo-dula-one.svg",
  },
  {
    source: "Logos/svg/Logo-Dula-One.svg",
    target: "brand/logo-dula-one-mono.svg",
  },
  { source: "Logos/svg/Logo-RD-D-3.svg", target: "brand/favicon-dula.svg" },
  { source: "Logos/og-dula-one.jpg", target: "brand/og-dula-one.jpg" },

  // Fundos espaciais oficiais do WordPress + fundos sobrios de engenharia (desktop 16:9 e mobile 9:16)
  { source: "assets/img/bg-hero-d.webp", target: "backgrounds/bg-hero-d.webp" },
  { source: "assets/img/bg-loop.webp", target: "backgrounds/bg-loop.webp" },
  {
    source: "assets/img/bg-engineering-minimal.webp",
    target: "backgrounds/bg-engineering-minimal.webp",
  },
  {
    source: "assets/img/bg-engineering-minimal-mobile.webp",
    target: "backgrounds/bg-engineering-minimal-mobile.webp",
  },

  // Icones dos 6 pilares de servicos
  { source: "assets/img/ico-consult.webp", target: "icons/ico-consult.webp" },
  {
    source: "assets/img/ico-autmo-400.webp",
    target: "icons/ico-autmo-400.webp",
  },
  { source: "assets/img/ico-code-400.webp", target: "icons/ico-code-400.webp" },
  { source: "assets/img/ico-uiux-400.webp", target: "icons/ico-uiux-400.webp" },
  { source: "assets/img/ico-engr-400.webp", target: "icons/ico-engr-400.webp" },
  { source: "assets/img/ico-cube-400.webp", target: "icons/ico-cube-400.webp" },

  // Icones das 5 etapas do Metodo Dula One
  { source: "assets/img/ico-lupa-400.webp", target: "icons/ico-lupa-400.webp" },
  { source: "assets/img/ico-alvo-400.webp", target: "icons/ico-alvo-400.webp" },
  { source: "assets/img/ico-chip-400.webp", target: "icons/ico-chip-400.webp" },
  {
    source: "assets/img/ico-rocket-400.webp",
    target: "icons/ico-rocket-400.webp",
  },
  {
    source: "assets/img/ico-cresc-400.webp",
    target: "icons/ico-cresc-400.webp",
  },

  // Icones de indicadores, categorias de portfolio, credenciais e canais
  { source: "assets/img/ico-ind-400.webp", target: "icons/ico-ind-400.webp" },
  {
    source: "assets/img/ico-barras-400.webp",
    target: "icons/ico-barras-400.webp",
  },
  {
    source: "assets/img/ico-clock-400.webp",
    target: "icons/ico-clock-400.webp",
  },
  {
    source: "assets/img/ico-shild-400.webp",
    target: "icons/ico-shild-400.webp",
  },
  {
    source: "assets/img/ico-integra-400.webp",
    target: "icons/ico-integra-400.webp",
  },
  {
    source: "assets/img/ico-server-400.webp",
    target: "icons/ico-server-400.webp",
  },
  { source: "assets/img/ico-world.webp", target: "icons/ico-world.webp" },
  { source: "assets/img/ico-champion.webp", target: "icons/ico-champion.webp" },
  { source: "assets/img/ico-mail-400.webp", target: "icons/ico-mail-400.webp" },
  {
    source: "assets/img/ico-phone-400.webp",
    target: "icons/ico-phone-400.webp",
  },
  {
    source: "assets/img/ico-local-400.webp",
    target: "icons/ico-local-400.webp",
  },
]);

/**
 * Copia apenas arquivos ausentes de `00_DevInfo/Assets/Visual/` para `src/assets/visual/`
 * sem apagar ou sobrescrever capturas reais e multiplas fotos ja adicionadas pelo usuario.
 *
 * @param {string} sourceDir Diretorio de origem em `00_DevInfo/Assets/Visual`.
 * @param {string} targetDir Diretorio de destino em `src/assets/visual`.
 * @returns {Promise<{ copied: number, bytes: number }>} Resumo aditivo da sincronizacao.
 */
async function syncVisualAssetsAdditive(sourceDir, targetDir) {
  await mkdir(targetDir, { recursive: true });
  let entries;
  try {
    entries = await readdir(sourceDir, { withFileTypes: true });
  } catch {
    return { copied: 0, bytes: 0 };
  }

  const existingStems = new Set();
  try {
    const existingTargets = await readdir(targetDir, { withFileTypes: true });
    for (const existing of existingTargets) {
      if (existing.isFile()) {
        const stem = path.parse(existing.name).name.toLowerCase();
        if (stem) {
          existingStems.add(stem);
        }
      }
    }
  } catch {
    // Segue sem radicais previos caso diretorio tenha acabado de ser criado
  }

  let copied = 0;
  let bytes = 0;

  for (const entry of entries) {
    const srcPath = path.join(sourceDir, entry.name);
    const dstPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      const sub = await syncVisualAssetsAdditive(srcPath, dstPath);
      copied += sub.copied;
      bytes += sub.bytes;
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const srcStem = path.parse(entry.name).name.toLowerCase();
    let targetExists = existingStems.has(srcStem);
    if (!targetExists) {
      try {
        const targetInfo = await stat(dstPath);
        targetExists = targetInfo.isFile() && targetInfo.size > 0;
      } catch {
        targetExists = false;
      }
    }

    if (!targetExists) {
      const sourceInfo = await stat(srcPath);
      if (!sourceInfo.isFile()) {
        continue;
      }
      await copyFile(srcPath, dstPath);
      existingStems.add(srcStem);
      copied += 1;
      bytes += sourceInfo.size;
    }
  }

  return { copied, bytes };
}

/**
 * Executa a sincronizacao idempotente dos ativos curados para `src/assets/`
 * preservando capturas e galerias adicionadas pelo usuario em `src/assets/visual/`.
 *
 * Efeitos colaterais: recria `brand/`, `backgrounds/` e `icons/` e completa
 * `visual/` aditivamente, regenerando `src/js/data/visualGalleryManifest.json`.
 * Excecoes: lanca erro caso algum arquivo-fonte obrigatorio nao exista em `00_DevInfo/Assets/`.
 *
 * @returns {Promise<void>}
 */
async function syncCuratedAssets() {
  // Pre-valida todas as origens antes de remover ativos gerenciados em src/assets/
  const validatedEntries = [];
  for (const item of CURATED_ASSET_MANIFEST) {
    const sourcePath = path.join(DEV_ASSETS_ROOT, ...item.source.split("/"));
    const targetPath = path.join(TARGET_ASSETS_ROOT, ...item.target.split("/"));

    const fileInfo = await stat(sourcePath);
    if (!fileInfo.isFile()) {
      throw new Error(`Ativo esperado nao e um arquivo valido: ${sourcePath}`);
    }

    validatedEntries.push({ sourcePath, targetPath, size: fileInfo.size });
  }

  for (const managedDir of ["brand", "backgrounds", "icons"]) {
    await rm(path.join(TARGET_ASSETS_ROOT, managedDir), {
      recursive: true,
      force: true,
    });
  }

  let totalBytes = 0;

  for (const entry of validatedEntries) {
    await mkdir(path.dirname(entry.targetPath), { recursive: true });
    await copyFile(entry.sourcePath, entry.targetPath);
    totalBytes += entry.size;
  }

  const visualSyncResult = await syncVisualAssetsAdditive(
    path.join(DEV_ASSETS_ROOT, "Visual"),
    path.join(TARGET_ASSETS_ROOT, "visual"),
  );
  totalBytes += visualSyncResult.bytes;

  const { manifest } = await writeVisualGalleryManifest(PROJECT_ROOT);
  const galleryPhotosCount = Object.values(manifest.items).reduce(
    (acc, list) => acc + list.length,
    0,
  );

  const totalKb = (totalBytes / 1024).toFixed(1);
  console.log(
    `[sync-assets] ${CURATED_ASSET_MANIFEST.length} ativos fixos + ${visualSyncResult.copied} novos itens visuais sincronizados (${totalKb} KB totais). Galeria /visual/ indexou ${galleryPhotosCount} imagens.`,
  );
}

syncCuratedAssets().catch((error) => {
  console.error(
    "[sync-assets] Falha ao sincronizar ativos:",
    error instanceof Error ? error.message : String(error),
  );
  process.exitCode = 1;
});
