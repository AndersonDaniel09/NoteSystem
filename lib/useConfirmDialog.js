import { useEffect, useRef, useState } from 'react'
import { FaExclamationTriangle } from 'react-icons/fa'

const initialDialog = {
  open: false,
  title: '',
  message: '',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  tone: 'danger'
}

export default function useConfirmDialog() {
  const [dialog, setDialog] = useState(initialDialog)
  const resolverRef = useRef(null)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && dialog.open) {
        closeDialog(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dialog.open])

  function closeDialog(result) {
    if (resolverRef.current) {
      resolverRef.current(result)
      resolverRef.current = null
    }
    setDialog(initialDialog)
  }

  function confirmAction(options) {
    return new Promise((resolve) => {
      resolverRef.current = resolve
      setDialog({
        open: true,
        title: options?.title || 'Confirmar accion',
        message: options?.message || 'Deseas continuar?',
        confirmText: options?.confirmText || 'Confirmar',
        cancelText: options?.cancelText || 'Cancelar',
        tone: options?.tone || 'danger'
      })
    })
  }

  const confirmButtonClass = dialog.tone === 'danger'
    ? 'bg-red-600 hover:bg-red-700'
    : 'bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 hover:from-sky-600 hover:via-blue-600 hover:to-indigo-700 shadow-blue-200/80'

  const accentClass = dialog.tone === 'danger'
    ? 'from-red-50 via-white to-rose-50 text-red-600 border-red-200'
    : 'from-blue-50 via-white to-indigo-50 text-blue-600 border-blue-200'

  const chipClass = dialog.tone === 'danger'
    ? 'bg-red-100 text-red-700 border-red-200'
    : 'bg-blue-100 text-blue-700 border-blue-200'

  const confirmDialog = dialog.open ? (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 backdrop-blur-md p-4">
      <button
        type="button"
        aria-label="Cerrar confirmacion"
        onClick={() => closeDialog(false)}
        className="absolute inset-0 cursor-default"
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.28)]">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-slate-50 via-white to-slate-50" />
        <div className="relative p-6 md:p-7">
          <div className="flex items-start gap-4">
            <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br shadow-lg ${accentClass}`}>
              <FaExclamationTriangle size={24} />
            </div>
            <div className="flex-1 pt-1">
              <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${chipClass}`}>
                Confirmacion
              </span>
              <h3 className="mt-3 text-xl font-extrabold tracking-tight text-slate-800">{dialog.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{dialog.message}</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs leading-5 text-slate-500">
            Verifica esta accion antes de continuar. Algunos cambios no se pueden deshacer.
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => closeDialog(false)}
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              {dialog.cancelText}
            </button>
            <button
              type="button"
              onClick={() => closeDialog(true)}
              className={`rounded-2xl px-5 py-3 text-sm font-semibold text-white transition ${confirmButtonClass}`}
            >
              {dialog.confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null

  return { confirmAction, confirmDialog }
}