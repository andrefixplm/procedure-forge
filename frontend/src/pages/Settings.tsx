import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Info } from '@phosphor-icons/react'
import Button from '../components/ui/Button'

export default function Settings() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-base font-bold text-zinc-100">Configurações</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <Info size={20} className="text-brand-400" />
            <h2 className="text-sm font-semibold text-zinc-100">Sobre o ProcedureForge</h2>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <dt className="text-zinc-500">Versão</dt>
              <dd className="text-zinc-300 font-mono">1.0.0</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <dt className="text-zinc-500">Backend</dt>
              <dd className="text-zinc-300">FastAPI + SQLite</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <dt className="text-zinc-500">API URL</dt>
              <dd className="text-zinc-300 font-mono">http://localhost:8000</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-zinc-500">Modo</dt>
              <dd className="text-zinc-300">Dark (padrão)</dd>
            </div>
          </dl>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-semibold text-zinc-100 mb-4">Atalhos de Teclado</h2>
          <div className="space-y-2 text-sm">
            {[
              ['Ctrl+V', 'Colar imagem da área de transferência'],
              ['Escape', 'Fechar modal'],
              ['Enter', 'Confirmar ação'],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                <span className="text-zinc-500">{desc}</span>
                <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs font-mono text-zinc-300">
                  {key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-start">
          <Button variant="secondary" onClick={() => navigate('/')}>
            <ArrowLeft size={14} />
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    </div>
  )
}
