/**
 * Gerador automatico do manifesto da galeria `/visual/`.
 *
 * Responsabilidade: varrer recursivamente `src/assets/visual/` em Node.js puro
 * (sem dependencias externas), reconhecer imagens por subpasta de projeto OU
 * por prefixo no nome do arquivo, extrair dimensoes reais dos headers binarios
 * (PNG, JPEG, WebP ou SVG — inclusive quando a extensao e trocada pelo SO),
 * detectar capturas verticais de pagina inteira (`isTallPage`) e gravar
 * `src/js/data/visualGalleryManifest.json`.
 */

import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const VISUAL_ITEM_IDS = Object.freeze([
  'somos-oranges-menu',
  'castelobruxo-iinocia',
  'newdreams-gallery-web',
  'iinoc-portal',
  'iinockids-youtube-ai',
  'kizuna-festival-japao',
  'ia-audiovisual-direction',
  'fracta-media-studio',
  'iinockids-manager-app',
  'neone-interactive-apps',
  'whatslink-app',
]);

const SUPPORTED_IMAGE_EXTENSIONS = new Set(['.webp', '.jpg', '.jpeg', '.png', '.svg']);
const EXTENSION_PRIORITY = Object.freeze({
  '.webp': 0,
  '.png': 1,
  '.jpg': 2,
  '.jpeg': 3,
  '.svg': 4,
});
const FALLBACK_DIMENSIONS = Object.freeze({ width: 1280, height: 800 });

// Mantem mapeamento ordenado do prefixo mais especifico para o mais curto
const FILENAME_PREFIX_RULES = Object.freeze([
  ['iinockids-manager', 'iinockids-manager-app'],
  ['dusztiinockids-manager', 'iinockids-manager-app'],
  ['manager-iinockids', 'iinockids-manager-app'],
  ['iinockids', 'iinockids-youtube-ai'],
  ['dusztiinockids', 'iinockids-youtube-ai'],
  ['iinoc-kids', 'iinockids-youtube-ai'],
  ['iinoc', 'iinoc-portal'],
  ['castelobruxo', 'castelobruxo-iinocia'],
  ['somos-oranges', 'somos-oranges-menu'],
  ['somosoranges', 'somos-oranges-menu'],
  ['newdreams', 'newdreams-gallery-web'],
  ['kizuna', 'kizuna-festival-japao'],
  ['ia-audiovisual', 'ia-audiovisual-direction'],
  ['ai-cinematography', 'ia-audiovisual-direction'],
  ['ai-pipeline', 'ia-audiovisual-direction'],
  ['fracta', 'fracta-media-studio'],
  ['whatslink', 'whatslink-app'],
  ['pong', 'neone-interactive-apps'],
  ['neone', 'neone-interactive-apps'],
  ['interactive-tools', 'neone-interactive-apps'],
  ['interactive-apps', 'neone-interactive-apps'],
]);

