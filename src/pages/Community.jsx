import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, MessageSquare, Sparkles, Users, Send } from 'lucide-react';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_CHALLENGES, GREEN_PLEDGE_OPTIONS } from '../data/communityData';
import {
  getChallenges,
  getCommunityActions,
  getUserChallengeProgress,
  joinChallenge,
  submitFeedback,
  submitGreenPledge,
  toggleChallengeStep,
} from '../services/dataService';

export default function Community() {
  const { user, isAuthenticated } = useAuth();

  const [challenges, setChallenges] = useState(DEFAULT_CHALLENGES);
  const [progressMap, setProgressMap] = useState({});
  const [actions, setActions] = useState([]);

  const [selectedPledge, setSelectedPledge] = useState(GREEN_PLEDGE_OPTIONS[0]);
  const [customPledge, setCustomPledge] = useState('');
  const [pledgeStatus, setPledgeStatus] = useState('');

  // Community Feedback Form
  const [fbSubject, setFbSubject] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbStatus, setFbStatus] = useState('');

  useEffect(() => {
    async function load() {
      const [chList, actList] = await Promise.all([getChallenges(), getCommunityActions()]);
      setChallenges(chList);
      setActions(actList);
      if (user?.uid) {
        const pMap = await getUserChallengeProgress(user.uid);
        setProgressMap(pMap);
      } else {
        setProgressMap({});
      }
    }
    load();
  }, [user?.uid]);

  async function handleJoin(challenge) {
    if (!isAuthenticated || !user?.uid) return;
    const entry = await joinChallenge(user.uid, challenge);
    setProgressMap((prev) => ({ ...prev, [challenge.id]: entry }));
    const updated = await getChallenges();
    setChallenges(updated);
  }

  async function handleToggleStep(challenge, stepIndex) {
    if (!isAuthenticated || !user?.uid) return;
    const updatedEntry = await toggleChallengeStep(user.uid, challenge, stepIndex);
    setProgressMap((prev) => ({ ...prev, [challenge.id]: updatedEntry }));
  }

  async function handlePledgeSubmit(e) {
    e.preventDefault();
    if (!isAuthenticated || !user?.uid) return;
    const text = customPledge.trim() || selectedPledge;
    if (!text) return;
    const created = await submitGreenPledge(user.uid, user.name, text);
    setActions((prev) => [created, ...prev]);
    setCustomPledge('');
    setPledgeStatus('Your green pledge has been recorded as a user-reported community action!');
  }

  async function handleFeedbackSubmit(e) {
    e.preventDefault();
    if (!isAuthenticated || !user?.uid) return;
    if (!fbSubject.trim() || !fbMessage.trim()) {
      setFbStatus('Please enter both a subject and message.');
      return;
    }
    await submitFeedback({
      userId: user.uid,
      userName: user.name,
      userEmail: user.email,
      subject: fbSubject,
      message: fbMessage,
    });
    setFbSubject('');
    setFbMessage('');
    setFbStatus('Thank you! Your feedback has been submitted for community coordinators.');
  }

  const totalReportedParticipants = challenges.reduce((acc, c) => acc + (Number(c.participantCount) || 0), 0);
  const myJoinedCount = Object.values(progressMap).filter((p) => p.joined).length;
  const myCompletedCount = Object.values(progressMap).filter((p) => p.completed).length;
  const myGreenPoints = Object.values(progressMap).reduce((acc, p) => acc + (Number(p.pointsEarned) || 0), 0);

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Module G • Collective Action</span>
          <h1>Community Energy Challenges &amp; Green Pledges</h1>
          <p className="lead" style={{ maxWidth: '68ch' }}>
            Participate in weekly conservation challenges, track personal action steps, earn green points, and take a
            public pledge with your neighbors and classmates.
          </p>
        </div>
      </section>

      <section className="page-section-sm">
        <div className="container">
          {/* Transparency Banner */}
          <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
            <div>
              <strong>Transparency Note:</strong> Participation counts and green pledges reflect{' '}
              <em>user-reported community actions</em> (including clearly marked demo seed items in Demo Mode) and are
              not claimed as utility-metered energy savings.
            </div>
          </div>

          {/* Community Overview Stats */}
          <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
            <StatCard
              label="Active Challenges"
              value={challenges.length}
              subtext="Weekly & habit-based tracks"
              icon={Sparkles}
            />
            <StatCard
              label="Reported Challenge Joins"
              value={totalReportedParticipants}
              subtext="User-reported participation"
              icon={Users}
            />
            <StatCard
              label="Community Pledges"
              value={actions.length}
              subtext="Shared household commitments"
              icon={CheckCircle2}
            />
            <StatCard
              label="Your Green Points"
              value={isAuthenticated ? `${myGreenPoints} pts` : 'Sign in'}
              subtext={
                isAuthenticated
                  ? `${myCompletedCount}/${myJoinedCount} joined challenges completed`
                  : 'Track personal milestones'
              }
              icon={Award}
              highlight={isAuthenticated}
            />
          </div>

          {!isAuthenticated && (
            <div className="card card-sage" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ marginBottom: '0.2rem' }}>Sign in to join challenges and earn green points</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  You can browse all community challenges below, or log in (or use Demo Mode) to record your progress.
                </p>
              </div>
              <Link to="/login" state={{ from: '/community' }} className="btn btn-primary btn-sm">
                Login / Try Demo Account
              </Link>
            </div>
          )}

          {/* Challenges List */}
          <h2 style={{ marginBottom: '1rem' }}>Weekly &amp; Household Challenges</h2>
          <div className="grid-2" style={{ marginBottom: '2rem' }}>
            {challenges.map((ch) => {
              const userProgress = progressMap[ch.id];
              const isJoined = Boolean(userProgress?.joined);
              const completedSteps = userProgress?.completedSteps || [];
              const totalSteps = (ch.steps || []).length;
              const pct = totalSteps > 0 ? Math.round((completedSteps.length / totalSteps) * 100) : 0;

              return (
                <div key={ch.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge">{ch.category}</span>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                      <span className="badge badge-amber">{ch.points} pts</span>
                      <span className="badge badge-neutral">{ch.duration}</span>
                    </div>
                  </div>

                  <div>
                    <h3 style={{ marginBottom: '0.3rem' }}>{ch.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{ch.description}</p>
                  </div>

                  {isJoined ? (
                    <div style={{ background: 'var(--bg-muted)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                        <span>Your Checklist Progress</span>
                        <span>
                          {completedSteps.length} / {totalSteps} steps ({pct}%)
                        </span>
                      </div>
                      <div className="progress-track" style={{ marginBottom: '0.65rem' }}>
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div style={{ display: 'grid', gap: '0.45rem' }}>
                        {(ch.steps || []).map((stepText, idx) => {
                          const checked = completedSteps.includes(idx);
                          return (
                            <label
                              key={stepText}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '0.5rem',
                                fontSize: '0.87rem',
                                cursor: 'pointer',
                                textDecoration: checked ? 'line-through' : 'none',
                                color: checked ? 'var(--text-muted)' : 'var(--text-main)',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleToggleStep(ch, idx)}
                                style={{ marginTop: 3 }}
                              />
                              <span>{stepText}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      {(ch.steps || []).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  )}

                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {ch.participantCount || 0} reported participants {ch.isSampleSeed ? '(includes demo seed)' : ''}
                    </span>

                    {isJoined ? (
                      <span className="badge">
                        {userProgress.completed ? 'Completed (+' + ch.points + ' pts)' : 'Joined'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleJoin(ch)}
                        disabled={!isAuthenticated}
                        title={isAuthenticated ? 'Join this challenge' : 'Sign in to join'}
                      >
                        Join Challenge
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Green Pledges + Recent Community Actions + Feedback */}
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h3>Take a Green Pledge</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 0 }}>
                Commit to one concrete sustainability action in your home, hostel, or workplace.
              </p>

              <form onSubmit={handlePledgeSubmit}>
                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label htmlFor="pledge-select">Choose a Pledge Statement</label>
                  <select
                    id="pledge-select"
                    className="form-control"
                    value={selectedPledge}
                    onChange={(e) => setSelectedPledge(e.target.value)}
                  >
                    {GREEN_PLEDGE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label htmlFor="pledge-custom">Or Write Your Own Pledge (Optional)</label>
                  <input
                    id="pledge-custom"
                    type="text"
                    className="form-control"
                    placeholder="e.g., I pledge to unplug my study desk power strip every night."
                    value={customPledge}
                    onChange={(e) => setCustomPledge(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-sm" disabled={!isAuthenticated}>
                  <CheckCircle2 size={15} />
                  <span>{isAuthenticated ? 'Submit Green Pledge' : 'Sign In to Pledge'}</span>
                </button>
              </form>

              {pledgeStatus && (
                <div className="alert alert-info" style={{ marginTop: '0.9rem' }}>
                  <div>{pledgeStatus}</div>
                </div>
              )}

              <div style={{ marginTop: '1.4rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
                <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.95rem' }}>Recent User-Reported Pledges</h4>
                <div style={{ display: 'grid', gap: '0.6rem', maxHeight: 260, overflowY: 'auto' }}>
                  {actions.map((act) => (
                    <div
                      key={act.id}
                      style={{
                        background: 'var(--bg-muted)',
                        padding: '0.7rem 0.9rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.88rem',
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>
                        {act.userName}{' '}
                        {act.isSample && (
                          <span className="badge badge-neutral" style={{ marginLeft: 6 }}>
                            Sample
                          </span>
                        )}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{act.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Community Feedback Form */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <MessageSquare size={18} color="#1B4332" />
                <h3 style={{ margin: 0 }}>Community Feedback &amp; Suggestions</h3>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 0 }}>
                Suggest a new local energy challenge, report a scheme update, or share feedback with community admins.
              </p>

              <form onSubmit={handleFeedbackSubmit}>
                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label htmlFor="fb-subject">Subject</label>
                  <input
                    id="fb-subject"
                    type="text"
                    className="form-control"
                    placeholder="e.g., Idea for Apartment Solar Workshop"
                    value={fbSubject}
                    onChange={(e) => setFbSubject(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label htmlFor="fb-message">Message</label>
                  <textarea
                    id="fb-message"
                    rows={4}
                    className="form-control"
                    placeholder="Share your feedback or community initiative suggestion..."
                    value={fbMessage}
                    onChange={(e) => setFbMessage(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-secondary btn-sm" disabled={!isAuthenticated}>
                  <Send size={15} />
                  <span>{isAuthenticated ? 'Send Feedback' : 'Sign In to Send Feedback'}</span>
                </button>
              </form>

              {fbStatus && (
                <div className="alert alert-info" style={{ marginTop: '0.9rem' }}>
                  <div>{fbStatus}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
