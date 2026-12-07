# Dula.One — Ecossistema Web Oficial (`/`, `/comecar/`, `/visual/`, `/projetos/` e `404`)

Repositório oficial do ecossistema estático de alta performance da **Dula.One**, integrando a **Home institucional (`https://dula.one/` em `/`, `/en/`, `/es/`)**, a **Página Funil de divulgação (`https://dula.one/comecar/` em `/comecar/`, `/comecar/en/`, `/comecar/es/`)**, a **Vitrine Visual (`https://dula.one/visual/` em `/visual/`, `/visual/en/`, `/visual/es/`)**, a vitrine de **Serviços Ofertados, Serviços Rápidos e Portfólio (`https://dula.one/projetos/` em `/projetos/`, `/projetos/en/`, `/projetos/es/`)** e a **Página `404` Interativa (`/404.html`)** — com zero dependências externas, arquitetura OOP modular em ES Modules e empacotamento enxuto para hospedagem.

> **Status de Produção (2026-12-06):** Publicado em `https://dula.one/` na Hostinger com **`40/40` testes nativos aprovados** e **Google PageSpeed Insights Desktop `100/100/100/100` (`2/2` Navegação Agêntica) / Mobile `99/100/100/100` (`2/2` Navegação Agêntica)**.

> 📋 **Acompanhamento de Progresso (Comece por aqui):** Consulte [**`00_DevInfo/TASKS.md`**](./00_DevInfo/TASKS.md) para visualizar os Milestones concluídos, eventuais itens opcionais de pós-lançamento e critérios de pronto.

---

## Documentação de Governança (`00_DevInfo/`)

| Documento | Responsabilidade |
| :--- | :--- |
| [`00_DevInfo/TASKS.md`](./00_DevInfo/TASKS.md) | **Progresso e entregas:** Milestones, checklist de atividades e critérios de pronto. |
| [`00_DevInfo/PLAN.md`](./00_DevInfo/PLAN.md) | **Blueprint da iniciativa:** Estrutura das seções, curadoria dos projetos e árvore alvo. |
| [`00_DevInfo/INFRASTRUCTURE.md`](./00_DevInfo/INFRASTRUCTURE.md) | **Arquitetura estável:** Stack Native-First, fronteiras de módulos, segurança, hospedagem e ADRs. |
| [`00_DevInfo/INFRASTRUCTURE-LANDING.md`](./00_DevInfo/INFRASTRUCTURE-LANDING.md) | **Engenharia visual:** Design tokens oficiais da marca, superfície `.glass`, motion e Core Web Vitals. |
| [`00_DevInfo/FileMap.md`](./00_DevInfo/FileMap.md) | **Navegação rápida:** Mapa fiel dos arquivos e diretórios presentes no projeto. |
| [`00_DevInfo/dossi_institucional_servi_os_e_portf_lio_dula_one.md`](./00_DevInfo/dossi_institucional_servi_os_e_portf_lio_dula_one.md) | **Fonte de negócio:** Posicionamento oficial, 6 pilares de serviços, métricas e portfólio completo. |

---

## Requisitos e Scripts Principais

- **Runtime local para desenvolvimento e empacotamento:** Node.js `>= 22.0.0` (zero dependências externas de terceiros).
- **Saída de publicação (`00_Dist/`):** Pacote publicado contendo `283` arquivos estáticos (com poda seletiva de ativos por rota) + `13` rotas pré-renderizadas — Home (`/`, `/en/`, `/es/`), Página Funil (`/comecar/`, `/comecar/en/`, `/comecar/es/`), Vitrine Visual (`/visual/`, `/visual/en/`, `/visual/es/`), `/projetos/` (`/projetos/`, `/projetos/en/`, `/projetos/es/`) e `404.html` — além de `robots.txt`, `sitemap.xml` e `.htaccess`, prontos para upload em `public_html/`.
- **Scripts definidos em `package.json`:**
  - `npm run dev` — Servidor HTTP local pré-renderizando Home, Página Funil, Vitrine Visual `/visual/`, `/projetos/` e `404` ao vivo nos 3 idiomas sem gerar `00_Dist/`.
  - `npm test` — Executa toda a suíte automatizada (`40` testes em `node:test`) validando consultas, NDA Zero-Leak, CWV, WCAG 2.2 AA, efeitos GPU, LGPD, ADR-003 e paridade i18n.
  - `npm run sync-assets` — Copia deterministicamente ativos fixos, executa sincronização aditiva de `/visual/` e gera o manifesto automático `visualGalleryManifest.json` (ADR-003).
  - `npm run clean` — Limpa integralmente `00_Dist/`.
  - `npm run build` — Limpa, executa poda seletiva de ativos por rota, pré-renderiza as **13 rotas estáticas**, minifica HTML/CSS/JS/JSON/SVG, gera `robots.txt`, `sitemap.xml` e o `.htaccess` de segurança e performance.
