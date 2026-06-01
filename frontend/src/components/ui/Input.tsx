import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-xs font-medium text-zinc-400">{label}</label>}
    <input
      ref={ref}
      className={`
        bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100
        placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-brand-500
        focus:border-transparent transition-colors
        ${error ? 'border-red-500 focus:ring-red-500' : ''}
        ${className}
      `}
      {...props}
    />
    {error && <span className="text-xs text-red-400">{error}</span>}
  </div>
))

Input.displayName = 'Input'
export default Input
