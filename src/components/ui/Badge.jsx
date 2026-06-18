const variants = {
  green: 'bg-green-100 text-green-700 border-green-200',
  red: 'bg-red-100 text-red-700 border-red-200',
  yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  gray: 'bg-gray-100 text-gray-600 border-gray-200',
}

export const Badge = ({ children, variant = 'gray', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

export const StatusBadge = ({ status }) => {
  const map = {
    kosong: { label: 'Kosong', variant: 'green' },
    ditempati: { label: 'Ditempati', variant: 'red' },
    aktif: { label: 'Aktif', variant: 'green' },
    nonaktif: { label: 'Nonaktif', variant: 'red' },
    lunas: { label: 'Lunas', variant: 'green' },
    menunggak: { label: 'Menunggak', variant: 'red' },
    admin: { label: 'Admin', variant: 'blue' },
    staff: { label: 'Staff', variant: 'yellow' },
    merchant: { label: 'Pedagang', variant: 'gray' },
  }
  const cfg = map[status] || { label: status, variant: 'gray' }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}
