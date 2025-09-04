import React from 'react'
import { cn } from '@/lib/utils'

/**
 * Estado vazio padronizado (ícone + título + descrição + ação).
 *
 * Props:
 * - icon: JSX (opcional)
 * - title: string
 * - description: string
 * - action: JSX (botão/link)
 */
export default function EmptyState({ icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border p-6 text-center',
        'bg-card text-card-foreground',
        className
      )}
    >
      {icon ? <div className="mb-3 text-muted-foreground">{icon}</div> : null}
      {title ? <h3 className="text-base font-semibold">{title}</h3> : null}
      {description ? <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
