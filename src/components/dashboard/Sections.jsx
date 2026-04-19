import PanelTitle from "./PanelTitle";

export function HomeSection({
  analysis,
  isDragActive,
  isSubmittingResume,
  pendingFileName,
  onAnalyzeResume,
  onDropFile,
  onDragStateChange,
  onOpenUpload,
  onSelectSection,
  uploadMessage,
}) {
  const stopDefault = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDragEnter = (event) => {
    stopDefault(event);
    onDragStateChange(true);
  };

  const handleDragOver = (event) => {
    stopDefault(event);
    onDragStateChange(true);
  };

  const handleDragLeave = (event) => {
    stopDefault(event);
    const nextTarget = event.relatedTarget;

    if (nextTarget && event.currentTarget.contains(nextTarget)) {
      return;
    }

    onDragStateChange(false);
  };

  const handleDrop = (event) => {
    stopDefault(event);
    onDragStateChange(false);

    const file = event.dataTransfer?.files?.[0];
    if (file) {
      onDropFile(file);
    }
  };

  return (
    <section className="home-shell">
      <header className="home-header">
        <h2>AI Resume Analyzer</h2>
        <p>
          Upload your resume to receive instant ATS scoring, detailed feedback,
          and personalized improvement suggestions.
        </p>
      </header>

      <article
        className={`home-upload-card ${isDragActive ? "drag-active" : ""}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="home-upload-overlay">
          <div className="upload-icon-box" aria-hidden="true">
            UP
          </div>
          <strong>{isDragActive ? "Release to upload" : "Drop your resume here"}</strong>
          <p>
            Drag and drop a PDF, DOCX, TXT, or MD file here, or use the button
            below to refresh your analysis.
          </p>
          <span className="home-upload-hint">
            PDF and DOCX uploads require the local backend server to be running.
          </span>
          <button className="home-upload-button" type="button" onClick={onOpenUpload}>
            Select File
          </button>
          <button
            className="home-submit-button"
            type="button"
            onClick={onAnalyzeResume}
            disabled={!pendingFileName || isSubmittingResume}
          >
            {isSubmittingResume ? "Analyzing..." : "Analyze Resume"}
          </button>
          {pendingFileName ? (
            <span className="home-selected-file">Selected file: {pendingFileName}</span>
          ) : (
            <span className="home-selected-file">No file submitted yet.</span>
          )}
          <span className="home-upload-message">{uploadMessage}</span>
        </div>
      </article>

      <div className="home-feature-grid">
        <button
          className="home-feature-card"
          type="button"
          onClick={() => onSelectSection("job-match")}
        >
          <strong>ATS Score</strong>
          <span>{analysis.atsScore}/100 compatibility check</span>
        </button>

        <button
          className="home-feature-card"
          type="button"
          onClick={() => onSelectSection("section-feedback")}
        >
          <strong>AI Analysis</strong>
          <span>{analysis.verdictLabel} with detailed feedback & insights</span>
        </button>

        <button
          className="home-feature-card"
          type="button"
          onClick={() => onSelectSection("improvements")}
        >
          <strong>Improvements</strong>
          <span>{analysis.improvements.length} actionable suggestions</span>
        </button>
      </div>
    </section>
  );
}

export function KeywordsSection({ analysis }) {
  return (
    <div className="two-column-layout">
      <article className="panel">
        <PanelTitle title="Found Keywords" />
        <div className="keyword-wrap">
          {analysis.foundKeywords.map((item) => (
            <span className="tag tag-positive" key={item}>
              {item}
            </span>
          ))}
        </div>
      </article>

      <article className="panel">
        <PanelTitle title="Missing Keywords" />
        <div className="keyword-wrap">
          {analysis.missingKeywords.map((item) => (
            <span className="tag tag-negative" key={item}>
              {item}
            </span>
          ))}
        </div>
      </article>
    </div>
  );
}

export function JobMatchSection({
  analysis,
  jobDescriptionInput,
  onAnalyze,
  onChange,
}) {
  return (
    <div className="stack-layout">
      <article className="panel feature-panel">
        <PanelTitle title="Job Description" />
        <textarea
          className="feature-textarea"
          value={jobDescriptionInput}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Paste the job description here to compare against the resume."
        />
        <button className="muted-action" type="button" onClick={onAnalyze}>
          Analyze Match
        </button>
      </article>

      <div className="three-card-grid">
        <article className="panel compact-panel">
          <PanelTitle title="Match Score" />
          <div className="metric-card">
            <strong>{analysis.matchScore}%</strong>
            <p>Keyword and requirement alignment</p>
          </div>
        </article>
        <article className="panel compact-panel">
          <PanelTitle title="Coverage" />
          <div className="metric-card">
            <strong>{analysis.coverageText}</strong>
            <p>{analysis.foundKeywords.length} matched job keywords</p>
          </div>
        </article>
        <article className="panel compact-panel">
          <PanelTitle title="Target Role" />
          <div className="metric-card">
            <strong>{analysis.roleFit.roleTitle}</strong>
            <p>{analysis.roleFit.alignment}</p>
          </div>
        </article>
      </div>
    </div>
  );
}

export function SectionFeedbackSection({ analysis }) {
  return (
    <article className="panel feature-panel">
      <PanelTitle title="Section Feedback" />
      <div className="feedback-list">
        {analysis.sectionFeedback.map((item) => (
          <div className="feedback-card" key={item.title}>
            <div className="feedback-head">
              <strong>{item.title}</strong>
              <span className={`mini-status ${item.status}`}>
                {item.statusLabel}
              </span>
            </div>
            <p>{item.message}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

export function ImprovementsSection({ analysis }) {
  return (
    <article className="panel feature-panel">
      <PanelTitle title="Improvement Suggestions" />
      <p className="section-caption">
        Compare your current resume content with stronger, ATS-friendly
        revisions.
      </p>
      <div className="improvement-stack">
        {analysis.improvementBlocks.map((block) => (
          <section className="improvement-block" key={block.title}>
            <div className="improvement-label">{block.title}</div>
            <div className="comparison-grid">
              <div className="comparison-card before">
                <span>Before</span>
                <p>{block.before}</p>
              </div>
              <div className="comparison-card after">
                <span>After</span>
                <p>{block.after}</p>
              </div>
            </div>
            <div className="why-line">Why this works: {block.reason}</div>
          </section>
        ))}
      </div>
    </article>
  );
}

export function GrammarSection({ analysis }) {
  return (
    <article className="panel feature-panel">
      <PanelTitle title="Grammar Check" />
      <div className="feedback-list">
        {analysis.grammarChecks.map((item) => (
          <div className="feedback-card" key={item.title}>
            <div className="feedback-head">
              <strong>{item.title}</strong>
              <span className={`mini-status ${item.level}`}>{item.level}</span>
            </div>
            <p>{item.message}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

export function RoleOptimizationSection({ analysis }) {
  return (
    <div className="three-card-grid">
      <article className="panel compact-panel">
        <PanelTitle title="Target Role" />
        <div className="metric-card">
          <strong>{analysis.roleFit.roleTitle}</strong>
          <p>{analysis.roleFit.alignment}</p>
        </div>
      </article>
      <article className="panel compact-panel">
        <PanelTitle title="Missing Signals" />
        <ul className="compact-list">
          {analysis.roleFit.missingSignals.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>
      <article className="panel compact-panel">
        <PanelTitle title="Recommended Moves" />
        <ul className="compact-list">
          {analysis.roleFit.recommendations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>
    </div>
  );
}

export function ResumeTextSection({ resumeText, onChange }) {
  return (
    <article className="panel feature-panel">
      <PanelTitle title="Resume Text" />
      <textarea
        className="feature-textarea resume-editor"
        value={resumeText}
        onChange={(event) => onChange(event.target.value)}
      />
    </article>
  );
}
