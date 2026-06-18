import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { PageLoader } from '../ui/LoadingSpinner'
import { EmptyState } from '../ui/EmptyState'

export const DataTable = ({
  columns,
  data,
  loading,
  sortBy,
  order,
  onSort,
  emptyMessage = 'Tidak ada data',
}) => {
  const handleSort = (key) => {
    if (!onSort || !key) return
    if (sortBy === key) {
      onSort(key, order === 'ASC' ? 'DESC' : 'ASC')
    } else {
      onSort(key, 'ASC')
    }
  }

  const SortIcon = ({ col }) => {
    if (!col.sortKey) return null
    if (sortBy !== col.sortKey)
      return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-300" />
    return order === 'ASC' ? (
      <ChevronUp className="w-3.5 h-3.5 text-green-600" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-green-600" />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col.sortKey)}
                className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap ${
                  col.sortKey ? 'cursor-pointer hover:text-gray-700 select-none' : ''
                } ${col.className || ''}`}
              >
                <div className="flex items-center gap-1">
                  {col.label}
                  <SortIcon col={col} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="py-12">
                <div className="flex justify-center">
                  <PageLoader />
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <EmptyState title={emptyMessage} />
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr
                key={row.id || rowIdx}
                className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 text-gray-700 ${col.className || ''}`}>
                    {col.render ? col.render(row) : row[col.key] ?? '-'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
