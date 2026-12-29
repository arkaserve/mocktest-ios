/**
 * keepalive.js
 * Pings the question/test API every 10 minutes (through the Node server) so it stays warm.
 */
import { PYTHON_VIA_NODE } from './api.js'
const BACKEND = import.meta.env.VITE_ACCESS_API_URL ? PYTHON_VIA_NODE : ''

export function startKeepAlive() {
  if (!BACKEND) return  // local dev — not needed

  const ping = () => {
    fetch(`${BACKEND}/`)
      .catch(() => {})  // silent — just keeping warm
  }

  // Ping immediately on app load
  ping()

  // Then every 10 minutes
  setInterval(ping, 10 * 60 * 1000)
}
