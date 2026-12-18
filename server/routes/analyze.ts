import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  analyzeJobDescriptionWithGemini,
  analyzeSkillGapWithGemini,
  GeminiServiceError,
} from '../services/geminiService.js';

const router = Router();

const AnalyzeBodySchema = z.object({
  jobDescription: z
    .string({ required_error: 'Please paste a job or internship description.' })
    .trim()
    .min(40, 'Job description must be at least 40 characters so AI can extract meaningful skills.')
    .max(20000, 'Job description is too long (maximum 20,000 characters).'),
  existingSkills: z.array(z.string().trim()).max(50).optional().default([]),
});

const SkillGapBodySchema = z.object({
  jobTitle: z.string().trim().min(1),
  requiredSkills: z.array(z.string().trim().min(1)).min(1),
  existingSkills: z.array(z.string().trim()).max(50).default([]),
});

router.get('/health', (_req: Request, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const geminiConfigured = Boolean(
    apiKey && apiKey !== 'your_google_gemini_api_key_here'
  );

  res.json({
    ok: true,
    service: 'job-skill-decoder-api',
    geminiConfigured,
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
    timestamp: new Date().toISOString(),
  });
});

router.post('/analyze', async (req: Request, res: Response) => {
  const parsed = AnalyzeBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid request payload.',
      code: 'VALIDATION_ERROR',
    });
    return;
  }

  try {
    const analysis = await analyzeJobDescriptionWithGemini(
      parsed.data.jobDescription,
      parsed.data.existingSkills
    );

    res.json({
      analysis,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
      return;
    }

    res.status(500).json({
      error: 'Unexpected server error while analyzing the job description.',
      code: 'INTERNAL_SERVER_ERROR',
    });
  }
});

router.post('/skill-gap', async (req: Request, res: Response) => {
  const parsed = SkillGapBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid skill-gap request.',
      code: 'VALIDATION_ERROR',
    });
    return;
  }

  try {
    const skillGapAnalysis = await analyzeSkillGapWithGemini(
      parsed.data.jobTitle,
      parsed.data.requiredSkills,
      parsed.data.existingSkills
    );
    res.json({ skillGapAnalysis });
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
      return;
    }

    res.status(500).json({
      error: 'Unexpected error while recalculating skill gap.',
      code: 'INTERNAL_SERVER_ERROR',
    });
  }
});

export default router;