const SUBFOLDER_ALIAS_MAP = new Map([
  ['somos-oranges-menu', 'somos-oranges-menu'],
  ['somos-oranges-web', 'somos-oranges-menu'],
  ['somos-oranges', 'somos-oranges-menu'],
  ['somosoranges', 'somos-oranges-menu'],
  ['castelobruxo-iinocia', 'castelobruxo-iinocia'],
  ['castelobruxo', 'castelobruxo-iinocia'],
  ['newdreams-gallery-web', 'newdreams-gallery-web'],
  ['newdreams-gallery', 'newdreams-gallery-web'],
  ['newdreams', 'newdreams-gallery-web'],
  ['iinockids-manager-app', 'iinockids-manager-app'],
  ['iinockids-manager', 'iinockids-manager-app'],
  ['dusztiinockids-manager', 'iinockids-manager-app'],
  ['manager-iinockids', 'iinockids-manager-app'],
  ['iinockids-youtube-ai', 'iinockids-youtube-ai'],
  ['iinockids-ai', 'iinockids-youtube-ai'],
  ['dusztiinockids', 'iinockids-youtube-ai'],
  ['iinockids', 'iinockids-youtube-ai'],
  ['iinoc-kids', 'iinockids-youtube-ai'],
  ['iinoc-portal', 'iinoc-portal'],
  ['iinoc', 'iinoc-portal'],
  ['kizuna-festival-japao', 'kizuna-festival-japao'],
  ['kizuna2026', 'kizuna-festival-japao'],
  ['kizuna', 'kizuna-festival-japao'],
  ['ia-audiovisual-direction', 'ia-audiovisual-direction'],
  ['ai-cinematography-lab', 'ia-audiovisual-direction'],
  ['ai-cinematography', 'ia-audiovisual-direction'],
  ['ai-pipeline', 'ia-audiovisual-direction'],
  ['fracta-media-studio', 'fracta-media-studio'],
  ['fracta-desktop-suite', 'fracta-media-studio'],
  ['fracta', 'fracta-media-studio'],
  ['whatslink-app', 'whatslink-app'],
  ['whatslink', 'whatslink-app'],
  ['neone-interactive-apps', 'neone-interactive-apps'],
  ['pong', 'neone-interactive-apps'],
  ['neone', 'neone-interactive-apps'],
  ['interactive-tools-pack', 'neone-interactive-apps'],
  ['interactive-tools', 'neone-interactive-apps'],
  ['interactive-apps', 'neone-interactive-apps'],
]);

/**
 * Resolve o ID do projeto visual com base no caminho relativo dentro de `src/assets/visual/`.
 * Prioriza o nome da subpasta e, em seguida, o prefixo do arquivo.
 *
 * @param {string} relativePosixPath Caminho relativo usando barras `/`.
 * @returns {string | null} ID do projeto no `VisualShowcaseRepository` ou `null`.
 */
export function resolveVisualItemId(relativePosixPath) {
  const segments = relativePosixPath.split('/').filter(Boolean);
  if (segments.length === 0) {
    return null;
  }

  if (segments.length > 1) {
    const folderKey = segments[0].trim().toLowerCase();
    const mappedFolder = SUBFOLDER_ALIAS_MAP.get(folderKey);
    if (mappedFolder) {
      return mappedFolder;
    }
  }

  const filename = segments[segments.length - 1].trim().toLowerCase();
  for (const [prefix, targetId] of FILENAME_PREFIX_RULES) {
    if (filename.startsWith(prefix)) {
      return targetId;
    }
  }

  return null;
}

/**
 * Extrai dimensoes reais (`width` e `height`) de PNG via magic bytes IHDR.
 *
 * @param {Buffer} buffer Conteudo binario da imagem.
 * @returns {{ width: number, height: number } | null} Dimensoes ou `null`.
 */
function parsePngDimensions(buffer) {
  if (
    buffer.length < 24 ||
    buffer[0] !== 0x89 ||
    buffer[1] !== 0x50 ||
    buffer[2] !== 0x4e ||
    buffer[3] !== 0x47
  ) {
    return null;
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (width > 0 && height > 0) {
    return { width, height };
  }
  return null;
}

/**
 * Extrai dimensoes reais (`width` e `height`) de JPEG varrendo marcadores SOF.
 *
 * @param {Buffer} buffer Conteudo binario da imagem.
 * @returns {{ width: number, height: number } | null} Dimensoes ou `null`.
 */
function parseJpegDimensions(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 4 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buffer.length && buffer[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= buffer.length) {
      break;
    }

    const marker = buffer[offset];
    offset += 1;

    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      continue;
    }

    if (offset + 2 > buffer.length) {
      break;
    }
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) {
      break;
    }

    const isSofMarker =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;

    if (isSofMarker && offset + 7 < buffer.length) {
      const height = buffer.readUInt16BE(offset + 3);
      const width = buffer.readUInt16BE(offset + 5);
      if (width > 0 && height > 0) {
        return { width, height };
      }
      return null;
    }

    offset += segmentLength;
  }

  return null;
}

/**
 * Extrai dimensoes reais (`width` e `height`) de WebP (`VP8X`, `VP8L` e `VP8 `).
 *
 * @param {Buffer} buffer Conteudo binario da imagem.
 * @returns {{ width: number, height: number } | null} Dimensoes ou `null`.
 */
