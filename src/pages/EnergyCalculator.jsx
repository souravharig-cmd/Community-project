import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Plus,
  Trash2,
  Pencil,
  Save,
  RotateCcw,
  Sun,
  Zap,
  IndianRupee,
  TrendingUp,
  Leaf,
  CheckCircle2,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import { useAuth } from '../context/AuthContext';
import {
  APPLIANCE_PRESETS,
  DEFAULT_TARIFF_PER_UNIT,
  SAMPLE_APPLIANCES,
  calculateHouseholdSummary,
  validateAppliance,
  validateTariff,
} from '../services/energyCalculator';
import { getAppliances, saveAppliances, saveEnergyAssessment } from '../services/dataService';

const CHART_COLORS = ['#1B4332', '#2D6A4F', '#40916C', '#74C69D', '#D97706', '#6C7971', '#A3B18A'];

const EMPTY_FORM = {
  name: '',
  category: 'General',
  wattage: '',
  quantity: '1',
  hoursPerDay: '',
};

export default function EnergyCalculator() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [appliances, setAppliances] = useState(SAMPLE_APPLIANCES);
  const [tariff, setTariff] = useState(String(DEFAULT_TARIFF_PER_UNIT));
  const [tariffError, setTariffError] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [editingId, setEditingId] = useState(null);

  const [statusMessage, setStatusMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // Load saved user appliances if signed in
  useEffect(() => {
    if (!user?.uid) return;
    getAppliances(user.uid)
      .then((saved) => {
        if (saved?.appliances?.length) {
          setAppliances(saved.appliances);
          if (saved.tariffPerUnit !== undefined) {
            setTariff(String(saved.tariffPerUnit));
          }
        }
      })
      .catch(() => {});
  }, [user?.uid]);

  const parsedTariff = useMemo(() => {
    const val = Number(tariff);
    return Number.isFinite(val) && val >= 0 ? val : 0;
  }, [tariff]);

  const summary = useMemo(() => {
    return calculateHouseholdSummary(appliances, parsedTariff);
  }, [appliances, parsedTariff]);

  function handleTariffChange(value) {
    setTariff(value);
    setTariffError(validateTariff(value));
  }

  function handlePresetSelect(e) {
    const name = e.target.value;
    if (!name) return;
    const preset = APPLIANCE_PRESETS.find((p) => p.name === name);
    if (preset) {
      setForm({
        name: preset.name,
        category: preset.category,
        wattage: String(preset.wattage),
        quantity: '1',
        hoursPerDay: String(preset.hoursPerDay),
      });
      setFormErrors({});
    }
  }

  function handleSubmitAppliance(e) {
    e.preventDefault();
    const candidate = {
      name: form.name.trim(),
      category: form.category || 'General',
      wattage: Number(form.wattage),
      quantity: Number(form.quantity),
      hoursPerDay: Number(form.hoursPerDay),
    };

    const { valid, errors } = validateAppliance(candidate);
    if (!valid) {
      setFormErrors(errors);
      return;
    }

    if (editingId) {
      setAppliances((prev) => prev.map((item) => (item.id === editingId ? { ...candidate, id: editingId } : item)));
      setEditingId(null);
      setStatusMessage(`Updated "${candidate.name}".`);
    } else {
      setAppliances((prev) => [...prev, { ...candidate, id: `app-${Date.now()}` }]);
      setStatusMessage(`Added "${candidate.name}" to your household list.`);
    }

    setForm(EMPTY_FORM);
    setFormErrors({});
  }

  function handleEdit(appliance) {
    setEditingId(appliance.id);
    setForm({
      name: appliance.name,
      category: appliance.category || 'General',
      wattage: String(appliance.wattage),
      quantity: String(appliance.quantity),
      hoursPerDay: String(appliance.hoursPerDay),
    });
    setFormErrors({});
  }

  function handleRemove(id) {
    setAppliances((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
  }

  function handleLoadSample() {
    setAppliances(SAMPLE_APPLIANCES);
    setTariff(String(DEFAULT_TARIFF_PER_UNIT));
    setTariffError('');
    setEditingId(null);
    setForm(EMPTY_FORM);
    setStatusMessage('Loaded sample Indian household appliances.');
  }

  function handleClearAll() {
    setAppliances([]);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setStatusMessage('Cleared appliance list. Add appliances below to start a fresh calculation.');
  }

  async function handleSaveAssessment() {
    if (!isAuthenticated || !user?.uid) {
      navigate('/login', { state: { from: '/calculator' } });
      return;
    }
    if (appliances.length === 0) {
      setStatusMessage('Add at least one appliance before saving an assessment.');
      return;
    }
    if (tariffError) return;

    setSaving(true);
    try {
      await saveAppliances(user.uid, appliances, parsedTariff);
      await saveEnergyAssessment(user.uid, summary);
      setStatusMessage(
        user.isDemo
          ? 'Assessment saved locally in Demo Mode! View it anytime on your Dashboard.'
          : 'Assessment saved to Cloud Firestore! View it on your Dashboard.'
      );
    } catch (err) {
      setStatusMessage(`Could not save assessment: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  function handleGoToSolar() {
    navigate('/solar', {
      state: {
        monthlyUnits: Math.max(1, Math.round(summary.monthlyUnits)),
        tariffPerUnit: parsedTariff || DEFAULT_TARIFF_PER_UNIT,
      },
    });
  }

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Module C • Household Audit</span>
          <h1>Household Electricity Consumption Calculator</h1>
          <p className="lead" style={{ maxWidth: '66ch' }}>
            Add your household appliances to compute daily units, monthly kWh consumption, estimated monthly electricity
            bill, and highest-consuming devices. Formula: <code>Units = (Wattage × Quantity × Hours) / 1000</code>.
          </p>
        </div>
      </section>

      <section className="page-section-sm">
        <div className="container">
          {/* Action Toolbar */}
          <div
            className="card"
            style={{
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ minWidth: '210px' }}>
                <label htmlFor="tariff-input">Electricity Tariff (₹ per unit / kWh)</label>
                <input
                  id="tariff-input"
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  className="form-control"
                  value={tariff}
                  onChange={(e) => handleTariffChange(e.target.value)}
                />
                {tariffError && <span className="input-error">{tariffError}</span>}
              </div>

              <span className="badge badge-neutral" style={{ marginTop: '1.35rem' }}>
                Sample appliances pre-loaded for instant demo
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLoadSample}>
                <RotateCcw size={15} />
                <span>Load Sample Data</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearAll}>
                Clear All
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSaveAssessment}
                disabled={saving || Boolean(tariffError)}
              >
                <Save size={15} />
                <span>{saving ? 'Saving...' : isAuthenticated ? 'Save to Dashboard' : 'Sign In to Save'}</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
              <CheckCircle2 size={18} />
              <div>{statusMessage}</div>
            </div>
          )}

          {/* Summary Stat Cards */}
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            <StatCard
              label="Daily Consumption"
              value={`${summary.dailyUnits} kWh`}
              subtext={`${summary.totalQuantity} total appliance units`}
              icon={Zap}
            />
            <StatCard
              label="Monthly Consumption"
              value={`${summary.monthlyUnits} kWh`}
              subtext={`${summary.annualUnits} kWh / year (30-day basis)`}
              icon={TrendingUp}
              highlight
            />
            <StatCard
              label="Estimated Monthly Cost"
              value={`₹${summary.monthlyCost.toLocaleString('en-IN')}`}
              subtext={`At ₹${summary.tariffPerUnit}/unit (approx. ₹${summary.annualCost.toLocaleString('en-IN')}/yr)`}
              icon={IndianRupee}
            />
            <StatCard
              label="Indicative CO₂ Footprint"
              value={`${summary.estimatedCo2KgMonthly} kg/mo`}
              subtext="Indicative grid avg (~0.82 kg CO₂/kWh)"
              icon={Leaf}
            />
          </div>

          {/* Add / Edit Appliance Form + Top Consumers */}
          <div className="grid-2" style={{ alignItems: 'start', marginBottom: '1.5rem' }}>
            <div className="card">
              <h3 style={{ marginBottom: '0.35rem' }}>
                {editingId ? 'Edit Appliance' : 'Add Household Appliance'}
              </h3>
              <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Pick a common preset or enter custom appliance specifications.
              </p>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label htmlFor="preset-select">Quick-Fill Common Appliance (Optional)</label>
                <select id="preset-select" className="form-control" defaultValue="" onChange={handlePresetSelect}>
                  <option value="">-- Select a preset appliance --</option>
                  {APPLIANCE_PRESETS.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} ({p.wattage} W, ~{p.hoursPerDay} hrs/day)
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleSubmitAppliance} noValidate>
                <div className="form-grid">
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="app-name">Appliance Name *</label>
                    <input
                      id="app-name"
                      type="text"
                      className="form-control"
                      placeholder="e.g., Ceiling Fan, Split AC, Refrigerator"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    {formErrors.name && <span className="input-error">{formErrors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="app-wattage">Wattage (W) *</label>
                    <input
                      id="app-wattage"
                      type="number"
                      min="1"
                      max="25000"
                      className="form-control"
                      placeholder="e.g., 75"
                      value={form.wattage}
                      onChange={(e) => setForm({ ...form, wattage: e.target.value })}
                    />
                    {formErrors.wattage && <span className="input-error">{formErrors.wattage}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="app-qty">Quantity *</label>
                    <input
                      id="app-qty"
                      type="number"
                      min="1"
                      max="100"
                      step="1"
                      className="form-control"
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    />
                    {formErrors.quantity && <span className="input-error">{formErrors.quantity}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="app-hours">Avg. Daily Usage (Hours) *</label>
                    <input
                      id="app-hours"
                      type="number"
                      min="0.1"
                      max="24"
                      step="0.25"
                      className="form-control"
                      placeholder="e.g., 6"
                      value={form.hoursPerDay}
                      onChange={(e) => setForm({ ...form, hoursPerDay: e.target.value })}
                    />
                    {formErrors.hoursPerDay && <span className="input-error">{formErrors.hoursPerDay}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="app-cat">Category</label>
                    <select
                      id="app-cat"
                      className="form-control"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      <option value="Cooling">Cooling</option>
                      <option value="Lighting">Lighting</option>
                      <option value="Kitchen">Kitchen</option>
                      <option value="Heating">Heating</option>
                      <option value="Laundry">Laundry</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Office">Office</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1.1rem' }}>
                  <button type="submit" className="btn btn-primary">
                    <Plus size={16} />
                    <span>{editingId ? 'Save Changes' : 'Add Appliance'}</span>
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setForm(EMPTY_FORM);
                        setFormErrors({});
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Highest Consuming & Suggestions */}
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <div className="card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    marginBottom: '0.9rem',
                  }}
                >
                  <h3 style={{ margin: 0 }}>Highest-Consuming Appliances</h3>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={handleGoToSolar}
                    disabled={summary.monthlyUnits <= 0}
                  >
                    <Sun size={15} />
                    <span>Estimate Solar</span>
                  </button>
                </div>

                {summary.topConsumers.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                    Add appliances to identify your top electricity consumers.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.85rem' }}>
                    {summary.topConsumers.map((item) => (
                      <div key={item.id}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.9rem',
                            marginBottom: '0.3rem',
                          }}
                        >
                          <strong>{item.name}</strong>
                          <span>
                            {item.monthlyUnits} kWh ({item.percentage}%) • ₹{item.monthlyCost}
                          </span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${Math.min(100, item.percentage)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card card-sage">
                <h3 style={{ marginBottom: '0.75rem' }}>Tailored Energy-Saving Suggestions</h3>
                {summary.suggestions.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Add household appliances to receive targeted efficiency tips.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {summary.suggestions.map((sug) => (
                      <div
                        key={sug.title}
                        style={{
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--sage-200)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '0.8rem 0.95rem',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--green-900)' }}>
                          {sug.title}
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                          {sug.detail}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Charts */}
          {summary.breakdown.length > 0 && (
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              <ChartCard
                title="Monthly Consumption by Appliance (kWh)"
                subtitle="30-day estimated electricity units per appliance entry"
              >
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <BarChart data={summary.breakdown} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E3DFD4" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-15} textAnchor="end" height={55} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(val) => [`${val} kWh`, 'Monthly Usage']} />
                      <Bar dataKey="monthlyUnits" fill="#1B4332" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              <ChartCard
                title="Share of Monthly Electricity Bill"
                subtitle="Percentage contribution of each appliance"
              >
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={summary.breakdown}
                        dataKey="monthlyUnits"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        label={({ percentage }) => `${percentage}%`}
                      >
                        {summary.breakdown.map((entry, idx) => (
                          <Cell key={entry.id} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => [`${val} kWh`, 'Monthly Units']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          )}

          {/* Appliance-wise Table */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <h3 style={{ margin: 0 }}>Appliance-Wise Consumption Breakdown</h3>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {summary.breakdown.length} appliance entries
              </span>
            </div>

            {summary.breakdown.length === 0 ? (
              <div className="alert alert-warning">
                <div>No appliances added yet. Use the form above or click “Load Sample Data” to begin.</div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Appliance</th>
                      <th>Wattage</th>
                      <th>Qty</th>
                      <th>Hrs / Day</th>
                      <th>Daily Units</th>
                      <th>Monthly Units</th>
                      <th>Est. Monthly Cost</th>
                      <th>Share</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.breakdown.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.category}</div>
                        </td>
                        <td>{item.wattage} W</td>
                        <td>{item.quantity}</td>
                        <td>{item.hoursPerDay} h</td>
                        <td>{item.dailyUnits} kWh</td>
                        <td>
                          <strong>{item.monthlyUnits} kWh</strong>
                        </td>
                        <td>₹{item.monthlyCost.toLocaleString('en-IN')}</td>
                        <td>{item.percentage}%</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleEdit(item)}
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-sm"
                              onClick={() => handleRemove(item.id)}
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
