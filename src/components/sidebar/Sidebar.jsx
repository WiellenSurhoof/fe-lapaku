import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  MapPin,
  Store,
  UserCheck,
  Grid3X3,
  CreditCard,
  FileWarning,
  User,
  Receipt,
  X,
  Leaf,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const adminStaffNav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/zones', icon: MapPin, label: 'Zona' },
  { to: '/stalls', icon: Grid3X3, label: 'Lapak' },
  { to: '/merchants', icon: Store, label: 'Pedagang' },
  { to: '/merchant-stalls', icon: UserCheck, label: 'Penempatan Lapak' },
  { to: '/payments', icon: CreditCard, label: 'Pembayaran' },
  { to: '/reports', icon: FileWarning, label: 'Laporan Tunggakan' },
]

const adminOnlyNav = [
  { to: '/users', icon: Users, label: 'Manajemen User' },
]

const merchantNav = [
  { to: '/profile', icon: User, label: 'Profil Saya' },
  { to: '/my-payments', icon: Receipt, label: 'Riwayat Pembayaran' },
]

export const Sidebar = ({ isOpen, mobileOpen, onMobileClose }) => {
  const { user, isAdmin } = useAuth()

  const navItems =
    user?.role === 'merchant'
      ? merchantNav
      : isAdmin
      ? [...adminStaffNav, ...adminOnlyNav]
      : adminStaffNav

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
      isActive
        ? 'bg-green-600 text-white shadow-sm'
        : 'text-gray-600 hover:bg-green-50 hover:text-green-700'
    }`

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-30 bg-white border-r border-gray-200 flex flex-col transition-all duration-300 hidden lg:flex ${
          isOpen ? 'w-64' : 'w-16'
        }`}
      >
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 py-5 border-b border-gray-100 ${!isOpen && 'justify-center'}`}>
          <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          {isOpen && (
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-none">Lapaku</h1>
              <p className="text-xs text-gray-400 mt-0.5">Market Management</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={linkClass}
              title={!isOpen ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        {isOpen && (
          <div className="p-3 border-t border-gray-100">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <div className="w-7 h-7 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-green-700">
                  {user?.nama?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.nama}</p>
                <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 z-30 bg-white border-r border-gray-200 flex flex-col lg:hidden transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-none">Lapaku</h1>
              <p className="text-xs text-gray-400 mt-0.5">Market Management</p>
            </div>
          </div>
          <button
            onClick={onMobileClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={linkClass}
              onClick={onMobileClose}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="w-7 h-7 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-xs font-semibold text-green-700">
                {user?.nama?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.nama}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
