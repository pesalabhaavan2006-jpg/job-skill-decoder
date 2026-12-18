import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { DecodedJobAnalysis, SavedJobAnalysis } from '@shared/types';
import { db, isFirebaseConfigured } from '@/lib/firebase';

const LOCAL_ANALYSES_KEY = 'jsd_analyses_v1';
const LOCAL_SKILLS_KEY = 'jsd_existing_skills_v1';

function getLocalAnalyses(): SavedJobAnalysis[] {
  try {
    const raw = localStorage.getItem(LOCAL_ANALYSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setLocalAnalyses(items: SavedJobAnalysis[]): void {
  try {
    localStorage.setItem(LOCAL_ANALYSES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getLocalExistingSkills(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_SKILLS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setLocalExistingSkills(skills: string[]): void {
  try {
    localStorage.setItem(LOCAL_SKILLS_KEY, JSON.stringify(skills));
  } catch {
    // Ignore storage errors
  }
}

export async function loadUserProfileSkills(uid: string | null): Promise<string[]> {
  if (!uid || !isFirebaseConfigured || !db) {
    return getLocalExistingSkills();
  }

  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const skills = snap.data()?.existingSkills;
      if (Array.isArray(skills)) {
        return skills.map(String);
      }
    }
    return getLocalExistingSkills();
  } catch {
    return getLocalExistingSkills();
  }
}

export async function saveUserProfileSkills(
  uid: string | null,
  skills: string[]
): Promise<void> {
  setLocalExistingSkills(skills);
  if (!uid || !isFirebaseConfigured || !db) return;

  const userRef = doc(db, 'users', uid);
  await setDoc(
    userRef,
    {
      existingSkills: skills,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function loadUserAnalyses(uid: string | null): Promise<SavedJobAnalysis[]> {
  if (!uid || !isFirebaseConfigured || !db) {
    return getLocalAnalyses();
  }

  try {
    const analysesRef = collection(db, 'users', uid, 'analyses');
    const q = query(analysesRef, orderBy('updatedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as SavedJobAnalysis);
  } catch {
    return getLocalAnalyses();
  }
}

export async function saveAnalysisRecord(
  uid: string | null,
  record: SavedJobAnalysis
): Promise<void> {
  const existingLocal = getLocalAnalyses().filter((a) => a.id !== record.id);
  setLocalAnalyses([record, ...existingLocal]);

  if (!uid || !isFirebaseConfigured || !db) return;

  const docRef = doc(db, 'users', uid, 'analyses', record.id);
  await setDoc(docRef, record);
}

export async function updateAnalysisChecklist(
  uid: string | null,
  analysisId: string,
  completedSkillIds: string[]
): Promise<void> {
  const updatedAt = new Date().toISOString();
  const local = getLocalAnalyses().map((item) =>
    item.id === analysisId ? { ...item, completedSkillIds, updatedAt } : item
  );
  setLocalAnalyses(local);

  if (!uid || !isFirebaseConfigured || !db) return;

  const docRef = doc(db, 'users', uid, 'analyses', analysisId);
  await updateDoc(docRef, {
    completedSkillIds,
    updatedAt,
  });
}

export async function updateAnalysisSkillGap(
  uid: string | null,
  analysisId: string,
  existingSkills: string[],
  skillGapAnalysis: DecodedJobAnalysis['skillGapAnalysis']
): Promise<void> {
  const updatedAt = new Date().toISOString();
  const local = getLocalAnalyses().map((item) =>
    item.id === analysisId
      ? {
          ...item,
          existingSkills,
          updatedAt,
          analysis: { ...item.analysis, skillGapAnalysis },
        }
      : item
  );
  setLocalAnalyses(local);

  if (!uid || !isFirebaseConfigured || !db) return;

  const docRef = doc(db, 'users', uid, 'analyses', analysisId);
  await updateDoc(docRef, {
    existingSkills,
    updatedAt,
    'analysis.skillGapAnalysis': skillGapAnalysis,
  });
}

export async function deleteAnalysisRecord(
  uid: string | null,
  analysisId: string
): Promise<void> {
  const local = getLocalAnalyses().filter((item) => item.id !== analysisId);
  setLocalAnalyses(local);

  if (!uid || !isFirebaseConfigured || !db) return;

  const docRef = doc(db, 'users', uid, 'analyses', analysisId);
  await deleteDoc(docRef);
}
