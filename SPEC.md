# ProcedureForge — Especificação Técnica

**Versão:** 1.0  
**Data:** 2026-06-01  
**Projeto:** ProcedureForge  
**Stack:** React 19 + Vite + TypeScript + Tailwind CSS · FastAPI · SQLite · mss · WeasyPrint · python-docx · ffmpeg-python

---

## 1. Visão Geral do Projeto

**Nome:** ProcedureForge  
**Resumo:** Ferramenta desktop-first para criação ultra-rápida de procedimentos documentados com captura de tela integrada e exportação em múltiplos formatos (PDF, DOCX, Vídeo, HTML).  
**Público-alvo:** Tech writers, engenheiros de suporte/QA, equipes de onboarding.  
**Escopo v1.0:** MVP com captura de tela, editor de steps, CRUD de procedimentos, PDF e DOCX.

---

## 2. Stack e Tecnologias

### Frontend
| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| React | 19.x | UI framework |
| Vite | 6.x | Build tool |
| TypeScript | 5.x | Tipo estático |
| Tailwind CSS | 3.x | Estilização (dark mode only) |
| Zustand | 5.x | State management |
| React Router | 7.x | Navegação |
| @uiw/react-md-editor | 4.x | Editor markdown |
| react-hot-toast | 2.x | Notificações |
| framer-motion | 11.x | Animações |
| phosphor-react | 0.4.x | Ícones |

### Backend
| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| Python | 3.11+ | Runtime |
| FastAPI | 0.115.x | API REST |
| Uvicorn | 0.32.x | ASGI server |
| SQLModel | 0.0.x | ORM + SQLAlchemy |
| mss | 10.x | Captura de tela |
| Pillow | 11.x | Manipulação de imagens |
| WeasyPrint | 64.x | Geração PDF |
| python-docx | 1.x | Geração DOCX |
| ffmpeg-python | 0.2.x | Geração de vídeo |
| python-multipart | 0.0.x | Upload de arquivos |
| pydantic | 2.x | Validação de dados |
| jinja2 | 3.x | Templates |

### Infraestrutura
| Tecnologia | Uso |
|-----------|-----|
| SQLite | Database local |
| JWT (PyJWT) | Auticação (v1 sem auth) |
| Uvicorn | Servidor ASGI |
| CORS wildcard | Dev local |

---

## 3. Configuração de Ambiente

### Variáveis de Ambiente (`.env` no backend)
```
DATABASE_URL=sqlite:///./procedure_forge.db
SECRET_KEY=jwt-secret-change-in-production
CORS_ORIGINS=["http://localhost:5173"]
UPLOAD_DIR=./uploads
CAPTURE_DIR=./captures
```

### Portas
| Serviço | Porta | Host |
|---------|-------|------|
| Frontend (Vite dev) | 5173 | 0.0.0.0 |
| Backend (Uvicorn) | 8000 | 0.0.0.0 |
| Tailscale (VPS) | 5173 + 8000 | Tailscale IP |

---

## 4. Modelos de Dados

### 4.1 Procedure
```python
class Procedure(SQLModel, table=True):
    id: int = Field(primary_key=True)
    title: str = Field(max_length=255)
    description: str = Field(default="")
    template: str = Field(default="blank")  # blank, installation, troubleshooting, tutorial, bug_report
    tags: str = Field(default="[]")  # JSON array stored as string
    version: int = Field(default=1)
    status: str = Field(default="draft")  # draft, published
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
```

### 4.2 Step
```python
class Step(SQLModel, table=True):
    id: int = Field(primary_key=True)
    procedure_id: int = Field(foreign_key="procedure.id")
    order: int = Field(default=0)
    title: str = Field(max_length=255, default="")
    content: str = Field(default="")  # Markdown
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

### 4.3 Capture
```python
class Capture(SQLModel, table=True):
    id: int = Field(primary_key=True)
    procedure_id: int | None = Field(default=None, foreign_key="procedure.id")
    step_id: int | None = Field(default=None, foreign_key="step.id")
    filename: str
    thumbnail: str = Field(default="")
    annotations: str = Field(default="[]")  # JSON
    captured_at: datetime = Field(default_factory=datetime.utcnow)
