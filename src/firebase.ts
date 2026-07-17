// Progress mirror to Firestore so Ermis can follow along from Berlin.
// The app works fully offline; sync is best-effort and never blocks the UI.
// Docs live under stivos_users/{deviceId} (unguessable 128-bit random id).
import { initializeApp } from 'firebase/app';
import {
  doc,
  initializeFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type { SessionRecord } from './types';

const firebaseConfig = {
  apiKey: 'AIzaSyBVNf5TMCpU_8PNd19kO8C4a3O8QbRnBFw',
  authDomain: 'stivos-myalou-ermis.firebaseapp.com',
  projectId: 'stivos-myalou-ermis',
  storageBucket: 'stivos-myalou-ermis.firebasestorage.app',
  messagingSenderId: '646687697144',
  appId: '1:646687697144:web:28ccd49360138423ee730d',
};

const app = initializeApp(firebaseConfig);
const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
});

let timer: ReturnType<typeof setTimeout> | null = null;
let pendingSession: SessionRecord | null = null;

// Debounced: called from store actions, pushes a snapshot shortly after.
export function scheduleSync(session?: SessionRecord) {
  if (session) pendingSession = session;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void pushSnapshot();
  }, 4000);
}

async function pushSnapshot() {
  try {
    // Late import avoids a require cycle with the store.
    const { useStore } = await import('./store/useStore');
    const s = useStore.getState();
    if (!s.deviceId) return;

    const userRef = doc(db, 'stivos_users', s.deviceId);
    await setDoc(
      userRef,
      {
        name: s.name,
        onboarded: s.onboarded,
        createdAt: s.createdAt,
        streak: s.streak,
        lastSessionDate: s.lastSessionDate,
        totalSessions: s.totalSessions,
        points: s.points,
        levels: s.levels,
        raceHistory: s.raceHistory.slice(-20),
        quizAnswered: s.quizAnswered,
        quizCorrect: s.quizCorrect,
        updatedAt: serverTimestamp(),
        appVersion: 1,
      },
      { merge: true }
    );

    if (pendingSession) {
      const sess = pendingSession;
      pendingSession = null;
      await setDoc(doc(db, 'stivos_users', s.deviceId, 'sessions', sess.date), {
        ...sess,
        games: sess.games.map((g) => ({ ...g, detail: g.detail ?? {} })),
        syncedAt: serverTimestamp(),
      });
    }
  } catch {
    // Offline or transient error: next action re-schedules. Nothing to do.
  }
}
