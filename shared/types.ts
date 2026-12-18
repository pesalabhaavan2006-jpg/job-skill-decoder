import { z } from 'zod';

export const TechnicalSkillSchema = z.object({
  name: z.string().min(1),
  priority: z.enum(['Required', 'Preferred']).default('Required'),
  context: z.string().min(1),
});

export const SoftSkillSchema = z.object({
  name: z.string().min(1),
  importance: z.string().min(1),
});

export const FreeResourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().min(1),
  platform: z.string().min(1),
});

export const RoadmapItemSchema = z.object({
  id: z.string().min(1),
  skillName: z.string().min(1),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  whatToLearn: z.string().min(1),
  whyImportant: z.string().min(1),
  recommendedOrder: z.number().int().positive(),
  estimatedDuration: z.string().min(1),
  freeResources: z.array(FreeResourceSchema).min(1),
});

export const LearnFirstItemSchema = z.object({
  skillName: z.string().min(1),
  priorityOrder: z.number().int().positive(),
  reason: z.string().min(1),
  estimatedDuration: z.string().min(1),
});

export const DecodedJobAnalysisSchema = z.object({
  jobTitle: z.string().min(1),
  companyOrContext: z.string().min(1),
  simpleExplanation: z.object({
    summary: z.string().min(1),
    whatYouActuallyDo: z.array(z.string().min(1)).min(1),
    responsibilities: z.array(z.string().min(1)).min(1),
  }),
  qualifications: z.object({
    experienceLevel: z.string().min(1),
    education: z.string().min(1),
    requiredQualifications: z.array(z.string()),
    preferredQualifications: z.array(z.string()),
  }),
  technicalSkills: z.object({
    programmingLanguages: z.array(TechnicalSkillSchema),
    frameworks: z.array(TechnicalSkillSchema),
    databases: z.array(TechnicalSkillSchema),
    developerTools: z.array(TechnicalSkillSchema),
    cloudTechnologies: z.array(TechnicalSkillSchema),
    otherTechnical: z.array(TechnicalSkillSchema),
  }),
  softSkills: z.array(SoftSkillSchema).min(1),
  learningRoadmap: z.object({
    beginner: z.array(RoadmapItemSchema),
    intermediate: z.array(RoadmapItemSchema),
    advanced: z.array(RoadmapItemSchema),
  }),
  skillGapAnalysis: z.object({
    matchedSkills: z.array(z.string()),
    missingSkills: z.array(z.string()),
    learnFirst: z.array(LearnFirstItemSchema),
    readinessSummary: z.string().min(1),
    readinessScore: z.number().min(0).max(100),
  }),
});

export type TechnicalSkill = z.infer<typeof TechnicalSkillSchema>;
export type SoftSkill = z.infer<typeof SoftSkillSchema>;
export type FreeResource = z.infer<typeof FreeResourceSchema>;
export type RoadmapItem = z.infer<typeof RoadmapItemSchema>;
export type LearnFirstItem = z.infer<typeof LearnFirstItemSchema>;
export type DecodedJobAnalysis = z.infer<typeof DecodedJobAnalysisSchema>;

export interface SavedJobAnalysis {
  id: string;
  createdAt: string;
  updatedAt: string;
  jobDescription: string;
  existingSkills: string[];
  completedSkillIds: string[];
  analysis: DecodedJobAnalysis;
}

export interface AnalyzeJobRequest {
  jobDescription: string;
  existingSkills?: string[];
}

export interface SampleJobDescription {
  id: string;
  title: string;
  roleType: string;
  badge: string;
  suggestedSkills: string[];
  description: string;
}

/**
 * Helper to count total, technical, and soft skills consistently across Dashboard and Results.
 */
export function computeSkillCounts(analysis: DecodedJobAnalysis) {
  const tech = analysis.technicalSkills;
  const technicalCount =
    tech.programmingLanguages.length +
    tech.frameworks.length +
    tech.databases.length +
    tech.developerTools.length +
    tech.cloudTechnologies.length +
    tech.otherTechnical.length;

  const softCount = analysis.softSkills.length;
  const totalSkills = technicalCount + softCount;

  const allRoadmapItems = [
    ...analysis.learningRoadmap.beginner,
    ...analysis.learningRoadmap.intermediate,
    ...analysis.learningRoadmap.advanced,
  ];

  return {
    technicalCount,
    softCount,
    totalSkills,
    totalRoadmapTasks: allRoadmapItems.length,
    allRoadmapItems,
  };
}

/**
 * Computes learning checklist progress percentage from roadmap items and completed IDs.
 */
export function computeLearningProgress(
  analysis: DecodedJobAnalysis,
  completedSkillIds: string[]
) {
  const { allRoadmapItems, totalRoadmapTasks } = computeSkillCounts(analysis);
  if (totalRoadmapTasks === 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }
  const completedSet = new Set(completedSkillIds);
  const completedCount = allRoadmapItems.filter((item) =>
    completedSet.has(item.id)
  ).length;
  const percentage = Math.round((completedCount / totalRoadmapTasks) * 100);

  return {
    completedCount,
    totalCount: totalRoadmapTasks,
    percentage,
  };
}
