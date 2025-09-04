import React from 'react'

/**
 * Logo do Clareza (SVG leve).
 * Props:
 *  - className: classes tailwind para tamanho/cor
 *  - withText: exibe "Clareza" ao lado (opcional)
 */
export default function Logo({ className = 'h-6 w-6', withText = false }) {
  return (
    <div className="flex items-center gap-2">
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        aria-label="Clareza"
      >
        {/* Barras (verde) */}
        <rect x="8" y="36" width="10" height="20" rx="2" fill="#1FC765" />
        <rect x="24" y="28" width="10" height="28" rx="2" fill="#1FC765" />
        <rect x="40" y="20" width="10" height="36" rx="2" fill="#1FC765" />
        {/* Tique (azul) */}
        <path
          d="M18 30 L28 40 L48 16"
          stroke="#0F2E54"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>

      {withText && (
        <span className="font-semibold text-lg" style={{ color: '#0F2E54' }}>
          Clareza
        </span>
      )}
    </div>
  )
}
