import React from 'react'
import Button from '@/components/ui/button'

/**
 * Diálogo simples de confirmação (sem dependências).
 *
 * Props:
 * - open, onOpenChange
 * - title, description
 * - confirmText, cancelText
 * - onConfirm
 */
export default function ConfirmDialog({
  open,
  onOpenChange,
  title = 'Confirmar ação',
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
}) {
  if (!open) return null
  const close = () => onOpenChange?.(false)

  const handleConfirm = () => {
    onConfirm?.()
    close()
  }

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-black/40" onClick={close} />
      <div className="absolute inset-x-4 top-[20vh] mx-auto max-w-md rounded-lg border bg-background p-4 shadow-xl">
        <h3 className="text-base font-semibold">{title}</h3>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>{cancelText}</Button>
          <Button variant="destructive" onClick={handleConfirm}>{confirmText}</Button>
        </div>
      </div>
    </div>
  )
}
