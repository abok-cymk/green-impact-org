

type TawkApi = {
  onLoad?: () => void
  onChatMinimized?: () => void
  hideWidget?: () => void
  showWidget?: () => void
  maximize?: () => void
}

declare global {
  interface Window {
    Tawk_API?: TawkApi
    Tawk_LoadStart?: Date
  }
}

let loading: Promise<void> | undefined

export function loadTawk(): Promise<void> {
  const property = import.meta.env.VITE_TAWK_PROPERTY_ID
  const widget = import.meta.env.VITE_TAWK_WIDGET_ID
  if (!property || !widget) return Promise.reject(new Error("Live chat is unavailable."))
  if (loading) return loading
  loading = new Promise<void>((resolve, reject) => {
    window.Tawk_API = window.Tawk_API ?? {}
    window.Tawk_LoadStart = new Date()
    window.Tawk_API.onLoad = () => {
      window.Tawk_API?.hideWidget?.()
      resolve()
    }
    window.Tawk_API.onChatMinimized = () => window.Tawk_API?.hideWidget?.()
    const script = document.createElement("script")
    script.async = true
    script.src = `https://embed.tawk.to/${encodeURIComponent(property)}/${encodeURIComponent(widget)}`
    script.charset = "UTF-8"
    script.crossOrigin = "anonymous"
    script.onerror = () => {
      script.remove()
      loading = undefined
      reject(new Error("Live chat could not be loaded."))
    }
    document.head.appendChild(script)
  })
  return loading
}

export async function openHumanChat() {
  await loadTawk()
  window.Tawk_API?.showWidget?.()
  window.Tawk_API?.maximize?.()
}


