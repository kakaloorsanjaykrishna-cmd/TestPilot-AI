
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Play,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Activity,
  Terminal,
  Eye,
  X,
  AlertCircle,
  Layers,
  CalendarDays,
  Timer,
  ClipboardList,
  Clock,
} from "lucide-react";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";

import {
  getProjects,
  getProjectExecutions,
  getExecution,
  createExecution,
} from "@/src/services/api";

// ============================================
// TYPES
// ============================================

type Project = {
  id: number;
  name: string;
};

type Execution = {
  id: number;
  project_id: number;
  status: string;
  total_tests: number;
  passed_tests: number;
  failed_tests: number;
  started_at?: string | null;
  completed_at?: string | null;
};

type ExecutionDetails = Execution & {
  [key: string]: unknown;
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function ExecutionsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [executions, setExecutions] = useState<Execution[]>([]);

  const [selectedProject, setSelectedProject] = useState("");
  const [suiteName, setSuiteName] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedExecution, setSelectedExecution] =
    useState<ExecutionDetails | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  // ==========================================
  // LOAD PROJECTS
  // ==========================================

  const loadProjects = useCallback(async () => {
    try {
      const data = await getProjects();

      setProjects(data);

      if (data.length > 0) {
        setSelectedProject((previous) =>
          previous || String(data[0].id)
        );
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load projects. Check backend connection.");
    }
  }, []);

  // ==========================================
  // LOAD EXECUTION HISTORY
  // ==========================================

  const loadExecutions = useCallback(
    async (projectId: string, showRefresh = false) => {
      if (!projectId) {
        setExecutions([]);
        setLoading(false);
        return;
      }

      if (showRefresh) {
        setRefreshing(true);
      }

      try {
        const data = await getProjectExecutions(Number(projectId));

        const sorted = [...data].sort(
          (a: Execution, b: Execution) =>
            new Date(b.started_at || 0).getTime() -
            new Date(a.started_at || 0).getTime()
        );

        setExecutions(sorted);
        setError("");
      } catch (err) {
        console.error(err);
        setError("Unable to load execution history.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      await loadProjects();
    };

    initialize();
  }, [loadProjects]);

  useEffect(() => {
    if (selectedProject) {
      setLoading(true);
      loadExecutions(selectedProject);
    }
  }, [selectedProject, loadExecutions]);

  // ==========================================
  // REFRESH ACTIVE EXECUTIONS
  // ==========================================

  useEffect(() => {
    const hasActiveExecution = executions.some((item) =>
      ["pending", "queued", "running", "in_progress"].includes(
        item.status.toLowerCase()
      )
    );

    if (!hasActiveExecution || !selectedProject) {
      return;
    }

    const interval = window.setInterval(() => {
      loadExecutions(selectedProject);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [executions, selectedProject, loadExecutions]);

  // ==========================================
  // PROJECT CHANGE
  // ==========================================

  const handleProjectChange = (projectId: string) => {
    setSelectedProject(projectId);
    setExecutions([]);
    setError("");
    setSuccess("");
  };

  // ==========================================
  // START EXECUTION
  // ==========================================

  const handleStartExecution = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedProject) {
      setError("Please select a project.");
      return;
    }

    if (!suiteName.trim()) {
      setError("Please enter a test suite name.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const result = await createExecution({
        project_id: Number(selectedProject),
        test_suite_name: suiteName.trim(),
      });

      setSuiteName("");

      setSuccess(
        `Execution #${result.id} was successfully submitted.`
      );

      await loadExecutions(selectedProject);
    } catch (err: unknown) {
      console.error(err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: {
                  data?: {
                    detail?: unknown;
                  };
                };
              }
            ).response?.data?.detail
          : null;

      setError(
        typeof message === "string"
          ? message
          : "Failed to start execution. Please check the backend."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // VIEW EXECUTION DETAILS
  // ==========================================

  const handleViewExecution = async (executionId: number) => {
    try {
      setDetailsLoading(true);
      setSelectedExecution(null);

      const data = await getExecution(executionId);

      setSelectedExecution(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load execution details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // ==========================================
  // FILTER EXECUTIONS
  // ==========================================

  const filteredExecutions = useMemo(() => {
    return executions.filter((item) => {
      const matchesSearch =
        String(item.id).includes(search) ||
        item.status.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        item.status.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [executions, search, statusFilter]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalExecutions = executions.length;

  const completedExecutions = executions.filter(
    (item) => item.status.toLowerCase() === "completed"
  ).length;

  const failedExecutions = executions.filter(
    (item) => item.status.toLowerCase() === "failed"
  ).length;

  const totalTests = executions.reduce(
    (sum, item) => sum + Number(item.total_tests || 0),
    0
  );

  const passedTests = executions.reduce(
    (sum, item) => sum + Number(item.passed_tests || 0),
    0
  );

  const failedTests = executions.reduce(
    (sum, item) => sum + Number(item.failed_tests || 0),
    0
  );

  const passRate =
    totalTests > 0
      ? ((passedTests / totalTests) * 100).toFixed(1)
      : "0.0";

  // ==========================================
  // HELPERS
  // ==========================================

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "passed":
        return "execution-status-completed";

      case "failed":
        return "execution-status-failed";

      case "running":
      case "in_progress":
        return "execution-status-running";

      case "pending":
      case "queued":
        return "execution-status-pending";

      default:
        return "execution-status-default";
    }
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDuration = (execution: Execution) => {
    if (!execution.started_at || !execution.completed_at) {
      return "In progress";
    }

    const start = new Date(execution.started_at).getTime();
    const end = new Date(execution.completed_at).getTime();

    if (Number.isNaN(start) || Number.isNaN(end)) {
      return "—";
    }

    const seconds = Math.max(0, Math.round((end - start) / 1000));

    if (seconds < 60) return `${seconds}s`;

    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content executions-page">

          {/* PAGE HEADER */}

          <div className="executions-heading">
            <div>
              <div className="executions-title-icon">
                <Play size={24} />
              </div>

              <h1>Test Execution</h1>

              <p>
                Launch browser test suites and monitor execution results.
              </p>
            </div>

            <div className="execution-live-indicator">
              <span />
              Execution Workspace
            </div>
          </div>

          {/* ALERTS */}

          {success && (
            <div className="requirements-alert success-alert">
              <CheckCircle2 size={18} />
              {success}

              <button onClick={() => setSuccess("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {error && (
            <div className="requirements-alert error-alert">
              <AlertCircle size={18} />
              {error}

              <button onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {/* EXECUTION CONFIGURATION */}

          <section className="execution-launch-card">
            <div className="execution-launch-header">
              <div className="execution-launch-icon">
                <Terminal size={22} />
              </div>

              <div>
                <h2>Launch Test Execution</h2>
                <p>
                  Configure and submit a test suite for execution.
                </p>
              </div>
            </div>

            <form
              className="execution-launch-form"
              onSubmit={handleStartExecution}
            >
              <div className="execution-form-group">
                <label htmlFor="execution-project">
                  Select Project
                </label>

                <select
                  id="execution-project"
                  value={selectedProject}
                  onChange={(event) =>
                    handleProjectChange(event.target.value)
                  }
                  disabled={projects.length === 0}
                  required
                >
                  {projects.length === 0 && (
                    <option value="">No projects available</option>
                  )}

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="execution-form-group">
                <label htmlFor="suite-name">
                  Test Suite Name
                </label>

                <input
                  id="suite-name"
                  type="text"
                  placeholder="e.g. Authentication Test Suite"
                  value={suiteName}
                  onChange={(event) =>
                    setSuiteName(event.target.value)
                  }
                  required
                  minLength={2}
                  maxLength={150}
                />
              </div>

              <button
                type="submit"
                className="execution-launch-button"
                disabled={
                  submitting ||
                  !selectedProject ||
                  !suiteName.trim()
                }
              >
                {submitting ? (
                  <>
                    <RefreshCw
                      size={18}
                      className="execution-spinner"
                    />
                    Starting...
                  </>
                ) : (
                  <>
                    <Play size={18} fill="currentColor" />
                    Run Execution
                  </>
                )}
              </button>
            </form>

            <div className="execution-launch-note">
              <Activity size={15} />
              Execution requests are submitted to your FastAPI backend.
            </div>
          </section>

          {/* STATISTICS */}

          <section className="execution-stat-grid">
            <div className="execution-stat-card">
              <div className="execution-stat-icon blue">
                <Layers size={20} />
              </div>

              <span>Total Executions</span>
              <strong>{totalExecutions}</strong>
            </div>

            <div className="execution-stat-card">
              <div className="execution-stat-icon green">
                <CheckCircle2 size={20} />
              </div>

              <span>Completed</span>
              <strong>{completedExecutions}</strong>
            </div>

            <div className="execution-stat-card">
              <div className="execution-stat-icon red">
                <XCircle size={20} />
              </div>

              <span>Failed Executions</span>
              <strong>{failedExecutions}</strong>
            </div>

            <div className="execution-stat-card">
              <div className="execution-stat-icon purple">
                <ClipboardList size={20} />
              </div>

              <span>Total Tests</span>
              <strong>{totalTests}</strong>
            </div>
          </section>

          {/* TEST RESULTS SUMMARY */}

          <section className="execution-results-card">
            <div className="execution-results-header">
              <div>
                <h2>Test Results Overview</h2>
                <p>Aggregated results for the selected project.</p>
              </div>
            </div>

            <div className="execution-results-content">
              <div className="execution-result-item">
                <div className="execution-result-label">
                  <span className="result-dot passed" />
                  Passed Tests
                </div>

                <strong>{passedTests}</strong>
              </div>

              <div className="execution-result-item">
                <div className="execution-result-label">
                  <span className="result-dot failed" />
                  Failed Tests
                </div>

                <strong>{failedTests}</strong>
              </div>

              <div className="execution-result-item">
                <div className="execution-result-label">
                  <span className="result-dot neutral" />
                  Total Tests
                </div>

                <strong>{totalTests}</strong>
              </div>

              <div className="execution-progress-track">
                <div
                  className="execution-progress-passed"
                  style={{
                    width: `${
                      totalTests > 0
                        ? (passedTests / totalTests) * 100
                        : 0
                    }%`,
                  }}
                />

                <div
                  className="execution-progress-failed"
                  style={{
                    width: `${
                      totalTests > 0
                        ? (failedTests / totalTests) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <p className="execution-pass-rate">
                Pass rate: <strong>{passRate}%</strong>
              </p>
            </div>
          </section>

          {/* EXECUTION HISTORY */}

          <section className="execution-history-card">
            <div className="execution-history-header">
              <div>
                <h2>Execution History</h2>

                <p>
                  View previous test suite executions and results.
                </p>
              </div>

              <div className="execution-history-controls">
                <div className="requirements-search">
                  <Search size={17} />

                  <input
                    type="text"
                    placeholder="Search execution ID..."
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  aria-label="Filter executions by status"
                >
                  <option value="all">All statuses</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                  <option value="running">Running</option>
                  <option value="pending">Pending</option>
                </select>

                <button
                  className="secondary-button"
                  onClick={() =>
                    loadExecutions(selectedProject, true)
                  }
                  disabled={refreshing || !selectedProject}
                  aria-label="Refresh execution history"
                >
                  <RefreshCw
                    size={17}
                    className={
                      refreshing ? "execution-spinner" : ""
                    }
                  />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="execution-empty">
                <RefreshCw size={27} />
                <p>Loading execution history...</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="execution-empty">
                <Layers size={38} />
                <h3>No projects available</h3>
                <p>Create a project before launching executions.</p>
              </div>
            ) : filteredExecutions.length === 0 ? (
              <div className="execution-empty">
                <Terminal size={38} />
                <h3>No executions found</h3>
                <p>
                  Launch a test suite to see its execution history here.
                </p>
              </div>
            ) : (
              <div className="execution-table-wrapper">
                <table className="execution-table">
                  <thead>
                    <tr>
                      <th>Execution</th>
                      <th>Status</th>
                      <th>Total Tests</th>
                      <th>Passed</th>
                      <th>Failed</th>
                      <th>Duration</th>
                      <th>Started At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredExecutions.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="execution-id-cell">
                            <div>
                              <Terminal size={16} />
                            </div>

                            <strong>EX-{item.id}</strong>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`execution-status-badge ${getStatusClass(
                              item.status
                            )}`}
                          >
                            <span />
                            {item.status}
                          </span>
                        </td>

                        <td>{item.total_tests ?? 0}</td>

                        <td className="execution-passed-value">
                          {item.passed_tests ?? 0}
                        </td>

                        <td className="execution-failed-value">
                          {item.failed_tests ?? 0}
                        </td>

                        <td>
                          <span className="execution-duration">
                            <Timer size={14} />
                            {getDuration(item)}
                          </span>
                        </td>

                        <td>
                          <span className="execution-date">
                            <CalendarDays size={14} />
                            {formatDate(item.started_at)}
                          </span>
                        </td>

                        <td>
                          <button
                            className="execution-view-button"
                            onClick={() =>
                              handleViewExecution(item.id)
                            }
                            aria-label={`View execution ${item.id}`}
                          >
                            <Eye size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="execution-footer">
            TestPilot AI · Test Execution Management
          </div>
        </div>
      </main>

      {/* EXECUTION DETAILS MODAL */}

      {(selectedExecution || detailsLoading) && (
        <div
          className="requirement-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedExecution(null);
            }
          }}
        >
          <div className="requirement-modal execution-detail-modal">
            <div className="requirement-modal-header">
              <div>
                <span className="execution-detail-label">
                  EXECUTION DETAILS
                </span>

                <h2>
                  {selectedExecution
                    ? `Execution #${selectedExecution.id}`
                    : "Loading..."}
                </h2>
              </div>

              <button
                className="modal-close-button"
                onClick={() => setSelectedExecution(null)}
                aria-label="Close execution details"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="execution-empty">
                <RefreshCw size={25} />
                <p>Loading execution details...</p>
              </div>
            ) : selectedExecution ? (
              <div className="execution-detail-content">
                <div className="execution-detail-status">
                  <span>Status</span>

                  <span
                    className={`execution-status-badge ${getStatusClass(
                      selectedExecution.status
                    )}`}
                  >
                    <span />
                    {selectedExecution.status}
                  </span>
                </div>

                <div className="execution-detail-grid">
                  <div>
                    <span>Project ID</span>
                    <strong>{selectedExecution.project_id}</strong>
                  </div>

                  <div>
                    <span>Total Tests</span>
                    <strong>{selectedExecution.total_tests}</strong>
                  </div>

                  <div>
                    <span>Passed Tests</span>
                    <strong className="execution-passed-value">
                      {selectedExecution.passed_tests}
                    </strong>
                  </div>

                  <div>
                    <span>Failed Tests</span>
                    <strong className="execution-failed-value">
                      {selectedExecution.failed_tests}
                    </strong>
                  </div>
                </div>

                <div className="execution-detail-field">
                  <span>Started At</span>
                  <p>{formatDate(selectedExecution.started_at)}</p>
                </div>

                <div className="execution-detail-field">
                  <span>Completed At</span>
                  <p>{formatDate(selectedExecution.completed_at)}</p>
                </div>

                <div className="execution-detail-field">
                  <span>Duration</span>
                  <p>{getDuration(selectedExecution)}</p>
                </div>

                <div className="requirement-modal-actions">
                  <button
                    className="secondary-button"
                    onClick={() => setSelectedExecution(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
