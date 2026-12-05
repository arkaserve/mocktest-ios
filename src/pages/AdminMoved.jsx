// Admin tools live in their own apps now (arkaserve/mocktest-author and arkaserve/mocktest-superadmin).
// An Author / super admin who signs in here sees this notice instead of the old admin panel.
const AUTHOR_URL     = import.meta.env.VITE_AUTHOR_PANEL_URL || ''
const SUPERADMIN_URL = import.meta.env.VITE_SUPERADMIN_PANEL_URL || ''

export default function AdminMoved({ onBack, onLogout, access }) {
  const isSuper = access?.role === 'super_admin'
  const url = isSuper ? SUPERADMIN_URL : AUTHOR_URL
  return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 420, width: '100%', textAlign: 'center', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '28px 24px' }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: '#F06535', color: '#fff', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>MT</div>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 8px', color: '#111827' }}>
          {isSuper ? 'Super admin tools have moved' : 'Author tools have moved'}
        </h1>
        <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 18px', lineHeight: 1.5 }}>
          Please use the {isSuper ? 'Super admin panel' : 'Author panel'} to manage questions{isSuper ? ', authors and users' : ''}.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {url && <a href={url} style={{ background: '#F06535', color: '#fff', textDecoration: 'none', fontWeight: 700, padding: '10px 18px', borderRadius: 10 }}>Open {isSuper ? 'Super admin' : 'Author'} panel</a>}
          {onBack && <button type="button" onClick={onBack} style={{ background: 'none', border: '1px solid #e5e7eb', borderRadius: 10, padding: '10px 18px', fontWeight: 700, cursor: 'pointer' }}>Go to dashboard</button>}
          {onLogout && <button type="button" onClick={onLogout} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 700, cursor: 'pointer', padding: '10px 12px' }}>Sign out</button>}
        </div>
      </div>
    </div>
  )
}
