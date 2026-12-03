# Dula.One — Ecossistema Web Oficial (`https://dula.one` e `/projetos`)

Repositório oficial do ecossistema estático de alta performance da **Dula.One**, integrando a **Home institucional (`https://dula.one/` em `/`, `/en/`, `/es/`)**, a **Página Funil de divulgação (`https://dula.one/comecar/` em `/comecar/`, `/comecar/en/`, `/comecar/es/`)** e a vitrine de **Serviços Ofertados, Serviços Rápidos e Portfólio (`https://dula.one/projetos/` em `/projetos/`, `/projetos/en/`, `/projetos/es/`)** com zero dependências externas, arquitetura OOP modular em ES Modules e empacotamento enxuto para hospedagem.

> 📋 **Acompanhamento de Progresso (Comece por aqui):** Consulte [**`00_DevInfo/TASKS.md`**](./00_DevInfo/TASKS.md) para visualizar o Milestone ativo, as atividades em andamento e os critérios objetivos de conclusão.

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
- **Saída de publicação (gerada apenas sob autorização na Milestone 14):** `00_Dist/` contendo Home (`/`, `/en/`, `/es/`), Página Funil (`/comecar/`, `/comecar/en/`, `/comecar/es/`) e `/projetos/` (`/projetos/`, `/projetos/en/`, `/projetos/es/`) prontos para upload em `public_html/`.
- **Scripts definidos em `package.json`:**
  - `npm run dev` — Servidor HTTP local pré-renderizando Home, Página Funil e `/projetos/` ao vivo nos 3 idiomas sem gerar `00_Dist/`.
  - `npm test` — Executa toda a suíte automatizada (`node:test`) validando consultas, NDA Zero-Leak, CWV, WCAG 2.2 AA, efeitos GPU, LGPD e paridade i18n.
  - `npm run sync-assets` — Copia os ativos visuais curados para `src/assets/`.
  - `npm run clean` — Limpa integralmente `00_Dist/`.
  - `npm run build` — Limpa, copia seletivamente `src/`, pré-renderiza as 9 rotas estáticas, minifica HTML/CSS/JS/JSON/SVG e gera o `.htaccess` de segurança.
