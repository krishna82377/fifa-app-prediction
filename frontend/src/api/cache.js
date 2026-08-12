const cache = new Map()

/**
 * @template T
 * @param {string} key
 * @param {() => Promise<T>} loader
 * @returns {Promise<T>}
 */
export function cached(key, loader) {
  if (cache.has(key)) return Promise.resolve(cache.get(key))
  return loader().then((result) => {
    cache.set(key, result)
    return result
  })
}
