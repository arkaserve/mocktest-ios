import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapApp }  from '@capacitor/app'
import { supabase }        from './supabase.js'

import { checkHealth } from './api.js'
import { initNotifications, rescheduleIdleNudge } from './notifications.js'
import { toast }            from './toast.js'
import ToastHost           from './components/ToastHost.jsx'
import { fetchMyAccess }   from './access/accessApi.js'   // module access (super admin / domain admin)
import { SERVER_MODE } from './supabase.js'   // always on in the app: auth/data through the Node server
import { insertResult, roleFromTable, syncPlanOnServer } from './data/userData.js'
const SetPasswordScreen = lazy(() => import('./components/admin/SetPasswordScreen.jsx'))   // admin on a temporary password

// MockTest iOS app — app screens only (the website lives in arkaserve/mocktest-user).
const PrivacyPage        = lazy(() => import('./pages/PrivacyPage.jsx'))
const TermsPage          = lazy(() => import('./pages/TermsPage.jsx'))
const PreviousPapersPage = lazy(() => import('./pages/PreviousPapersPage.jsx'))
const AuthScreen         = lazy(() => import('./pages/AuthScreen.jsx'))
const Dashboard          = lazy(() => import('./pages/Dashboard.jsx'))
const HomeScreen         = lazy(() => import('./pages/HomeScreen.jsx'))
const ExamScreen         = lazy(() => import('./pages/ExamScreen.jsx'))
const ResultScreen       = lazy(() => import('./pages/ResultScreen.jsx'))
const OnboardingWizard   = lazy(() => import('./pages/OnboardingWizard.jsx'))
const CategorySelectionPage   = lazy(() => import('./pages/CategorySelectionPage.jsx'))

// This project is the app only — app mode is always on.
const isNative = true

// Every page the app can show. nav() sends anything else to the dashboard.
const APP_PAGES = new Set(['auth', 'category-select', 'onboarding', 'dashboard', 'examhome', 'exam', 'result', 'papers', 'privacy', 'terms'])
// Pages that can be opened without signing in.
const PUBLIC_PAGES = new Set(['auth', 'category-select', 'privacy', 'terms'])
const IDLE_TIMEOUT  = 15 * 60 * 1000
const IDLE_WARNING  = 60 * 1000

/* UI (TEMP, development): these accounts are treated as super_admin without a row in the
   Supabase `user_access` table (renamed from user_roles) — they land on the Admin panel after login and get admin access.
   Front-end only: Supabase row-level security still applies to admin data. Remove an email
   (or empty the list) to take the access away. */
const HARDCODED_SUPER_ADMINS = ['nagaraj2k06@gmail.com', 'arkaaserve@gmail.com', 'drn@arkaserve.com']
const isHardcodedSuperAdmin = (u) => HARDCODED_SUPER_ADMINS.includes((u?.email || '').trim().toLowerCase())

