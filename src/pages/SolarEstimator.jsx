import { useMemo, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Sun,
  IndianRupee,
  Clock,
  SlidersHorizontal,
  RotateCcw,
  Save,
  AlertTriangle,
  CheckCircle2,
  Leaf,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import { useAuth } from '../context/AuthContext';
import {
  DEFAULT_SOLAR_ASSUMPTIONS,
  SOLAR_LOCATION_PRESETS,
  estimateSolarPotential,
  validateSolarInputs,
} from '../services/solarCalculator';
import { saveSolarAssessment } from '../services/dataService';

function createInitialInputs(routeState) {
  return {
    monthlyUnits: String(routeState?.monthlyUnits || 300),
    rooftopAreaSqM: '35',
    tariffPerUnit: String(routeState?.tariffPerUnit || 7.5),
    locationId: SOLAR_LOCATION_PRESETS[1].id,
    areaPerKwSqM: String(DEFAULT_SOLAR_ASSUMPTIONS.areaPerKwSqM),
    unitsPerKwPerDay: String(SOLAR_LOCATION_PRESETS[1].unitsPerKwPerDay),
    costPerKw: String(DEFAULT_SOLAR_ASSUMPTIONS.costPerKw),
  };
}

export default function SolarEstimator() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [inputs, setInputs] = useState(() => createInitialInputs(location.state));
  const [errors, setErrors] = useState({});
  const [showAssumptions, setShowAssumptions] = useState(true);
  const [includeRefSubsidy, setIncludeRefSubsidy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedPreset = useMemo(
    () => SOLAR_LOCATION_PRESETS.find((p) => p.id === inputs.locationId) || SOLAR_LOCATION_PRESETS[1],
    [inputs.locationId]
  );

  function handleInputChange(field, value) {
    setInputs((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'locationId') {
        const preset = SOLAR_LOCATION_PRESETS.find((p) => p.id === value);
        if (preset) {
          next.unitsPerKwPerDay = String(preset.unitsPerKwPerDay);
        }
      }
      return next;
    });
  }

  const validation = useMemo(() => validateSolarInputs(inputs), [inputs]);

  const result = useMemo(() => {
    if (!validation.valid) return null;
    return estimateSolarPotential({
      ...inputs,
      locationLabel: selectedPreset.label,
    });
  }, [inputs, selectedPreset.label, validation.valid]);

  function handleRecalculate(e) {
    e.preventDefault();
    const check = validateSolarInputs(inputs);
    setErrors(check.errors);
    if (check.valid) {
      setStatusMessage('Updated preliminary solar potential estimate.');
    }
  }

  function handleReset() {
    setInputs(createInitialInputs(null));
    setErrors({});
    setIncludeRefSubsidy(false);
    setStatusMessage('Estimator inputs and assumptions reset to defaults.');
  }

  async function handleSaveSolar() {
    if (!isAuthenticated || !user?.uid) {
      navigate('/login', { state: { from: '/solar' } });
      return;
    }
    if (!result) return;
    setSaving(true);
    try {
      await saveSolarAssessment(user.uid, result);
      setStatusMessage(
        user.isDemo
          ? 'Solar assessment saved locally in Demo Mode! View it on your Dashboard.'
          : 'Solar assessment saved to Cloud Firestore! View it on your Dashboard.'
      );
    } catch (err) {
      setStatusMessage(`Could not save solar assessment: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Module D • Rooftop Feasibility</span>
          <h1>Solar Potential &amp; Savings Estimator</h1>
          <p className="lead" style={{ maxWidth: '68ch' }}>
            Estimate an indicative rooftop solar system size, monthly generation, cost, and payback period using
            transparent, configurable engineering assumptions.
          </p>
        </div>
      </section>

      <section className="page-section-sm">
        <div className="container">
          {/* Mandatory Preliminary Disclaimer */}
          <div className="alert alert-warning" style={{ marginBottom: '1.5rem' }}>
            <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Preliminary Estimate Disclaimer:</strong> Results below are indicative educational estimates, not
              a formal engineering quote. Actual solar output depends on local sunlight, roof shading, tilt/orientation,
              weather, panel/inverter quality, and DISCOM net-metering rules. Government subsidy eligibility is not
              guaranteed and must be verified on{' '}
              <a
                href="https://pmsuryaghar.gov.in/"
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'underline', fontWeight: 600 }}
              >
                pmsuryaghar.gov.in
              </a>
              .
            </div>
          </div>

          {statusMessage && (
            <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
              <CheckCircle2 size={18} />
              <div>{statusMessage}</div>
            </div>
          )}

          <div className="grid-2" style={{ alignItems: 'start', marginBottom: '1.5rem' }}>
            {/* Input Form */}
            <form className="card" onSubmit={handleRecalculate} noValidate>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                }}
              >
                <h3 style={{ margin: 0 }}>Household &amp; Roof Parameters</h3>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
                  <RotateCcw size={14} />
                  <span>Reset</span>
                </button>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="solar-units">Monthly Electricity Usage (kWh / units) *</label>
                  <input
                    id="solar-units"
                    type="number"
                    min="1"
                    max="50000"
                    className="form-control"
                    value={inputs.monthlyUnits}
                    onChange={(e) => handleInputChange('monthlyUnits', e.target.value)}
                  />
                  {(errors.monthlyUnits || validation.errors.monthlyUnits) && (
                    <span className="input-error">{errors.monthlyUnits || validation.errors.monthlyUnits}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="solar-area">Shadow-Free Rooftop Area (m²) *</label>
                  <input
                    id="solar-area"
                    type="number"
                    min="1"
                    max="20000"
                    className="form-control"
                    value={inputs.rooftopAreaSqM}
                    onChange={(e) => handleInputChange('rooftopAreaSqM', e.target.value)}
                  />
                  {(errors.rooftopAreaSqM || validation.errors.rooftopAreaSqM) && (
                    <span className="input-error">{errors.rooftopAreaSqM || validation.errors.rooftopAreaSqM}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="solar-tariff">Electricity Tariff (₹ / unit) *</label>
                  <input
                    id="solar-tariff"
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="50"
                    className="form-control"
                    value={inputs.tariffPerUnit}
                    onChange={(e) => handleInputChange('tariffPerUnit', e.target.value)}
                  />
                  {(errors.tariffPerUnit || validation.errors.tariffPerUnit) && (
                    <span className="input-error">{errors.tariffPerUnit || validation.errors.tariffPerUnit}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="solar-location">Approximate Region / Irradiance Zone</label>
                  <select
                    id="solar-location"
                    className="form-control"
                    value={inputs.locationId}
                    onChange={(e) => handleInputChange('locationId', e.target.value)}
                  >
                    {SOLAR_LOCATION_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', margin: '0.6rem 0 1rem' }}>
                Region note: {selectedPreset.note}
              </p>

              {/* Transparent Configurable Assumptions */}
              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '1rem',
                  marginTop: '0.5rem',
                }}
              >
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setShowAssumptions((prev) => !prev)}
                  style={{ marginBottom: showAssumptions ? '0.9rem' : 0 }}
                >
                  <SlidersHorizontal size={15} />
                  <span>{showAssumptions ? 'Hide' : 'Configure'} Transparent Assumptions</span>
                </button>

                {showAssumptions && (
                  <div className="form-grid" style={{ background: 'var(--bg-muted)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                    <div className="form-group">
                      <label htmlFor="assump-area">Roof Area per kW (m² / kW)</label>
                      <input
                        id="assump-area"
                        type="number"
                        step="0.5"
                        min="5"
                        max="25"
                        className="form-control"
                        value={inputs.areaPerKwSqM}
                        onChange={(e) => handleInputChange('areaPerKwSqM', e.target.value)}
                      />
                      {validation.errors.areaPerKwSqM && (
                        <span className="input-error">{validation.errors.areaPerKwSqM}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="assump-yield">Avg. Daily Yield (kWh / kW / day)</label>
                      <input
                        id="assump-yield"
                        type="number"
                        step="0.1"
                        min="1.5"
                        max="7"
                        className="form-control"
                        value={inputs.unitsPerKwPerDay}
                        onChange={(e) => handleInputChange('unitsPerKwPerDay', e.target.value)}
                      />
                      {validation.errors.unitsPerKwPerDay && (
                        <span className="input-error">{validation.errors.unitsPerKwPerDay}</span>
                      )}
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label htmlFor="assump-cost">Indicative System Cost (₹ per kW, before any subsidy)</label>
                      <input
                        id="assump-cost"
                        type="number"
                        step="1000"
                        min="20000"
                        max="150000"
                        className="form-control"
                        value={inputs.costPerKw}
                        onChange={(e) => handleInputChange('costPerKw', e.target.value)}
                      />
                      {validation.errors.costPerKw && (
                        <span className="input-error">{validation.errors.costPerKw}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.15rem' }}>
                <button type="submit" className="btn btn-primary" disabled={!validation.valid}>
                  <Sun size={16} />
                  <span>Recalculate Potential</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSaveSolar}
                  disabled={!result || saving}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving...' : isAuthenticated ? 'Save Assessment' : 'Sign In to Save'}</span>
                </button>
              </div>
            </form>

            {/* Solar Potential Indicator & Methodology */}
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              {result ? (
                <>
                  <div className="card card-sage">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        flexWrap: 'wrap',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <h3 style={{ margin: 0 }}>Solar Potential Indicator</h3>
                      <span className={`badge ${result.recommendedCapacityKw > 0 ? '' : 'badge-amber'}`}>
                        {result.potentialLevel}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 0.9rem', color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
                      {result.potentialReason}
                    </p>
                    <div className="progress-track" style={{ marginBottom: '0.45rem' }}>
                      <div className="progress-fill" style={{ width: `${Math.min(100, result.offsetPercentage)}%` }} />
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--green-900)', fontWeight: 600 }}>
                      Estimated Demand Offset: {result.offsetPercentage}% of monthly usage (Demand requires ~
                      {result.demandBasedKw} kW; roof allows up to {result.maxAreaKw} kW)
                    </div>
                  </div>

                  <div className="card">
                    <h3>Optional Subsidy Reference Check (Not Guaranteed)</h3>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.6rem',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={includeRefSubsidy}
                        onChange={(e) => setIncludeRefSubsidy(e.target.checked)}
                        style={{ marginTop: 4 }}
                      />
                      <span>
                        Show indicative PM Surya Ghar CFA benchmark (₹30,000/kW up to 2 kW, ₹18,000/kW for 2–3 kW, max
                        ₹78,000). Subject to official eligibility and DISCOM approval.
                      </span>
                    </label>

                    {includeRefSubsidy && result.recommendedCapacityKw > 0 && (
                      <div className="alert alert-info" style={{ marginTop: '0.85rem' }}>
                        <div>
                          Indicative reference CFA for {result.recommendedCapacityKw} kW:{' '}
                          <strong>₹{result.indicativeSubsidyRef.toLocaleString('en-IN')}</strong> → Estimated net
                          outlay: <strong>₹{result.indicativeNetCost.toLocaleString('en-IN')}</strong> (approx.{' '}
                          {result.paybackYearsWithRefSubsidy} years payback).{' '}
                          <Link to="/schemes" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                            Check eligibility rules
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="alert alert-error">
                  <div>Correct the highlighted input errors to view solar sizing estimates.</div>
                </div>
              )}

              <div className="card">
                <h3>How This Estimate Is Calculated</h3>
                <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.15rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <li>
                    <strong>Demand Sizing:</strong> Monthly Units ÷ (Daily Yield × 30 days)
                  </li>
                  <li>
                    <strong>Roof Sizing:</strong> Shadow-Free Area ÷ Roof Area per kW ({inputs.areaPerKwSqM} m²/kW)
                  </li>
                  <li>
                    <strong>Recommended Capacity:</strong> Minimum of demand and roof limits, rounded in 0.5 kW steps
                  </li>
                  <li>
                    <strong>Gross Payback:</strong> Indicative Installation Cost ÷ Annual Bill Savings
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Results Summary Cards + Comparison Chart + Suggestions */}
          {result && (
            <>
              <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
                <StatCard
                  label="Suitable System Capacity"
                  value={`${result.recommendedCapacityKw} kW`}
                  subtext={result.areaLimited ? 'Constrained by rooftop area' : 'Matched to monthly demand'}
                  icon={Sun}
                  highlight
                />
                <StatCard
                  label="Est. Monthly Generation"
                  value={`${result.potentialMonthlyGeneration} kWh`}
                  subtext={`~${result.estimatedCo2OffsetKgMonthly} kg CO₂ offset/month`}
                  icon={Leaf}
                />
                <StatCard
                  label="Est. Monthly Bill Savings"
                  value={`₹${result.estimatedMonthlySavings.toLocaleString('en-IN')}`}
                  subtext={`Current bill ~₹${result.currentMonthlyBill.toLocaleString('en-IN')}/mo`}
                  icon={IndianRupee}
                />
                <StatCard
                  label="Gross Cost &amp; Payback"
                  value={
                    result.paybackYearsGross ? `~${result.paybackYearsGross} yrs` : 'N/A'
                  }
                  subtext={`Indicative cost ₹${result.indicativeGrossCost.toLocaleString('en-IN')}`}
                  icon={Clock}
                />
              </div>

              <div className="grid-2">
                <ChartCard
                  title="Estimated Monthly Bill Comparison (₹)"
                  subtitle="Projected grid electricity bill before vs. after rooftop solar"
                >
                  <div style={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                      <BarChart data={result.comparisonChart} margin={{ top: 10, right: 20, left: 5, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E3DFD4" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Monthly Bill']} />
                        <Bar dataKey="cost" fill="#2D6A4F" radius={[8, 8, 0, 0]} barSize={64} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>

                <div className="card">
                  <h3>Practical Next Steps &amp; Suggestions</h3>
                  <ul style={{ paddingLeft: '1.15rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.65rem' }}>
                    {result.suggestions.map((tip) => (
                      <li key={tip} style={{ fontSize: '0.92rem' }}>
                        {tip}
                      </li>
                    ))}
                  </ul>
                  <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <Link to="/schemes" className="btn btn-primary btn-sm">
                      Explore PM Surya Ghar Scheme
                    </Link>
                    <Link to="/calculator" className="btn btn-secondary btn-sm">
                      Refine Appliance Usage
                    </Link>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
