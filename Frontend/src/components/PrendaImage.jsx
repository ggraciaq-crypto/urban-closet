import { useState } from 'react'
import { resolveApiAssetUrl } from '../services/api'

function PrendaImage({
  src,
  alt,
  label,
  className = '',
  placeholderClassName = '',
}) {
  const [hasError, setHasError] = useState(false)

  const cleanSrc = resolveApiAssetUrl(src?.trim())
  const showImage = cleanSrc && !hasError

  if (showImage) {
    return (
      <img
        className={className}
        src={cleanSrc}
        alt={alt}
        onError={() => setHasError(true)}
      />
    )
  }

  return (
    <div className={`${className} ${placeholderClassName}`.trim()}>
      {label || 'Sin imagen'}
    </div>
  )
}

export default PrendaImage