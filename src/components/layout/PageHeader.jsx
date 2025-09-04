import React from 'react'
import { cn } from '@/lib/utils'

/**
 * Header padrão de página (título + descrição + ações à direita)
 * - Empilha no mobile, lado a lado no desktop.
 */
export default function PageHeader({ title, description, className, children }) {
  return (
    <div className={cn('mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between', className)}>
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {/* actions */}
      {children ? <div className="flex shrink-0 flex-wrap gap-2">{children}</div> : null}
    </div>
  )
}
