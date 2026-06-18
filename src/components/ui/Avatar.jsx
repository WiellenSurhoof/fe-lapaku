import { getImageUrl, getInitials } from '../../utils/formatters'

export const Avatar = ({ image, name, size = 'md' }) => {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl',
  }

  const url = getImageUrl(image)

  if (url) {
    return (
      <img
        src={url}
        alt={name || 'avatar'}
        className={`${sizes[size]} rounded-full object-cover border border-gray-200 flex-shrink-0`}
        onError={(e) => {
          e.target.style.display = 'none'
          e.target.nextSibling.style.display = 'flex'
        }}
      />
    )
  }

  return (
    <div
      className={`${sizes[size]} rounded-full bg-green-100 border border-green-200 flex items-center justify-center flex-shrink-0`}
    >
      <span className="font-semibold text-green-700">{getInitials(name)}</span>
    </div>
  )
}
