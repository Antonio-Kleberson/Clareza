// src/components/ui/toast-host.jsx
import React from 'react'
import {
  ToastProvider as RadixProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
} from '@/components/ui/toast' // <- usa seus primitives já estilizados

// Contexto para disparar toasts
const ToastCtx = React.createContext(null)

export function useToast() {
  const ctx = React.useContext(ToastCtx)
  if (!ctx) {
    // fallback seguro se o Provider não estiver montado
    return {
      toast: ({ title, description }) =>
        window.alert([title, description].filter(Boolean).join('\n')),
      dismiss: () => {},
    }
  }
  return ctx
}

// Host administra a fila e renderiza os toasts com os primitives
export function ToastHost({ children }) {
  const [toasts, setToasts] = React.useState([])

  const dismiss = React.useCallback((id) => {
    setToasts((ts) => ts.filter((t) => t.id !== id))
  }, [])

  const toast = React.useCallback(({ title, description, variant = 'default' }) => {
    const id = crypto.randomUUID()
    setToasts((ts) => [...ts, { id, title, description, variant }])
    return id
  }, [])

  return (
    <RadixProvider duration={4000} swipeDirection="right">
      <ToastCtx.Provider value={{ toast, dismiss }}>
        {children}

        {/* Renderiza a pilha de toasts */}
        <div aria-live="polite" aria-atomic="true">
          {toasts.map((t) => (
            <Toast key={t.id} variant={t.variant} onOpenChange={(open) => !open && dismiss(t.id)}>
              <div className="flex-1">
                {t.title ? <ToastTitle>{t.title}</ToastTitle> : null}
                {t.description ? <ToastDescription>{t.description}</ToastDescription> : null}
              </div>
              <ToastClose />
            </Toast>
          ))}
        </div>

        {/* Viewport responsivo já vem do seu toast.jsx */}
        <ToastViewport />
      </ToastCtx.Provider>
    </RadixProvider>
  )
}
