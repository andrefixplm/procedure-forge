import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Camera, UploadSimple, Monitor, ArrowsIn, Spinner
} from '@phosphor-icons/react'
import toast from 'react-hot-toast'
import { useProcedureStore } from '../../stores/procedureStore'
import type { Capture } from '../../types'

interface Props {
  procedureId: number
  onCapture: (capture: Capture) => void
}

export default function CaptureZone({ procedureId, onCapture }: Props) {
  const { screenshotCapture, uploadCapture } = useProcedureStore()
  const [loading, setLoading] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const doCapture = async (mode: string) => {
    setLoading(mode)
    try {
      const capture = await screenshotCapture(mode, procedureId)
      toast.success('Screenshot capturado!')
      onCapture(capture)
    } catch (e: unknown) {
      toast.error('Falha ao capturar: ' + (e as Error).message)
    } finally {
      setLoading(null)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading('upload')
    try {
      const capture = await uploadCapture(file, procedureId)
      toast.success('Imagem importada!')
      onCapture(capture)
    } catch (e: unknown) {
      toast.error('Falha ao importar: ' + (e as Error).message)
    } finally {
      setLoading(null)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handlePaste = async (e: React.ClipboardEvent) => {
    const item = Array.from(e.clipboardData.items).find(i => i.type.startsWith('image/'))
    if (!item) return
    const file = item.getAsFile()
    if (!file) return
    setLoading('paste')
    try {
      const capture = await uploadCapture(file, procedureId)
      toast.success('Imagem colada!')
      onCapture(capture)
    } catch (e: unknown) {
      toast.error('Falha ao colar: ' + (e as Error).message)
    } finally {
      setLoading(null)
    }
  }

  const actions = [
    { id: 'fullscreen', icon: <Monitor size={18} />, label: 'Tela Toda' },
    { id: 'region', icon: <ArrowsIn size={18} />, label: 'Região' },
  ]

  return (
    <div
      className="card p-4"
      onPaste={handlePaste}
      tabIndex={0}
      style={{ outline: 'none' }}
    >
      <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
        <Camera size={14} />
        Captura
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {actions.map(a => (
          <motion.button
            key={a.id}
            whileTap={{ scale: 0.97 }}
            onClick={() => doCapture(a.id)}
            disabled={!!loading}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700
                       text-zinc-300 text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading === a.id ? <Spinner size={16} className="animate-spin" /> : a.icon}
            {a.label}
          </motion.button>
        ))}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => fileRef.current?.click()}
          disabled={!!loading}
          className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700
                     text-zinc-300 text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading === 'upload' ? <Spinner size={16} className="animate-spin" /> : <UploadSimple size={18} />}
          Importar
        </motion.button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleUpload}
        />
      </div>
      <p className="text-xs text-zinc-600 mt-3 text-center">Ctrl+V para colar da área de transferência</p>
    </div>
  )
}
