import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function EnergyCard({ source, onSelect }) {
  return (
    <article className="energy-card">
      <img src={source.image} alt={source.title} className="energy-card-img" loading="lazy" />
      <div className="energy-card-body">
        {source.badge && (
          <span className="badge" style={{ marginBottom: '0.65rem' }}>
            {source.badge}
          </span>
        )}
        <h3 style={{ marginBottom: '0.35rem' }}>{source.title}</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 1rem', flex: 1 }}>
          {source.summary}
        </p>
        {onSelect ? (
          <button type="button" className="btn btn-soft btn-sm" onClick={() => onSelect(source.id)}>
            <span>Learn How It Works</span>
            <ArrowRight size={15} />
          </button>
        ) : (
          <Link to={`/explore?source=${source.id}`} className="btn btn-soft btn-sm">
            <span>Explore {source.title}</span>
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </article>
  );
}
