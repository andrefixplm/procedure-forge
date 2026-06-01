import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Plus, BookOpen, FloppyDisk, Eye, EyeSlash
} from '@phosphor-icons/react'
import toast from 'react-hot-toast'
import { useProcedureStore } from '../stores/procedureStore'
import StepEditor from '../components/StepEditor/StepEditor'
import CaptureZone from '../components/CaptureZone/CaptureZone'
import ExportPanel from '../components/ExportPanel/ExportPanel'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import type { Capture } from '../types'
import { api } from '../lib/api'

export default function Editor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    activeProcedure, steps, captures, loading, error,
    fetchProcedure, updateProcedure, addStep, updateStep, deleteStep, reorderSteps, fetchCaptures,
  } = useProcedureStore()

  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [savingMeta, setSavingMeta] = useState(false)
  const [showCaptures, setShowCaptures] = useState(false)
  const [assignTarget, setAssignTarget] = useState<number | null>(null)

  useEffect(() => {
    if (id) {
      fetchProcedure(Number(id))
      fetchCaptures(Number(id))
    }
  }, [id])

  useEffect(() => {
    if (activeProcedure) {
      setTitle(activeProcedure.title)
      setDesc(activeProcedure.description)
    }
  }, [activeProcedure])

  const saveMeta = async () => {
    if (!activeProcedure) return
    setSavingMeta(true)
    try {
      await updateProcedure(activeProcedure.id, { title, description: desc })
      toast.success('Salvo!')
    } catch {
      toast.error('Erro ao salvar')
    } finally {
      setSavingMeta(false)
    }
  }

  const handleAddStep = async () => {
    if (!activeProcedure) return
    await addStep(activeProcedure.id, { title: '', content: '' })
  }

  const handleDeleteStep = async (stepId: number) => {
    if (!activeProcedure) return
    await deleteStep(activeProcedure.id, stepId)
    toast.success('Step removido')
  }

  const handleMoveStep = async (idx: number, dir: 'up' | 'down') => {
    if (!activeProcedure) return
    const newSteps = [...steps]
    const target = dir === 'up' ? idx - 1 : idx + 1
    ;[newSteps[idx], newSteps[target]] = [newSteps[target], newSteps[idx]]
    await reorderSteps(activeProcedure.id, newSteps.map(s => s.id))
  }

  const handleAssignCapture = async (captureId: number) => {
    if (!activeProcedure || assignTarget === null) return
    await updateStep(activeProcedure.id, assignTarget, { capture_id: captureId })
    setAssignTarget(null)
    setShowCaptures(false)
    toast.success('Imagem associada ao step!')
  }

  const toggleStatus = async () => {
    if (!activeProcedure) return
    const next = activeProcedure.status === 'draft' ? 'published' : 'draft'
    await updateProcedure(activeProcedure.id, { status: next })
    toast.success(next === 'published' ? 'Publicado!' : 'Voltou para rascunho')
  }

  const getCaptureForStep = (captureId: number | null): Capture | null =>
    captures.find(c => c.id === captureId) ?? null

  if (loading && !activeProcedure) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <svg className="animate-spin h-10 w-10 text-zinc-600" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    )
  }

  if (error || !activeProcedure) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">
        <div className="text-center">
          <p className="mb-4">{error || 'Procedimento não encontrado'}</p>
          <Button onClick={() => navigate('/')}>Voltar</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Top bar */}
      <div className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <BookOpen size={16} className="text-zinc-600 flex-shrink-0" />
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              onBlur={saveMeta}
              className="bg-transparent text-sm font-semibold text-zinc-100 focus:outline-none flex-1 truncate"
              placeholder="Título do procedimento"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className={`
              text-xs px-2 py-1 rounded-full font-medium
              ${activeProcedure.status === 'published' ? 'bg-green-900/40 text-green-400' : 'bg-zinc-800 text-zinc-500'}
            `}>
              {activeProcedure.status === 'published' ? 'Publicado' : 'Rascunho'}
            </span>
            <Button variant="secondary" size="sm" onClick={toggleStatus}>
              {activeProcedure.status === 'published' ? <EyeSlash size={14} /> : <Eye size={14} />}
              {activeProcedure.status === 'published' ? 'Rascunho' : 'Publicar'}
            </Button>
            <Button size="sm" onClick={saveMeta} loading={savingMeta} icon={<FloppyDisk size={14} />}>
              Salvar
            </Button>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 grid grid-cols-[1fr_280px] gap-6">
        {/* Steps column */}
        <div className="space-y-4">
          {/* Description */}
          <div className="card p-4">
            <label className="text-xs font-medium text-zinc-500 block mb-2">Descrição</label>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              onBlur={saveMeta}
              rows={2}
              placeholder="Descreva o objetivo deste procedimento..."
              className="w-full bg-transparent text-sm text-zinc-300 focus:outline-none resize-none placeholder:text-zinc-600"
            />
          </div>

          {/* Steps */}
          <AnimatePresence mode="popLayout">
            {steps.map((step, idx) => (
              <StepEditor
                key={step.id}
                step={step}
                index={idx}
                capture={getCaptureForStep(step.capture_id)}
                procedureId={activeProcedure.id}
                totalSteps={steps.length}
                onMoveUp={() => handleMoveStep(idx, 'up')}
                onMoveDown={() => handleMoveStep(idx, 'down')}
                onDelete={() => handleDeleteStep(step.id)}
                onAssignCapture={(sid) => { setAssignTarget(sid); setShowCaptures(true) }}
              />
            ))}
          </AnimatePresence>

          <button
            onClick={handleAddStep}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed
                       border-zinc-800 hover:border-zinc-600 text-zinc-600 hover:text-zinc-400 text-sm
                       transition-colors"
          >
            <Plus size={16} />
            Adicionar Step
          </button>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <CaptureZone
            procedureId={activeProcedure.id}
            onCapture={() => {
              toast.success('Screenshot salvo — associe a um step!', { duration: 3000 })
            }}
          />

          <ExportPanel procedure={activeProcedure} />

          {/* Captures gallery */}
          {captures.length > 0 && (
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                Capturas ({captures.length})
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {captures.slice(0, 9).map(cap => (
                  <div
                    key={cap.id}
                    onClick={() => {
                      if (assignTarget !== null) handleAssignCapture(cap.id)
                    }}
                    className={`
                      rounded-lg overflow-hidden border cursor-pointer transition-all
                      ${assignTarget !== null ? 'border-brand-500 hover:scale-105' : 'border-zinc-800 hover:border-zinc-600'}
                    `}
                  >
                    <img
                      src={api.captures.thumbnailUrl(cap)}
                      alt="capture"
                      className="w-full h-16 object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  </div>
                ))}
              </div>
              {assignTarget !== null && (
                <p className="text-xs text-brand-400 mt-2 text-center animate-pulse">
                  Clique em uma imagem para associar ao step
                </p>
              )}
            </div>
          )}

          {/* Procedure metadata */}
          <div className="card p-4 space-y-2">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Info</h3>
            <div className="text-xs text-zinc-600 space-y-1.5">
              <div className="flex justify-between">
                <span>Template</span>
                <span className="text-zinc-400">{activeProcedure.template}</span>
              </div>
              <div className="flex justify-between">
                <span>Versão</span>
                <span className="text-zinc-400">v{activeProcedure.version}</span>
              </div>
              <div className="flex justify-between">
                <span>Steps</span>
                <span className="text-zinc-400">{steps.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Capturas</span>
                <span className="text-zinc-400">{captures.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Capture picker modal */}
      <Modal
        open={showCaptures && assignTarget !== null}
        onClose={() => { setShowCaptures(false); setAssignTarget(null) }}
        title="Selecionar Imagem"
        size="lg"
      >
        {captures.length === 0 ? (
          <p className="text-sm text-zinc-500 text-center py-8">Nenhuma captura disponível</p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {captures.map(cap => (
              <button
                key={cap.id}
                onClick={() => handleAssignCapture(cap.id)}
                className="rounded-lg overflow-hidden border border-zinc-800 hover:border-brand-500 transition-colors"
              >
                <img
                  src={api.captures.thumbnailUrl(cap)}
                  alt="capture"
                  className="w-full h-24 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="60"><rect width="100" height="60" fill="%2327272a"/><text x="50%" y="50%" fill="%2371717a" text-anchor="middle" dy=".3em" font-size="10">No image</text></svg>'
                  }}
                />
                <p className="text-xs text-zinc-500 p-1.5 truncate">
                  {new Date(cap.captured_at).toLocaleTimeString('pt-BR')}
                </p>
              </button>
            ))}
          </div>
        )}
      </Modal>
    </div>
  )
}
