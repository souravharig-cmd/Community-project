/**
 * Unified Data Service for GreenConnect
 * - Uses Cloud Firestore when Firebase is configured via .env
 * - Uses transparent localStorage Demo Mode when Firebase credentials are absent
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  increment,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { DEFAULT_CHALLENGES } from '../data/communityData';
import { ENERGY_SOURCES } from '../data/awarenessData';
import { GOVERNMENT_SCHEMES } from '../data/schemesData';

const STORAGE_PREFIX = 'greenconnect_demo_v1_';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.warn('Unable to write to localStorage:', err);
  }
}

function makeId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ============================================================================
// USER PROFILE & HOUSEHOLD APPLIANCES / ASSESSMENTS
// ============================================================================

export async function getUserProfile(userId) {
  if (!userId) return null;
  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'users', userId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  }
  const users = readLocal('users', []);
  return users.find((u) => u.uid === userId) || null;
}

export async function saveAppliances(userId, appliances, tariffPerUnit) {
  if (!userId) throw new Error('Sign in required to save appliances.');
  const payload = {
    appliances,
    tariffPerUnit,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', userId, 'appliances', 'current'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    return payload;
  }

  writeLocal(`appliances_${userId}`, payload);
  return payload;
}

export async function getAppliances(userId) {
  if (!userId) return null;
  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'users', userId, 'appliances', 'current'));
    return snap.exists() ? snap.data() : null;
  }
  return readLocal(`appliances_${userId}`, null);
}

export async function saveEnergyAssessment(userId, summary) {
  if (!userId) throw new Error('Sign in required to save energy assessment.');
  const record = {
    ...summary,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'users', userId, 'energyAssessments'), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...record };
  }

  const existing = readLocal(`energyAssessments_${userId}`, []);
  const created = { id: makeId('ea'), ...record };
  writeLocal(`energyAssessments_${userId}`, [created, ...existing].slice(0, 20));
  return created;
}

export async function getEnergyAssessments(userId) {
  if (!userId) return [];
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'users', userId, 'energyAssessments'),
      orderBy('createdAt', 'desc'),
      limit(15)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
      };
    });
  }
  return readLocal(`energyAssessments_${userId}`, []);
}

export async function saveSolarAssessment(userId, estimate) {
  if (!userId) throw new Error('Sign in required to save solar assessment.');
  const record = {
    ...estimate,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'users', userId, 'solarAssessments'), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...record };
  }

  const existing = readLocal(`solarAssessments_${userId}`, []);
  const created = { id: makeId('sa'), ...record };
  writeLocal(`solarAssessments_${userId}`, [created, ...existing].slice(0, 20));
  return created;
}

export async function getSolarAssessments(userId) {
  if (!userId) return [];
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'users', userId, 'solarAssessments'),
      orderBy('createdAt', 'desc'),
      limit(15)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
      };
    });
  }
  return readLocal(`solarAssessments_${userId}`, []);
}

// ============================================================================
// COMMUNITY CHALLENGES, USER PROGRESS & PLEDGES
// ============================================================================

export async function getChallenges() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'challenges'));
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    return DEFAULT_CHALLENGES;
  }

  const stored = readLocal('challenges', null);
  if (!stored) {
    writeLocal('challenges', DEFAULT_CHALLENGES);
    return DEFAULT_CHALLENGES;
  }
  return stored;
}

export async function saveChallenge(challenge) {
  const id = challenge.id || makeId('ch');
  const payload = {
    ...challenge,
    id,
    points: Number(challenge.points) || 20,
    participantCount: Number(challenge.participantCount) || 0,
    isSampleSeed: false,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'challenges', id), payload, { merge: true });
    return payload;
  }

  const list = await getChallenges();
  const idx = list.findIndex((c) => c.id === id);
  const updated = idx >= 0 ? list.map((c) => (c.id === id ? payload : c)) : [payload, ...list];
  writeLocal('challenges', updated);
  return payload;
}

export async function deleteChallenge(challengeId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'challenges', challengeId));
    return;
  }
  const list = await getChallenges();
  writeLocal(
    'challenges',
    list.filter((c) => c.id !== challengeId)
  );
}

export async function getUserChallengeProgress(userId) {
  if (!userId) return {};
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'users', userId, 'challengeProgress'));
    const map = {};
    snap.docs.forEach((d) => {
      map[d.id] = d.data();
    });
    return map;
  }
  return readLocal(`challengeProgress_${userId}`, {});
}

export async function joinChallenge(userId, challenge) {
  if (!userId) throw new Error('Sign in required to join a challenge.');
  const progressEntry = {
    challengeId: challenge.id,
    title: challenge.title,
    joined: true,
    completedSteps: [],
    completed: false,
    pointsEarned: 0,
    joinedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', userId, 'challengeProgress', challenge.id), progressEntry);
    const challengeRef = doc(db, 'challenges', challenge.id);
    const challengeSnap = await getDoc(challengeRef);
    if (challengeSnap.exists()) {
      await updateDoc(challengeRef, { participantCount: increment(1) });
    }
    return progressEntry;
  }

  const allProgress = readLocal(`challengeProgress_${userId}`, {});
  if (!allProgress[challenge.id]) {
    allProgress[challenge.id] = progressEntry;
    writeLocal(`challengeProgress_${userId}`, allProgress);

    const challenges = await getChallenges();
    writeLocal(
      'challenges',
      challenges.map((c) =>
        c.id === challenge.id ? { ...c, participantCount: (c.participantCount || 0) + 1 } : c
      )
    );
  }
  return allProgress[challenge.id];
}

export async function toggleChallengeStep(userId, challenge, stepIndex) {
  if (!userId) throw new Error('Sign in required to update challenge progress.');
  const currentMap = await getUserChallengeProgress(userId);
  const existing = currentMap[challenge.id] || {
    challengeId: challenge.id,
    title: challenge.title,
    joined: true,
    completedSteps: [],
    completed: false,
    pointsEarned: 0,
    joinedAt: new Date().toISOString(),
  };

  const set = new Set(existing.completedSteps || []);
  if (set.has(stepIndex)) {
    set.delete(stepIndex);
  } else {
    set.add(stepIndex);
  }
  const completedSteps = Array.from(set).sort((a, b) => a - b);
  const totalSteps = (challenge.steps || []).length;
  const completed = totalSteps > 0 && completedSteps.length >= totalSteps;
  const pointsEarned = completed ? Number(challenge.points) || 0 : 0;

  const updatedEntry = {
    ...existing,
    completedSteps,
    completed,
    pointsEarned,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', userId, 'challengeProgress', challenge.id), updatedEntry, {
      merge: true,
    });
    return updatedEntry;
  }

  const allProgress = readLocal(`challengeProgress_${userId}`, {});
  allProgress[challenge.id] = updatedEntry;
  writeLocal(`challengeProgress_${userId}`, allProgress);
  return updatedEntry;
}

export async function getCommunityActions() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'communityActions'), orderBy('createdAt', 'desc'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
      };
    });
  }
  return readLocal('communityActions', [
    {
      id: 'sample-pledge-1',
      type: 'pledge',
      userName: 'Sample Household (Demo)',
      text: 'I pledge to set my air conditioner to 24°C or higher and clean filters regularly.',
      isSample: true,
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'sample-pledge-2',
      type: 'pledge',
      userName: 'Student Hostel Wing B (Demo)',
      text: 'I pledge to switch off lights, fans, and wall sockets when leaving a room.',
      isSample: true,
      createdAt: '2026-12-03T15:30:00.000Z',
    },
  ]);
}

export async function submitGreenPledge(userId, userName, text) {
  if (!userId) throw new Error('Sign in required to submit a green pledge.');
  const payload = {
    type: 'pledge',
    userId,
    userName: userName || 'Community Member',
    text: text.trim(),
    isSample: false,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'communityActions'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...payload };
  }

  const current = await getCommunityActions();
  const created = { id: makeId('act'), ...payload };
  writeLocal('communityActions', [created, ...current].slice(0, 40));
  return created;
}

// ============================================================================
// AWARENESS & SCHEMES CONTENT (ADMIN MANAGEABLE)
// ============================================================================

export async function getAwarenessContent() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'awarenessContent'));
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    return ENERGY_SOURCES;
  }
  const stored = readLocal('awarenessContent', null);
  return stored || ENERGY_SOURCES;
}

export async function saveAwarenessSource(source) {
  const id = source.id || makeId('src');
  const payload = { ...source, id, updatedAt: new Date().toISOString() };
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'awarenessContent', id), payload, { merge: true });
    return payload;
  }
  const list = await getAwarenessContent();
  const idx = list.findIndex((s) => s.id === id);
  const updated = idx >= 0 ? list.map((s) => (s.id === id ? payload : s)) : [...list, payload];
  writeLocal('awarenessContent', updated);
  return payload;
}

export async function getSchemesContent() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'governmentSchemes'));
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    return GOVERNMENT_SCHEMES;
  }
  const stored = readLocal('governmentSchemes', null);
  return stored || GOVERNMENT_SCHEMES;
}

export async function saveScheme(scheme) {
  const id = scheme.id || makeId('sch');
  const payload = { ...scheme, id, updatedAt: new Date().toISOString() };
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'governmentSchemes', id), payload, { merge: true });
    return payload;
  }
  const list = await getSchemesContent();
  const idx = list.findIndex((s) => s.id === id);
  const updated = idx >= 0 ? list.map((s) => (s.id === id ? payload : s)) : [...list, payload];
  writeLocal('governmentSchemes', updated);
  return payload;
}

// ============================================================================
// FEEDBACK & ADMIN USER QUERIES
// ============================================================================

export async function submitFeedback({ userId, userName, userEmail, subject, message }) {
  if (!userId) throw new Error('Sign in required to submit feedback.');
  const payload = {
    userId,
    userName: userName || 'Member',
    userEmail: userEmail || '',
    subject: subject.trim(),
    message: message.trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'feedback'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...payload };
  }

  const list = readLocal('feedback', []);
  const created = { id: makeId('fb'), ...payload };
  writeLocal('feedback', [created, ...list]);
  return created;
}

export async function getAllFeedback() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
      };
    });
  }
  return readLocal('feedback', []);
}

export async function getAllUsers() {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocal('users', []);
}
