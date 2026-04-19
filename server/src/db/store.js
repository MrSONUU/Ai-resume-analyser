import fs from "node:fs";
import { serverConfig } from "../config.js";
import { createId, hashPassword } from "../utils/crypto.js";

const defaultResume = `Alex Morgan
Senior Software Engineer
alex.morgan.dev@email.com | linkedin.com/in/alexmorgan | github.com/alexmorgan

Professional Summary
Experienced software engineer with 7+ years of experience in full-stack development. Built responsive web applications using React and Node.js, led feature delivery across cross-functional teams, and improved performance for large-scale platforms serving 2M+ users.

Experience
- Built responsive web applications using React and Node.js for enterprise products.
- Improved page load performance by 38% and reduced API latency by 24%.
- Mentored 5 engineers and led code reviews for scalable microservice releases.

Projects
- ResumeIQ: AI-powered resume analyzer built with React, Vite, and rule-based ATS scoring.

Skills
JavaScript, React, Node.js, Python, SQL, MongoDB, AWS, Docker, Git, CI/CD, Leadership, Mentoring, Code Reviews, Microservices

Education
B.Tech in Computer Science`;

const defaultJobDescription = `Senior Full Stack Engineer
We are looking for a results-driven engineer with strong experience in React, Node.js, TypeScript, RESTful APIs, AWS, Kubernetes, CI/CD, leadership, mentoring, code reviews, scalable systems, Agile/Scrum, GraphQL, and problem-solving.`;

function defaultDashboardState() {
  return {
    resumeText: defaultResume,
    jobDescriptionInput: defaultJobDescription,
    jobDescription: defaultJobDescription,
    uploadMessage: "Loaded sample resume. Upload a .txt or .md file to replace it.",
  };
}

function createDefaultDatabase() {
  const { passwordHash, salt } = hashPassword("ResumeIQ123");
  const defaultUserId = createId();

  return {
    users: [
      {
        id: defaultUserId,
        name: "Alex Morgan",
        email: "alex.morgan.dev@email.com",
        passwordHash,
        salt,
        provider: "local",
        createdAt: new Date().toISOString(),
      },
    ],
    sessions: [],
    dashboards: [
      {
        id: createId(),
        userId: defaultUserId,
        ...defaultDashboardState(),
        updatedAt: new Date().toISOString(),
      },
    ],
    resumes: [],
    jobDescriptions: [],
    analysisReports: [],
  };
}

export function ensureDatabase() {
  if (!fs.existsSync(serverConfig.dataDir)) {
    fs.mkdirSync(serverConfig.dataDir, { recursive: true });
  }

  if (!fs.existsSync(serverConfig.dataFile)) {
    fs.writeFileSync(
      serverConfig.dataFile,
      JSON.stringify(createDefaultDatabase(), null, 2),
      "utf8",
    );
  }
}

export function readDatabase() {
  ensureDatabase();
  const raw = fs.readFileSync(serverConfig.dataFile, "utf8");
  return JSON.parse(raw);
}

export function writeDatabase(data) {
  ensureDatabase();
  fs.writeFileSync(serverConfig.dataFile, JSON.stringify(data, null, 2), "utf8");
}

export function getDefaultDashboardState() {
  return defaultDashboardState();
}

