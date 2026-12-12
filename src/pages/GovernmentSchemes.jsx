import { useEffect, useState } from 'react';
import { ExternalLink, FileCheck2, Landmark, HelpCircle, Calendar, CheckCircle2 } from 'lucide-react';
import { GOVERNMENT_SCHEMES, SCHEMES_LAST_UPDATED, SCHEME_FAQS } from '../data/schemesData';
import { getSchemesContent } from '../services/dataService';

export default function GovernmentSchemes() {
  const [schemes, setSchemes] = useState(GOVERNMENT_SCHEMES);
  const [activeSchemeId, setActiveSchemeId] = useState(GOVERNMENT_SCHEMES[0].id);

  useEffect(() => {
    getSchemesContent()
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setSchemes(data);
        }
      })
      .catch(() => {});
  }, []);

  const activeScheme = schemes.find((s) => s.id === activeSchemeId) || schemes[0];

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Module E • Official Initiatives</span>
          <h1>Indian Government Renewable Energy Schemes</h1>
          <p className="lead" style={{ maxWidth: '68ch' }}>
            Verified reference information on rooftop solar and clean energy initiatives by the Ministry of New and
            Renewable Energy (MNRE), Government of India, with direct links to official portals.
          </p>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginTop: '1rem',
              fontSize: '0.86rem',
              color: 'var(--green-800)',
              fontWeight: 600,
            }}
          >
            <Calendar size={15} />
            <span>Last Updated: {SCHEMES_LAST_UPDATED}</span>
          </div>
        </div>
      </section>

      <section className="page-section-sm">
        <div className="container">
          <div className="tabs" role="tablist" aria-label="Government schemes">
            {schemes.map((scheme) => (
              <button
                key={scheme.id}
                type="button"
                role="tab"
                aria-selected={activeScheme.id === scheme.id}
                className={`tab-btn ${activeScheme.id === scheme.id ? 'active' : ''}`}
                onClick={() => setActiveSchemeId(scheme.id)}
              >
                {scheme.name.split('(')[0].trim()}
              </button>
            ))}
          </div>

          {activeScheme && (
            <div className="card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  marginBottom: '1.25rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <span className="badge" style={{ marginBottom: '0.5rem' }}>
                    {activeScheme.category}
                  </span>
                  <h2 style={{ marginBottom: '0.25rem' }}>{activeScheme.name}</h2>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    <Landmark size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                    {activeScheme.ministry}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <a
                    href={activeScheme.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <span>Official Portal</span>
                    <ExternalLink size={14} />
                  </a>
                  {activeScheme.secondaryUrl && (
                    <a
                      href={activeScheme.secondaryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <span>MNRE Resource</span>
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>

              <p style={{ color: 'var(--text-secondary)', marginTop: 0, marginBottom: '1.5rem' }}>
                {activeScheme.summary}
              </p>

              <div className="grid-2" style={{ gap: '1.25rem', marginBottom: '1.25rem' }}>
                <div className="card card-sage">
                  <h3>Verified Financial Assistance / Structure</h3>
                  <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.15rem', display: 'grid', gap: '0.45rem' }}>
                    {(activeScheme.subsidyDetails || []).map((item) => (
                      <li key={item} style={{ fontSize: '0.91rem', color: 'var(--text-main)' }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card">
                  <h3>Eligibility Criteria</h3>
                  <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.15rem', display: 'grid', gap: '0.45rem' }}>
                    {(activeScheme.eligibility || []).map((item) => (
                      <li key={item} style={{ fontSize: '0.91rem', color: 'var(--text-secondary)' }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid-2" style={{ gap: '1.25rem' }}>
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <FileCheck2 size={18} color="#1B4332" />
                    <h3 style={{ margin: 0 }}>Required Documents</h3>
                  </div>
                  <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.15rem', display: 'grid', gap: '0.4rem' }}>
                    {(activeScheme.documents || []).map((doc) => (
                      <li key={doc} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <CheckCircle2 size={18} color="#2D6A4F" />
                    <h3 style={{ margin: 0 }}>Official Application Process</h3>
                  </div>
                  <ol style={{ margin: '0.5rem 0 0', paddingLeft: '1.2rem', display: 'grid', gap: '0.45rem' }}>
                    {(activeScheme.applicationSteps || []).map((step) => (
                      <li key={step} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="alert alert-warning" style={{ marginTop: '1.25rem' }}>
                <div>
                  <strong>Important Notice:</strong> Always confirm current subsidy guidelines, empanelled vendor lists,
                  and state DISCOM rules directly on{' '}
                  <a
                    href="https://pmsuryaghar.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: 'underline', fontWeight: 600 }}
                  >
                    pmsuryaghar.gov.in
                  </a>{' '}
                  or{' '}
                  <a
                    href="https://mnre.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: 'underline', fontWeight: 600 }}
                  >
                    mnre.gov.in
                  </a>{' '}
                  before making any payments.
                </div>
              </div>
            </div>
          )}

          {/* FAQs */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <HelpCircle size={20} color="#1B4332" />
              <h2 style={{ margin: 0 }}>Frequently Asked Questions</h2>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              {SCHEME_FAQS.map((faq) => (
                <div
                  key={faq.question}
                  style={{
                    background: 'var(--bg-muted)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1rem 1.1rem',
                  }}
                >
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>{faq.question}</h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