function parseWebpDimensions(buffer) {
  if (
    buffer.length < 30 ||
    buffer.toString('ascii', 0, 4) !== 'RIFF' ||
    buffer.toString('ascii', 8, 12) !== 'WEBP'
  ) {
    return null;
  }

  const chunkHeader = buffer.toString('ascii', 12, 16);

  if (chunkHeader === 'VP8X' && buffer.length >= 30) {
    const width = 1 + buffer.readUIntLE(24, 3);
    const height = 1 + buffer.readUIntLE(27, 3);
    if (width > 0 && height > 0) {
      return { width, height };
    }
  }

  if (chunkHeader === 'VP8L' && buffer.length >= 25 && buffer[20] === 0x2f) {
    const bits = buffer.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    if (width > 0 && height > 0) {
      return { width, height };
    }
  }

  if (chunkHeader === 'VP8 ' && buffer.length >= 30) {
    const hasStartCode = buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a;
    if (hasStartCode) {
      const width = buffer.readUInt16LE(26) & 0x3fff;
      const height = buffer.readUInt16LE(28) & 0x3fff;
      if (width > 0 && height > 0) {
        return { width, height };
      }
    }
  }

  return null;
}

/**
 * Extrai dimensoes declaradas de um documento SVG via `viewBox` ou `width`/`height`.
 *
 * @param {Buffer} buffer Conteudo UTF-8 do SVG.
 * @returns {{ width: number, height: number } | null} Dimensoes ou `null`.
 */
