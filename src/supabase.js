import { serverAuth } from './auth/serverAuth.js'

/*
 * MockTest app — sign-in and data go ONLY through the Node users server (VITE_ACCESS_API_URL):
 *   - `supabase.auth` is the server-backed drop-in (src/auth/serverAuth.js),
 *   - user data goes through src/data/userData.js → Node,
 *   - questions/tests go through src/api.js → Node → Python.
 * The app never talks to Supabase directly, so it carries no Supabase key.
 */
export const SERVER_MODE = true
if (!import.meta.env.VITE_ACCESS_API_URL) {
  console.error('VITE_ACCESS_API_URL is not set — the app cannot reach the MockTest server.')
}

const blocked = (what) => () => { throw new Error(`Direct Supabase ${what} is not available in the app — use src/data/userData.js`) }
export const supabase = { auth: serverAuth, from: blocked('table access'), storage: { from: blocked('storage access') }, rpc: blocked('rpc') }
