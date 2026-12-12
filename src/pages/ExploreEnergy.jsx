import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Lightbulb, RotateCcw, HelpCircle, ArrowRight } from 'lucide-react';
import {
  ENERGY_SOURCES,
  RENEWABLE_VS_NONRENEWABLE,
  CONSERVATION_TIPS,
  AWARENESS_QUIZ,
} from '../data/awarenessData';
import { getAwarenessContent } from '../services/dataService';

export default function ExploreEnergy() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sources, setSources] = useState(ENERGY_SOURCES);
  const [selectedId, setSelectedId] = useState(searchParams.get('source') || 'solar');

  // Quiz state
  const [answers, setAnswers] = useState({});
  const [showQuizSummary, setShowQuizSummary] = useState(false);

  useEffect(() => {
    getAwarenessContent()
      .then((data) => {
        if (Array.isArray(data) && data.length) setSources(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const param = searchParams.get('source');
    if (param && sources.some((s) => s.id === param)) {
      setSelectedId(param);
    }
  }, [searchParams, sources]);

  const activeSource = sources.find((s) => s.id === selectedId) || sources[0];

  function handleSelectSource(id) {
    setSelectedId(id);
    setSearchParams({ source: id });
  }

  function handleAnswer(questionId, optionIndex) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function resetQuiz() {
    setAnswers({});
    setShowQuizSummary(false);
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = AWARENESS_QUIZ.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Module B • Awareness Hub</span>
          <h1>Renewable Energy Learning Hub</h1>
          <p className="lead" style={{ maxWidth: '66ch' }}>
            Explore how major renewable energy technologies work, compare clean energy against conventional fossil
            fuels, discover everyday conservation tips, and test your understanding.
          </p>
        </div>
      </section>

      {/* Interactive Energy Source Explorer */}
      <section className="page-section-sm">
        <div className="container">
          <div className="tabs" role="tablist" aria-label="Renewable energy sources">
            {sources.map((src) => (
              <button
                key={src.id}
                type="button"
                role="tab"
                aria-selected={activeSource.id === src.id}
                className={`tab-btn ${activeSource.id === src.id ? 'active' : ''}`}
                onClick={() => handleSelectSource(src.id)}
              >
                {src.title}
              </button>
            ))}
          </div>

          {activeSource && (
            <div className="card" style={{ padding: '1.75rem' }}>
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <div>
                  <img
                    src={activeSource.image}
                    alt={activeSource.title}
                    style={{
                      width: '100%',
                      height: 300,
                      objectFit: 'cover',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                  <div style={{ marginTop: '1.25rem' }}>
                    <span className="badge" style={{ marginBottom: '0.5rem' }}>
                      {activeSource.badge || 'Renewable Resource'}
                    </span>
                    <h2 style={{ marginBottom: '0.35rem' }}>{activeSource.title}</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: '0 0 0.85rem' }}>
                      {activeSource.subtitle}
                    </p>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{activeSource.summary}</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '1.1rem' }}>
                  <div className="card card-sage">
                    <h3>How It Works</h3>
                    <p style={{ margin: 0, fontSize: '0.93rem', color: 'var(--text-secondary)' }}>
                      {activeSource.howItWorks}
                    </p>
                  </div>

                  <div className="card">
                    <h3>Practical Applications</h3>
                    <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.2rem', color: 'var(--text-secondary)' }}>
                      {(activeSource.applications || []).map((app) => (
                        <li key={app} style={{ marginBottom: '0.3rem', fontSize: '0.91rem' }}>
                          {app}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="card">
                      <h3 style={{ color: 'var(--green-800)' }}>Advantages</h3>
                      <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.1rem', color: 'var(--text-secondary)' }}>
                        {(activeSource.advantages || []).map((adv) => (
                          <li key={adv} style={{ marginBottom: '0.3rem', fontSize: '0.88rem' }}>
                            {adv}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="card">
                      <h3 style={{ color: 'var(--amber-700)' }}>Limitations</h3>
                      <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.1rem', color: 'var(--text-secondary)' }}>
                        {(activeSource.limitations || []).map((lim) => (
                          <li key={lim} style={{ marginBottom: '0.3rem', fontSize: '0.88rem' }}>
                            {lim}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Renewable vs Non-Renewable Comparison */}
      <section className="page-section section-muted">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Core Comparison</span>
            <h2>Renewable vs. Non-Renewable Energy</h2>
            <p className="lead">Key operational, environmental, and household differences at a glance.</p>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Comparison Factor</th>
                  <th>Renewable Energy (Solar, Wind, Biogas, Hydro)</th>
                  <th>Non-Renewable Energy (Coal, Oil, Gas)</th>
                </tr>
              </thead>
              <tbody>
                {RENEWABLE_VS_NONRENEWABLE.map((row) => (
                  <tr key={row.aspect}>
                    <td style={{ fontWeight: 600 }}>{row.aspect}</td>
                    <td>{row.renewable}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{row.nonRenewable}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Conservation Tips */}
      <section className="page-section-sm">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Everyday Efficiency</span>
            <h2>Practical Household Energy Conservation Tips</h2>
            <p className="lead">Reducing unnecessary consumption is always the fastest, lowest-cost first step.</p>
          </div>

          <div className="grid-3">
            {CONSERVATION_TIPS.map((item) => (
              <div key={item.category} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <Lightbulb size={18} color="#B45309" />
                  <span className="badge badge-amber">{item.category}</span>
                </div>
                <p style={{ margin: '0 0 0.65rem', fontSize: '0.93rem' }}>{item.tip}</p>
                <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--green-800)', fontWeight: 600 }}>
                  Impact: {item.impact}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Knowledge Quiz */}
      <section id="quiz" className="page-section section-muted">
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.75rem',
            }}
          >
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="eyebrow">
                <HelpCircle size={14} /> Interactive Check
              </span>
              <h2>Test Your Renewable Energy Knowledge</h2>
              <p className="lead">Select an option for instant feedback and explanations.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetQuiz}>
              <RotateCcw size={15} />
              <span>Reset Quiz</span>
            </button>
          </div>

          <div style={{ display: 'grid', gap: '1.15rem' }}>
            {AWARENESS_QUIZ.map((q, qIdx) => {
              const chosen = answers[q.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;

              return (
                <div key={q.id} className="card">
                  <h3 style={{ marginBottom: '0.85rem' }}>
                    {qIdx + 1}. {q.question}
                  </h3>
                  <div className="grid-2" style={{ gap: '0.65rem' }}>
                    {q.options.map((opt, idx) => {
                      const isSelected = chosen === idx;
                      const isRightOption = idx === q.correctIndex;
                      let border = 'var(--border-strong)';
                      let bg = 'var(--bg-surface)';

                      if (isAnswered) {
                        if (isRightOption) {
                          border = 'var(--green-700)';
                          bg = 'var(--bg-sage-tint)';
                        } else if (isSelected && !isRightOption) {
                          border = 'var(--red-700)';
                          bg = 'var(--red-50)';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleAnswer(q.id, idx)}
                          style={{
                            textAlign: 'left',
                            padding: '0.75rem 0.95rem',
                            borderRadius: 'var(--radius-sm)',
                            border: `1px solid ${border}`,
                            background: bg,
                            cursor: 'pointer',
                            fontSize: '0.92rem',
                            fontWeight: isSelected ? 600 : 400,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                          }}
                        >
                          <span>{opt}</span>
                          {isAnswered && isRightOption && <CheckCircle2 size={17} color="#1B4332" />}
                          {isAnswered && isSelected && !isRightOption && <XCircle size={17} color="#B91C1C" />}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className={`alert ${isCorrect ? 'alert-info' : 'alert-warning'}`} style={{ marginTop: '0.9rem' }}>
                      <div>
                        <strong>{isCorrect ? 'Correct!' : 'Not quite:'}</strong> {q.explanation}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="card card-sage"
            style={{
              marginTop: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <h3 style={{ marginBottom: '0.2rem' }}>
                Quiz Progress: {answeredCount} / {AWARENESS_QUIZ.length} answered — Score: {correctCount} /{' '}
                {AWARENESS_QUIZ.length}
              </h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {answeredCount === AWARENESS_QUIZ.length
                  ? 'Great job completing the awareness check! Next, audit your real household electricity usage.'
                  : 'Answer all 5 questions above to see your complete score.'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {answeredCount === AWARENESS_QUIZ.length && !showQuizSummary && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowQuizSummary(true)}>
                  View Summary Badge
                </button>
              )}
              <Link to="/calculator" className="btn btn-primary btn-sm">
                <span>Try Energy Calculator</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {showQuizSummary && (
            <div className="alert alert-info" style={{ marginTop: '1rem' }}>
              <div>
                <strong>Awareness Score:</strong> {correctCount} out of {AWARENESS_QUIZ.length} (
                {Math.round((correctCount / AWARENESS_QUIZ.length) * 100)}%).{' '}
                {correctCount >= 4
                  ? 'Excellent renewable energy fundamentals!'
                  : 'Review the energy source tabs above and try again anytime.'}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