export default function App() {
  // Start at category-select on first launch, auth on later launches
  const [page,        setPage]        = useState(() => {
    try { return localStorage.getItem('mt-cat-done') ? 'auth' : 'category-select' } catch {}
    return 'auth'
  })
  useEffect(() => { pageRef.current = page }, [page])
  const [user,        setUser]        = useState(null)
  const [userRole,    setUserRole]    = useState('student')
  // Module access: exam domains a domain admin may manage (super admins: all). See src/access/.
  const [adminDomains, setAdminDomains] = useState([])
  const [mustChangePw, setMustChangePw] = useState(false)   // admin on a temporary password (from the admin access server)
  const isAdminRole = userRole === 'super_admin' || userRole === 'admin'   // can open the admin panel
  const [testData,    setTestData]    = useState(null)
  const [resultData,  setResultData]  = useState(null)
  const [resultFromPage, setResultFromPage] = useState('dashboard')
  const [authChecked, setAuthChecked] = useState(false)
  // True while the post-login page is being decided — show the loader, not the previous page.
  const [routingAfterLogin, setRoutingAfterLogin] = useState(false)
  const [roleLoaded,  setRoleLoaded]  = useState(false)
  const [startMode,   setStartMode]   = useState('mock')
  const [startExamId, setStartExamId] = useState('')
  const [planData,      setPlanData]      = useState(null)
  const [dashTab,       setDashTab]       = useState('home')
  const [resumeState,   setResumeState]   = useState(null)
  // QA FIX #4: context for the auth screen: { mode: 'login'|'signup', plan, notice }
  // (which tab to open, the plan picked on the landing page, why the user was redirected).
  const [authCtx,       setAuthCtx]       = useState({})

  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('mt-dark') === '1' } catch { return false }
  })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    try { localStorage.setItem('mt-dark', darkMode ? '1' : '0') } catch {}
  }, [darkMode])
  // Day/night switch: put the `dark` class on the page BEFORE React re-renders. Pages pick their colours by
  // reading that class while rendering, so setting it only in the effect above (which runs after the render)
  // left most of the page in the old colours until some later re-render — the switch looked slow.
  const toggleDark = useCallback(() => {
    const next = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', next)
    setDarkMode(next)
  }, [])

  const [idleWarning,       setIdleWarning]       = useState(false)
  const [showProfilePopup,  setShowProfilePopup]  = useState(false)
  const idleTimer    = useRef(null)
  const warningTimer = useRef(null)
  const notifInitDoneRef = useRef(false)   // prevent duplicate permission dialog
  const pendingNavRef    = useRef(null)
  const navClaimedRef   = useRef(false)  // first handler to navigate after login claims this
  const regionSavedRef  = useRef(false)  // prevent duplicate updateUser calls per session
  // Mirrors the `page` state for use inside stable callbacks (onAuthStateChange registered once).
  const pageRef = useRef(page)

  // Save the destination before redirecting to auth.
  // sessionStorage persists across OAuth page redirects; the ref covers same-session logins.
  const _savePendingNav = (target, examId, region) => {
    const v = { target, examId: examId || null, region: region || null }
    pendingNavRef.current = v
    navClaimedRef.current = false
    try { sessionStorage.setItem('postAuthNav', JSON.stringify(v)) } catch {}
  }

  const _consumePendingNav = () => {
    const fromRef = pendingNavRef.current
    if (fromRef) {
      pendingNavRef.current = null
      try { sessionStorage.removeItem('postAuthNav') } catch {}
      return fromRef
    }
    try {
      const raw = sessionStorage.getItem('postAuthNav')
      if (raw) { sessionStorage.removeItem('postAuthNav'); return JSON.parse(raw) }
    } catch {}
    return null
  }

  // Peek at the pending nav without consuming it (used before _navigateOnce eats it).
  const _peekPendingNav = () => {
    if (pendingNavRef.current) return pendingNavRef.current
    try {
      const raw = sessionStorage.getItem('postAuthNav')
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  }

  // Tag the user's exam region in Supabase metadata once per session.
  // Call BEFORE _navigateOnce so the pending nav hasn't been consumed yet.
  // Rule: always save when exam_region is unset; overwrite only when the pending
  // context is explicitly 'us' (e.g. user just logged in from the US Exams page).
  const _saveExamRegion = (u) => {
    if (regionSavedRef.current) return
    const existingRegion = u?.user_metadata?.exam_region
    const pending = _peekPendingNav()
    const pendingRegion = pending?.region
    if (!existingRegion || pendingRegion === 'us') {
      regionSavedRef.current = true
      const regionToSave = pendingRegion || 'in'
      supabase.auth.updateUser({ data: { exam_region: regionToSave } }).then(({ data }) => {
        if (data?.user) setUser(data.user)
      })
    }
  }

  // First handler to navigate after login claims navClaimedRef.
  // Subsequent handlers (handleAuth, onAuthStateChange, getSession) skip.
  const _navigateOnce = async (u) => {
    if (navClaimedRef.current) return
    navClaimedRef.current = true

    // If the user is already on a valid authenticated page (e.g. refreshed /admin or /dashboard),
    // don't override it. Only navigate when on an entry/public page or when a pending nav exists.
    const ENTRY_PAGES = new Set(['home', 'auth', 'onboarding', 'category-select'])
    console.log('[_navigateOnce] pageRef.current=', pageRef.current, 'pending=', _peekPendingNav())
    if (!ENTRY_PAGES.has(pageRef.current) && !_peekPendingNav()) {
      console.log('[_navigateOnce] already on valid page — skipping nav')
      return
    }

    // Save pending_categories (selected pre-login) to Supabase if user doesn't have them yet
    let needsCategory = false
    if (isNative) {
      const existing = u?.user_metadata?.selected_categories
      if (!existing || !existing.length) {
        let pendingCats = []
        try {
          const raw = localStorage.getItem('mt-pending-cats')
          if (raw) {
            const cats = JSON.parse(raw)
            if (cats.length) {
              pendingCats = cats
              supabase.auth.updateUser({ data: { selected_categories: cats } }).then(({ data }) => {
                try { localStorage.removeItem('mt-pending-cats') } catch {}
                if (data?.user) setUser(data.user)
              })
            }
          }
        } catch {}
        // No exam domain saved and none picked on this phone before sign-in (e.g. a new account on a phone where
        // the first-launch category page was already done) → show the "Choose Your Exam Category" page first.
        needsCategory = !pendingCats.length
      }
    }

    const pending = _consumePendingNav()
    if (pending) {
      if (pending.target === 'mocktest') {
        setStartMode('mock'); setStartExamId(pending.examId || ''); setPage('examhome')
      } else {
        setPage(pending.target)
      }
      window.scrollTo(0, 0)
    } else {
      // Native only: first-time users choose their exam domain (full page), then the onboarding wizard
      if (needsCategory) {
        setPage('category-select')
      } else if (isNative && !u?.user_metadata?.onboarding_complete) {
        setPage('onboarding')
      } else {
        setRoutingAfterLogin(true)
        try { const dest = await resolvePostAuthPage(u); setDashTab('home'); setPage(dest) }
        finally { setRoutingAfterLogin(false) }
      }
    }
  }

  const clearTimers = useCallback(() => {
    if (idleTimer.current)    clearTimeout(idleTimer.current)
    if (warningTimer.current) clearTimeout(warningTimer.current)
  }, [])

  const handleLogout = useCallback(async () => {
    clearTimers()
    setIdleWarning(false)
    await supabase.auth.signOut()
    setUser(null)
    setUserRole('student')
    setPlanData(null)
    setDashTab('home')
    navClaimedRef.current = false
    regionSavedRef.current = false
    setPage('auth')
  }, [clearTimers])

  // Show profile completion popup once per INSTALL when the user logs in with an incomplete profile.
  // Uses localStorage (not sessionStorage) so the dismissal persists across cold starts on Android.
  useEffect(() => {
    if (!user) return
    try { if (localStorage.getItem('profilePopupDismissed_' + user.id)) return } catch {}
    const m = user.user_metadata || {}
    const fields = [m.full_name, m.phone || m.mobile, m.dob, m.gender, m.category, m.target_exam, m.level, m.state]
    const filled = fields.filter(Boolean).length
    if (filled < fields.length) setShowProfilePopup(true)
  }, [user?.id])  // eslint-disable-line react-hooks/exhaustive-deps

  // Schedule local notifications once per login session (Android only).
  // Skip for new users who haven't completed onboarding yet — the permission
  // dialog firing mid-onboarding confuses users. initNotifications() is called
  // explicitly from handleOnboardingDone / handleOnboardingSkip instead.
  // notifInitDoneRef guards against double-firing when handleOnboardingDone
  // calls setUser() and re-triggers this effect in the same session.
  useEffect(() => {
    if (!user) return
    if (!user?.user_metadata?.onboarding_complete) return
    if (notifInitDoneRef.current) return
    notifInitDoneRef.current = true
    initNotifications()
  }, [user?.id])  // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch role from user_access table (renamed from user_roles) whenever the logged-in user changes.
  // Falls back to 'student' on any error so the app never breaks.
  useEffect(() => {
    // Keep roleLoaded=false when user is null — only mark loaded after a real DB fetch.
    // This prevents a stale roleLoaded=true from a previous null-user run from letting
    // the admin guard fire before the role is actually fetched for the signed-in user.
    if (!user) { setUserRole('student'); setAdminDomains([]); setMustChangePw(false); setRoleLoaded(false); return }
    let cancelled = false
    ;(async () => {
      // 1) Module access: when the admin access server is configured (VITE_ACCESS_API_URL),
      //    it decides role (super_admin | admin | student) + the admin's domains.
      const access = await fetchMyAccess()
      if (cancelled) return
      if (access) {
        setUserRole(access.role || 'student'); setAdminDomains(access.domains || []); setMustChangePw(!!access.mustChangePassword); setRoleLoaded(true); return
      }
      // 2) Fallback (server not configured / unreachable) — previous behaviour, unchanged.
      setAdminDomains([])
      // UI (TEMP): hard-coded super admins — see HARDCODED_SUPER_ADMINS near the top of this file
      if (isHardcodedSuperAdmin(user)) { setUserRole('super_admin'); setRoleLoaded(true); return }
      roleFromTable(user.id)
        .then(({ data }) => { if (!cancelled) { setUserRole(data?.role || 'student'); setRoleLoaded(true) } })
        .catch(() => { if (!cancelled) { setUserRole('student'); setRoleLoaded(true) } })
    })()
    return () => { cancelled = true }
  }, [user?.id])

  const resetIdleTimer = useCallback(() => {
    if (!user) return
    clearTimers()
    setIdleWarning(false)
    warningTimer.current = setTimeout(() => setIdleWarning(true), IDLE_TIMEOUT - IDLE_WARNING)
    idleTimer.current    = setTimeout(() => handleLogout(),       IDLE_TIMEOUT)
  }, [user, clearTimers, handleLogout])

  // Warm up the backend on first load (Render free tier sleeps). Fire-and-forget
  // so the cold start overlaps with the user reading the page, not their first action.
  useEffect(() => { checkHealth().catch(() => {}) }, [])

  useEffect(() => {
    if (!user) { clearTimers(); setIdleWarning(false); return }
    const EVENTS = ['mousemove','mousedown','keydown','scroll','touchstart','click']
    EVENTS.forEach(e => window.addEventListener(e, resetIdleTimer, { passive: true }))
    resetIdleTimer()
    return () => {
      EVENTS.forEach(e => window.removeEventListener(e, resetIdleTimer))
      clearTimers()
    }
  }, [user, resetIdleTimer, clearTimers])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      // App start with a saved sign-in: the app always starts on 'auth' / 'category-select', so go through the
      // normal post-login routing (category → onboarding → dashboard). _navigateOnce leaves real pages alone.
      if (data.session?.user && data.session.user.email_confirmed_at) {
        const u = data.session.user
        setUser(u)
        _saveExamRegion(u)
        _navigateOnce(u)
      }
      setAuthChecked(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      // On the auth page: auth events from background refreshes / stale sessions must never
      // auto-navigate. The auth page handles navigation explicitly via onAuth() callback.
      // The WebView URL is always "/" — use pageRef to detect the auth screen.
      const onAuthPage = pageRef.current === 'auth'
      if (onAuthPage) {
        if (!session) { setUser(null); navClaimedRef.current = false; regionSavedRef.current = false }
        // SIGNED_IN means the user just completed OAuth/exchange — let it through to navigate.
        // Other events on the auth page (INITIAL_SESSION, TOKEN_REFRESHED, USER_UPDATED) are
        // background refreshes that must not auto-navigate away from the auth screen.
        if (event !== 'SIGNED_IN') return
      }
      // Process INITIAL_SESSION only when it carries a confirmed user (OAuth/magic-link
      // callback). Normally getSession() handles session restore, but if SIGNED_IN fired
      // during _initialize() before this listener registered, INITIAL_SESSION is the
      // only event we receive — skipping it would leave the user logged out.
      if (event === 'INITIAL_SESSION' && !session?.user?.email_confirmed_at) return
      if (session?.user) {
        // The app signs in with Google/Apple only — the email is always confirmed.
        setUser(session.user)
        _saveExamRegion(session.user)
        _navigateOnce(session.user)
      } else {
        setUser(null)
        navClaimedRef.current = false
        regionSavedRef.current = false
      }
    })
    return () => listener.subscription.unsubscribe()
  }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  // This site is the student site only: every account (students, authors, super admins) lands on the student
  // dashboard. Admin work happens in the separate Author (mocktest-author) and Super admin (mocktest-superadmin) apps.
  const resolvePostAuthPage = async () => 'dashboard'

  // Failsafe for Google OAuth redirect: after OAuth the page lands at http://localhost:3000/
  // (page='home'). If the async Supabase handlers haven't fired _navigateOnce yet,
  // this effect catches it once authChecked=true and user is set.
  // navClaimedRef guards against double-navigation — if _navigateOnce already ran, this skips.
  useEffect(() => {
    if (!authChecked || !user || page !== 'home') return
    _saveExamRegion(user)
    _navigateOnce(user)
  }, [authChecked, user?.id, page])  // eslint-disable-line react-hooks/exhaustive-deps

  // Reconcile the plan from the authoritative subscriptions table (the DB is the
  // source of truth). If there's an active, non-expired subscription → stamp it
  // into the user's metadata; if there is NONE but metadata still claims a plan
  // → clear it (so an expired/removed subscription downgrades correctly).
  useEffect(() => {
    if (!user) return
    let cancelled = false
    ;(async () => {
      try {
        if (SERVER_MODE) {
          // Plan is stamped by the server from the subscriptions table (the browser can't set it).
          const fresh = await syncPlanOnServer()
          const a = user.user_metadata || {}, b = fresh?.user_metadata || {}
          if (!cancelled && fresh && (a.plan !== b.plan || a.subscription !== b.subscription || a.plan_expires !== b.plan_expires)) setUser(fresh)
          return
        }
        const { data, error } = await supabase
          .from('subscriptions')
          .select('plan, period_end')
          .eq('user_id', user.id).eq('status', 'active')
          .order('period_end', { ascending: false }).limit(1)
        if (cancelled || error) return   // on a read error, never change the plan

        const row    = data && data[0]
        const active = row && (!row.period_end || new Date(row.period_end) > new Date())
        const meta   = user.user_metadata || {}
        const curPlan = (meta.plan || meta.subscription || '').toLowerCase()
        const isProNow = curPlan && !['free', '', 'none'].includes(curPlan)

        if (active) {
          // Stamp only if it differs (avoids needless updates / loops).
          if (curPlan !== row.plan || meta.plan_expires !== row.period_end) {
            const { data: upd } = await supabase.auth.updateUser({ data: {
              plan: row.plan, subscription: row.plan, plan_expires: row.period_end,
            }})
            if (!cancelled && upd?.user) setUser(upd.user)
          }
        } else if (isProNow) {
          // No active subscription in the DB → downgrade the cached metadata.
          const { data: upd } = await supabase.auth.updateUser({ data: {
            plan: 'free', subscription: 'free', plan_expires: null,
          }})
          if (!cancelled && upd?.user) setUser(upd.user)
        }
      } catch {}
    })()
    return () => { cancelled = true }
  }, [user])

  // (Payments: the app opens Cashfree in an in-app browser tab and verifies the order when the tab
  //  closes — see payments.js — so there is no "?sub=" return URL to handle here.)

  // ── Android hardware back button (Capacitor) ──────────────────────────
  // Without this the Android back button either exits the app immediately or
  // does nothing. We intercept it and drive our own page stack.
  useEffect(() => {
    const atRootHandler = () => CapApp.exitApp()
    window.addEventListener('mt:at-root', atRootHandler)
    const appStateHandler = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) rescheduleIdleNudge()
    })
    const handler = CapApp.addListener('backButton', () => {
      const cur = pageRef.current
      if (cur === 'auth' || cur === 'onboarding' || cur === 'category-select') { CapApp.exitApp(); return }
      if (cur === 'dashboard' || cur === 'home') {
        // Delegate to Dashboard — it pops sub-views then tabs, then dispatches mt:at-root to exit
        window.dispatchEvent(new CustomEvent('mt:go-back'))
        return
      }
      if (cur === 'result') {
        // Delegate to ResultScreen — it pops its tab history, then calls onHome when exhausted
        window.dispatchEvent(new CustomEvent('mt:result-back'))
        return
      }
      if (cur === 'exam') {
        // Show exit confirmation inside ExamScreen instead of navigating away immediately
        window.dispatchEvent(new CustomEvent('mt:exam-back'))
        return
      }
      if (user) { setPage('dashboard'); window.scrollTo(0, 0) }
      else { setPage('auth') }
    })
    return () => {
      handler.then(h => h.remove()).catch(() => {})
      appStateHandler.then(h => h.remove()).catch(() => {})
      window.removeEventListener('mt:at-root', atRootHandler)
    }
  }, [user])  // eslint-disable-line react-hooks/exhaustive-deps

  // ── Free-trial gating ───────────────────────────────────────────────
  // After 7 days, a non-subscribed user can browse but cannot take tests.
  const userPlan     = (user?.user_metadata?.plan || user?.user_metadata?.subscription || 'free').toLowerCase()
  const isProUser    = !['free','','none'].includes(userPlan)
  const trialDaysUsed= user?.created_at ? Math.floor((Date.now() - new Date(user.created_at).getTime()) / 86400000) : 0
  const trialExpired = !!user && !isProUser && trialDaysUsed >= 7
  const guardTrial = () => {
    if (trialExpired) {
      setDashTab('subscriptions'); setPage('dashboard'); window.scrollTo(0,0)
      toast('Your 7-day free trial has ended. Subscribe to Pro or Ultimate to keep taking tests.', 'info')
      return false
    }
    return true
  }

  // QA FIX #4: `opts` (optional, only meaningful for target === 'auth'):
  //   { mode: 'login' | 'signup', plan: { days, label, sub } }
  const nav = (target, examId) => {
    // Dashboard inner tabs reached from other screens
    const DASH_TABS = { results:'performance', planner:'studyplan', studyplan:'studyplan',
                        subscriptions:'subscriptions', profile:'profile', settings:'settings',
                        explore:'explore', billing:'billing',
                        performance:'performance', prediction:'prediction' }

    if (target === 'auth') setAuthCtx({ mode: 'login' })

    const known = APP_PAGES.has(target) || DASH_TABS[target] || target === 'mocktest'
    if (!user && !PUBLIC_PAGES.has(target)) {
      if (known && target !== 'dashboard') _savePendingNav(target, examId, 'in')
      window.scrollTo({ top: 0, behavior: 'instant' })
      setPage('auth')
      return
    }
    if (target === 'mocktest' && !guardTrial()) return

    if (DASH_TABS[target]) {
      setDashTab(DASH_TABS[target]); setPage('dashboard'); window.scrollTo(0, 0); return
    }
    if (target === 'mocktest') {
      setStartMode('mock')
      setStartExamId(examId || '')
      setPage('examhome')
      window.scrollTo(0, 0)
      return
    }
    // Anything that is not an app screen (e.g. 'home', or a website page) → the dashboard.
    if (!APP_PAGES.has(target) || target === 'dashboard') { setDashTab('home'); setPage('dashboard'); window.scrollTo(0, 0); return }
    // 'instant' — the global `scroll-behavior: smooth` would otherwise animate this scroll.
    window.scrollTo({ top: 0, behavior: 'instant' })
    setPage(target)
  }

  const handleAuth = (u) => {
    setUser(u)
    _saveExamRegion(u)
    _navigateOnce(u)
  }

  const handleOnboardingDone = (wizardOutput) => {
    setPlanData(wizardOutput)
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) setUser(data.user)
    })
    setPage('dashboard')
    if (isNative && !notifInitDoneRef.current) { notifInitDoneRef.current = true; initNotifications() }
  }

  const handleOnboardingSkip = () => {
    setPage('dashboard')
    if (isNative && !notifInitDoneRef.current) { notifInitDoneRef.current = true; initNotifications() }
  }

  // Pre-login category selection (first launch): store selections and proceed to auth
  const handleCategorySelectFirst = (cats) => {
    try {
      localStorage.setItem('mt-pending-cats', JSON.stringify(cats))
      localStorage.setItem('mt-cat-done', '1')
    } catch {}
    setPage('auth')
  }

  // Post-login category change: save directly to Supabase user metadata
  const handleCategorySelectChange = async (cats) => {
    try {
      const { data } = await supabase.auth.updateUser({ data: { selected_categories: cats } })
      if (data?.user) setUser(data.user)
    } catch {}
    // First-time user (chose the domain right after sign-in) → onboarding next; otherwise back to the dashboard.
    if (isNative && !user?.user_metadata?.onboarding_complete) { setPage('onboarding'); return }
    setDashTab('home')
    setPage('dashboard')
  }

  const startTest  = (data) => { if (!guardTrial()) return; setResumeState(null); setResultFromPage(page); setTestData(data); setPage('exam') }
  const resumeTest = () => {
    if (!guardTrial()) return
    try {
      const base = localStorage.getItem('mt-inprogress')
      if (!base) return
      const baseData = JSON.parse(base)
      const stateStr = localStorage.getItem('mt-inprogress-state')
      const state = stateStr ? JSON.parse(stateStr) : {}
      setTestData(baseData.testData)
      setResumeState({ answers: state.answers || {}, activeSection: state.activeSection || null, secsLeft: state.secsLeft || null })
      setResultFromPage('dashboard')
      setPage('exam')
    } catch {}
  }
  const showResult = async (data) => {
    setResultData(data)
    setPage('result')
    if (user) {
      try {
        const payload = {
          student_id:    user.id,
          exam:          data.exam          || 'bank_clerk_prelims',
          total_score:   Number(data.score         || 0),
          max_score:     Number(data.max_score      || 0),
          percentage:    Number(data.percentage     || 0),
          correct_count: Number(data.correct_count  || 0),
          wrong_count:   Number(data.wrong_count    || 0),
          skipped_count: Number(data.skipped_count  || 0),
          section_scores: data.section_stats || {},
          topic_scores:   {},
          weak_topics:    data.weak_topics   || [],
          strong_topics:  data.strong_topics || [],
          ai_feedback:    data.ai_feedback   || '',
          exam_readiness: Number(data.exam_readiness || 0),
          test_id_str:    data.test_id       || '',
          result_json:    data,               // full result for re-opening later
        }
        // (falls back to saving without result_json when the DB lacks that column — see src/data/userData.js)
        const { error } = await insertResult(payload)
        if (error) console.error('Save result error:', error.message)
        else if (import.meta.env.DEV) console.log('✓ Result saved:', data.exam)
      } catch(e) {
        console.error('Save result exception:', e.message)
      }
    }
  }

  // Re-open a previously saved attempt (review mode) from history
  const openSavedResult = (row) => {
    const full = row?.result_json
    if (full && typeof full === 'object') {
      setResultData(full)
    } else {
      // Old attempts saved before result_json existed — show summary only
      setResultData({
        exam: row.exam, score: row.total_score, max_score: row.max_score,
        percentage: row.percentage, correct_count: row.correct_count,
        wrong_count: row.wrong_count, skipped_count: row.skipped_count,
        weak_topics: row.weak_topics || [], strong_topics: row.strong_topics || [],
        ai_feedback: row.ai_feedback || '', exam_readiness: row.exam_readiness || 0,
        question_results: [], _noDetail: true,
      })
    }
    setResultFromPage(page)
    window.scrollTo(0, 0)
    setPage('result')
  }

  const goHome = () => { setTestData(null); setResultData(null); setResumeState(null); setPage('dashboard') }

  const userName = user?.user_metadata?.full_name
    || user?.email?.split('@')[0] || 'Student'

  if (!authChecked || routingAfterLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3" style={{background:'#F06535'}}>
            <span className="text-white font-bold text-sm">MT</span>
          </div>
          <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin mx-auto" style={{borderColor:'#F06535',borderTopColor:'transparent'}}></div>
        </div>
      </div>
    )
  }

  // Admin created by the super admin still on the TEMPORARY password → must set a permanent one first.
  // (Flag lives in Supabase app_metadata, which only the admin access server can change.)
  if (user && mustChangePw) {   // decided by the admin server (current), not the stored session
    return (
      <Suspense fallback={null}>
        <SetPasswordScreen user={user} onLogout={handleLogout}
          onDone={() => { setMustChangePw(false); toast('Password saved — welcome!', 'success') }}/>
      </Suspense>
    )
  }

  const appEnv = import.meta.env.VITE_APP_ENV

  const showEnvBanner = !!appEnv && appEnv !== 'production'

  return (
    // --env-banner-h: height of the dev/staging banner (0 in production). Full-screen layouts such as the
    // admin panel subtract it, so banner + layout = exactly one screen (no extra window scrollbar).
    <div className="min-h-screen flex flex-col dark:bg-gray-900 dark:text-gray-100" style={{ '--env-banner-h': showEnvBanner ? '22px' : '0px' }}>

      {/* Staging environment banner — only visible on non-production builds */}
      {showEnvBanner && (
        <div style={{ background: appEnv === 'staging' ? '#7c3aed' : '#1d4ed8', color: '#fff', textAlign: 'center', fontSize: 12, fontWeight: 700, padding: '4px 16px', height: 22, lineHeight: '14px', boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap', letterSpacing: '.05em', zIndex: 9998, position: 'relative' }}>
          {appEnv === 'staging' ? '⚠ STAGING BUILD — not for public use' : 'DEV BUILD — localhost'}
        </div>
      )}

      {/* Idle warning banner */}
      {idleWarning && user && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-white px-5 py-3 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-lg">⏱</span>
            <span className="text-sm font-semibold">
              You've been inactive for a while. You'll be logged out in 60 seconds to keep your account secure.
            </span>
          </div>
          <button onClick={resetIdleTimer}
            className="flex-shrink-0 bg-white text-amber-600 text-sm font-bold px-4 py-1.5 rounded-lg hover:bg-amber-50 transition-colors ml-4">
            Stay Logged In
          </button>
        </div>
      )}


      <main className="flex-1">
        <Suspense fallback={
          <div className="flex items-center justify-center py-32">
            <div className="w-8 h-8 border-4 rounded-full animate-spin"
              style={{ borderColor:'#fed7c2', borderTopColor:'#F06535' }}/>
          </div>
        }>
        {page === 'privacy'        && <PrivacyPage />}
        {page === 'terms'          && <TermsPage />}
        {page === 'papers'         && <PreviousPapersPage onNav={nav} user={user} onLogout={handleLogout} isNative={isNative} />}
        {page === 'auth' && !user  && <AuthScreen onAuth={handleAuth} onNav={nav}
                                        initialMode={authCtx.mode} selectedPlan={authCtx.plan} notice={authCtx.notice} />}
        {page === 'onboarding' && user && (
          <OnboardingWizard
            user={user}
            onDone={handleOnboardingDone}
            onSkip={handleOnboardingSkip}
          />
        )}
        {/* isChanging only when the account already has categories: a first-time signed-in user gets the
            first-time wording ("Continue →"), changing from Profile gets "Save Changes". */}
        {page === 'category-select' && (
          <div style={{position:'fixed',inset:0,zIndex:9999,overflowY:'auto',WebkitOverflowScrolling:'touch'}}>
            <CategorySelectionPage
              initialCategories={user?.user_metadata?.selected_categories || []}
              isChanging={!!user && (user.user_metadata?.selected_categories || []).length > 0}
              onContinue={user ? handleCategorySelectChange : handleCategorySelectFirst}
            />
          </div>
        )}
        {page === 'dashboard' && (
          <Dashboard
            user={user}
            isAdmin={false}
            planData={planData}
            initialTab={dashTab}
            examRegion={user?.user_metadata?.exam_region || 'in'}
            onStartTest={(mode, examId) => {
              if (!guardTrial()) return
              if (mode === 'mock') {
                try { sessionStorage.setItem('mt-hs-only-tab', 'mock') } catch {}
              }
              setStartMode(mode || 'mock')
              setStartExamId(examId || '')
              setPage('examhome')
            }}
            onLogout={handleLogout}
            onNav={nav}
            onOpenResult={openSavedResult}
            onTabChange={setDashTab}
            onResumeTest={resumeTest}
            darkMode={darkMode}                          // UI: header dark-mode switch
            onToggleDark={toggleDark}
          />
        )}
        {page === 'examhome'       && (
          <HomeScreen
            studentName={userName}
            user={user}
            onStart={startTest}
            onBack={() => setPage('dashboard')}
            onNav={nav}
            onLogout={handleLogout}
            startMode={startMode}
            startExamId={startExamId}
          />
        )}
        {page === 'exam'           && (
          <ExamScreen
            testData={testData}
            studentName={userName}
            onResult={showResult}
            onExit={goHome}
            onExitToHistory={() => { setTestData(null); setResultData(null); setResumeState(null); setDashTab('performance'); setPage('dashboard') }}
            resumeState={resumeState}
          />
        )}
        {page === 'result'         && (
          <ResultScreen
            result={resultData}
            studentName={userName}
            onRetry={() => setPage('examhome')}
            onHome={() => setPage(resultFromPage || 'dashboard')}
            onViewHistory={() => { setResultData(null); setDashTab('performance'); setPage('dashboard') }}
            onStartTest={startTest}
            user={user}
          />
        )}
        </Suspense>
      </main>

      <ToastHost />

      {/* ── Profile completion popup — only on dashboard, never over onboarding/auth ── */}
      {showProfilePopup && user && page === 'dashboard' && (
        <ProfileCompletePopup
          user={user}
          onClose={() => {
            setShowProfilePopup(false)
            try { localStorage.setItem('profilePopupDismissed_' + user.id, '1') } catch {}
            setPage('dashboard')
          }}
          onComplete={() => {
            setShowProfilePopup(false)
            try { localStorage.setItem('profilePopupDismissed_' + user.id, '1') } catch {}
            setPage('dashboard')
            window.scrollTo(0, 0)
            setTimeout(() => window.dispatchEvent(new CustomEvent('mt:switch-tab', { detail: { tab: 'profile' } })), 50)
          }}
        />
      )}

    </div>
  )
}

