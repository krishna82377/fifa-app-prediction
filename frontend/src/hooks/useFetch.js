import { useCallback, useEffect, useRef, useState } from "react"

/**
 * @template T
 * @param {() => Promise<T>} fetcher
 * @param {readonly unknown[]} deps
 * @returns {{
 *   data: T | undefined,
 *   status: "loading" | "success" | "error",
 *   error: Error | null,
 *   reload: () => void,
 * }}
 */
export function useFetch(fetcher, deps) {
  const [data, setData] = useState(undefined)
  const [status, setStatus] = useState("loading")
  const [error, setError] = useState(null)
  const [nonce, setNonce] = useState(0)
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  useEffect(() => {
    let active = true
    setStatus("loading")
    setError(null)

    fetcherRef.current()
      .then((result) => {
        if (!active) return
        setData(result)
        setStatus("success")
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof Error ? err : new Error(String(err)))
        setStatus("error")
      })

    return () => {
      active = false
    }
  }, [...deps, nonce])

  const reload = useCallback(() => {
    setNonce((count) => count + 1)
  }, [])

  return { data, status, error, reload }
}
