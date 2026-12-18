import { GoogleGenAI, Type } from '@google/genai';
import {
  DecodedJobAnalysisSchema,
  type DecodedJobAnalysis,
} from '../../shared/types.js';

export class GeminiServiceError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 500, code = 'GEMINI_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

const TECHNICAL_SKILL_ITEM_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    priority: { type: Type.STRING, enum: ['Required', 'Preferred'] },
    context: {
      type: Type.STRING,
      description: 'Short plain-English explanation of how this skill is used in the role.',
    },
  },
  required: ['name', 'priority', 'context'],
};

const ROADMAP_ITEM_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    skillName: { type: Type.STRING },
    level: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'] },
    whatToLearn: { type: Type.STRING },
    whyImportant: { type: Type.STRING },
    recommendedOrder: { type: Type.INTEGER },
    estimatedDuration: { type: Type.STRING },
    freeResources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          url: { type: Type.STRING },
          platform: { type: Type.STRING },
        },
        required: ['title', 'url', 'platform'],
      },
    },
  },
  required: [
    'id',
    'skillName',
    'level',
    'whatToLearn',
    'whyImportant',
    'recommendedOrder',
    'estimatedDuration',
    'freeResources',
  ],
};

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    jobTitle: { type: Type.STRING },
    companyOrContext: { type: Type.STRING },
    simpleExplanation: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        whatYouActuallyDo: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        responsibilities: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['summary', 'whatYouActuallyDo', 'responsibilities'],
    },
    qualifications: {
      type: Type.OBJECT,
      properties: {
        experienceLevel: { type: Type.STRING },
        education: { type: Type.STRING },
        requiredQualifications: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        preferredQualifications: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        'experienceLevel',
        'education',
        'requiredQualifications',
        'preferredQualifications',
      ],
    },
    technicalSkills: {
      type: Type.OBJECT,
      properties: {
        programmingLanguages: {
          type: Type.ARRAY,
          items: TECHNICAL_SKILL_ITEM_SCHEMA,
        },
        frameworks: {
          type: Type.ARRAY,
          items: TECHNICAL_SKILL_ITEM_SCHEMA,
        },
        databases: {
          type: Type.ARRAY,
          items: TECHNICAL_SKILL_ITEM_SCHEMA,
        },
        developerTools: {
          type: Type.ARRAY,
          items: TECHNICAL_SKILL_ITEM_SCHEMA,
        },
        cloudTechnologies: {
          type: Type.ARRAY,
          items: TECHNICAL_SKILL_ITEM_SCHEMA,
        },
        otherTechnical: {
          type: Type.ARRAY,
          items: TECHNICAL_SKILL_ITEM_SCHEMA,
        },
      },
      required: [
        'programmingLanguages',
        'frameworks',
        'databases',
        'developerTools',
        'cloudTechnologies',
        'otherTechnical',
      ],
    },
    softSkills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          importance: { type: Type.STRING },
        },
        required: ['name', 'importance'],
      },
    },
    learningRoadmap: {
      type: Type.OBJECT,
      properties: {
        beginner: { type: Type.ARRAY, items: ROADMAP_ITEM_SCHEMA },
        intermediate: { type: Type.ARRAY, items: ROADMAP_ITEM_SCHEMA },
        advanced: { type: Type.ARRAY, items: ROADMAP_ITEM_SCHEMA },
      },
      required: ['beginner', 'intermediate', 'advanced'],
    },
    skillGapAnalysis: {
      type: Type.OBJECT,
      properties: {
        matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        learnFirst: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              skillName: { type: Type.STRING },
              priorityOrder: { type: Type.INTEGER },
              reason: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING },
            },
            required: ['skillName', 'priorityOrder', 'reason', 'estimatedDuration'],
          },
        },
        readinessSummary: { type: Type.STRING },
        readinessScore: { type: Type.NUMBER },
      },
      required: [
        'matchedSkills',
        'missingSkills',
        'learnFirst',
        'readinessSummary',
        'readinessScore',
      ],
    },
  },
  required: [
    'jobTitle',
    'companyOrContext',
    'simpleExplanation',
    'qualifications',
    'technicalSkills',
    'softSkills',
    'learningRoadmap',
    'skillGapAnalysis',
  ],
};

