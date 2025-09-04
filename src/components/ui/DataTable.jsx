import React from 'react'
import EmptyState from '../layout/EmptyState'
import { cn } from '@/lib/utils'

/**
 * Tabela responsiva padronizada com fallback para cards no mobile.
 *
 * Props:
 * - columns: [{ key, header, className?, render?: (row) => JSX }]
 * - data: array de objetos
 * - empty: { icon?, title, description, action? }
 * - mobileRender?: (row) => JSX  // renderiza card no mobile
 * - rowKey?: (row, index) => string
 */
export default function DataTable({
  columns = [],
  data = [],
  empty,
  mobileRender,
  rowKey = (row, i) => row.id || String(i),
  className,
}) {
  if (!data?.length) {
    return (
      <EmptyState
        icon={empty?.icon}
        title={empty?.title || 'Nada por aqui ainda'}
        description={empty?.description || 'Sem registros para exibir.'}
        action={empty?.action}
        className="bg-background"
      />
    )
  }

  return (
    <div className={cn('w-full', className)}>
      {/* Tabela (≥ md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={cn('py-2 pr-3', c.className)}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={rowKey(row, i)} className="border-t">
                {columns.map((c) => (
                  <td key={c.key} className={cn('py-2 pr-3 align-top', c.className)}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards (mobile) */}
      <div className="grid gap-3 md:hidden">
        {data.map((row, i) => (
          <div key={rowKey(row, i)} className="rounded-md border p-3">
            {mobileRender ? (
              mobileRender(row)
            ) : (
              <div className="text-sm">
                {columns.map((c) => (
                  <div key={c.key} className="grid grid-cols-3 gap-2 py-1">
                    <div className="col-span-1 text-muted-foreground">{c.header}</div>
                    <div className="col-span-2">
                      {c.render ? c.render(row) : row[c.key]}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
