import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  Compass,
  Sun,
  Users,
  Landmark,
  CheckCircle2,
  Sprout,
} from 'lucide-react';
import EnergyCard from '../components/EnergyCard';
import { ENERGY_SOURCES } from '../data/awarenessData';
import { getAwarenessContent } from '../services/dataService';

export default function Home() {
  const [sources, setSources] = useState(ENERGY_SOURCES);

  useEffect(() => {
    getAwarenessContent()
      .then((data) => {
        if (Array.isArray(data) && data.length) setSources(data);
      })
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">
              <Sprout size={14} /> Community Renewable Energy Portal
            </span>
            <h1>Powering a Greener Tomorrow, Together.</h1>
            <p className="lead" style={{ maxWidth: '54ch' }}>
              Understand your energy consumption, explore renewable alternatives and take meaningful steps towards a
              sustainable community.
            </p>

            <div className="hero-actions">
              <Link to="/calculator" className="btn btn-primary">
                <Calculator size={18} />
                <span>Calculate My Energy Usage</span>
              </Link>
              <Link to="/explore" className="btn btn-secondary">
                <Compass size={18} />
                <span>Explore Renewable Energy</span>
              </Link>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1.25rem',
                marginTop: '2rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-subtle)',
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Built for households, students &amp; apartments</span>
              <span>•</span>
              <span>Transparent energy &amp; solar formulas</span>
              <span>•</span>
              <span>Verified government scheme links</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="/images/hero-community-solar.jpg"
              alt="Modern residential neighborhood with rooftop solar panels and green trees"
            />
            <div className="hero-caption">
              <span>Practical tools for everyday households and neighborhoods</span>
              <Link to="/solar" style={{ fontWeight: 600, color: 'var(--green-800)', whiteSpace: 'nowrap' }}>
                Try Solar Estimator →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction to GreenConnect */}
      <section className="page-section section-muted">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="eyebrow">Why GreenConnect</span>
              <h2>Bridging the gap between clean energy awareness and household action</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Many households and students want to lower electricity bills and adopt cleaner energy, yet find it hard
                to see which appliances consume the most power, whether their roof is suitable for solar, or how official
                subsidy portals work.
              </p>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                GreenConnect brings appliance-level electricity auditing, preliminary rooftop solar sizing, verified
                government scheme guides, and community energy-saving challenges together in one accessible portal.
              </p>
            </div>

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="card">
                <Calculator size={22} color="#1B4332" />
                <h3 style={{ marginTop: '0.6rem' }}>Appliance Audit</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Calculate daily and monthly kWh usage per appliance using clear wattage and runtime formulas.
                </p>
              </div>
              <div className="card">
                <Sun size={22} color="#B45309" />
                <h3 style={{ marginTop: '0.6rem' }}>Solar Sizing</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Estimate feasible rooftop capacity, generation, and payback with configurable assumptions.
                </p>
              </div>
              <div className="card">
                <Landmark size={22} color="#1B4332" />
                <h3 style={{ marginTop: '0.6rem' }}>Official Schemes</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Review verified PM Surya Ghar &amp; MNRE guidance with direct links to official portals.
                </p>
              </div>
              <div className="card">
                <Users size={22} color="#2D6A4F" />
                <h3 style={{ marginTop: '0.6rem' }}>Shared Action</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Join practical weekly challenges and take green pledges with your local community.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Renewable Energy Source Cards */}
      <section className="page-section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '2rem',
            }}
          >
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="eyebrow">Renewable Energy Hub</span>
              <h2>Explore clean energy technologies</h2>
              <p className="lead">
                Understand how solar, wind, biogas, and hydropower work, where they fit best, and their real-world
                trade-offs.
              </p>
            </div>
            <Link to="/explore" className="btn btn-secondary">
              <span>Open Full Learning Hub &amp; Quiz</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-4">
            {sources.slice(0, 4).map((source) => (
              <EnergyCard key={source.id} source={source} />
            ))}
          </div>
        </div>
      </section>

      {/* How the Platform Works */}
      <section className="page-section section-muted">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Simple 3-Step Workflow</span>
            <h2>How GreenConnect works</h2>
            <p className="lead">Move from curiosity to an informed household energy plan in minutes.</p>
          </div>

          <div className="grid-3">
            <div className="card">
              <span className="badge" style={{ marginBottom: '0.75rem' }}>
                Step 1
              </span>
              <h3>Measure Household Demand</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Enter your appliances, wattages, and daily hours in the Energy Calculator to identify your highest
                consuming devices and monthly electricity bill drivers.
              </p>
              <Link to="/calculator" style={{ fontWeight: 600, color: 'var(--green-800)', fontSize: '0.9rem' }}>
                Open Energy Calculator →
              </Link>
            </div>

            <div className="card">
              <span className="badge" style={{ marginBottom: '0.75rem' }}>
                Step 2
              </span>
              <h3>Check Rooftop Solar &amp; Schemes</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Use your monthly units and available roof area in the Solar Estimator, then explore PM Surya Ghar and
                MNRE eligibility details.
              </p>
              <Link to="/solar" style={{ fontWeight: 600, color: 'var(--green-800)', fontSize: '0.9rem' }}>
                Open Solar Estimator →
              </Link>
            </div>

            <div className="card">
              <span className="badge" style={{ marginBottom: '0.75rem' }}>
                Step 3
              </span>
              <h3>Save &amp; Act with Community</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Save assessments to your personal dashboard, track improvements over time, and participate in weekly
                household conservation challenges.
              </p>
              <Link to="/community" style={{ fontWeight: 600, color: 'var(--green-800)', fontSize: '0.9rem' }}>
                Explore Community →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Community Participation & Environmental Awareness */}
      <section className="page-section">
        <div className="container grid-2">
          <div className="card card-sage" style={{ padding: '2rem' }}>
            <span className="eyebrow">Community Participation</span>
            <h2>Small daily habits multiply across neighborhoods</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Join structured activities like the 7-Day Household Energy-Saving Challenge, switch off standby loads, and
              share green pledges with fellow residents and students.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'grid', gap: '0.55rem' }}>
              {[
                'Seven-day energy-saving checklist for households & hostels',
                'Transparent separation between self-reported actions and verified savings',
                'Green points for completed community milestones',
              ].map((item) => (
                <li key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.92rem' }}>
                  <CheckCircle2 size={17} color="#1B4332" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/community" className="btn btn-primary">
              <span>Join Community Challenges</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <span className="eyebrow">Environmental Awareness</span>
            <h2>Know what powers your home &amp; how to conserve</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Saving 1 kWh at home reduces demand on fossil-fuel power plants, lowers household bills, and shrinks the
              solar system capacity you need to cover your demand.
            </p>
            <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
              <div>
                <strong>Did you know?</strong> Replacing three 75W standard ceiling fans running 10 hours/day with 32W
                BLDC fans saves roughly <strong>38.7 kWh every month</strong>—nearly ₹290/month at ₹7.50/unit.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/explore#quiz" className="btn btn-secondary">
                Take the 5-Question Quiz
              </Link>
              <Link to="/schemes" className="btn btn-soft">
                View Government Schemes
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