function getGeminiClient(): { ai: GoogleGenAI; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
    throw new GeminiServiceError(
      'Google Gemini API key is not configured. Add GEMINI_API_KEY to your server .env file and restart the server.',
      503,
      'MISSING_GEMINI_API_KEY'
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  return { ai: new GoogleGenAI({ apiKey }), model };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

/**
 * Normalizes Gemini's structured output and validates it with Zod before returning.
 */
export function normalizeAndValidateAnalysis(rawJson: unknown): DecodedJobAnalysis {
  const parsed = DecodedJobAnalysisSchema.safeParse(rawJson);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new GeminiServiceError(
      `AI returned an unexpected structure (${firstIssue?.path.join('.')}: ${firstIssue?.message}). Please try analyzing again.`,
      502,
      'INVALID_AI_SCHEMA'
    );
  }

  const data = parsed.data;
  const seenIds = new Set<string>();
  let orderCounter = 1;

  const normalizeLevel = (
    items: DecodedJobAnalysis['learningRoadmap']['beginner'],
    level: 'Beginner' | 'Intermediate' | 'Advanced'
  ) =>
    items.map((item, idx) => {
      let id = `${level.toLowerCase()}-${idx + 1}-${slugify(item.skillName) || 'skill'}`;
      while (seenIds.has(id)) {
        id = `${id}-${orderCounter}`;
      }
      seenIds.add(id);

      const safeResources = item.freeResources.map((res) => ({
        title: res.title,
        platform: res.platform,
        url: /^https?:\/\//i.test(res.url)
          ? res.url
          : `https://www.google.com/search?q=${encodeURIComponent(`${item.skillName} ${res.title}`)}`,
      }));

      const normalized = {
        ...item,
        id,
        level,
        recommendedOrder: orderCounter++,
        freeResources: safeResources,
      };
      return normalized;
    });

  data.learningRoadmap.beginner = normalizeLevel(data.learningRoadmap.beginner, 'Beginner');
  data.learningRoadmap.intermediate = normalizeLevel(
    data.learningRoadmap.intermediate,
    'Intermediate'
  );
  data.learningRoadmap.advanced = normalizeLevel(data.learningRoadmap.advanced, 'Advanced');

  data.skillGapAnalysis.readinessScore = Math.max(
    0,
    Math.min(100, Math.round(data.skillGapAnalysis.readinessScore))
  );

  return data;
}

export async function analyzeJobDescriptionWithGemini(
  jobDescription: string,
  existingSkills: string[] = []
): Promise<DecodedJobAnalysis> {
  const { ai, model } = getGeminiClient();

  const cleanedSkills = existingSkills
    .map((s) => s.trim())
    .filter(Boolean);

  const systemInstruction = `You are "Job Skill Decoder", an encouraging, accurate career mentor helping college students and fresh graduates understand job and internship descriptions.
Your task:
1. Read the pasted job description carefully and extract ONLY real requirements implied or stated by that specific posting.
2. Explain the job role in simple, jargon-free English so a first-year or final-year student clearly understands what the employee actually does day-to-day.
3. Categorize technical skills accurately into the 6 buckets: programmingLanguages, frameworks, databases, developerTools, cloudTechnologies, otherTechnical. Leave a bucket empty [] if none apply.
4. Identify soft skills (e.g., Communication, Teamwork, Problem-solving, Time management, Leadership, Critical thinking) relevant to the role and explain why each matters.
5. Build a practical, beginner-friendly Learning Roadmap divided into Beginner, Intermediate, and Advanced levels.
   - Include at least 3 Beginner, 3 Intermediate, and 2 Advanced items tailored directly to the skills in this job description.
   - For EVERY roadmap item, specify whatToLearn, whyImportant, recommendedOrder (1..N across the roadmap), estimatedDuration (e.g., "1 week", "10 days"), and 1-2 real, reputable FREE learning resources (such as MDN Web Docs, freeCodeCamp, roadmap.sh, official documentation, Google Cloud Skills Boost, CS50, SQLBolt, Khan Academy) with valid https:// URLs.
6. Perform a personalized Skill Gap Analysis comparing the student's existing skills against the job's required/preferred technical & foundational skills.
   - List matchedSkills, missingSkills, and top learnFirst priorities with priorityOrder, reason, and estimatedDuration.
   - Compute a realistic readinessScore (0-100) and supportive readinessSummary. If the student provided no existing skills, readinessScore should be 0-15 and missingSkills should list the core required skills with a clear starting plan.`;

  const userPrompt = `Analyze the following job/internship description and return structured JSON.

STUDENT'S EXISTING SKILLS:
${cleanedSkills.length > 0 ? cleanedSkills.join(', ') : 'None provided yet (complete beginner starting from scratch)'}

JOB DESCRIPTION:
"""
${jobDescription.trim()}
"""`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_RESPONSE_SCHEMA,
        temperature: 0.25,
      },
    });

    const text = response.text;
    if (!text) {
      throw new GeminiServiceError(
        'Gemini returned an empty response. Please try again.',
        502,
        'EMPTY_AI_RESPONSE'
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(text);
    } catch {
      throw new GeminiServiceError(
        'Gemini response was not valid JSON. Please try again.',
        502,
        'INVALID_JSON_FROM_AI'
      );
    }

    return normalizeAndValidateAnalysis(parsedJson);
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      throw error;
    }

    const message =
      error instanceof Error ? error.message : 'Unknown Gemini API error';

    if (/api key|permission|unauthenticated|401|403/i.test(message)) {
      throw new GeminiServiceError(
        'Google Gemini API rejected the request. Please verify that GEMINI_API_KEY in .env is valid and active.',
        401,
        'INVALID_GEMINI_API_KEY'
      );
    }

    if (/quota|rate limit|429/i.test(message)) {
      throw new GeminiServiceError(
        'Gemini API rate limit or quota reached. Please wait a moment and try again.',
        429,
        'GEMINI_RATE_LIMIT'
      );
    }

    throw new GeminiServiceError(
      `Failed to analyze job description with Gemini AI: ${message}`,
      502,
      'GEMINI_UPSTREAM_ERROR'
    );
  }
}

