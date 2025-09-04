// src/components/ui/DataTable.jsx  (exemplo de estrutura segura)
export default function DataTable({
  columns = [],
  data = [],
  rowKey = (row, i) => row?.id ?? i,
  mobileRender,
  // ...outros props
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={col.key ?? col.header ?? i} className={col.className}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rIndex) => {
            const rk = rowKey(row, rIndex)
            return (
              <tr key={rk}>
                {columns.map((col, cIndex) => (
                  <td key={col.key ?? cIndex} className={col.className}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>

      {/* mobile */}
      {mobileRender && (
        <div className="md:hidden space-y-3">
          {data.map((row, rIndex) => {
            const rk = rowKey(row, rIndex)
            return (
              <div key={rk} className="rounded-md border p-3">
                {mobileRender(row)}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

