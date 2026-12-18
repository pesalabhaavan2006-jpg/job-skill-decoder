import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { SavedJobAnalysis } from '@shared/types';
import {
  analyzeJobWithApi,
  fetchApiHealth,
  recalculateSkillGapWithApi,
  type ApiHealthStatus,
} from '@/lib/api';
import {
  deleteAnalysisRecord,
  loadUserAnalyses,
  loadUserProfileSkills,
  saveAnalysisRecord,
  saveUserProfileSkills,
  updateAnalysisChecklist,
  updateAnalysisSkillGap,
} from '@/services/firestoreService';
import { useAuth } from '@/context/AuthContext';

interface DecoderContextValue {
  analyses: SavedJobAnalysis[];
  activeAnalysis: SavedJobAnalysis | null;
  existingSkills: string[];
  isAnalyzing: boolean;
  isLoadingData: boolean;
  apiHealth: ApiHealthStatus | null;
  setActiveAnalysisById: (id: string) => void;
  updateExistingSkills: (skills: string[]) => Promise<void>;
  analyzeJob: (jobDescription: string, skills: string[]) => Promise<SavedJobAnalysis>;
  toggleChecklistSkill: (skillId: string) => Promise<void>;
  recalculateGapForActive: (skills: string[]) => Promise<void>;
  removeAnalysis: (id: string) => Promise<void>;
  refreshHealth: () => Promise<void>;
}

const DecoderContext = createContext<DecoderContextValue | undefined>(undefined);

export function DecoderProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const uid = user && !user.isGuest ? user.uid : null;

  const [analyses, setAnalyses] = useState<SavedJobAnalysis[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [existingSkills, setExistingSkills] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [apiHealth, setApiHealth] = useState<ApiHealthStatus | null>(null);

  const refreshHealth = useCallback(async () => {
    try {
      const health = await fetchApiHealth();
      setApiHealth(health);
    } catch {
      setApiHealth({ ok: false, geminiConfigured: false, model: 'unavailable' });
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      setIsLoadingData(true);
      try {
        const [loadedAnalyses, loadedSkills] = await Promise.all([
          loadUserAnalyses(uid),
          loadUserProfileSkills(uid),
        ]);
        if (!active) return;
        setAnalyses(loadedAnalyses);
        setExistingSkills(loadedSkills);
        setActiveId((prev) =>
          prev && loadedAnalyses.some((a) => a.id === prev)
            ? prev
            : loadedAnalyses[0]?.id || null
        );
      } finally {
        if (active) setIsLoadingData(false);
      }
    }
    void hydrate();
    return () => {
      active = false;
    };
  }, [uid]);

  const activeAnalysis =
    analyses.find((item) => item.id === activeId) || analyses[0] || null;

  const setActiveAnalysisById = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const updateExistingSkills = useCallback(
    async (skills: string[]) => {
      setExistingSkills(skills);
      await saveUserProfileSkills(uid, skills);
    },
    [uid]
  );

  const analyzeJob = useCallback(
    async (jobDescription: string, skills: string[]): Promise<SavedJobAnalysis> => {
      setIsAnalyzing(true);
      try {
        const { analysis, analyzedAt } = await analyzeJobWithApi(
          jobDescription,
          skills
        );
        const newRecord: SavedJobAnalysis = {
          id: `jsd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: analyzedAt,
          updatedAt: analyzedAt,
          jobDescription: jobDescription.trim(),
          existingSkills: skills,
          completedSkillIds: [],
          analysis,
        };

        await saveUserProfileSkills(uid, skills);
        await saveAnalysisRecord(uid, newRecord);

        setExistingSkills(skills);
        setAnalyses((prev) => [newRecord, ...prev]);
        setActiveId(newRecord.id);
        return newRecord;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [uid]
  );

  const toggleChecklistSkill = useCallback(
    async (skillId: string) => {
      if (!activeAnalysis) return;

      const currentSet = new Set(activeAnalysis.completedSkillIds);
      if (currentSet.has(skillId)) {
        currentSet.delete(skillId);
      } else {
        currentSet.add(skillId);
      }
      const nextCompleted = Array.from(currentSet);
      const updatedAt = new Date().toISOString();

      setAnalyses((prev) =>
        prev.map((item) =>
          item.id === activeAnalysis.id
            ? { ...item, completedSkillIds: nextCompleted, updatedAt }
            : item
        )
      );

      await updateAnalysisChecklist(uid, activeAnalysis.id, nextCompleted);
    },
    [activeAnalysis, uid]
  );

  const recalculateGapForActive = useCallback(
    async (skills: string[]) => {
      if (!activeAnalysis) return;

      const tech = activeAnalysis.analysis.technicalSkills;
      const requiredSkills = [
        ...tech.programmingLanguages,
        ...tech.frameworks,
        ...tech.databases,
        ...tech.developerTools,
        ...tech.cloudTechnologies,
        ...tech.otherTechnical,
      ].map((s) => s.name);

      const { skillGapAnalysis } = await recalculateSkillGapWithApi(
        activeAnalysis.analysis.jobTitle,
        requiredSkills,
        skills
      );

      const updatedAt = new Date().toISOString();
      setExistingSkills(skills);
      setAnalyses((prev) =>
        prev.map((item) =>
          item.id === activeAnalysis.id
            ? {
                ...item,
                existingSkills: skills,
                updatedAt,
                analysis: { ...item.analysis, skillGapAnalysis },
              }
            : item
        )
      );

      await saveUserProfileSkills(uid, skills);
      await updateAnalysisSkillGap(
        uid,
        activeAnalysis.id,
        skills,
        skillGapAnalysis
      );
    },
    [activeAnalysis, uid]
  );

  const removeAnalysis = useCallback(
    async (id: string) => {
      setAnalyses((prev) => {
        const filtered = prev.filter((item) => item.id !== id);
        if (activeId === id) {
          setActiveId(filtered[0]?.id || null);
        }
        return filtered;
      });
      await deleteAnalysisRecord(uid, id);
    },
    [activeId, uid]
  );

  return (
    <DecoderContext.Provider
      value={{
        analyses,
        activeAnalysis,
        existingSkills,
        isAnalyzing,
        isLoadingData,
        apiHealth,
        setActiveAnalysisById,
        updateExistingSkills,
        analyzeJob,
        toggleChecklistSkill,
        recalculateGapForActive,
        removeAnalysis,
        refreshHealth,
      }}
    >
      {children}
    </DecoderContext.Provider>
  );
}

export function useDecoder(): DecoderContextValue {
  const ctx = useContext(DecoderContext);
  if (!ctx) {
    throw new Error('useDecoder must be used inside DecoderProvider');
  }
  return ctx;
}