const SKILL_GAP_ONLY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    learnFirst: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skillName: { type: Type.STRING },
          priorityOrder: { type: Type.INTEGER },
          reason: { type: Type.STRING },
          estimatedDuration: { type: Type.STRING },
        },
        required: ['skillName', 'priorityOrder', 'reason', 'estimatedDuration'],
      },
    },
    readinessSummary: { type: Type.STRING },
    readinessScore: { type: Type.NUMBER },
  },
  required: [
    'matchedSkills',
    'missingSkills',
    'learnFirst',
    'readinessSummary',
    'readinessScore',
  ],
};

export async function analyzeSkillGapWithGemini(
  jobTitle: string,
  requiredSkills: string[],
  existingSkills: string[]
) {
  const { ai, model } = getGeminiClient();

  const prompt = `Compare a student's current skills against the required skills for "${jobTitle}".
Required/target skills from job description: ${requiredSkills.join(', ')}
Student's current skills: ${existingSkills.length > 0 ? existingSkills.join(', ') : 'None'}

Match semantic equivalents (e.g., JS = JavaScript, React.js = React, Postgres = PostgreSQL).
Return matchedSkills, missingSkills, top prioritized learnFirst recommendations, a concise encouraging readinessSummary, and a 0-100 readinessScore.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: SKILL_GAP_ONLY_SCHEMA,
      temperature: 0.2,
    },
  });

  const text = response.text;
  if (!text) {
    throw new GeminiServiceError('Gemini returned an empty skill-gap response.', 502);
  }

  const parsed = DecodedJobAnalysisSchema.shape.skillGapAnalysis.safeParse(JSON.parse(text));
  if (!parsed.success) {
    throw new GeminiServiceError('Invalid skill gap response from AI.', 502);
  }

  return {
    ...parsed.data,
    readinessScore: Math.max(0, Math.min(100, Math.round(parsed.data.readinessScore))),
  };
}
