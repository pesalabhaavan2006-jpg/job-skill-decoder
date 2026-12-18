# Job Skill Decoder

**AI-Powered Job Skill Decoder** is a modern SaaS web application built for students and freshers to translate confusing job and internship descriptions into plain-English explanations, categorized skills, personalized skill gap analyses, and interactive Beginner-to-Advanced learning roadmaps.

Built for **HACK DAY 2026** using **React.js, Tailwind CSS, Node.js, Express.js, Google Gemini API, Firebase Authentication, Cloud Firestore, and Firebase Hosting**.

---

## Key Features

- **Job Description Analyzer (`/analyze`)**: Paste any job or internship description (or load one of the 4 curated samples including a Software Developer Internship) and enter your existing skills.
- **Simple Job Role Explanation (`/results`)**: Plain-English summary of what the employee actually does day-to-day, simplified responsibilities, and required qualifications.
- **Technical & Soft Skills Identification**: Categorizes technical skills into **Programming Languages, Frameworks, Databases, Developer Tools, Cloud Technologies, and Other Technical Requirements**, plus workplace **Soft Skills**.
- **Skill Learning Roadmap & Interactive Checklist (`/roadmap`)**: Organized into **Beginner**, **Intermediate**, and **Advanced** levels. Every skill includes what to learn, why it matters, recommended order, estimated duration, free learning resources, and an interactive checkbox.
- **Personalized Skill Gap Analysis**: Compares your existing skills against job requirements, highlights matched vs. missing skills, and recommends what to learn first.
- **Student Dashboard (`/dashboard`)**: Displays Total Skills Identified, Technical Skills Count, Soft Skills Count, Completed Learning Tasks, Overall Learning Progress (%), category breakdown charts, and saved role history synced via Firebase Firestore.

---

## Project Structure

```text
job-skill-decoder/
├── .env.example                    # Environment variable template
├── firebase.json                   # Firebase Hosting & Firestore config
├── firestore.rules                 # Per-user Firestore security rules
├── sample-job-descriptions/        # Text files for hackathon demo testing
├── shared/
│   └── types.ts                    # Shared TypeScript types, Zod schemas & helpers
├── server/
│   ├── index.ts                    # Express API server (+ static dist/ serving)
│   ├── routes/analyze.ts           # /api/health, /api/analyze, /api/skill-gap
│   └── services/geminiService.ts   # Google Gemini structured JSON + Zod validation
├── src/
│   ├── components/                 # Sidebar layout, LoadingOverlay, SkillTagInput, Charts
│   ├── context/                    # AuthContext (Firebase Auth) & DecoderContext
│   ├── data/sampleJobs.ts          # Built-in sample job postings
│   ├── lib/                        # Firebase initialization & API fetch client
│   ├── pages/                      # Landing, Auth, Analyzer, Results, Roadmap, Dashboard
│   └── services/firestoreService.ts# Firestore + local fallback persistence
└── tests/
    └── validation.test.ts          # Unit & Express API integration tests
```

---

## Local Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in:
- **`GEMINI_API_KEY`** *(Required for AI analysis)*: Get a key from [Google AI Studio](https://aistudio.google.com/apikey). Kept strictly on the Node/Express backend and never exposed to the browser.
- **`VITE_FIREBASE_*`** *(Optional for local preview, required for cloud Auth & Firestore)*: Copy your Web App config from Firebase Console -> Project Settings.
  - Note: If Firebase variables are not filled in yet, the app automatically supports a **Guest Student Workspace** with local browser persistence so nothing crashes.

### 3. Run in Development

Starts the live frontend bundler (`dist/` watch) and the Express backend (`http://localhost:5000`):

```bash
npm run dev
```

Open **http://localhost:5000** in your browser.

### 4. Run Tests & Production Build

```bash
npm test
npm run build
```

To serve the built frontend and API together from Express:

```bash
npm start
```

---

## Firebase Setup & Deployment

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** -> Sign-in providers: **Email/Password** and **Google**.
3. Create a **Cloud Firestore** database and deploy `firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```
4. Build and deploy the frontend to **Firebase Hosting**:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```
5. Host the Express backend (`server/`) on **Google Cloud Run** or **Render/Railway** with `GEMINI_API_KEY` set as a secret environment variable, and set `VITE_API_BASE_URL` in `.env` before building the frontend.
