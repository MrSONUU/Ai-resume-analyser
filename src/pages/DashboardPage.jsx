import { useEffect, useRef, useState } from "react";
import {
  getAnalysisRequest,
  getDashboardRequest,
  parseResumeFileRequest,
  saveDashboardRequest,
} from "../lib/api";
import { defaultDashboardState, navItems } from "../data/dashboardConfig";
import { analyzeResume, createReport } from "../utils/resumeAnalysis";
import GrammarSection from "../components/dashboard/GrammarSection";
import HomeSection from "../components/dashboard/HomeSection";
import ImprovementsSection from "../components/dashboard/ImprovementsSection";
import JobMatchSection from "../components/dashboard/JobMatchSection";
import KeywordsSection from "../components/dashboard/KeywordsSection";
import ResumeTextSection from "../components/dashboard/ResumeTextSection";
import RoleOptimizationSection from "../components/dashboard/RoleOptimizationSection";
import SectionFeedbackSection from "../components/dashboard/SectionFeedbackSection";
import AuthLoadingScreen from "./AuthLoadingScreen";

function DashboardPage({ authToken, currentUser, navigate, onSignOut }) {
  const [activeSection, setActiveSection] = useState("home");
  const [resumeText, setResumeText] = useState(defaultDashboardState.resumeText);
  const [pendingResumeText, setPendingResumeText] = useState("");
  const [pendingFileName, setPendingFileName] = useState("");
  const [jobDescriptionInput, setJobDescriptionInput] = useState(
    defaultDashboardState.jobDescriptionInput,
  );
  const [jobDescription, setJobDescription] = useState(
    defaultDashboardState.jobDescription,
  );
  const [uploadMessage, setUploadMessage] = useState(
    defaultDashboardState.uploadMessage,
  );
  const [analysis, setAnalysis] = useState(() =>
    analyzeResume(defaultDashboardState.resumeText, defaultDashboardState.jobDescription),
  );
  const [dashboardReady, setDashboardReady] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isSubmittingResume, setIsSubmittingResume] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function hydrateDashboard() {
      try {
        const response = await getDashboardRequest(authToken);
        if (!cancelled) {
          setResumeText(response.dashboard.resumeText);
          setPendingResumeText("");
          setPendingFileName("");
          setJobDescriptionInput(response.dashboard.jobDescriptionInput);
          setJobDescription(response.dashboard.jobDescription);
          setUploadMessage(response.dashboard.uploadMessage);
        }
      } catch {
        if (!cancelled) {
          setUploadMessage("Could not load saved dashboard data from the server.");
        }
      } finally {
        if (!cancelled) {
          setDashboardReady(true);
        }
      }
    }

    hydrateDashboard();

    return () => {
      cancelled = true;
    };
  }, [authToken, currentUser?.id]);

  useEffect(() => {
    if (!dashboardReady) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      saveDashboardRequest(authToken, {
        resumeText,
        jobDescriptionInput,
        jobDescription,
        uploadMessage,
      }).catch(() => {
        // Ignore transient save failures in the UI layer.
      });
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    authToken,
    dashboardReady,
    jobDescription,
    jobDescriptionInput,
    resumeText,
    uploadMessage,
  ]);

  useEffect(() => {
    if (!dashboardReady) {
      return undefined;
    }

    let cancelled = false;

    async function hydrateAnalysis() {
      try {
        const response = await getAnalysisRequest(authToken, {
          resumeText,
          jobDescription,
        });

        if (!cancelled) {
          setAnalysis(response.analysis);
        }
      } catch {
        if (!cancelled) {
          setAnalysis(analyzeResume(resumeText, jobDescription));
        }
      }
    }

    hydrateAnalysis();

    return () => {
      cancelled = true;
    };
  }, [authToken, dashboardReady, jobDescription, resumeText]);

  const handleAnalyzeMatch = () => {
    setJobDescription(jobDescriptionInput);
    setActiveSection("job-match");
  };

  const handleAnalyzeResume = async () => {
    if (!pendingResumeText) {
      setUploadMessage("Please select a resume file first, then click Analyze Resume.");
      return;
    }

    setIsSubmittingResume(true);
    setResumeText(pendingResumeText);
    setUploadMessage(`Analyzed "${pendingFileName}" successfully. Open any section to review the results.`);
    setPendingResumeText("");
    setPendingFileName("");
    setActiveSection("home");
    window.setTimeout(() => {
      setIsSubmittingResume(false);
    }, 250);
  };

  const processUploadedFile = async (file) => {
    const lowerName = file.name.toLowerCase();
    const isSupported = [".pdf", ".docx", ".txt", ".md"].some((suffix) =>
      lowerName.endsWith(suffix),
    );

    if (!isSupported) {
      setUploadMessage("Please upload PDF, DOCX, TXT, or MD files only.");
      return;
    }

    try {
      const response = await parseResumeFileRequest(authToken, file);
      setPendingResumeText(response.text);
      setPendingFileName(file.name);
      setUploadMessage(
        `"${file.name}" is ready. Click Analyze Resume to generate ATS insights.`,
      );
      setActiveSection("home");
    } catch (error) {
      setPendingResumeText("");
      setPendingFileName("");
      setUploadMessage(
        error instanceof Error ? error.message : "Could not parse the uploaded file.",
      );
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    await processUploadedFile(file);
    event.target.value = "";
  };

  const handleDropFile = async (file) => {
    await processUploadedFile(file);
  };

  const handleDownload = () => {
    const report = createReport(analysis, resumeText, jobDescription);
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "resume-analysis-report.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleGoHome = () => {
    setActiveSection("home");
    navigate("/dashboard");
  };

  if (!dashboardReady) {
    return <AuthLoadingScreen message="Loading your dashboard..." />;
  }

  return (
    <main className="dashboard-shell">
      <aside className="sidebar">
        <button className="sidebar-brand" type="button" onClick={handleGoHome}>
          <h1>Resume Analyzer</h1>
          <p>AI-Powered Insights</p>
        </button>

        <nav className="sidebar-nav">
          {navItems.map((item, index) => (
            <button
              key={item.id}
              className={`sidebar-item ${activeSection === item.id ? "active" : ""}`}
              type="button"
              onClick={() => setActiveSection(item.id)}
            >
              <span className="sidebar-icon" aria-hidden="true">
                {index + 1}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-actions">
          <button className="download-button" type="button" onClick={handleDownload}>
            Download
          </button>
          <button className="back-button" type="button" onClick={onSignOut}>
            Sign Out
          </button>
          <input
            ref={fileInputRef}
            className="hidden-input"
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={handleFileUpload}
          />
          <p className="sidebar-note">{uploadMessage}</p>
        </div>
      </aside>

      <section className="dashboard-main">
        {activeSection === "home" && (
          <HomeSection
            analysis={analysis}
            isDragActive={isDragActive}
            isSubmittingResume={isSubmittingResume}
            pendingFileName={pendingFileName}
            onAnalyzeResume={handleAnalyzeResume}
            onDragStateChange={setIsDragActive}
            onDropFile={handleDropFile}
            onOpenUpload={() => fileInputRef.current?.click()}
            onSelectSection={setActiveSection}
            uploadMessage={uploadMessage}
          />
        )}
        {activeSection === "keywords" && <KeywordsSection analysis={analysis} />}
        {activeSection === "job-match" && (
          <JobMatchSection
            analysis={analysis}
            jobDescriptionInput={jobDescriptionInput}
            onAnalyze={handleAnalyzeMatch}
            onChange={setJobDescriptionInput}
          />
        )}
        {activeSection === "section-feedback" && (
          <SectionFeedbackSection analysis={analysis} />
        )}
        {activeSection === "improvements" && (
          <ImprovementsSection analysis={analysis} />
        )}
        {activeSection === "grammar-check" && (
          <GrammarSection analysis={analysis} />
        )}
        {activeSection === "role-optimization" && (
          <RoleOptimizationSection analysis={analysis} />
        )}
        {activeSection === "resume-text" && (
          <ResumeTextSection resumeText={resumeText} onChange={setResumeText} />
        )}
      </section>
    </main>
  );
}

export default DashboardPage;
