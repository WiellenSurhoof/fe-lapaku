import { SearchX, Inbox } from 'lucide-react'

export const EmptyState = ({ title = 'Tidak ada data', description, icon: Icon = Inbox }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-base font-medium text-gray-700">{title}</h3>
      {description && <p className="text-sm text-gray-400 mt-1 max-w-xs">{description}</p>}
    </div>
  )
}

export const NoResultsState = ({ query }) => (
  <EmptyState
    icon={SearchX}
    title="Tidak ada hasil"
    description={query ? `Tidak ditemukan hasil untuk "${query}"` : 'Coba ubah filter pencarian Anda'}
  />
)
