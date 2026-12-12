export function withBase(path = '') {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}

export function collectionPath(id: string) {
  return withBase(`collection/${id}/`)
}

export function plateNumber(index: number) {
  return String(index + 1).padStart(2, '0')
}
