# Dula.One — Serviços & Portfólio (`https://dula.one/projetos`)

Repositório oficial da página integrada de **Serviços Ofertados e Portfólio de Projetos Realizados** da **Dula.One**, projetada com paridade visual total ao site em produção (`https://dula.one`) e empacotamento estático de alta performance para coexistência direta com o WordPress em `public_html/projetos/`.

> 📋 **Acompanhamento de Progresso (Comece por aqui):** Consulte [**`00_DevInfo/TASKS.md`**](./00_DevInfo/TASKS.md) para visualizar o Milestone ativo, as atividades em andamento e os critérios objetivos de conclusão.

---

## Documentação de Governança (`00_DevInfo/`)

| Documento | Responsabilidade |
| :--- | :--- |
| [`00_DevInfo/TASKS.md`](./00_DevInfo/TASKS.md) | **Progresso e entregas:** Milestones, checklist de atividades e critérios de pronto. |
| [`00_DevInfo/PLAN.md`](./00_DevInfo/PLAN.md) | **Blueprint da iniciativa:** Estrutura das seções, curadoria dos projetos e árvore alvo. |
| [`00_DevInfo/INFRASTRUCTURE.md`](./00_DevInfo/INFRASTRUCTURE.md) | **Arquitetura estável:** Stack Native-First, fronteiras de módulos, segurança, Hostinger/WP e ADRs. |
| [`00_DevInfo/INFRASTRUCTURE-LANDING.md`](./00_DevInfo/INFRASTRUCTURE-LANDING.md) | **Engenharia visual:** Design tokens extraídos do WordPress, superfície `.glass`, motion e Core Web Vitals. |
| [`00_DevInfo/FileMap.md`](./00_DevInfo/FileMap.md) | **Navegação rápida:** Mapa fiel dos arquivos e diretórios presentes no projeto. |
| [`00_DevInfo/dossi_institucional_servi_os_e_portf_lio_dula_one.md`](./00_DevInfo/dossi_institucional_servi_os_e_portf_lio_dula_one.md) | **Fonte de negócio:** Posicionamento oficial, 6 pilares de serviços, métricas e portfólio completo. |

---

## Requisitos e Scripts Principais

- **Runtime local para empacotamento:** Node.js `>= 22.0.0` (zero dependências externas de terceiros).
- **Saída de publicação:** `00_Dist/projetos/` (pronta para upload direto em `public_html/projetos/` na Hostinger).
- **Scripts definidos em `package.json`:**
  - `npm run clean` — Limpa integralmente `00_Dist/projetos/`.
  - `npm run build` — Limpa, copia seletivamente `src/`, minifica HTML/CSS/JS/JSON/SVG e gera o `.htaccess` de segurança.
