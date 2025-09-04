// src/components/ui/theme-toggle.jsx
import React from "react"
import { Moon, Sun } from "lucide-react"

const STORAGE_KEY = "clareza_theme" // 'light' | 'dark' | 'system'

function applyTheme(theme) {
  const root = document.documentElement
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  root.classList.toggle("dark", isDark)
}

function getInitialTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "system"
  } catch {
    return "system"
  }
}

export default function ThemeToggle() {
  const [mode, setMode] = React.useState(getInitialTheme())

  // aplica tema ao montar e quando mode muda
  React.useEffect(() => {
    applyTheme(mode)
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch {}
  }, [mode])

  // acompanha mudança do sistema quando está em 'system'
  React.useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = () => mode === "system" && applyTheme("system")
    mq.addEventListener?.("change", handler)
    mq.addListener?.(handler) // fallback
    return () => {
      mq.removeEventListener?.("change", handler)
      mq.removeListener?.(handler)
    }
  }, [mode])

  const toggle = () => {
    // somente alterna entre light <-> dark; segurar ALT alterna 'system'
    if (window.event?.altKey) {
      setMode((m) => (m === "system" ? "light" : "system"))
    } else {
      setMode((m) => (m === "dark" ? "light" : "dark"))
    }
  }

  const isDark =
    mode === "dark" ||
    (mode === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  return (
    <button
      type="button"
      aria-label="Alternar tema"
      onClick={toggle}
      title={
        mode === "system"
          ? "Tema: Sistema (Alt+Clique para sair do sistema)"
          : `Tema: ${isDark ? "Escuro" : "Claro"} (Alt+Clique para modo Sistema)`
      }
      className="p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  )
}
