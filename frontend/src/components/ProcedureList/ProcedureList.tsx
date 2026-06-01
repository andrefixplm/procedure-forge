import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, MagnifyingGlass, FileText, Trash, PencilSimple,
  BookOpen, Clock, Tag
} from '@phosphor-icons/react'
import toast from 'react-hot-toast'
import { useProcedureStore } from '../../stores/procedureStore'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Modal from '../ui/Modal'
import TemplateSelector from '../TemplateSelector/TemplateSelector'
import type { TemplateType } from '../../types'

export default function ProcedureList() {
  const navigate = useNavigate()
  const { procedures, total, loading, fetchProcedures, createProcedure, deleteProcedure } = useProcedureStore()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [showTemplate, setShowTemplate] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('blank')
  const [creating, setCreating] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)

  useEffect(() => {
    fetchProcedures({ status: statusFilter || undefined, search: search || undefined })
  }, [search, statusFilter])

  const handleCreate = async () => {
    if (!newTitle.trim()) return
    setCreating(true)
    try {
      const p = await createProcedure({ title: newTitle, description: newDesc, template: selectedTemplate })
      setShowNew(false)
      setNewTitle('')
      setNewDesc('')
      setSelectedTemplate('blank')
      toast.success('Procedimento criado!')
      navigate(`/editor/${p.id}`)
    } catch (e: unknown) {
      toast.error((e as Error).message)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteProcedure(deleteTarget)
      toast.success('Procedimento removido')
    } catch (e: unknown) {
      toast.error((e as Error).message)
    } finally {
      setDeleteTarget(null)
    }
  }

  const formatDate = (str: string) =>
    new Date(str).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <BookOpen size={18} weight="bold" className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-zinc-100">ProcedureForge</h1>
              <p className="text-xs text-zinc-500">{total} procedimentos</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate('/settings')} size="sm">
              Configurações
            </Button>
            <Button onClick={() => { setShowTemplate(true) }} icon={<Plus size={16} />}>
              Novo
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar procedimentos..."
              className="input w-full pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="input pr-8"
          >
            <option value="">Todos</option>
            <option value="draft">Rascunho</option>
            <option value="published">Publicado</option>
          </select>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-zinc-600">
            <svg className="animate-spin h-8 w-8" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : procedures.length === 0 ? (
          <div className="text-center py-24">
            <FileText size={48} className="text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-500 text-sm">Nenhum procedimento encontrado</p>
            <Button
              className="mt-4"
              onClick={() => setShowTemplate(true)}
              icon={<Plus size={16} />}
            >
              Criar primeiro procedimento
            </Button>
          </div>
        ) : (
          <div className="grid gap-3">
            <AnimatePresence mode="popLayout">
              {procedures.map(p => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="card p-4 flex items-center gap-4 group hover:border-zinc-700 transition-colors cursor-pointer"
                  onClick={() => navigate(`/editor/${p.id}`)}
                >
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0">
                    <FileText size={20} className="text-zinc-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-sm font-semibold text-zinc-100 truncate">{p.title}</h3>
                      <span className={`
                        text-xs px-2 py-0.5 rounded-full font-medium
                        ${p.status === 'published' ? 'bg-green-900/40 text-green-400' : 'bg-zinc-800 text-zinc-500'}
                      `}>
                        {p.status === 'published' ? 'Publicado' : 'Rascunho'}
                      </span>
                    </div>
                    {p.description && (
                      <p className="text-xs text-zinc-500 truncate">{p.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs text-zinc-600">
                        <Clock size={11} />
                        {formatDate(p.updated_at)}
                      </span>
                      <span className="text-xs text-zinc-700">v{p.version}</span>
                      {p.template !== 'blank' && (
                        <span className="flex items-center gap-1 text-xs text-zinc-600">
                          <Tag size={11} />
                          {p.template}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/editor/${p.id}`) }}
                      className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      <PencilSimple size={16} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteTarget(p.id) }}
                      className="p-2 rounded-lg hover:bg-red-900/30 text-zinc-500 hover:text-red-400 transition-colors"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Template selector */}
      <TemplateSelector
        open={showTemplate}
        onClose={() => setShowTemplate(false)}
        onSelect={(t) => {
          setSelectedTemplate(t)
          setShowTemplate(false)
          setShowNew(true)
        }}
      />

      {/* New procedure modal */}
      <Modal open={showNew} onClose={() => setShowNew(false)} title="Novo Procedimento">
        <div className="flex flex-col gap-4">
          <div className="p-3 bg-zinc-800 rounded-lg text-sm text-zinc-400">
            Template: <span className="text-zinc-200 font-medium">{selectedTemplate}</span>
          </div>
          <Input
            label="Título *"
            placeholder="Ex: Instalação do Node.js"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">Descrição</label>
            <textarea
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
              placeholder="Breve descrição do procedimento..."
              rows={3}
              className="input resize-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowNew(false)}>Cancelar</Button>
            <Button loading={creating} disabled={!newTitle.trim()} onClick={handleCreate}>
              Criar Procedimento
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirmar exclusão" size="sm">
        <p className="text-sm text-zinc-400 mb-5">Esta ação não pode ser desfeita.</p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="danger" onClick={handleDelete}>Excluir</Button>
        </div>
      </Modal>
    </div>
  )
}