function parseSvgDimensions(buffer) {
  const snippet = buffer.toString('utf8', 0, Math.min(buffer.length, 4096));
  const viewBoxMatch = snippet.match(/viewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (viewBoxMatch) {
    const width = Math.round(Number(viewBoxMatch[1]));
    const height = Math.round(Number(viewBoxMatch[2]));
    if (width > 0 && height > 0) {
      return { width, height };
    }
  }

  const widthMatch = snippet.match(/<svg[^>]*\swidth\s*=\s*["']\s*([\d.]+)/i);
  const heightMatch = snippet.match(/<svg[^>]*\sheight\s*=\s*["']\s*([\d.]+)/i);
  if (widthMatch && heightMatch) {
    const width = Math.round(Number(widthMatch[1]));
    const height = Math.round(Number(heightMatch[1]));
    if (width > 0 && height > 0) {
      return { width, height };
    }
  }

  return null;
}

/**
 * Inspeciona um arquivo de imagem e retorna suas dimensoes reais (`width` x `height`).
 * Detecta o formato pelos magic bytes antes de confiar na extensao do arquivo.
 *
 * @param {string} absolutePath Caminho absoluto do arquivo de imagem.
 * @returns {Promise<{ width: number, height: number }>} Dimensoes detectadas.
 */
export async function readImageDimensions(absolutePath) {
  try {
    const fileBuffer = await readFile(absolutePath);
    const detected =
      parsePngDimensions(fileBuffer) ||
      parseWebpDimensions(fileBuffer) ||
      parseJpegDimensions(fileBuffer) ||
      parseSvgDimensions(fileBuffer);

    return detected || { ...FALLBACK_DIMENSIONS };
  } catch {
    return { ...FALLBACK_DIMENSIONS };
  }
}

/**
 * Lista recursivamente todas as imagens suportadas em `src/assets/visual/`.
 *
 * @param {string} visualDir Diretorio raiz das imagens visuais.
 * @param {string} [prefix=''] Prefixo relativo acumulado em estilo POSIX.
 * @returns {Promise<Array<{ absolutePath: string, relativePath: string }>>} Lista de imagens.
 */
async function collectVisualImages(visualDir, prefix = '') {
  let entries;
  try {
    entries = await readdir(visualDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const collected = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) {
      continue;
    }
    const absolutePath = path.join(visualDir, entry.name);
    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      collected.push(...(await collectVisualImages(absolutePath, relativePath)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_IMAGE_EXTENSIONS.has(ext)) {
        const info = await stat(absolutePath);
        if (info.size > 0) {
          collected.push({ absolutePath, relativePath });
        }
      }
    }
  }

  return collected;
}

/**
 * Constroi o manifesto completo da galeria `/visual/` agrupado por ID de projeto.
 *
 * @param {string} projectRoot Diretorio raiz do projeto Dula.One.
 * @returns {Promise<{
 *   items: Record<string, Array<{
 *     src: string,
 *     width: number,
 *     height: number,
 *     isTallPage: boolean,
 *     isRealCapture: boolean,
 *     filename: string
 *   }>>
 * }>} Objeto de manifesto pronto para serializacao e consumo no frontend/SSR.
 */
export async function buildVisualGalleryManifest(projectRoot) {
  const visualRootDir = path.join(projectRoot, 'src', 'assets', 'visual');
  const discoveredFiles = await collectVisualImages(visualRootDir);

  /** @type {Record<string, Array<any>>} */
  const grouped = {};
  for (const itemId of VISUAL_ITEM_IDS) {
    grouped[itemId] = [];
  }

  for (const fileInfo of discoveredFiles) {
    const targetId = resolveVisualItemId(fileInfo.relativePath);
    if (!targetId || !grouped[targetId]) {
      continue;
    }

    const filename = path.posix.basename(fileInfo.relativePath);
    const ext = path.posix.extname(filename).toLowerCase();
    const stemKey = fileInfo.relativePath.slice(0, fileInfo.relativePath.length - ext.length).toLowerCase();
    const isDefaultSvgPlaceholder = /-showcase\.svg$/i.test(filename);
    const { width, height } = await readImageDimensions(fileInfo.absolutePath);
    const isVertical = width > 0 && height > width;

    grouped[targetId].push({
      src: `./assets/visual/${fileInfo.relativePath}`,
      width,
      height,
      isTallPage: isVertical,
      isLandscape: width > height,
      isRealCapture: !isDefaultSvgPlaceholder,
      filename,
      relativePath: fileInfo.relativePath,
      stemKey,
      extPriority: EXTENSION_PRIORITY[ext] ?? 99,
    });
  }

  /** @type {Record<string, Array<any>>} */
  const finalizedItems = {};
  for (const itemId of VISUAL_ITEM_IDS) {
    // Deduplica arquivos com o mesmo radical sem extensao priorizando .webp sobre .png/.jpg/.svg
    const deduplicatedByStem = new Map();
    for (const entry of grouped[itemId]) {
      const existing = deduplicatedByStem.get(entry.stemKey);
      if (!existing || entry.extPriority < existing.extPriority) {
        deduplicatedByStem.set(entry.stemKey, entry);
      }
    }

    const entries = Array.from(deduplicatedByStem.values());
    const hasRealCapture = entries.some((entry) => entry.isRealCapture);
    const filtered = hasRealCapture ? entries.filter((entry) => entry.isRealCapture) : entries;

    filtered.sort((a, b) => {
      if (a.isRealCapture !== b.isRealCapture) {
        return a.isRealCapture ? -1 : 1;
      }
      if (a.isTallPage !== b.isTallPage) {
        return a.isTallPage ? 1 : -1;
      }
      if (a.isLandscape !== b.isLandscape) {
        return a.isLandscape ? -1 : 1;
      }
      return a.relativePath.localeCompare(b.relativePath, 'en', {
        numeric: true,
        sensitivity: 'base',
      });
    });

    finalizedItems[itemId] = filtered.map(
      ({ relativePath, stemKey, extPriority, isLandscape, filename: _omitFilename, ...cleanEntry }) =>
        cleanEntry
    );
  }

  return {
    items: finalizedItems,
  };
}

/**
 * Atualiza um atributo HTML de forma idempotente dentro de uma tag isolada.
 *
 * @param {string} tagMarkup Tag HTML completa (`<img ...>`).
 * @param {string} attrName Nome do atributo.
 * @param {string} attrValue Valor a aplicar.
 * @returns {string} Tag com atributo atualizado.
 */
function upsertImgAttribute(tagMarkup, attrName, attrValue) {
  const attrRegex = new RegExp(`\\s${attrName}\\s*=\\s*(["'])[^"']*\\1`, 'i');
  if (attrRegex.test(tagMarkup)) {
    return tagMarkup.replace(attrRegex, ` ${attrName}="${attrValue}"`);
  }
  return tagMarkup.replace(/(\s*\/?>)$/, ` ${attrName}="${attrValue}"$1`);
}

/**
 * Sincroniza as capas reais (`src`, `width`, `height` e alinhamento ao topo) nos templates
 * `src/visual.html` e `src/home.html` a partir da Fonte Unica de Verdade em `src/assets/visual/`.
 *
 * @param {string} projectRoot Diretorio raiz do projeto.
 * @param {{ items: Record<string, Array<{ src: string, width: number, height: number, isTallPage: boolean }>> }} manifest Manifesto visual calculado.
 * @returns {Promise<number>} Quantidade de arquivos HTML atualizados em disco.
 */
export async function syncVisualCoverTemplates(projectRoot, manifest) {
  const targetTemplates = [
    {
      path: path.join(projectRoot, 'src', 'visual.html'),
      topClass: 'visual-card-img--top',
    },
    {
      path: path.join(projectRoot, 'src', 'home.html'),
      topClass: 'home-visual-img--top',
    },
  ];

  let updatedFiles = 0;

  for (const template of targetTemplates) {
    let rawHtml;
    try {
      rawHtml = await readFile(template.path, 'utf8');
    } catch {
      continue;
    }

    const nextHtml = rawHtml.replace(
      /<img\b[^>]*data-visual-cover=["']([^"']+)["'][^>]*>/gi,
      (imgTag, itemId) => {
        const photos = manifest?.items?.[itemId];
        if (!Array.isArray(photos) || photos.length === 0) {
          return imgTag;
        }

        const cover = photos[0];
        let updatedTag = upsertImgAttribute(imgTag, 'src', cover.src);
        updatedTag = upsertImgAttribute(updatedTag, 'width', String(Number(cover.width) || 1280));
        updatedTag = upsertImgAttribute(updatedTag, 'height', String(Number(cover.height) || 800));

        const classMatch = updatedTag.match(/\sclass\s*=\s*(["'])([^"']*)\1/i);
        if (classMatch) {
          const classSet = new Set(classMatch[2].split(/\s+/).filter(Boolean));
          if (cover.isTallPage) {
            classSet.add(template.topClass);
          } else {
            classSet.delete(template.topClass);
          }
          updatedTag = upsertImgAttribute(updatedTag, 'class', Array.from(classSet).join(' '));
        }

        return updatedTag;
      }
    );

    if (nextHtml !== rawHtml) {
      await writeFile(template.path, nextHtml, 'utf8');
      updatedFiles += 1;
    }
  }

  return updatedFiles;
}

/**
 * Grava o manifesto gerado em `src/js/data/visualGalleryManifest.json` e sincroniza
 * automaticamente as capas nos templates `src/visual.html` e `src/home.html` (ADR-003).
 *
 * @param {string} projectRoot Diretorio raiz do projeto.
 * @returns {Promise<{
 *   manifestPath: string,
 *   manifest: ReturnType<typeof buildVisualGalleryManifest> extends Promise<infer T> ? T : never,
 *   changed: boolean,
 *   updatedTemplates: number
 * }>} Resultado da geracao e sincronizacao da vitrine.
 */
export async function writeVisualGalleryManifest(projectRoot) {
  const manifest = await buildVisualGalleryManifest(projectRoot);
  const manifestPath = path.join(projectRoot, 'src', 'js', 'data', 'visualGalleryManifest.json');
  const nextJson = `${JSON.stringify(manifest, null, 2)}\n`;

  let previousJson = null;
  try {
    previousJson = await readFile(manifestPath, 'utf8');
  } catch {
    previousJson = null;
  }

  const changed = previousJson !== nextJson;
  if (changed) {
    await writeFile(manifestPath, nextJson, 'utf8');
  }

  const updatedTemplates = await syncVisualCoverTemplates(projectRoot, manifest);

  return {
    manifestPath,
    manifest,
    changed,
    updatedTemplates,
  };
}
