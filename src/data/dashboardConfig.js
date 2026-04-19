export const resumeSample = `Alex Morgan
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

export const defaultJobDescription = `Senior Full Stack Engineer
We are looking for a results-driven engineer with strong experience in React, Node.js, TypeScript, RESTful APIs, AWS, Kubernetes, CI/CD, leadership, mentoring, code reviews, scalable systems, Agile/Scrum, GraphQL, and problem-solving.`;

export const navItems = [
  { id: "home", label: "Home" },
  { id: "keywords", label: "Keywords" },
  { id: "job-match", label: "Job Match" },
  { id: "section-feedback", label: "Section Feedback" },
  { id: "improvements", label: "Improvements" },
  { id: "grammar-check", label: "Grammar Check" },
  { id: "role-optimization", label: "Role Optimization" },
  { id: "resume-text", label: "Resume Text" },
];

export const keywordCatalog = [
  "full-stack development",
  "microservices",
  "ci/cd",
  "leadership",
  "scalable systems",
  "react",
  "node.js",
  "aws",
  "mentoring",
  "code reviews",
  "agile/scrum",
  "typescript",
  "kubernetes",
  "test-driven development",
  "restful apis",
  "graphql",
  "devops",
  "problem-solving",
  "javascript",
  "python",
  "sql",
  "mongodb",
  "docker",
  "git",
];

export const sectionRules = [
  { id: "summary", title: "Professional Summary", patterns: ["summary"] },
  { id: "experience", title: "Experience", patterns: ["experience"] },
  { id: "skills", title: "Skills", patterns: ["skills"] },
  { id: "projects", title: "Projects", patterns: ["projects"] },
  { id: "education", title: "Education", patterns: ["education"] },
  { id: "certifications", title: "Certifications", patterns: ["certifications"] },
];

export const defaultDashboardState = {
  resumeText: resumeSample,
  jobDescriptionInput: defaultJobDescription,
  jobDescription: defaultJobDescription,
  uploadMessage: "Loaded sample resume. Upload a .txt or .md file to replace it.",
};
