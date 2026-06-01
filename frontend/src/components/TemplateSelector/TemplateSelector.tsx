import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import type { Template, TemplateType } from '../../types'
import { api } from '../../lib/api'

interface Props {
  open: boolean
  onSelect: (template: TemplateType) => void
  onClose: () => void
}

const icons: Record<string, string> = {
  blank: '📄',
  installation: '⚙️',
  troubleshooting: '🔧',
  tutorial: '📚',
  bug_report: '🐛',
}

export default function TemplateSelector({ open, onSelect, onClose }: Props) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [selected, setSelected] = useState<TemplateType>('blank')

  useEffect(() => {
    api.export.templates().then(r => setTemplates(r.templates))
  }, [])

  return (
    <Modal open={open} onClose={onClose} title="Selecionar Template" size="lg">
      <p className="text-sm text-zinc-400 mb-5">
        Escolha um template para iniciar seu procedimento com a estrutura pré-definida.
      </p>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {templates.map(t => (
          <motion.button
            key={t.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelected(t.id)}
            className={`
              p-4 rounded-xl border text-left transition-all
              ${selected === t.id
                ? 'border-brand-500 bg-brand-500/10'
                : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-600 hover:bg-zinc-800/50'
              }
            `}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{icons[t.id] ?? '📄'}</span>
              <span className="text-sm font-semibold text-zinc-100">{t.name}</span>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">{t.description}</p>
            {t.steps > 0 && (
              <span className="mt-2 inline-block text-xs text-zinc-600">
                {t.steps} steps pré-definidos
              </span>
            )}
          </motion.button>
        ))}
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button onClick={() => onSelect(selected)}>Usar Template</Button>
      </div>
    </Modal>
  )
}
