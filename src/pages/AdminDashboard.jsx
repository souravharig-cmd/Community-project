import { useEffect, useState } from 'react';
import { ShieldCheck, Users, Sparkles, MessageSquare, Landmark, Plus, Trash2 } from 'lucide-react';
import StatCard from '../components/StatCard';
import {
  deleteChallenge,
  getAllFeedback,
  getAllUsers,
  getAwarenessContent,
  getChallenges,
  getSchemesContent,
  saveAwarenessSource,
  saveChallenge,
  saveScheme,
} from '../services/dataService';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('challenges');
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [awareness, setAwareness] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [status, setStatus] = useState('');

  // Challenge creation form
  const [chForm, setChForm] = useState({
    title: '',
    category: 'Daily Habits',
    duration: '7 Days',
    points: '30',
    description: '',
    stepsText: '',
  });

  // Quick edit state for awareness summary & scheme summary
  const [editingSource, setEditingSource] = useState(null);
  const [editingScheme, setEditingScheme] = useState(null);

  async function loadAdminData() {
    const [uList, cList, aList, sList, fList] = await Promise.all([
      getAllUsers().catch(() => []),
      getChallenges().catch(() => []),
      getAwarenessContent().catch(() => []),
      getSchemesContent().catch(() => []),
      getAllFeedback().catch(() => []),
    ]);
    setUsers(uList);
    setChallenges(cList);
    setAwareness(aList);
    setSchemes(sList);
    setFeedback(fList);
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function handleCreateChallenge(e) {
    e.preventDefault();
    if (!chForm.title.trim() || !chForm.description.trim()) {
      setStatus('Challenge title and description are required.');
      return;
    }
    const steps = chForm.stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const saved = await saveChallenge({
      title: chForm.title.trim(),
      category: chForm.category,
      duration: chForm.duration,
      points: Number(chForm.points) || 20,
      description: chForm.description.trim(),
      steps: steps.length ? steps : ['Complete the weekly action and log your participation'],
    });
    setChallenges((prev) => [saved, ...prev.filter((c) => c.id !== saved.id)]);
    setChForm({
      title: '',
      category: 'Daily Habits',
      duration: '7 Days',
      points: '30',
      description: '',
      stepsText: '',
    });
    setStatus(`Saved challenge "${saved.title}".`);
  }

  async function handleDeleteChallenge(id) {
    await deleteChallenge(id);
    setChallenges((prev) => prev.filter((c) => c.id !== id));
    setStatus('Challenge removed.');
  }

  async function handleSaveSource(e) {
    e.preventDefault();
    if (!editingSource) return;
    const updated = await saveAwarenessSource(editingSource);
    setAwareness((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setEditingSource(null);
    setStatus(`Updated awareness module "${updated.title}".`);
  }

  async function handleSaveScheme(e) {
    e.preventDefault();
    if (!editingScheme) return;
    const updated = await saveScheme(editingScheme);
    setSchemes((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setEditingScheme(null);
    setStatus(`Updated scheme "${updated.name}".`);
  }

  return (
    <div className="admin-dashboard">
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">
            <ShieldCheck size={14} /> Module H • Role-Protected Administration
          </span>
          <h1>Community Administrator Portal</h1>
          <p className="lead">
            Manage community challenges, review registered members, update renewable energy awareness &amp; scheme
            entries, and inspect user feedback.
          </p>
        </div>
      </section>

      <section className="page-section-sm">
        <div className="container">
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            <StatCard label="Registered Users" value={users.length} icon={Users} />
            <StatCard label="Active Challenges" value={challenges.length} icon={Sparkles} highlight />
            <StatCard label="Government Schemes" value={schemes.length} icon={Landmark} />
            <StatCard label="Feedback Entries" value={feedback.length} icon={MessageSquare} />
          </div>

          {status && (
            <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
              <div>{status}</div>
            </div>
          )}

          <div className="tabs">
            {[
              { id: 'challenges', label: 'Manage Challenges' },
              { id: 'users', label: 'Registered Users' },
              { id: 'awareness', label: 'Awareness Content' },
              { id: 'schemes', label: 'Government Schemes' },
              { id: 'feedback', label: 'View Feedback' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'challenges' && (
            <div className="grid-2" style={{ alignItems: 'start' }}>
              <form className="card" onSubmit={handleCreateChallenge}>
                <h3 style={{ marginBottom: '0.85rem' }}>Create Community Challenge</h3>
                <div className="form-grid">
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="ch-title">Challenge Title *</label>
                    <input
                      id="ch-title"
                      type="text"
                      className="form-control"
                      value={chForm.title}
                      onChange={(e) => setChForm({ ...chForm, title: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="ch-cat">Category</label>
                    <input
                      id="ch-cat"
                      type="text"
                      className="form-control"
                      value={chForm.category}
                      onChange={(e) => setChForm({ ...chForm, category: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="ch-pts">Green Points</label>
                    <input
                      id="ch-pts"
                      type="number"
                      min="5"
                      max="500"
                      className="form-control"
                      value={chForm.points}
                      onChange={(e) => setChForm({ ...chForm, points: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="ch-desc">Description *</label>
                    <textarea
                      id="ch-desc"
                      rows={3}
                      className="form-control"
                      value={chForm.description}
                      onChange={(e) => setChForm({ ...chForm, description: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="ch-steps">Checklist Steps (one per line)</label>
                    <textarea
                      id="ch-steps"
                      rows={3}
                      className="form-control"
                      placeholder="Step 1&#10;Step 2"
                      value={chForm.stepsText}
                      onChange={(e) => setChForm({ ...chForm, stepsText: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                  <Plus size={15} />
                  <span>Publish Challenge</span>
                </button>
              </form>

              <div className="card">
                <h3 style={{ marginBottom: '0.85rem' }}>Existing Challenges &amp; Participation</h3>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {challenges.map((ch) => (
                    <div
                      key={ch.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.8rem',
                        background: 'var(--bg-muted)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div>
                        <strong>{ch.title}</strong>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {ch.category} • {ch.points} pts • {ch.participantCount || 0} participants
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => handleDeleteChallenge(ch.id)}
                        aria-label={`Delete ${ch.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="card">
              <h3 style={{ marginBottom: '0.85rem' }}>Registered Users</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Household Type</th>
                      <th>City</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.uid || u.id || u.email}>
                        <td>
                          <strong>{u.name}</strong>
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`badge ${u.role === 'admin' ? 'badge-amber' : ''}`}>{u.role || 'user'}</span>
                        </td>
                        <td>{u.householdType || '—'}</td>
                        <td>{u.city || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'awareness' && (
            <div className="grid-2" style={{ alignItems: 'start' }}>
              <div className="card">
                <h3 style={{ marginBottom: '0.85rem' }}>Renewable Energy Awareness Modules</h3>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {awareness.map((src) => (
                    <div
                      key={src.id}
                      style={{
                        padding: '0.85rem',
                        background: 'var(--bg-muted)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <strong>{src.title}</strong>
                        <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{src.subtitle}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingSource({ ...src })}
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {editingSource && (
                <form className="card" onSubmit={handleSaveSource}>
                  <h3>Edit: {editingSource.title}</h3>
                  <div className="form-group" style={{ marginBottom: '0.8rem' }}>
                    <label>Summary</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={editingSource.summary}
                      onChange={(e) => setEditingSource({ ...editingSource, summary: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label>How It Works</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={editingSource.howItWorks}
                      onChange={(e) => setEditingSource({ ...editingSource, howItWorks: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save Changes
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingSource(null)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeTab === 'schemes' && (
            <div className="grid-2" style={{ alignItems: 'start' }}>
              <div className="card">
                <h3 style={{ marginBottom: '0.85rem' }}>Government Scheme Entries</h3>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {schemes.map((sch) => (
                    <div
                      key={sch.id}
                      style={{
                        padding: '0.85rem',
                        background: 'var(--bg-muted)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <strong>{sch.name}</strong>
                        <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{sch.category}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingScheme({ ...sch })}
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {editingScheme && (
                <form className="card" onSubmit={handleSaveScheme}>
                  <h3>Edit Scheme</h3>
                  <div className="form-group" style={{ marginBottom: '0.8rem' }}>
                    <label>Scheme Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingScheme.name}
                      onChange={(e) => setEditingScheme({ ...editingScheme, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '0.8rem' }}>
                    <label>Summary</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={editingScheme.summary}
                      onChange={(e) => setEditingScheme({ ...editingScheme, summary: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label>Official Portal URL</label>
                    <input
                      type="url"
                      className="form-control"
                      value={editingScheme.officialUrl}
                      onChange={(e) => setEditingScheme({ ...editingScheme, officialUrl: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save Scheme
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingScheme(null)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="card">
              <h3 style={{ marginBottom: '0.85rem' }}>Submitted Community Feedback</h3>
              {feedback.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                  No feedback messages submitted yet. Members can submit feedback on the Community page.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {feedback.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '0.9rem 1rem',
                        background: 'var(--bg-muted)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <strong>{item.subject}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {item.userName} • {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
