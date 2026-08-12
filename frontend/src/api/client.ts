export async function request<T>(path: string): Promise<T> {
  const res = await fetch(path)

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(
      (body as { error?: string } | null)?.error ??
        `Request failed: ${res.status} ${res.statusText}`,
    )
  }

  return res.json() as Promise<T>
}
