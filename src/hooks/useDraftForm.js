// src/hooks/useDraftForm.js
import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '@/components/ui/toast-host'

/**
 * Hook para salvar/recuperar rascunho de formulário no localStorage com debounce.
 * - key: chave única no localStorage
 * - initialState: estado inicial do formulário (objeto)
 * - opts:
 *   - debounceMs (default 800)
 *   - throttleToastMs (default 3000): tempo mínimo entre toasts de "Rascunho salvo"
 */
export function useDraftForm(key, initialState, opts = {}) {
  const { debounceMs = 800, throttleToastMs = 3000 } = opts
  const { toast } = useToast()

  const [state, setState] = useState(initialState)
  const [loaded, setLoaded] = useState(false)
  const saveTimer = useRef(null)
  const lastToastAt = useRef(0)

  // Carrega o rascunho na montagem
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const parsed = JSON.parse(raw)
        setState((prev) => ({ ...prev, ...parsed }))
        setTimeout(() => {
          toast({ title: 'Rascunho restaurado', description: 'Continuando de onde você parou.' })
        }, 50)
      }
    } catch {}
    setLoaded(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  // Salva com debounce quando state muda (após carregar)
  useEffect(() => {
    if (!loaded) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(state))
        const now = Date.now()
        if (now - lastToastAt.current > throttleToastMs) {
          lastToastAt.current = now
          toast({ title: 'Rascunho salvo', description: 'Se você sair, voltará deste ponto.' })
        }
      } catch {}
    }, debounceMs)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, loaded, key])

  const update = useCallback((patch) => {
    setState((prev) => ({ ...prev, ...patch }))
  }, [])

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(key)
    } catch {}
  }, [key])

  return { state, setState: update, clear, loaded }
}
