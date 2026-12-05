// payments.js — subscription checkout through Cashfree ONLY, via the Cashfree payment server
// (arkaserve/cashfree-payments; VITE_PAYMENTS_API_URL, falls back to VITE_ACCESS_API_URL).
// Stripe was removed: the live Python API no longer has /payments/* routes.
// The payment server decides the price, records the transaction and activates the plan only after Cashfree
// reports the order PAID.
//   Website: the Cashfree SDK redirects to Cashfree and comes back to /?sub=cf&order_id=… (handleCheckoutReturn).
//   App:     checkout opens in a browser tab (UPI apps / bank OTP pages work there); when the tab is closed the
//            app asks the payment server whether the order was paid.
import { Browser } from '@capacitor/browser'
import { supabase, SERVER_MODE } from './supabase.js'
import { setServerUser } from './auth/serverAuth.js'

export const PAYMENT_PROVIDER = 'cashfree'
const IS_NATIVE = import.meta.env.VITE_IS_NATIVE === 'true'
// Cashfree runs on its own server (arkaserve/cashfree-payments); falls back to the main Node server address.
const PAY_API = (import.meta.env.VITE_PAYMENTS_API_URL || import.meta.env.VITE_ACCESS_API_URL || '').replace(/\/+$/, '')
const CASHFREE_SDK = 'https://sdk.cashfree.com/js/v3/cashfree.js'
const UNAVAILABLE = 'Payments are not available right now. Please try again later.'

async function payApi(path, body) {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  return fetch(PAY_API + path, {
    method: 'POST', signal: AbortSignal.timeout(20_000),
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  })
}

function loadCashfreeSdk() {
  if (window.Cashfree) return Promise.resolve(window.Cashfree)
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = CASHFREE_SDK; s.async = true
    const t = setTimeout(() => reject(new Error('Cashfree SDK timed out')), 10_000)
    s.onload = () => { clearTimeout(t); window.Cashfree ? resolve(window.Cashfree) : reject(new Error('Cashfree SDK missing')) }
    s.onerror = () => { clearTimeout(t); reject(new Error('Cashfree SDK failed to load')) }
    document.head.appendChild(s)
  })
}

/** POST /cashfree/order → { order_id, payment_session_id, mode }. Throws a message the student can understand. */
async function createOrder(planId) {
  if (!PAY_API) throw new Error(UNAVAILABLE)                     // no payment server configured in this build
  let res
  try { res = await payApi('/api/payments/cashfree/order', { plan: planId, client: IS_NATIVE ? 'app' : 'web' }) }
  catch { throw new Error(UNAVAILABLE) }                         // server unreachable / timed out
  if (res.status === 401) throw new Error('Please log in to subscribe.')
  if (res.status === 503) throw new Error(UNAVAILABLE)           // Cashfree not configured on the server
  if (!res.ok) {
    const j = await res.json().catch(() => ({}))
    throw new Error([400, 403].includes(res.status) && j.error ? j.error : 'Could not start the payment. Please try again.')
  }
  const order = await res.json().catch(() => null)
  if (!order?.payment_session_id || !order?.order_id) throw new Error('Could not start the payment. Please try again.')
  return order
}

/** Ask the payment server whether the order is paid (it activates the plan). → { ok, plan } | { cancelled } | { pending } */
async function verifyOrder(orderId) {
  try {
    const res = await payApi('/api/payments/cashfree/verify', { order_id: orderId })
    const j = await res.json().catch(() => ({}))
    if (res.ok && j.ok) {
      if (SERVER_MODE) setServerUser(j.user)
      else { try { await supabase.auth.refreshSession() } catch {} }   // pick up the new plan in user metadata
      return { ok: true, plan: j.plan }
    }
    if (res.ok && j.failed) return { ok: false, cancelled: true }      // not paid / expired — nothing charged
    return { ok: false, pending: true }
  } catch {
    return { ok: false, pending: true }        // the Cashfree webhook still activates the plan on the server
  }
}

/** App: open the checkout tab; resolves when the student closes it. */
async function payInBrowserTab(order) {
  const mode = order.mode === 'production' ? 'production' : 'sandbox'
  const url = `${PAY_API}/api/payments/cashfree/checkout?session=${encodeURIComponent(order.payment_session_id)}&mode=${mode}`
  let handle
  const closed = new Promise((resolve) => {
    Browser.addListener('browserFinished', () => resolve()).then((h) => { handle = h }).catch(() => resolve())
  })
  try { await Browser.open({ url, toolbarColor: '#F06535' }) }
  catch { try { handle?.remove() } catch {}; throw new Error('Could not open the payment page. Please try again.') }
  await closed
  try { handle?.remove() } catch {}
}

/**
 * startCheckout — Cashfree only.
 *   Website → redirects to Cashfree (returns null; the result is handled by handleCheckoutReturn on the way back).
 *   App     → returns { ok, plan } | { cancelled } | { pending } after the payment tab is closed.
 */
export async function startCheckout({ user, plan }) {
  if (!user?.id) throw new Error('Please log in to subscribe.')
  const planId = (plan || '').toLowerCase()
  const order = await createOrder(planId)
  if (IS_NATIVE) {
    await payInBrowserTab(order)
    return verifyOrder(order.order_id)
  }
  let Cashfree
  try { Cashfree = await loadCashfreeSdk() } catch { throw new Error('Could not open the payment page. Check your connection and try again.') }
  const result = await Cashfree({ mode: order.mode === 'production' ? 'production' : 'sandbox' })
    .checkout({ paymentSessionId: order.payment_session_id, redirectTarget: '_self' })   // leaves the site
  if (result?.error) throw new Error(result.error.message || 'Could not start the payment. Please try again.')
  return null
}

/**
 * handleCheckoutReturn — call once on app load (website). If the URL carries a Cashfree return
 * (`?sub=cf&order_id=…`), verify it on the payment server and clean the URL.
 * Returns { ok, plan } | { cancelled } | { pending } | null.
 */
export async function handleCheckoutReturn() {
  const params = new URLSearchParams(window.location.search)
  const sub = params.get('sub')
  if (!sub) return null
  // Always strip the query params so a refresh/Back doesn't re-trigger.
  try { window.history.replaceState(window.history.state, '', window.location.pathname) } catch {}
  if (sub === 'cancel') return { ok: false, cancelled: true }
  if (sub !== 'cf') return null                  // old Stripe return links (?sub=success) are ignored — Stripe was removed
  const orderId = params.get('order_id')
  return orderId ? verifyOrder(orderId) : null
}
