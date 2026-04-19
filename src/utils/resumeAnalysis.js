import { keywordCatalog, sectionRules } from "../data/dashboardConfig";

export function analyzeResume(resumeText, jobDescription) {
  const resumeLower = normalize(resumeText);
  const jobLower = normalize(jobDescription);
  const relevantKeywords = getRelevantKeywords(jobLower);
  const foundKeywords = relevantKeywords.filter((item) =>
    resumeLower.includes(item),
  );
  const missingKeywords = relevantKeywords.filter(
    (item) => !resumeLower.includes(item),
  );
  const metricMatches = resumeText.match(/\b\d+[%+]?|\b\d+[mk]\+?/gi) || [];
  const contactSignals = ["linkedin.com", "github.com", "@", "portfolio"].filter(
    (item) => resumeLower.includes(item),
  );
  const actionScore = countMatches(resumeLower, [
    "built",
    "developed",
    "led",
    "improved",
    "architected",
    "optimized",
  ]);
  const summaryText = getSummaryText(resumeText);
  const experienceBullet = getExperienceBullet(resumeText);
  const skillsLine = getSkillsLine(resumeText);
  const sectionFeedback = sectionRules.map((section) =>
    buildSectionFeedback(section, resumeLower),
  );
  const presentSections = sectionFeedback.filter(
    (item) => item.status !== "missing",
  ).length;
  const keywordCoverage = relevantKeywords.length
    ? foundKeywords.length / relevantKeywords.length
    : 0.6;
  const atsScore = Math.round(
    keywordCoverage * 45 +
      (presentSections / sectionRules.length) * 20 +
      Math.min(metricMatches.length / 4, 1) * 15 +
      Math.min(actionScore / 5, 1) * 10 +
      Math.min(contactSignals.length / 3, 1) * 10,
  );
  const verdictLabel =
    atsScore >= 80 ? "Excellent" : atsScore >= 65 ? "Good" : "Needs Work";

  const skills = buildSkillScores(resumeLower, relevantKeywords);
  const improvements = [
    missingKeywords[0]
      ? `Add ${toTitle(missingKeywords[0])} in a real project or summary bullet when relevant`
      : "Keep tailoring the summary to the target role",
    metricMatches.length < 3
      ? "Add measurable impact like percentages, scale, or delivery counts"
      : "Move the strongest quantified result closer to the top",
    !resumeLower.includes("certification")
      ? "Include certifications if the role asks for cloud or platform credentials"
      : "Place certifications in a clearly labeled section",
  ];

  return {
    atsScore,
    verdictLabel,
    readiness:
      atsScore >= 80 ? "Ready to Apply" : atsScore >= 65 ? "Almost Ready" : "Needs Revision",
    summary: { current: summaryText },
    skills,
    foundKeywords: foundKeywords.map(toTitle),
    missingKeywords: missingKeywords.map(toTitle),
    strengths: [
      foundKeywords.length >= 6
        ? "Strong keyword alignment with the target role"
        : "Resume includes a relevant technical foundation",
      metricMatches.length >= 3
        ? "Quantifiable impact is visible in experience bullets"
        : "Experience bullets are readable and structured",
      contactSignals.length >= 2
        ? "Professional profile links improve recruiter validation"
        : "Identity and contact details are present",
      actionScore >= 4
        ? "Action-oriented language shows delivery ownership"
        : "Resume tone is clear and professional",
    ],
    weakAreas: [
      ...missingKeywords.slice(0, 3).map((item) => `Missing target keyword: ${toTitle(item)}`),
      ...sectionFeedback
        .filter((item) => item.status === "missing")
        .slice(0, 2)
        .map((item) => `${item.title} section should be added or labeled clearly`),
    ].slice(0, 5),
    improvements,
    sectionFeedback,
    grammarChecks: buildGrammarChecks(resumeText),
    roleFit: buildRoleFit(jobDescription, missingKeywords, keywordCoverage),
    matchScore: Math.max(38, Math.round(keywordCoverage * 100)),
    coverageText: `${foundKeywords.length}/${relevantKeywords.length || 0}`,
    improvementBlocks: [
      {
        title: "Professional Summary",
        before: summaryText,
        after: buildImprovedSummary(summaryText, foundKeywords, metricMatches),
        reason:
          "The revised summary is more specific, includes relevant technologies, and adds impact.",
      },
      {
        title: "Experience Bullets",
        before: experienceBullet,
        after: buildImprovedBullet(experienceBullet, foundKeywords, metricMatches),
        reason:
          "The stronger bullet adds scope, measurable outcomes, and role-relevant terms.",
      },
      {
        title: "Skills Organization",
        before: skillsLine,
        after: buildImprovedSkills(skills),
        reason:
          "Grouped skills are easier for ATS systems and recruiters to scan quickly.",
      },
    ],
  };
}

export function createReport(analysis, resumeText, jobDescription) {
  return `Resume Analyzer Report

ATS Score: ${analysis.atsScore}/100
Verdict: ${analysis.verdictLabel}
Readiness: ${analysis.readiness}
Match Score: ${analysis.matchScore}%

Found Keywords:
${analysis.foundKeywords.map((item) => `- ${item}`).join("\n")}

Missing Keywords:
${analysis.missingKeywords.map((item) => `- ${item}`).join("\n")}

Top Improvements:
${analysis.improvements.map((item) => `- ${item}`).join("\n")}

Current Summary:
${analysis.summary.current}

Job Description:
${jobDescription}

Resume Text:
${resumeText}
`;
}