```

---

## 5. Estrutura de Diretórios

```
procedure-forge/
├── frontend/                    # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/         # Componentes reutilizáveis
│   │   │   ├── CaptureZone/   # Ferramentas de captura e preview
│   │   │   ├── StepEditor/    # Editor de step (markdown + imagem)
│   │   │   ├── ProcedureList/# Dashboard de procedimentos
│   │   │   ├── ExportPanel/  # Painel de exportação
│   │   │   └── ui/           # Componentes base (Button, Input, Card...)
│   │   ├── pages/
│   │   │   ├── Home.tsx      # Dashboard / lista de procedures
│   │   │   ├── Editor.tsx    # Editor principal de procedure
│   │   │   └── Settings.tsx   # Configurações
│   │   ├── stores/           # Zustand stores
│   │   │   └── procedureStore.ts
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/
│   │   │   └── api.ts        # Cliente API (fetch wrapper)
│   │   ├── types/
│   │   │   └── index.ts      # Tipos TypeScript
│   │   ├── styles/
│   │   │   └── globals.css   # Tailwind + custom CSS
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
├── backend/                    # FastAPI
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # FastAPI app entry
│   │   ├── config.py         # Configurações (pydantic settings)
│   │   ├── database.py       # SQLite connection + SQLModel metadata
│   │   ├── models.py         # Modelos SQLModel
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── captures.py   # Endpoints de captura
│   │   │   ├── procedures.py # CRUD procedures + steps
│   │   │   └── export.py     # Geração PDF/DOCX
│   │   └── services/
│   │       ├── __init__.py
│   │       ├── capture_service.py
│   │       ├── pdf_service.py
│   │       └── docx_service.py
│   ├── templates/
│   │   └── procedure_pdf.html # Template WeasyPrint (Jinja2)
│   ├── scripts/
│   │   └── test_capture.py   # Teste de captura
│   ├── requirements.txt
│   └── .env
├── SPEC.md
├── PRD.md
└── README.md
```

---

## 6. Componentes Frontend

### 6.1 CaptureZone
Captura screenshots e permite anotações simples.

**Props:**
```typescript
interface CaptureZoneProps {
  onCapture: (imageData: string) => void;
  mode: 'region' | 'fullscreen' | 'window';
  onAnnotation?: (annotation: Annotation) => void;
}
```

**Funcionalidades:**
- Preview da captura em tempo real
- Toolbar de anotação: seta, retângulo, elipse, texto
- Cores: vermelho, amarelo, azul, branco
- Undo/redo de anotações

### 6.2 StepEditor
Editor de texto + imagem de cada step.

**Props:**
```typescript
interface StepEditorProps {
  step: Step;
  capture: Capture | null;
  onUpdate: (step: Step) => void;
  onAddImage: (captureId: number) => void;
}
```

**Funcionalidades:**
- Editor markdown com preview
- Thumbnail da captura (se houver)
- Arrasta para reordenar steps
- Botão de deletar step

### 6.3 ProcedureList
Dashboard com todos os procedimentos.

**Funcionalidades:**
- Lista cards com título, data, status, tags
- Filtro por status (draft/publicado)
- Busca por título/conteúdo
- Botão novo procedimento
- Botão duplicar

### 6.4 ExportPanel
Painel de exportação com preview.

**Props:**
```typescript
interface ExportPanelProps {
  procedure: Procedure;
  steps: Step[];
  captures: Capture[];
  onExport: (format: 'pdf' | 'docx' | 'video' | 'html') => void;
}
```

**Funcionalidades:**
- Preview em tempo real (miniaturas)
- Toggle entre formatos de exportação
- Botão "Exportar" com loading state
- Download direto do arquivo gerado

### 6.5 TemplateSelector
Modal para selecionar template ao criar procedure.

**Props:**
```typescript
interface TemplateSelectorProps {
  onSelect: (template: TemplateType) => void;
  onClose: () => void;
}
```

**Templates disponíveis:**
| Template | Estrutura |
|----------|-----------|
| `blank` | Procedure vazio |
| `installation` | Introdução → Pré-requisitos → Instalação → Verificação |
| `troubleshooting` | Problema → Diagnóstico → Solução → Validação |
| `tutorial` | Objetivo → Pré-requisitos → Steps → Conclusão |
| `bug_report` | Descrição → Passos para reproduzir → Resultado esperado/real → Screenshots |

---

## 7. API Endpoints

### 7.1 Capturas
```
POST   /api/captures/screenshot
  Body: { "mode": "fullscreen|region|window", "region": {x,y,w,h}? }
  Response: { "id": int, "filename": str, "thumbnail": str }