/* ── Profile Completion Popup ── */
const PROFILE_FIELDS = [
  { key: 'full_name',    label: 'Full Name' },
  { key: 'phone',        label: 'Mobile Number', altKey: 'mobile' },
  { key: 'dob',          label: 'Date of Birth' },
  { key: 'gender',       label: 'Gender' },
  { key: 'category',     label: 'Category' },
  { key: 'target_exam',  label: 'Target Exam' },
  { key: 'level',        label: 'Prep Level' },
  { key: 'state',        label: 'State' },
]

function ProfileCompletePopup({ user, onClose, onComplete }) {
  const m = user?.user_metadata || {}
  const missing = PROFILE_FIELDS.filter(f => !(m[f.key] || (f.altKey && m[f.altKey])))
  const filled  = PROFILE_FIELDS.length - missing.length
  const pct     = Math.round((filled / PROFILE_FIELDS.length) * 100)

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      background: 'rgba(0,0,0,.60)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
      // Promote to its own GPU compositing layer so the WebView does not repaint
      // the native Android status bar when the semi-transparent backdrop renders.
      transform: 'translateZ(0)', willChange: 'transform',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, padding: '32px 28px', maxWidth: 420, width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,.18)', textAlign: 'center',
        fontFamily: "'Poppins','Inter','Segoe UI',system-ui,sans-serif",
      }}>
        {/* Progress ring */}
        <div style={{ position: 'relative', width: 88, height: 88, margin: '0 auto 20px' }}>
          <svg width="88" height="88" viewBox="0 0 88 88" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="44" cy="44" r="36" fill="none" stroke="#f3f4f6" strokeWidth="7"/>
            <circle cx="44" cy="44" r="36" fill="none" stroke="#F06535" strokeWidth="7"
              strokeDasharray={`${2 * Math.PI * 36 * pct / 100} ${2 * Math.PI * 36 * (1 - pct / 100)}`}
              strokeLinecap="round" style={{ transition: 'stroke-dasharray .5s ease' }}/>
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#111' }}>{pct}%</span>
          </div>
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111', marginBottom: 6 }}>
          Complete your profile
        </h2>
        <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
          A complete profile helps us personalise your study plan and predict your exam readiness accurately.
        </p>

        {missing.length > 0 && (
          <div style={{ background: '#fafafa', border: '1px solid #f3f4f6', borderRadius: 12, padding: '12px 16px', marginBottom: 24, textAlign: 'left' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>
              Missing ({missing.length})
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {missing.map(f => (
                <span key={f.key} style={{
                  background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6,
                  padding: '3px 10px', fontSize: 12, color: '#374151', fontWeight: 500,
                }}>{f.label}</span>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose}
            style={{
              flex: 1, padding: '11px 16px', borderRadius: 12, border: '1px solid #e5e7eb',
              background: '#fff', color: '#6b7280', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent',
            }}
            onMouseOver={e => e.currentTarget.style.background='#f9fafb'}
            onMouseOut={e => e.currentTarget.style.background='#fff'}>
            Skip for now
          </button>
          <button onClick={onComplete}
            style={{
              flex: 2, padding: '11px 16px', borderRadius: 12, border: 'none',
              background: '#F06535', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
              touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent',
            }}
            onMouseOver={e => e.currentTarget.style.background='#e5512f'}
            onMouseOut={e => e.currentTarget.style.background='#F06535'}>
            Complete Profile
          </button>
        </div>
      </div>
    </div>
  )
}
