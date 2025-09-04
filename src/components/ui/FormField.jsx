import React from 'react'
import { cn } from '@/lib/utils'
import InfoTip from '@/components/ui/info-tip'

/**
 * FormField padroniza label, ajuda (InfoTip), campo e erro.
 *
 * Props:
 * - label: string | JSX
 * - htmlFor: string
 * - hint: string | JSX  → renderiza InfoTip ao lado do label
 * - error: string
 * - className: string
 * - children: o input/select/textarea
 */
export default function FormField({ label, htmlFor, hint, error, className, children }) {
  return (
    <div className={cn('w-full', className)}>
      {label ? (
        <label htmlFor={htmlFor} className="mb-1 flex items-center gap-2 text-sm font-medium">
          <span>{label}</span>
          {hint ? <InfoTip>{hint}</InfoTip> : null}
        </label>
      ) : null}

      {children}

      {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
