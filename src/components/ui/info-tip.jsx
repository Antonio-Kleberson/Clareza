// src/components/ui/info-tip.jsx
import React from "react"
import { Info, X } from "lucide-react"
import { createPortal } from "react-dom"

const canUseDOM = typeof window !== "undefined" && typeof document !== "undefined"

const useIsMobile = () => {
  const [isMobile, set] = React.useState(() =>
    canUseDOM ? window.matchMedia("(max-width: 639px)").matches : false
  )
  React.useEffect(() => {
    if (!canUseDOM) return
    const mq = window.matchMedia("(max-width: 639px)")
    const onChange = () => set(mq.matches)
    mq.addEventListener ? mq.addEventListener("change", onChange)
                        : mq.addListener?.(onChange)
    return () => mq.removeEventListener ? mq.removeEventListener("change", onChange)
                                        : mq.removeListener?.(onChange)
  }, [])
  return isMobile
}

function useOutsideAndEsc(ref, btnRef, onClose) {
  React.useEffect(() => {
    if (!canUseDOM) return
    const onKey = (e) => e.key === "Escape" && onClose()
    const onClick = (e) => {
      if (!ref.current) return
      // ignora clique no botão que abre
      if (btnRef.current && btnRef.current.contains(e.target)) return
      if (!ref.current.contains(e.target)) onClose()
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onClick)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onClick)
    }
  }, [onClose, ref, btnRef])
}

export default function InfoTip({
  title = "Ajuda",
  children,
  side = "top",
  className = "",
  iconClassName = "",
}) {
  const isMobile = useIsMobile()
  const [open, setOpen] = React.useState(false)
  const btnRef = React.useRef(null)
  const popRef = React.useRef(null)

  const toggle = () => setOpen((v) => !v)
  const close = () => setOpen(false)

  // bloqueia scroll no mobile quando sheet aberto
  React.useEffect(() => {
    if (!isMobile) return
    if (open) {
      const prev = document.body.style.overflow
      document.body.style.overflow = "hidden"
      return () => { document.body.style.overflow = prev }
    }
  }, [open, isMobile])

  // --- Desktop: calcula posição segura
  const [style, setStyle] = React.useState({})
  React.useLayoutEffect(() => {
    if (!open || isMobile || !btnRef.current || !canUseDOM) return
    const r = btnRef.current.getBoundingClientRect()
    const gap = 8
    const w = 280
    let top = side === "bottom" ? r.bottom + gap : r.top - gap
    let left = r.right - w
    const vw = window.innerWidth
    const vh = window.innerHeight
    if (left + w > vw - 8) left = vw - w - 8
    if (left < 8) left = 8
    let place = side
    if (place === "top" && r.top < 160) {
      place = "bottom"
      top = r.bottom + gap
    }
    if (place === "bottom" && r.bottom + 160 > vh) {
      place = "top"
      top = r.top - gap
    }
    setStyle({ top, left, width: w, "--arrowSide": place === "bottom" ? "top" : "bottom" })
  }, [open, side, isMobile])

  useOutsideAndEsc(popRef, btnRef, close)

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => !isMobile && setOpen(true)}
      onMouseLeave={() => !isMobile && setOpen(false)}
    >
      <button
        ref={btnRef}
        type="button"
        aria-label={title}
        aria-expanded={open}
        onClick={toggle}
        className={`ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full
                    text-muted-foreground hover:text-foreground hover:bg-muted
                    focus:outline-none focus:ring-2 focus:ring-ring ${iconClassName}`}
      >
        <Info className="h-3.5 w-3.5" />
      </button>

      {/* Desktop Popover */}
      {!isMobile && open && canUseDOM &&
        createPortal(
          <div
            ref={popRef}
            role="tooltip"
            style={style}
            className="fixed z-[60] max-h-[60vh] overflow-auto rounded-lg border bg-popover p-3 text-xs
                       text-popover-foreground shadow-xl"
          >
            <span
              className="pointer-events-none absolute size-3 rotate-45 bg-popover shadow-sm"
              style={{
                [style["--arrowSide"] || "bottom"]: "-6px",
                right: 10,
                border: "1px solid hsl(var(--border))",
              }}
            />
            <div className="mb-1 font-medium text-foreground">{title}</div>
            <div className="leading-relaxed">{children}</div>
          </div>,
          document.body
        )
      }

      {/* Mobile Bottom Sheet */}
      {isMobile && open && canUseDOM &&
        createPortal(
          <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/40" onClick={close} />
            <div className="absolute inset-x-0 bottom-0 rounded-t-2xl border
                            bg-background text-foreground shadow-2xl">
              <div className="flex items-center justify-between px-4 pt-3 pb-2">
                <div className="h-1.5 w-10 rounded-full bg-muted mx-auto absolute left-1/2 -translate-x-1/2 top-1.5" />
                <h3 className="text-sm font-semibold">{title}</h3>
                <button
                  onClick={close}
                  className="p-2 rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring"
                  aria-label="Fechar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="px-4 pb-4 text-sm leading-relaxed max-h-[50vh] overflow-auto">
                {children}
              </div>
            </div>
          </div>,
          document.body
        )
      }
    </span>
  )
}