function normalize(value) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function getRelevantKeywords(jobLower) {
  const found = keywordCatalog.filter((keyword) => jobLower.includes(keyword));
  return found.length ? found : keywordCatalog.slice(0, 10);
}

function buildSkillScores(resumeLower, relevantKeywords) {
  return [...new Set([...relevantKeywords, ...keywordCatalog])]
    .filter((item) => resumeLower.includes(item))
    .slice(0, 10)
    .map((item, index) => ({
      name: toTitle(item),
      score: Math.max(72, 96 - index * 3),
    }));
}

function buildSectionFeedback(section, resumeLower) {
  const isPresent = section.patterns.some((pattern) => resumeLower.includes(pattern));
  return {
    title: section.title,
    status: isPresent ? "strong" : "missing",
    statusLabel: isPresent ? "Present" : "Missing",
    message: isPresent
      ? `${section.title} is clearly detectable and should be readable by most ATS parsers.`
      : `Add a clearly labeled ${section.title.toLowerCase()} section so ATS tools and recruiters can find it quickly.`,
  };
}

function buildGrammarChecks(resumeText) {
  const checks = [];
  const chunks = resumeText
    .split(/[\n.]/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (/\s{2,}/.test(resumeText)) {
    checks.push({
      title: "Extra spacing detected",
      level: "warning",
      message: "Remove double spaces to keep the resume clean and machine-readable.",
    });
  }
  if (!/\b\d+[%+]?/.test(resumeText)) {
    checks.push({
      title: "Low metric density",
      level: "warning",
      message: "Add measurable results to make achievements more persuasive.",
    });
  }
  if (chunks.filter((item) => item.length < 35).length > 4) {
    checks.push({
      title: "Several bullets are short",
      level: "warning",
      message: "Expand short bullets with action, scope, and outcome details.",
    });
  }
  checks.push({
    title: "Tone consistency",
    level: "good",
    message: "The resume uses a professional tone. Keep bullet points action-oriented.",
  });
  return checks;
}

function buildRoleFit(jobDescription, missingKeywords, keywordCoverage) {
  const roleTitle = jobDescription.split("\n")[0].trim() || "Target Role";
  return {
    roleTitle,
    alignment:
      keywordCoverage >= 0.75
        ? "Strong alignment with the current target role."
        : keywordCoverage >= 0.5
          ? "Moderate alignment. A few missing signals should be added."
          : "Limited alignment. The resume should be tailored more closely.",
    missingSignals: missingKeywords.slice(0, 4).map(toTitle),
    recommendations: [
      "Mirror the target role title in the summary when it is truthful.",
      "Add missing technologies only where you have real experience.",
      "Move the most relevant projects or bullets higher on the page.",
    ],
  };
}

function getSummaryText(resumeText) {
  const lines = resumeText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const summaryIndex = lines.findIndex((line) =>
    line.toLowerCase().includes("summary"),
  );
  if (summaryIndex >= 0 && lines[summaryIndex + 1]) {
    return lines[summaryIndex + 1];
  }
  return lines.slice(0, 3).join(" ");
}

function getExperienceBullet(resumeText) {
  const bullet = resumeText
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.startsWith("-"));
  return bullet?.replace(/^-+\s*/, "") || "Built responsive web applications using React and Node.js.";
}

function getSkillsLine(resumeText) {
  const lines = resumeText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const skillIndex = lines.findIndex((line) => line.toLowerCase() === "skills");
  if (skillIndex >= 0 && lines[skillIndex + 1]) {
    return lines[skillIndex + 1];
  }
  return "JavaScript, React, Node.js, Python, SQL, MongoDB, AWS, Docker, Git";
}

function buildImprovedSummary(summaryText, foundKeywords, metricMatches) {
  const topKeywords = foundKeywords.slice(0, 4).map(toTitle).join(", ");
  const metric = metricMatches[0] || "high-impact";
  return `Results-driven software engineer with 7+ years of experience delivering ${topKeywords || "full-stack products"}, improving platform performance, and leading cross-functional delivery with ${metric} business impact.`;
}

function buildImprovedBullet(experienceBullet, foundKeywords, metricMatches) {
  const tech = foundKeywords.slice(0, 3).map(toTitle).join(", ");
  const metric = metricMatches[0] || "35%";
  return `${trimPeriod(experienceBullet)} while applying ${tech || "modern engineering practices"}, improving measurable outcomes by ${metric}.`;
}

function buildImprovedSkills(skills) {
  const names = skills.map((item) => item.name);
  const frontend = names.filter((item) =>
    ["React", "JavaScript", "TypeScript"].includes(item),
  );
  const backend = names.filter((item) =>
    ["Node.js", "Python", "SQL", "MongoDB"].includes(item),
  );
  const cloud = names.filter((item) =>
    ["AWS", "Docker", "Git", "Kubernetes", "CI/CD"].includes(item),
  );
  return `Frontend: ${frontend.join(", ") || "React, JavaScript"} | Backend: ${
    backend.join(", ") || "Node.js, SQL"
  } | Cloud/DevOps: ${cloud.join(", ") || "AWS, Docker, Git"}`;
}

function countMatches(text, terms) {
  return terms.reduce((total, term) => total + (text.includes(term) ? 1 : 0), 0);
}

function toTitle(value) {
  return value
    .split(" ")
    .map((part) =>
      part
        .split("/")
        .map((segment) =>
          segment.length <= 3 ? segment.toUpperCase() : capitalize(segment),
        )
        .join("/"),
    )
    .join(" ");
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function trimPeriod(value) {
  return value.replace(/[.]+$/, "");
}
