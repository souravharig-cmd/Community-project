import { Link } from 'react-router-dom';
import { Leaf, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: '#2D6A4F',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Leaf size={18} color="#fff" />
              </span>
              <strong style={{ fontSize: '1.1rem', color: '#fff' }}>GreenConnect</strong>
            </div>
            <p style={{ color: '#c8d6cb', fontSize: '0.9rem', margin: 0, maxWidth: '34ch' }}>
              Community Renewable Energy Awareness and Management Portal — empowering households, students, and
              neighborhoods to understand electricity usage and transition toward clean energy.
            </p>
          </div>

          <div>
            <h4>Core Tools</h4>
            <ul>
              <li>
                <Link to="/calculator">Household Energy Calculator</Link>
              </li>
              <li>
                <Link to="/solar">Solar Potential Estimator</Link>
              </li>
              <li>
                <Link to="/explore">Renewable Energy Hub</Link>
              </li>
              <li>
                <Link to="/dashboard">Personal Dashboard</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Community &amp; Policy</h4>
            <ul>
              <li>
                <Link to="/schemes">Government Schemes</Link>
              </li>
              <li>
                <Link to="/community">Energy Challenges &amp; Pledges</Link>
              </li>
              <li>
                <Link to="/login">Member Login</Link>
              </li>
              <li>
                <Link to="/register">Create Account</Link>
              </li>
              <li>
                <Link to="/admin/login">Admin Portal</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Official Portals</h4>
            <ul>
              <li>
                <a href="https://pmsuryaghar.gov.in/" target="_blank" rel="noreferrer">
                  PM Surya Ghar Portal <ExternalLink size={12} style={{ display: 'inline' }} />
                </a>
              </li>
              <li>
                <a href="https://mnre.gov.in/" target="_blank" rel="noreferrer">
                  MNRE India <ExternalLink size={12} style={{ display: 'inline' }} />
                </a>
              </li>
            </ul>
            <p style={{ fontSize: '0.8rem', color: '#9eb4a3', marginTop: '0.85rem' }}>
              Estimates shown on GreenConnect are preliminary educational projections and not guaranteed utility or
              subsidy outcomes.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>GreenConnect — College Community &amp; Societal Project</span>
          <span>Built with React, Vite, Recharts &amp; Firebase</span>
        </div>
      </div>
    </footer>
  );
}
