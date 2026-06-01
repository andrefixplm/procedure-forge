# ProcedureForge — PRD

**Versão:** 1.0  
**Data:** 2026-06-01  
**Autor:** Andre Sousa (Stekia)  
**Stack:** React 19 + Vite + Tailwind (dark mode) · FastAPI · SQLite  
**Status:** Draft

---

## 1. Visão Geral do Problema

Criar procedimentos documentados — tutoriais, SOPs, treinamentos — é um processo **lento e fragmentado**:

- Captura de tela scatterada (prints avulsos, sem contexto)
- Anotações manuais e tediosas
- Exportação para PDF/DOCX exige trabalho repetitivo de formatação
- Sem padronização entre procedimentos de um mesmo time

**Problema central:** O fluxo de trabalho atual Multiply: captura → anota → formata → exporta não é integrado, gerando atrito e perda de produtividade.

**O que queremos:** Uma ferramenta que permita ir de **captura de tela → procedimento profissional** em poucos minutos, com exportação em múltiplos formatos.

---

## 2. Usuários-Alvo

| Perfil | Necessidade |
|--------|------------|
| **Tech Writers** | Documentação de software com prints + anotações |
| **Suporte/QA** | Gravar procedimentos de teste e reprodução de bugs |
| **Engenheiros** | Documentar instalações, configurações, troubleshooting |
| **Times de Onboarding** | Criar tutoriais passo a passo para novos membros |
| **Gerentes de Conhecimento** | Padronizar e manter base de procedimentos |

---

## 3. Funcionalidades Core

### 3.1 Captura de Tela

| Funcionalidade | Descrição |
|----------------|-----------|
| **Hotkey global** | `Ctrl+Shift+S` captura por região, `Ctrl+Shift+F` fullscreen |
| **Captura sequencial** | Modo "gravação" — N capturas com delay programável (1–10s) |
| **Captura por janela** | Click em uma janela específica |
| **Anotações rápidas** | Já na captura: seta, círculo, retângulo, texto livre sobre o print |
| **Recorte inteligente** | Auto-detecta bordas da janela (opcional) |
| **Clipboard** | Cola imagem da memória (`Ctrl+V`) |
| **Importar de pasta** | Batch import de imagens existentes |

### 3.2 Editor de Contexto

| Funcionalidade | Descrição |
|----------------|-----------|
| **Texto rico (Markdown)** | Negrito, itálico, código inline, blocos de código com syntax highlight |
| **Blocos de步骤** | Cada captura = um step numerado automaticamente |
| **Vinculação imagem↔texto** | Arrasta texto para dentro do step, posiciona onde quiser |
| **Templates** | "Instalação", "Troubleshooting", "Tutorial", "Bug Report" — skeleton pré-preenchido |
| **Tags e categorias** | Organize por projeto, software, equipe |
| **Busca full-text** | Pesquisa no conteúdo de todos os procedimentos |

### 3.3 Geração de Output

| Formato | Biblioteca | Características |
|---------|-----------|-----------------|
| **PDF** | WeasyPrint (HTML/CSS → PDF) | Header/footer customizável, numeração de páginas, índice automático, dark/light mode |
| **DOCX** | python-docx | Compatível com Word, estilos pré-definidos |
| **Vídeo** | ffmpeg-python | Slides animados (print + texto), narração TTS opcional, transições |
| **HTML** | Jinja2 templates | Para hospedagem interna, visual profissional |

### 3.4 Produtividade e Organização

| Funcionalidade | Descrição |
|----------------|-----------|
| **Histórico de capturas** | Galería com thumbs das últimas 50 capturas |
| **Dashboard** | Lista de procedimentos, filtros, status (draft/publicado) |
| **Versionamento** | Cada procedure tem versão + changelog |
| **Exportação em lote** | Multi-select → gera ZIP com todos os formatos |
| **Compartilhamento** | Copy link interno, export shareable |

---

## 4. Fluxos de Usuário

### Fluxo Principal: Criar Procedimento

```
[Novo Procedimento]
       │
       ▼
[Selecionar Template] ──→ "Do zero"
       │
       ▼
[Tela principal do editor]
       │
       ├─[Captura de tela]──────→ [Anotação rápida] ──→ [Step #N criado]
       │       ▲                                              │
       │       └──────────────────────────────────────────────┘
       │
       ▼
[Edição de texto do step]
       │
       ▼
[Repetir captura/edição] para cada step
       │
       ▼
[Preview] ──→ [Ajustes] ──→ [Exportar]
```

### Fluxo: Captura Sequencial (Gravação)

```
[Modo Gravação] ──→ [Define delay entre captures]
       │
       ▼
[Inicia captura #1] ──→ [Delay 3s] ──→ [Captura #2] ──→ ...
       │
       ▼
[Para] ──→ [Editor com todos os steps pendentes de anotação]
```

---

## 5. Arquitetura Técnica

### Stack

```
Frontend    │ React 19 + Vite + TypeScript + Tailwind CSS (dark mode) + Zustand
Backend     │ FastAPI (Python 3.11+) + Uvicorn
Database    │ SQLite via SQLModel (procedimentos, steps, capturas, tags)
Captura     │ mss (screenshots) + Pillow (manipulação de imagem)
PDF         │ WeasyPrint (HTML/CSS → PDF)
DOCX        │ python-docx
Vídeo       │ ffmpeg-python
TTS         │ edge-tts (para narração de vídeo)
Auth        │ JWT (local) — sem necessidade de multi-usuário na v1
```

