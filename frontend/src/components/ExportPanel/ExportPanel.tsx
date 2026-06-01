import { useState } from 'react'
import { FilePdf, FileDoc, DownloadSimple, Spinner } from '@phosphor-icons/react'
import toast from 'react-hot-toast'
import { downloadExport } from '../../lib/api'
import type { Procedure } from '../../types'

interface Props {
  procedure: Procedure
}

const formats = [
  {
    id: 'pdf' as const,
    label: 'PDF',
    icon: <FilePdf size={20} className="text-red-400" />,
    description: 'Documento profissional com estilos',
  },
  {
    id: 'docx' as const,
    label: 'DOCX',
    icon: <FileDoc size={20} className="text-blue-400" />,
    description: 'Compatível com Microsoft Word',
  },
]

export default function ExportPanel({ procedure }: Props) {
  const [exporting, setExporting] = useState<string | null>(null)

  const handleExport = async (format: 'pdf' | 'docx') => {
    setExporting(format)
    try {
      await downloadExport(procedure.id, format, procedure.title)
      toast.success(`${format.toUpperCase()} gerado com sucesso!`)
    } catch (e: unknown) {
      toast.error('Falha ao exportar: ' + (e as Error).message)
    } finally {
      setExporting(null)
    }
  }

  return (
    <div className="card p-4">
      <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
        <DownloadSimple size={14} />
        Exportar
      </h3>
      <div className="space-y-2">
        {formats.map(f => (
          <button
            key={f.id}
            onClick={() => handleExport(f.id)}
            disabled={!!exporting}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-zinc-800 hover:bg-zinc-700
                       text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <div className="flex-shrink-0">
              {exporting === f.id
                ? <Spinner size={20} className="animate-spin text-zinc-500" />
                : f.icon
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-200">{f.label}</p>
              <p className="text-xs text-zinc-600">{f.description}</p>
            </div>
            <DownloadSimple size={14} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
          </button>
        ))}
      </div>
    </div>
  )
}
