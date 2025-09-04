// src/hooks/useConfirmExit.js
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Bloqueia navegação (sistema ou app) quando dirty=true.
 * - intercepta back/forward (spa) com confirmação
 * - intercepta refresh/fechar aba via beforeunload
 *
 * @param {boolean} dirty - há alterações não salvas?
 * @param {() => boolean} [confirmFn] - função que exibe o confirm e retorna boolean
 */
export function useConfirmExit(dirty, confirmFn) {
  const navigate = useNavigate()

  useEffect(() => {
    if (!dirty) return

    // bloquear reload/fechar aba
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    // bloquear back/forward do navegador (popstate)
    const handlePopState = (e) => {
      // Mostra confirmação; se cancelar, empurra de volta pra atual
      const ok = confirmFn ? confirmFn() : window.confirm('Você tem alterações não salvas. Deseja sair mesmo assim?')
      if (!ok) {
        // Cancela "voltar": empurra novamente o estado atual
        navigate(0) // força re-render no mesmo lugar
      }
    }
    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [dirty, confirmFn, navigate])
}
