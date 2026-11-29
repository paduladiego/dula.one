/**
 * Higienizador e formatador seguro de DOM da `Dula.One`.
 *
 * Responsabilidade: construir nos DOM textuais e componentes de marca
 * (como `NewDreams` em ciano `#00d4ff` e magenta `#ff245c`) sem uso de
 * `innerHTML`, alem de validar URLs HTTPS externas e links de WhatsApp.
 */

const NEWDREAMS_EXACT_REGEX = /(NewDreams)/g;

/**
 * Divide um texto bruto em segmentos distinguindo ocorrencias exatas de `NewDreams`
 * (preservando dominios em caixa baixa como `newdreams.studio` e `newdreams.xyz`).
 *
 * @param {string | null | undefined} rawText Texto bruto de entrada.
 * @returns {Array<{ type: 'brand-newdreams' | 'text', value: string }>} Lista ordenada de tokens.
 */
export function tokenizeBrandMentions(rawText) {
  const safeText = String(rawText ?? '');
  if (!safeText) {
    return [];
  }

  return safeText
    .split(NEWDREAMS_EXACT_REGEX)
    .filter((segment) => segment.length > 0)
    .map((segment) => ({
      type: segment === 'NewDreams' ? 'brand-newdreams' : 'text',
      value: segment,
    }));
}

/**
 * Servico orientado a objetos para manipulacao segura do DOM e URLs comerciais.
 */
export class DomSanitizer {
  /**
   * Divide texto preservando ocorrencias exatas da marca parceira `NewDreams`.
   *
   * @param {string | null | undefined} rawText Texto bruto de entrada.
   * @returns {Array<{ type: 'brand-newdreams' | 'text', value: string }>} Tokens ordenados.
   */
  tokenizeBrandMentions(rawText) {
    return tokenizeBrandMentions(rawText);
  }

  /**
   * Cria o componente DOM inline oficial da marca `NewDreams` sem CSS inline.
   *
   * @param {Document} [doc=document] Documento utilizado para criar os elementos.
   * @returns {HTMLSpanElement} Elemento `<span>` com as classes `.brand-newdreams`.
   */
  createNewDreamsBadge(doc = document) {
    const wrapper = doc.createElement('span');
    wrapper.className = 'brand-newdreams';

    const newPart = doc.createElement('span');
    newPart.className = 'brand-newdreams__new';
    newPart.textContent = 'New';

    const dreamsPart = doc.createElement('span');
    dreamsPart.className = 'brand-newdreams__dreams';
    dreamsPart.textContent = 'Dreams';

    wrapper.append(newPart, dreamsPart);
    return wrapper;
  }

  /**
   * Atualiza com seguranca um elemento DOM formatando mencoes a `NewDreams`.
   *
   * @param {HTMLElement | null | undefined} targetElement Elemento alvo no DOM.
   * @param {string | null | undefined} rawText Conteudo textual completo.
   * @returns {void}
   */
  setFormattedText(targetElement, rawText) {
    if (!targetElement) {
      return;
    }

    const doc = targetElement.ownerDocument || document;
    const tokens = this.tokenizeBrandMentions(rawText);
    targetElement.replaceChildren();

    for (const token of tokens) {
      if (token.type === 'brand-newdreams') {
        targetElement.appendChild(this.createNewDreamsBadge(doc));
      } else {
        targetElement.appendChild(doc.createTextNode(token.value));
      }
    }
  }

  /**
   * Valida se uma URL externa utiliza estritamente protocolo seguro `https://`.
   *
   * @param {string | null | undefined} candidateUrl URL candidata.
   * @returns {string | null} URL normalizada ou `null` quando invalida/insegura.
   */
  validateHttpsUrl(candidateUrl) {
    if (typeof candidateUrl !== 'string' || !candidateUrl.trim()) {
      return null;
    }
    try {
      const parsed = new URL(candidateUrl);
      return parsed.protocol === 'https:' ? parsed.href : null;
    } catch {
      return null;
    }
  }

  /**
   * Gera URL oficial `https://wa.me/...` com numero sanitizado e mensagem codificada.
   *
   * @param {string} phoneDigits Digitos internacionais do telefone comercial.
   * @param {string | null | undefined} message Texto inicial da conversa.
   * @returns {string} URL segura pronta para `href`.
   */
  buildWhatsAppUrl(phoneDigits, message) {
    const cleanPhone = String(phoneDigits || '').replace(/\D+/g, '');
    const safeMessage = String(
      message || 'Dula, Ajudae! Vim pela página de Projetos e Serviços da Dula.One e gostaria de conversar.'
    ).trim();
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(safeMessage)}`;
  }
}
