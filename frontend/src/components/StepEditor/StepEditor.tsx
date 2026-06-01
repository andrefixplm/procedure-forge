import { useState, useCallback } from 'react'
import MDEditor from '@uiw/react-md-editor'
import { motion } from 'framer-motion'
import {
  DotsSixVertical, Trash, Image, X, CaretUp, CaretDown
} from '@phosphor-icons/react'
import { useProcedureStore } from '../../stores/procedureStore'
import type { Step, Capture } from '../../types'
import { api } from '../../lib/api'

interface Props {
  step: Step
  index: number
  capture: Capture | null
  procedureId: number
  totalSteps: number
  onMoveUp: () => void
  onMoveDown: () => void
  onDelete: () => void
  onAssignCapture: (stepId: number) => void
}

export default function StepEditor({
  step,
  index,
  capture,
  procedureId,
  totalSteps,
  onMoveUp,
  onMoveDown,
  onDelete,
  onAssignCapture,
}: Props) {
  const { updateStep } = useProcedureStore()
  const [title, setTitle] = useState(step.title)
  const [content, setContent] = useState(step.content)
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState(true)

  const save = useCallback(async (field: 'title' | 'content', value: string) => {
    setSaving(true)
    try {
      await updateStep(procedureId, step.id, { [field]: value })
    } finally {
      setSaving(false)
    }
  }, [procedureId, step.id, updateStep])

  const removeCapture = async () => {
    await updateStep(procedureId, step.id, { capture_id: null })
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="card overflow-hidden"
    >
      {/* Step header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
        <div className="cursor-grab text-zinc-700 hover:text-zinc-500">
          <DotsSixVertical size={18} />
        </div>
        <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-white">{index + 1}</span>
        </div>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={() => save('title', title)}
          placeholder={`Step ${index + 1}`}
          className="flex-1 bg-transparent text-sm font-semibold text-zinc-100 focus:outline-none
                     placeholder:text-zinc-600"
        />
        <div className="flex items-center gap-1">
          {saving && (
            <span className="text-xs text-zinc-600">Salvando…</span>
          )}
          <button
            onClick={onMoveUp}
            disabled={index === 0}
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-600 hover:text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <CaretUp size={14} />
          </button>
          <button
            onClick={onMoveDown}
            disabled={index === totalSteps - 1}
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-600 hover:text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <CaretDown size={14} />
          </button>
          <button
            onClick={() => setExpanded(e => !e)}
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-600 hover:text-zinc-400 transition-colors"
          >
            <motion.div animate={{ rotate: expanded ? 0 : 180 }}>
              <CaretUp size={14} />
            </motion.div>
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded hover:bg-red-900/30 text-zinc-600 hover:text-red-400 transition-colors"
          >
            <Trash size={14} />
          </button>
        </div>
      </div>

      {/* Step body */}
      {expanded && (
        <div className="p-4 space-y-4" data-color-mode="dark">
          <MDEditor
            value={content}
            onChange={v => setContent(v ?? '')}
            onBlur={() => save('content', content)}
            height={200}
            preview="edit"
            hideToolbar={false}
          />

          {/* Image attachment */}
          <div>
            {capture ? (
              <div className="relative group inline-block">
                <img
                  src={api.captures.thumbnailUrl(capture)}
                  alt="Step screenshot"
                  className="rounded-lg border border-zinc-800 max-h-40 object-contain"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
                <button
                  onClick={removeCapture}
                  className="absolute top-2 right-2 p-1 bg-zinc-900 rounded-full border border-zinc-700
                             opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-900/50"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onAssignCapture(step.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-zinc-700
                           text-xs text-zinc-600 hover:border-zinc-500 hover:text-zinc-400 transition-colors"
              >
                <Image size={14} />
                Associar imagem
              </button>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}
