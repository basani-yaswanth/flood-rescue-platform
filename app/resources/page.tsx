'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { Boxes, Plus, Trash2 } from 'lucide-react';

type Resource = { id: string; name: string; type: string; quantity: number; available: number; location: string; status: string };
type FormState = { name: string; type: string; quantity: string; available: string; location: string };
const emptyForm: FormState = { name: '', type: 'BOAT', quantity: '1', available: '1', location: '' };

export default function Resources() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [items, setItems] = useState<Resource[]>([]);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  async function load() {
    const [authResponse, resourceResponse] = await Promise.all([fetch('/api/auth/me'), fetch('/api/resources')]);
    if (authResponse.status === 401) { router.push('/login'); return; }
    setUser((await authResponse.json()).user);
    if (resourceResponse.ok) setItems((await resourceResponse.json()).resources);
  }
  useEffect(() => { load(); }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    const response = await fetch('/api/resources', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, quantity: Number(form.quantity), available: Number(form.available) }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error || 'Could not add resource.'); setBusy(false); return; }
    setShow(false); setForm(emptyForm); await load(); setBusy(false);
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`Remove ${name} from the resource inventory?`)) return;
    const response = await fetch('/api/resources', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || 'Could not remove resource.'); return; }
    await load();
  }

  return <div className="app-shell"><Sidebar user={user || { name: 'User', role: 'CITIZEN' }} /><main className="main">
    <header className="topbar"><div><span className="breadcrumb">WORKSPACE / INVENTORY</span><h1>Rescue resources</h1></div>
      {user?.role === 'ADMIN' && <button className="btn primary" onClick={() => { setShow(!show); setError(''); }}><Plus size={17} /> Add resource</button>}
    </header>
    <div className="content"><div className="welcome-row"><div><h2>Resource availability</h2><p className="muted">Only record equipment and supplies that your team has physically confirmed.</p></div><span className="pill">{items.length} recorded resources</span></div>
      {show && user?.role === 'ADMIN' && <form className="panel add-resource" onSubmit={submit}><h3>Record a verified resource</h3><p className="muted">Enter actual stock counts from your station or field team. No quantities are generated automatically.</p>
        <div className="form-grid"><label>Resource / team name<input required minLength={2} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Boat 02 – North Station" /></label>
          <label>Resource type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="BOAT">Rescue boats</option><option value="MEDICAL">Medical teams</option><option value="SUPPLIES">Food & water supplies</option><option value="VEHICLE">Evacuation vehicles</option><option value="SHELTER">Shelter capacity</option></select></label>
          <label>Total quantity<input required type="number" min="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} /></label>
          <label>Currently available<input required type="number" min="0" max={form.quantity} value={form.available} onChange={e => setForm({ ...form, available: e.target.value })} /></label>
          <label>Station / exact base location<input required value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. District Hospital, Agartala" /></label>
        </div>{error && <p className="error">{error}</p>}<div className="top-actions"><button type="button" className="btn secondary" onClick={() => { setShow(false); setError(''); }}>Cancel</button><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save verified resource'}</button></div>
      </form>}
      {error && !show && <p className="error-banner">{error}</p>}
      <div className="resource-grid">{items.map(item => <article className="resource-card" key={item.id}><div className="resource-icon"><Boxes size={22} /></div><span className={`resource-status ${item.available > 0 ? 'available' : 'depleted'}`}>{item.available > 0 ? 'Available' : 'Unavailable'}</span>
        <h3>{item.name}</h3><p className="muted">{item.type} · {item.location}</p><div className="resource-count"><strong>{item.available}</strong><span>of {item.quantity} confirmed available</span></div><div className="progress"><span style={{ width: `${item.quantity ? Math.min(100, item.available / item.quantity * 100) : 0}%` }} /></div>
        {user?.role === 'ADMIN' && <button className="mini-action resource-remove" onClick={() => remove(item.id, item.name)}><Trash2 size={13} /> Remove record</button>}
      </article>)}</div>
      {items.length === 0 && <div className="panel empty"><b>No resource records yet.</b><br />An administrator can add verified boats, medical teams, vehicles, supplies or shelter capacity using “Add resource”.</div>}
      <p className="footer-note">Inventory is manually maintained. Confirm quantities and operational readiness with the responsible field team before dispatch.</p>
    </div></main></div>;
}
