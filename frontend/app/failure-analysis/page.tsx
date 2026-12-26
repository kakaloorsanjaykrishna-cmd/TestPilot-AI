
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  Clock,
  Eye,
  FileSearch,
  Lightbulb,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";
import { getFailureAnalyses } from "@/src/services/api";

type FailureAnalysis = {
  id: number;
  result_id?: number;
  execution_id?: number;
  category?: string;
  failure_category?: string;
  failure_type?: string;
  severity?: string | null;
  confidence?: number;
  root_cause?: string;
  error_message?: string;
  suggested_fix?: string;
  recommendation?: string;
  created_at?: string;
  [key: string]: unknown;
};

function getCategory(item: FailureAnalysis) {
  return (
    item.category ||
    item.failure_category ||
    item.failure_type ||
    "Uncategorized"
  );
}

function getRootCause(item: FailureAnalysis) {
  return (
    item.root_cause ||
    item.error_message ||
    "Root cause details are not available."
  );
}

function getSuggestedFix(item: FailureAnalysis) {
  return (
    item.suggested_fix ||
    item.recommendation ||
    "No suggested fix is available."
  );
}

function getSeverity(item: FailureAnalysis) {
  return (item.severity || "unknown").toLowerCase();
}

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function FailureAnalysisPage() {
  const [analyses, setAnalyses] = useState<FailureAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<FailureAnalysis | null>(null);

  async function loadAnalyses() {
    try {
      setLoading(true);
      setError("");

      const response = await getFailureAnalyses();
      setAnalyses(Array.isArray(response) ? response : []);
    } catch (err) {
      console.error("Failed to load failure analyses:", err);
      setError(
        "Unable to load failure analysis records. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalyses();
  }, []);

  const statistics = useMemo(() => {
    return {
      total: analyses.length,
      high: analyses.filter((item) => getSeverity(item) === "high").length,
      medium: analyses.filter((item) => getSeverity(item) === "medium").length,
      low: analyses.filter((item) => getSeverity(item) === "low").length,
    };
  }, [analyses]);

  const filteredAnalyses = useMemo(() => {
    return analyses.filter((item) => {
      const category = getCategory(item).toLowerCase();
      const rootCause = getRootCause(item).toLowerCase();
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        category.includes(search) ||
        rootCause.includes(search) ||
        String(item.id).includes(search) ||
        String(item.result_id || "").includes(search);

      const severity = getSeverity(item);
      const matchesSeverity =
        severityFilter === "all" || severity === severityFilter;

      return matchesSearch && matchesSeverity;
    });
  }, [analyses, searchTerm, severityFilter]);

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content failure-analysis-page">
          <div className="failure-analysis-heading">
            <div>
              <div className="failure-analysis-title-icon">
                <BrainCircuit size={25} />
              </div>

              <h1>AI Failure Analysis</h1>
              <p>
                Investigate failed tests, understand root causes and review
                recommended fixes.
              </p>
            </div>

            <div className="failure-analysis-heading-actions">
              <span className="failure-analysis-status">
                <span className="failure-analysis-status-dot" />
                Analysis Intelligence
              </span>

              <button
                className="failure-refresh-button"
                onClick={loadAnalyses}
                disabled={loading}
              >
                <RefreshCw size={16} className={loading ? "spin-icon" : ""} />
                Refresh
              </button>
            </div>
          </div>

          {error && (
            <div className="failure-error-message">
              <AlertTriangle size={18} />
              {error}
            </div>
          )}

          <section className="failure-stat-grid">
            <div className="failure-stat-card">
              <div className="failure-stat-icon blue">
                <FileSearch size={21} />
              </div>
              <p>Total Analyses</p>
              <h2>{statistics.total}</h2>
              <span>Saved failure analysis records</span>
            </div>

            <div className="failure-stat-card">
              <div className="failure-stat-icon red">
                <ShieldAlert size={21} />
              </div>
              <p>High Severity</p>
              <h2>{statistics.high}</h2>
              <span>High-priority issues</span>
            </div>

            <div className="failure-stat-card">
              <div className="failure-stat-icon orange">
                <CircleAlert size={21} />
              </div>
              <p>Medium Severity</p>
              <h2>{statistics.medium}</h2>
              <span>Issues requiring attention</span>
            </div>

            <div className="failure-stat-card">
              <div className="failure-stat-icon green">
                <CheckCircle2 size={21} />
              </div>
              <p>Low Severity</p>
              <h2>{statistics.low}</h2>
              <span>Lower-priority issues</span>
            </div>
          </section>

          <section className="failure-analysis-card">
            <div className="failure-section-heading">
              <div>
                <h2>Failure Analysis History</h2>
                <p>
                  Review detected failures, root causes and suggested fixes.
                </p>
              </div>

              <span className="failure-record-count">
                {filteredAnalyses.length} records
              </span>
            </div>

            <div className="failure-toolbar">
              <div className="failure-search">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search category, root cause or ID..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>

              <select
                value={severityFilter}
                onChange={(event) => setSeverityFilter(event.target.value)}
                aria-label="Filter by severity"
              >
                <option value="all">All severities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>

            {loading ? (
              <div className="failure-empty-state">
                <RefreshCw size={25} className="spin-icon" />
                <h3>Loading failure analyses...</h3>
                <p>Retrieving saved analysis records from your backend.</p>
              </div>
            ) : filteredAnalyses.length === 0 ? (
              <div className="failure-empty-state">
                <FileSearch size={30} />
                <h3>No failure analyses found</h3>
                <p>
                  Try changing your search or severity filter, or refresh the
                  records.
                </p>
              </div>
            ) : (
              <div className="failure-table-wrapper">
                <table className="failure-table">
                  <thead>
                    <tr>
                      <th>ANALYSIS</th>
                      <th>FAILURE CATEGORY</th>
                      <th>SEVERITY</th>
                      <th>CONFIDENCE</th>
                      <th>CREATED AT</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAnalyses.map((item) => {
                      const severity = getSeverity(item);
                      const confidence =
                        typeof item.confidence === "number"
                          ? item.confidence
                          : null;

                      return (
                        <tr key={item.id}>
                          <td>
                            <div className="failure-id-cell">
                              <div className="failure-row-icon">
                                <AlertTriangle size={17} />
                              </div>
                              <div>
                                <strong>FA-{item.id}</strong>
                                <span>
                                  Result #{item.result_id ?? "—"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="failure-category">
                              {getCategory(item).replaceAll("_", " ")}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`failure-severity ${severity}`}
                            >
                              {severity}
                            </span>
                          </td>

                          <td>
                            {confidence !== null
                              ? `${(confidence * 100).toFixed(0)}%`
                              : "—"}
                          </td>

                          <td>
                            <span className="failure-date">
                              <Clock size={14} />
                              {formatDate(item.created_at)}
                            </span>
                          </td>

                          <td>
                            <button
                              className="failure-view-button"
                              onClick={() => setSelectedAnalysis(item)}
                              aria-label={`View analysis ${item.id}`}
                            >
                              <Eye size={17} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="failure-info-card">
            <div className="failure-info-icon">
              <Lightbulb size={22} />
            </div>
            <div>
              <h3>Failure Intelligence</h3>
              <p>
                Review each analysis to understand the detected failure,
                investigate its root cause and examine the suggested fix.
                Recommendations are based on the analysis records returned by
                your backend.
              </p>
            </div>
          </section>
        </div>
      </main>

      {selectedAnalysis && (
        <div
          className="failure-modal-overlay"
          onClick={() => setSelectedAnalysis(null)}
        >
          <div
            className="failure-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="failure-modal-header">
              <div>
                <span>FAILURE ANALYSIS DETAILS</span>
                <h2>Analysis #{selectedAnalysis.id}</h2>
              </div>

              <button
                className="failure-modal-close"
                onClick={() => setSelectedAnalysis(null)}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="failure-detail-status">
              <span>Status</span>
              <span
                className={`failure-severity ${getSeverity(selectedAnalysis)}`}
              >
                {getSeverity(selectedAnalysis)}
              </span>
            </div>

            <div className="failure-detail-grid">
              <div>
                <span>Analysis ID</span>
                <strong>FA-{selectedAnalysis.id}</strong>
              </div>
              <div>
                <span>Result ID</span>
                <strong>{selectedAnalysis.result_id ?? "—"}</strong>
              </div>
              <div>
                <span>Failure Category</span>
                <strong>{getCategory(selectedAnalysis).replaceAll("_", " ")}</strong>
              </div>
              <div>
                <span>Confidence</span>
                <strong>
                  {typeof selectedAnalysis.confidence === "number"
                    ? `${(selectedAnalysis.confidence * 100).toFixed(0)}%`
                    : "Not available"}
                </strong>
              </div>
            </div>

            <div className="failure-detail-section">
              <h3>
                <AlertTriangle size={17} />
                Root Cause
              </h3>
              <p>{getRootCause(selectedAnalysis)}</p>
            </div>

            <div className="failure-detail-section">
              <h3>
                <Lightbulb size={17} />
                Suggested Fix
              </h3>
              <p>{getSuggestedFix(selectedAnalysis)}</p>
            </div>

            <div className="failure-detail-date">
              Created: {formatDate(selectedAnalysis.created_at)}
            </div>

            <div className="failure-modal-footer">
              <button onClick={() => setSelectedAnalysis(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
