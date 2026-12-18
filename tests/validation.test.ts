import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import {
  computeLearningProgress,
  computeSkillCounts,
  type DecodedJobAnalysis,
} from '../shared/types.js';
import {
  GeminiServiceError,
  normalizeAndValidateAnalysis,
} from '../server/services/geminiService.js';
import { createApp } from '../server/index.js';

function makeSampleRawAnalysis() {
  return {
    jobTitle: 'Software Developer Intern',
    companyOrContext: 'NimbusCloud Systems • Internship',
    simpleExplanation: {
      summary: 'You build web interfaces and backend APIs alongside senior engineers.',
      whatYouActuallyDo: ['Build React UI components', 'Write Express REST endpoints'],
      responsibilities: ['Implement features', 'Participate in code reviews'],
    },
    qualifications: {
      experienceLevel: 'Internship / Student (0 years)',
      education: 'Pursuing B.Tech / B.E. / MCA in Computer Science',
      requiredQualifications: ['Data Structures & Algorithms', 'Git version control'],
      preferredQualifications: ['Hackathon experience'],
    },
    technicalSkills: {
      programmingLanguages: [
        { name: 'TypeScript', priority: 'Required', context: 'Frontend & backend typing' },
        { name: 'JavaScript', priority: 'Required', context: 'Core web scripting' },
      ],
      frameworks: [
        { name: 'React.js', priority: 'Required', context: 'Building UI components' },
        { name: 'Express.js', priority: 'Required', context: 'Building REST APIs' },
      ],
      databases: [
        { name: 'PostgreSQL', priority: 'Required', context: 'Relational data storage' },
      ],
      developerTools: [
        { name: 'Git', priority: 'Required', context: 'Code collaboration' },
      ],
      cloudTechnologies: [
        { name: 'Firebase', priority: 'Preferred', context: 'Hosting and auth' },
      ],
      otherTechnical: [
        { name: 'REST APIs', priority: 'Required', context: 'Client-server communication' },
      ],
    },
    softSkills: [
      { name: 'Communication', importance: 'Explaining bugs and collaborating in reviews' },
      { name: 'Problem-solving', importance: 'Debugging issues systematically' },
    ],
    learningRoadmap: {
      beginner: [
        {
          id: 'temp-1',
          skillName: 'Git & GitHub',
          level: 'Beginner',
          whatToLearn: 'Commits, branches, pull requests',
          whyImportant: 'Required for all team collaboration',
          recommendedOrder: 99,
          estimatedDuration: '3 days',
          freeResources: [
            {
              title: 'Git Handbook',
              url: 'https://docs.github.com/en/get-started',
              platform: 'GitHub Docs',
            },
          ],
        },
      ],
      intermediate: [
        {
          id: 'temp-2',
          skillName: 'React.js',
          level: 'Intermediate',
          whatToLearn: 'Hooks, state, component props',
          whyImportant: 'Core frontend framework for the role',
          recommendedOrder: 99,
          estimatedDuration: '2 weeks',
          freeResources: [
            {
              title: 'React Learn Docs',
              url: 'https://react.dev/learn',
              platform: 'React.dev',
            },
          ],
        },
      ],
      advanced: [
        {
          id: 'temp-3',
          skillName: 'Firebase & GCP Deployment',
          level: 'Advanced',
          whatToLearn: 'Hosting, environment config, CI/CD',
          whyImportant: 'Ships applications reliably to users',
          recommendedOrder: 99,
          estimatedDuration: '1 week',
          freeResources: [
            {
              title: 'Firebase Docs',
              url: 'not-a-valid-url',
              platform: 'Firebase',
            },
          ],
        },
      ],
    },
    skillGapAnalysis: {
      matchedSkills: ['Git'],
      missingSkills: ['React.js', 'PostgreSQL'],
      learnFirst: [
        {
          skillName: 'React.js',
          priorityOrder: 1,
          reason: 'Highest weight frontend framework in this internship',
          estimatedDuration: '2 weeks',
        },
      ],
      readinessSummary: 'Good starter foundation with Git; focus next on React and SQL.',
      readinessScore: 42.6,
    },
  };
}

test('normalizeAndValidateAnalysis normalizes IDs, order, URLs, and score', () => {
  const result = normalizeAndValidateAnalysis(makeSampleRawAnalysis());
  assert.equal(result.learningRoadmap.beginner[0].id, 'beginner-1-git-github');
  assert.equal(result.learningRoadmap.beginner[0].recommendedOrder, 1);
  assert.equal(result.learningRoadmap.intermediate[0].recommendedOrder, 2);
  assert.equal(result.learningRoadmap.advanced[0].recommendedOrder, 3);
  assert.match(
    result.learningRoadmap.advanced[0].freeResources[0].url,
    /^https:\/\//
  );
  assert.equal(result.skillGapAnalysis.readinessScore, 43);
});

test('normalizeAndValidateAnalysis throws GeminiServiceError on malformed JSON', () => {
  assert.throws(
    () => normalizeAndValidateAnalysis({ jobTitle: 'Incomplete' }),
    (err: unknown) =>
      err instanceof GeminiServiceError && err.code === 'INVALID_AI_SCHEMA'
  );
});

test('computeSkillCounts and computeLearningProgress accurately tally metrics', () => {
  const analysis: DecodedJobAnalysis = normalizeAndValidateAnalysis(
    makeSampleRawAnalysis()
  );
  const counts = computeSkillCounts(analysis);
  assert.equal(counts.technicalCount, 8);
  assert.equal(counts.softCount, 2);
  assert.equal(counts.totalSkills, 10);
  assert.equal(counts.totalRoadmapTasks, 3);

  const zeroProgress = computeLearningProgress(analysis, []);
  assert.equal(zeroProgress.percentage, 0);

  const twoOfThree = computeLearningProgress(analysis, [
    analysis.learningRoadmap.beginner[0].id,
    analysis.learningRoadmap.intermediate[0].id,
  ]);
  assert.equal(twoOfThree.completedCount, 2);
  assert.equal(twoOfThree.totalCount, 3);
  assert.equal(twoOfThree.percentage, 67);
});

test('Express API validates inputs and reports missing GEMINI_API_KEY cleanly', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  const app = createApp();
  const server = app.listen(0);

  try {
    const port = (server.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as {
      ok: boolean;
      geminiConfigured: boolean;
    };
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.geminiConfigured, false);

    const shortRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobDescription: 'Too short' }),
    });
    assert.equal(shortRes.status, 400);

    const validLengthJd =
      'Software Developer Intern needed with React, TypeScript, Node.js, PostgreSQL, Git, and teamwork skills.';
    const missingKeyRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobDescription: validLengthJd, existingSkills: ['Git'] }),
    });
    assert.equal(missingKeyRes.status, 503);
    const missingKeyJson = (await missingKeyRes.json()) as { code: string };
    assert.equal(missingKeyJson.code, 'MISSING_GEMINI_API_KEY');
  } finally {
    server.close();
    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    }
  }
});