### Estrutura de Diretórios

```
procedure-forge/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CaptureZone/        # Área de captura e ferramentas
│   │   │   ├── StepEditor/         # Editor de texto por step
│   │   │   ├── ProcedureDashboard/ # Lista de procedimentos
│   │   │   ├── ExportPanel/        # Painel de exportação
│   │   │   └── TemplateSelector/   # Seleção de templates
│   │   ├── stores/
│   │   │   └── procedureStore.ts   # Zustand store
│   │   ├── pages/
│   │   │   └── ProcedureEditor.tsx # Tela principal
│   │   └── styles/
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── captures.py         # Endpoints de captura
│   │   │   ├── procedures.py       # CRUD de procedimentos
│   │   │   ├── export.py           # Geração PDF/DOCX/VIDEO
│   │   │   └── templates.py        # Templates de procedimento
│   │   ├── core/
│   │   │   ├── config.py           # Configurações
│   │   │   └── security.py         # JWT auth
│   │   ├── db/
│   │   │   ├── database.py         # SQLite connection
│   │   │   └── models.py           # SQLModel models
│   │   └── main.py
│   ├── scripts/
│   │   ├── generate_pdf.py
│   │   ├── generate_docx.py
│   │   └── generate_video.py
│   ├── templates/
│   │   └── procedure_template.html # WeasyPrint template
│   └── requirements.txt
├── SPEC.md
└── README.md
```

### Modelo de Dados

```
Procedure
├── id: int (PK)
├── title: str
├── description: str
├── template: str (enum: installation, troubleshooting, tutorial, bug_report, blank)
├── tags: list[str]
├── version: int
├── status: str (draft, published)
├── created_at: datetime
├── updated_at: datetime
└── steps: list[Step]

Step
├── id: int (PK)
├── procedure_id: int (FK)
├── order: int
├── title: str
├── content: str (markdown)
├── image_id: int (FK, nullable)
└── annotations: list[Annotation]

Capture
├── id: int (PK)
├── procedure_id: int (FK, nullable)
├── step_id: int (FK, nullable)
├── filepath: str
├── thumbnail: str
├── captured_at: datetime
└── annotations: json

Annotation
├── type: enum (arrow, rectangle, ellipse, text)
├── data: json (coordinates, color, size)
└── created_at: datetime
```

### API Endpoints

```
POST   /api/captures/screenshot         # Captura de tela
POST   /api/captures/region             # Captura por região
POST   /api/captures/sequence           # Inicia captura sequencial
GET    /api/captures                    # Lista capturas

GET    /api/procedures                  # Lista procedimentos
POST   /api/procedures                  # Cria procedimento
GET    /api/procedures/{id}             # Detalha procedimento
PUT    /api/procedures/{id}             # Atualiza procedimento
DELETE /api/procedures/{id}            # Remove procedimento

POST   /api/procedures/{id}/steps       # Adiciona step
PUT    /api/procedures/{id}/steps/{sid} # Atualiza step
DELETE /api/procedures/{id}/steps/{sid} # Remove step
POST   /api/procedures/{id}/reorder     # Reordena steps

GET    /api/templates                   # Lista templates
POST   /api/export/pdf/{id}             # Gera PDF
POST   /api/export/docx/{id}            # Gera DOCX
POST   /api/export/video/{id}           # Gera Vídeo
POST   /api/export/batch                # Exporta múltiplos
```

---

## 6. Critérios de Sucesso

| Métrica | Target |
|---------|--------|
| **Tempo médio para criar procedimento** | < 5 min (vs 30+ min manual) |
| **Tempo de geração PDF** | < 3s por procedimento |
| **Tempo de geração DOCX** | < 2s por procedimento |
| **Tempo de geração vídeo** | < 30s por minuto de duração |
| **Taxa de uso de templates** | > 60% dos procedimentos usam template |
| **Screenshots capturados por sessão** | Média 5–10 por procedure |

---

## 7. Requisitos Não-Funcionais

- **Responsividade:** Interface usável em telas a partir de 1280×720
- **Performance:** SSR de PDF em stream (não bloquear API)
- **Persistência:** SQLite no filesystem (sem servidor DB externo)
- **Portabilidade:** Tudo rodando local (sem dependência de cloud)
- **Dark mode:** Sempre dark mode (padrão, único tema)

---

## 8. Roadmap de Versões

### v1.0 — MVP
- [x] Captura de tela (hotkey, região, janela)
- [x] Editor de texto por step (markdown)
- [x] CRUD de procedimentos
- [x] Geração PDF
- [x] Geração DOCX
- [x] Templates básicos

### v1.1 — Produtividade
- [ ] Captura sequencial (modo gravação)
- [ ] Anotações sobre imagem (seta, círculo, texto)
- [ ] Versionamento de procedimentos
- [ ] Buscar full-text

### v1.2 — Mídia
- [ ] Geração de vídeo com ffmpeg
- [ ] TTS narração
- [ ] Exportação em lote (ZIP)
- [ ] Importar imagens de pasta