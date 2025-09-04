// src/components/ui/toaster.jsx
import React from 'react'
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '@/components/ui/toast'
import { useToast } from '@/components/ui/use-toast'

// Mesma lista usada no toast.jsx para garantir que nada vaze
const BLOCKED_ROOT_KEYS = new Set(['dismiss', 'dismissible', 'variant'])

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map((t) => {
        const { id, title, description, action, variant, ...rest } = t

        // 🔒 filtra props que não devem ir para o Root
        const rootProps = { ...rest }
        BLOCKED_ROOT_KEYS.forEach((k) => {
          if (k in rootProps) delete rootProps[k]
        })

        return (
          <Toast key={id} variant={variant} {...rootProps}>
            <div className="grid gap-1">
              {title ? <ToastTitle>{title}</ToastTitle> : null}
              {description ? <ToastDescription>{description}</ToastDescription> : null}
            </div>
            {action /* se for um <ToastAction />, ótimo; senão, ignore ou adapte */}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
 