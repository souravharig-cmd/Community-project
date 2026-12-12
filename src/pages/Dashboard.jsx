import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  Zap,
  IndianRupee,
  Sun,
  Award,
  Calculator,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import { useAuth } from '../context/AuthContext';
import {
  getEnergyAssessments,
  getSolarAssessments,
  getUserChallengeProgress,
} from '../services/dataService';

export default function Dashboard() {
  const { user } = useAuth();
  const [energyHistory, setEnergyHistory] = useState([]);
  const [solarHistory, setSolarHistory] = useState([]);
  const [challengeProgress, setChallengeProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      if (!user?.uid) return;
      setLoading(true);
      try {
        const [eList, sList, cMap] = await Promise.all([
          getEnergyAssessments(user.uid),
          getSolarAssessments(user.uid),
          getUserChallengeProgress(user.uid),
        ]);
        if (!mounted) return;
        setEnergyHistory(eList || []);
        setSolarHistory(sList || []);
        setChallengeProgress(cMap || {});
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const latestEnergy = energyHistory[0] || null;
  const latestSolar = solarHistory[0] || null;
  const progressValues = Object.values(challengeProgress);
  const completedChallenges = progressValues.filter((c) => c.completed).length;
  const totalPoints = progressValues.reduce((acc, c) => acc + (Number(c.pointsEarned) || 0), 0);

  const hasAnyAssessment = Boolean(latestEnergy || latestSolar);

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <span className="eyebrow">Module F • Personal Dashboard</span>
              <h1>Welcome, {user?.name || 'Member'}</h1>
              <p className="lead">
                {user?.householdType || 'Household'}
                {user?.city ? ` • ${user.city}` : ''} — Track your saved electricity audits, rooftop solar estimates,
                and community progress.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link to="/calculator" className="btn btn-primary btn-sm">
                <Calculator size={15} />
                <span>New Energy Audit</span>
              </Link>
              <Link to="/solar" className="btn btn-secondary btn-sm">
                <Sun size={15} />
                <span>New Solar Estimate</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section-sm">
        <div className="container">
          {loading ? (
            <div className="card">Loading your household dashboard...</div>
          ) : !hasAnyAssessment ? (
            /* Helpful Empty State */
            <div className="card card-sage" style={{ padding: '2.25rem', textAlign: 'center' }}>
              <Zap size={36} color="#1B4332" style={{ margin: '0 auto 0.75rem' }} />
              <h2>No Saved Energy Assessments Yet</h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '54ch', margin: '0 auto 1.5rem' }}>
                Start by calculating your household electricity consumption or estimating your rooftop solar potential.
                Once you click “Save to Dashboard”, your charts and recommendations will appear right here.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/calculator" className="btn btn-primary">
                  <span>Start Household Energy Assessment</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/solar" className="btn btn-secondary">
                  <span>Run Solar Potential Estimator</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Top Metrics */}
              <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
                <StatCard
                  label="Latest Monthly Usage"
                  value={latestEnergy ? `${latestEnergy.monthlyUnits} kWh` : 'Not audited'}
                  subtext={latestEnergy ? `${latestEnergy.dailyUnits} kWh/day` : 'Run Energy Calculator'}
                  icon={Zap}
                  highlight={Boolean(latestEnergy)}
                />
                <StatCard
                  label="Est. Monthly Electricity Cost"
                  value={latestEnergy ? `₹${latestEnergy.monthlyCost.toLocaleString('en-IN')}` : '—'}
                  subtext={latestEnergy ? `At ₹${latestEnergy.tariffPerUnit}/unit` : 'Save an audit to view'}
                  icon={IndianRupee}
                />
                <StatCard
                  label="Recommended Solar Size"
                  value={latestSolar ? `${latestSolar.recommendedCapacityKw} kW` : 'Not estimated'}
                  subtext={
                    latestSolar
                      ? `Est. savings ₹${latestSolar.estimatedMonthlySavings.toLocaleString('en-IN')}/mo`
                      : 'Run Solar Estimator'
                  }
                  icon={Sun}
                />
                <StatCard
                  label="Community Green Points"
                  value={`${totalPoints} pts`}
                  subtext={`${completedChallenges} challenges completed (${progressValues.length} joined)`}
                  icon={Award}
                />
              </div>

              {/* Charts & Recommendations */}
              <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
                {latestEnergy?.breakdown?.length ? (
                  <ChartCard
                    title="Latest Appliance Breakdown (kWh / month)"
                    subtitle={`Recorded ${new Date(latestEnergy.createdAt).toLocaleDateString()}`}
                  >
                    <div style={{ width: '100%', height: 280 }}>
                      <ResponsiveContainer>
                        <BarChart data={latestEnergy.breakdown} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E3DFD4" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={55} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip formatter={(val) => [`${val} kWh`, 'Monthly Usage']} />
                          <Bar dataKey="monthlyUnits" fill="#1B4332" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>
                ) : (
                  <div className="card">
                    <h3>Appliance Breakdown</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      Save an appliance calculation in the Energy Calculator to view your appliance breakdown chart.
                    </p>
                    <Link to="/calculator" className="btn btn-soft btn-sm">
                      Open Energy Calculator
                    </Link>
                  </div>
                )}

                <div className="card card-sage">
                  <h3>Personalized Energy Recommendations</h3>
                  {latestEnergy?.suggestions?.length ? (
                    <div style={{ display: 'grid', gap: '0.7rem', marginTop: '0.75rem' }}>
                      {latestEnergy.suggestions.map((sug) => (
                        <div
                          key={sug.title}
                          style={{
                            background: 'var(--bg-surface)',
                            padding: '0.8rem 0.95rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--sage-200)',
                          }}
                        >
                          <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{sug.title}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                            {sug.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--text-secondary)' }}>
                      Complete an energy audit to receive targeted recommendations.
                    </p>
                  )}
                </div>
              </div>

              {/* Solar Assessment Summary & Assessment History */}
              <div className="grid-2">
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <Clock size={18} color="#1B4332" />
                    <h3 style={{ margin: 0 }}>Previous Energy Assessments</h3>
                  </div>

                  {energyHistory.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>No energy audits saved yet.</p>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Daily kWh</th>
                            <th>Monthly kWh</th>
                            <th>Est. Cost</th>
                          </tr>
                        </thead>
                        <tbody>
                          {energyHistory.map((item) => (
                            <tr key={item.id}>
                              <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                              <td>{item.dailyUnits}</td>
                              <td>
                                <strong>{item.monthlyUnits}</strong>
                              </td>
                              <td>₹{Number(item.monthlyCost || 0).toLocaleString('en-IN')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <Sun size={18} color="#B45309" />
                    <h3 style={{ margin: 0 }}>Previous Solar Assessments</h3>
                  </div>

                  {solarHistory.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                      No solar estimates saved yet.{' '}
                      <Link to="/solar" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                        Run one now
                      </Link>
                    </p>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Capacity</th>
                            <th>Est. Gen</th>
                            <th>Est. Savings</th>
                            <th>Payback</th>
                          </tr>
                        </thead>
                        <tbody>
                          {solarHistory.map((item) => (
                            <tr key={item.id}>
                              <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                              <td>
                                <strong>{item.recommendedCapacityKw} kW</strong>
                              </td>
                              <td>{item.potentialMonthlyGeneration} kWh</td>
                              <td>₹{Number(item.estimatedMonthlySavings || 0).toLocaleString('en-IN')}/mo</td>
                              <td>{item.paybackYearsGross ? `~${item.paybackYearsGross} yrs` : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Community Activity Summary */}
          <div className="card" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CheckCircle2 size={22} color="#2D6A4F" />
              <div>
                <h3 style={{ margin: 0 }}>Community Challenges &amp; Pledges</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  You have joined {progressValues.length} challenge(s) and earned {totalPoints} green points.
                </p>
              </div>
            </div>
            <Link to="/community" className="btn btn-soft btn-sm">
              Go to Community Hub →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