POST   /api/captures/upload
  Body: multipart/form-data (file)
  Response: { "id": int, "filename": str }

GET    /api/captures/{id}
  Response: Capture object

GET    /api/captures
  Query: ?procedure_id=int&limit=int&offset=int
  Response: { "items": Capture[], "total": int }
```

### 7.2 Procedimentos
```
GET    /api/procedures
  Query: ?status=str&search=str&limit=int&offset=int
  Response: { "items": Procedure[], "total": int }

POST   /api/procedures
  Body: { "title": str, "description": str?, "template": str? }
  Response: Procedure

GET    /api/procedures/{id}
  Response: Procedure + steps + captures

PUT    /api/procedures/{id}
  Body: Partial<Procedure>
  Response: Procedure

DELETE /api/procedures/{id}
  Response: { "success": true }
```

### 7.3 Steps
```
POST   /api/procedures/{id}/steps
  Body: { "title": str, "content": str?, "capture_id": int? }
  Response: Step

PUT    /api/procedures/{id}/steps/{sid}
  Body: Partial<Step>
  Response: Step

DELETE /api/procedures/{id}/steps/{sid}
  Response: { "success": true }

POST   /api/procedures/{id}/steps/reorder
  Body: { "order": [int, int, ...] }  # array of step IDs in new order
  Response: { "success": true }
```

### 7.4 Exportação
```
POST   /api/export/pdf/{procedure_id}
  Response: File (application/pdf) stream

POST   /api/export/docx/{procedure_id}
  Response: File (application/vnd.openxmlformats-officedocument.wordprocessingml.document) stream

GET    /api/templates
  Response: { "templates": Template[] }
```

---

## 8. Template PDF (WeasyPrint)

O PDF usa HTML/CSS com Jinja2 para renderização.

**Estrutura do template:**
```html
<!-- Header: logo + título do procedure -->
<!-- Footer: página X de Y + data -->
<!-- Body: steps numerados com imagem + markdown renderizado -->
<!-- Table of contents: gerado automaticamente se > 3 steps -->
```

**Estilos:**
- Font: Inter (Google Fonts) ou system-ui fallback
- Cores: bg #0f0f0f (dark), text #e4e4e7, accent #3b82f6
- Imagens: max-width 100%, border-radius 8px
- Código: bg #1a1a1a, padding 16px, border-radius 4px

---

## 9. Comandos de Execução

### Desenvolvimento Local
```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Frontend
cd frontend
npm install
npm run dev
```

### VPS (Tailscale)
```bash
# Backend
cd ~/procedure-forge/backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 &

# Frontend  
cd ~/procedure-forge/frontend
npm run build
npx serve -s dist -l 5173 &
```

---

## 10. Testes

### Captura de tela (backend)
```bash
cd backend
python scripts/test_capture.py
```

### API (backend)
```bash
curl -X POST http://localhost:8000/api/captures/screenshot \
  -H "Content-Type: application/json" \
  -d '{"mode": "fullscreen"}'
```

---

## 11. Checklist de Implementação

### Backend
- [ ] Configuração inicial (FastAPI + SQLModel + SQLite)
- [ ] Modelos de dados (Procedure, Step, Capture)
- [ ] CRUD Procedures + Steps
- [ ] Endpoint de captura de tela (mss)
- [ ] Geração PDF (WeasyPrint)
- [ ] Geração DOCX (python-docx)
- [ ] Upload de imagens
- [ ] CORS configurado

### Frontend
- [ ] Setup Vite + React + TypeScript + Tailwind
- [ ] Store Zustand (procedureStore)
- [ ] Cliente API com fetch
- [ ] Página Dashboard (ProcedureList)
- [ ] Página Editor (StepEditor + CaptureZone)
- [ ] Componente ExportPanel
- [ ] Modal TemplateSelector
- [ ] Rotas React Router

### Integração
- [ ] Frontend conecta no backend (CORS)
- [ ] Captura de tela funciona end-to-end
- [ ] Exportação PDF/DOCX funcional
- [ ] Dark mode em todos os componentes