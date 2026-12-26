
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  FolderKanban,
  ClipboardList,
  Layers,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Activity,
  ArrowUpRight,
  Clock,
  TrendingUp,
  ShieldCheck,
  Bug,
} from "lucide-react";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";
import AnalyticsChart from "@/src/components/AnalyticsChart";

import { getDashboardData } from "@/src/services/api";

// ============================================
// TYPES
// ============================================

type Project = {
  id: number;
  name: string;
  application_url?: string;
  description?: string;
};

type Requirement = {
  id: number;
  project_id: number;
  title: string;
  description?: string;
  priority?: string;
};

type TestCase = {
  id: number;
  requirement_id: number;
  title: string;
  priority?: string;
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

type FailureAnalysis = {
  id: number;
  test_result_id?: number;
  failure_category?: string;
  severity?: string;
  confidence?: number;
  root_cause?: string;
  suggested_fix?: string;
  [key: string]: unknown;
};

type DashboardStatistics = {
  totalProjects: number;
  totalRequirements: number;
  totalTestCases: number;
  totalExecutions: number;
  completedExecutions: number;
  failedExecutions: number;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  passRate: number;
};

type DashboardData = {
  projects: Project[];
  requirements: Requirement[];
  testCases: TestCase[];
  executions: Execution[];
  recentExecutions: Execution[];
  failureAnalyses: FailureAnalysis[];
  statistics: DashboardStatistics;
  stats: DashboardStatistics;
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  const loadDashboard = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getDashboardData();

      setDashboard(data as DashboardData);
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError("Unable to load dashboard data. Check your backend connection.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ==========================================
  // SAFE DATA
  // ==========================================

  const statistics = dashboard?.statistics;

  const projects = dashboard?.projects ?? [];
  const requirements = dashboard?.requirements ?? [];
  const testCases = dashboard?.testCases ?? [];
  const executions = dashboard?.executions ?? [];
  const recentExecutions = dashboard?.recentExecutions ?? [];
  const failureAnalyses = dashboard?.failureAnalyses ?? [];

  // ==========================================
  // FAILURE ANALYTICS
  // ==========================================

  const failureStatistics = useMemo(() => {
    const categories: Record<string, number> = {};
    const severities: Record<string, number> = {};

    failureAnalyses.forEach((analysis) => {
      const category = analysis.failure_category || "Uncategorized";
      const severity = analysis.severity || "Unclassified";

      categories[category] = (categories[category] || 0) + 1;
      severities[severity] = (severities[severity] || 0) + 1;
    });

    return {
      totalFailures: failureAnalyses.length,
      categories,
      severities,
    };
  }, [failureAnalyses]);

  const failureRate =
    statistics && statistics.totalTests > 0
      ? Number(
          (
            (statistics.failedTests / statistics.totalTests) *
            100
          ).toFixed(1)
        )
      : 0;

  // ==========================================
  // HELPERS
  // ==========================================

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

  const getStatusClass = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
      case "passed":
        return "status-success";

      case "failed":
        return "status-danger";

      case "running":
      case "in_progress":
        return "status-running";

      case "pending":
      case "queued":
        return "status-pending";

      default:
        return "status-neutral";
    }
  };

  const getSeverityClass = (severity?: string) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "severity-critical";

      case "high":
        return "severity-high";

      case "medium":
        return "severity-medium";

      case "low":
        return "severity-low";

      default:
        return "severity-default";
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          <Header />

          <div className="dashboard-content">
            <div className="loading-message">
              <RefreshCw size={24} className="dashboard-spinner" />
              <p>Loading TestPilot AI dashboard...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ==========================================
  // DASHBOARD
  // ==========================================

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content">

          {/* PAGE HEADER */}

          <div className="dashboard-heading">
            <div>
              <h1>Dashboard</h1>
              <p>
                Welcome to TestPilot AI. Here's your testing overview.
              </p>
            </div>

            <button
              className="secondary-button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "dashboard-spinner" : ""}
              />
              Refresh
            </button>
          </div>

          {/* ERROR */}

          {error && (
            <div className="dashboard-error">
              <AlertTriangle size={18} />
              <span>{error}</span>

              <button onClick={() => loadDashboard(true)}>
                Retry
              </button>
            </div>
          )}

          {/* STATISTICS */}

          <section className="stat-grid">

            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-icon blue">
                  <FolderKanban size={21} />
                </div>
                <span className="stat-description">
                  Active workspace
                </span>
              </div>

              <h2>{statistics?.totalProjects ?? 0}</h2>
              <p>Total Projects</p>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-icon purple">
                  <ClipboardList size={21} />
                </div>
                <span className="stat-description">
                  Requirements
                </span>
              </div>

              <h2>{statistics?.totalRequirements ?? 0}</h2>
              <p>Total Requirements</p>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-icon cyan">
                  <Layers size={21} />
                </div>
                <span className="stat-description">
                  Test coverage
                </span>
              </div>

              <h2>{statistics?.totalTestCases ?? 0}</h2>
              <p>Test Cases</p>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <div className="stat-icon green">
                  <Play size={21} />
                </div>
                <span className="stat-description">
                  Execution history
                </span>
              </div>

              <h2>{statistics?.totalExecutions ?? 0}</h2>
              <p>Total Executions</p>
            </div>

          </section>

          {/* TEST PERFORMANCE */}

          <section className="dashboard-overview-grid">

            <div className="dashboard-chart-card">
              <div className="section-heading">
                <div>
                  <h2>Test Performance</h2>
                  <p>Overall automated test results.</p>
                </div>

                <Activity size={20} />
              </div>

              <div className="performance-summary">

                <div className="performance-main">
                  <span>Pass Rate</span>

                  <strong>
                    {statistics?.passRate ?? 0}%
                  </strong>
                </div>

                <div className="performance-progress">
                  <div
                    className="performance-progress-passed"
                    style={{
                      width: `${statistics?.passRate ?? 0}%`,
                    }}
                  />
                </div>

                <div className="performance-breakdown">

                  <div>
                    <span className="performance-dot passed" />
                    <span>Passed</span>
                    <strong>{statistics?.passedTests ?? 0}</strong>
                  </div>

                  <div>
                    <span className="performance-dot failed" />
                    <span>Failed</span>
                    <strong>{statistics?.failedTests ?? 0}</strong>
                  </div>

                  <div>
                    <span className="performance-dot total" />
                    <span>Total</span>
                    <strong>{statistics?.totalTests ?? 0}</strong>
                  </div>

                </div>
              </div>
            </div>

            <div className="dashboard-chart-card">
              <div className="section-heading">
                <div>
                  <h2>Execution Health</h2>
                  <p>Execution status summary.</p>
                </div>

                <ShieldCheck size={20} />
              </div>

              <div className="health-stat-list">

                <div className="health-stat-row">
                  <div className="health-stat-icon green">
                    <CheckCircle2 size={18} />
                  </div>

                  <div>
                    <span>Completed Executions</span>
                    <strong>
                      {statistics?.completedExecutions ?? 0}
                    </strong>
                  </div>
                </div>

                <div className="health-stat-row">
                  <div className="health-stat-icon red">
                    <XCircle size={18} />
                  </div>

                  <div>
                    <span>Failed Executions</span>
                    <strong>
                      {statistics?.failedExecutions ?? 0}
                    </strong>
                  </div>
                </div>

                <div className="health-stat-row">
                  <div className="health-stat-icon orange">
                    <Bug size={18} />
                  </div>

                  <div>
                    <span>Failure Analyses</span>
                    <strong>{failureStatistics.totalFailures}</strong>
                  </div>
                </div>

                <div className="health-stat-row">
                  <div className="health-stat-icon blue">
                    <TrendingUp size={18} />
                  </div>

                  <div>
                    <span>Failure Rate</span>
                    <strong>{failureRate}%</strong>
                  </div>
                </div>

              </div>
            </div>

          </section>

          {/* ANALYTICS */}

          <section className="dashboard-analytics-section">
            <div className="section-heading">
              <div>
                <h2>Execution Analytics</h2>
                <p>Test execution trends.</p>
              </div>

              <ArrowUpRight size={20} />
            </div>

            <div className="analytics-chart-wrapper">
              <AnalyticsChart />
            </div>
          </section>

          {/* RECENT EXECUTIONS */}

          <section className="dashboard-table-card">
            <div className="section-heading">
              <div>
                <h2>Recent Executions</h2>
                <p>Latest test execution activity.</p>
              </div>

              <Clock size={20} />
            </div>

            {recentExecutions.length === 0 ? (
              <div className="dashboard-empty">
                <Play size={32} />
                <h3>No executions yet</h3>
                <p>Launch your first test suite to see results here.</p>
              </div>
            ) : (
              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Execution ID</th>
                      <th>Project ID</th>
                      <th>Status</th>
                      <th>Total Tests</th>
                      <th>Passed</th>
                      <th>Failed</th>
                      <th>Started At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentExecutions.map((execution) => (
                      <tr key={execution.id}>
                        <td>
                          <strong>EX-{execution.id}</strong>
                        </td>

                        <td>{execution.project_id}</td>

                        <td>
                          <span
                            className={`execution-status-badge ${getStatusClass(
                              execution.status
                            )}`}
                          >
                            <span />
                            {execution.status}
                          </span>
                        </td>

                        <td>{execution.total_tests}</td>

                        <td className="execution-passed-value">
                          {execution.passed_tests}
                        </td>

                        <td className="execution-failed-value">
                          {execution.failed_tests}
                        </td>

                        <td>{formatDate(execution.started_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* PROJECTS AND FAILURE ANALYSIS */}

          <section className="dashboard-bottom-grid">

            <div className="dashboard-table-card">
              <div className="section-heading">
                <div>
                  <h2>Projects</h2>
                  <p>Your testing projects.</p>
                </div>

                <FolderKanban size={20} />
              </div>

              {projects.length === 0 ? (
                <div className="dashboard-empty">
                  <FolderKanban size={30} />
                  <p>No projects available.</p>
                </div>
              ) : (
                <div className="dashboard-project-list">
                  {projects.slice(0, 5).map((project) => {
                    const projectRequirements = requirements.filter(
                      (item) => item.project_id === project.id
                    );

                    return (
                      <div
                        className="dashboard-project-item"
                        key={project.id}
                      >
                        <div className="dashboard-project-icon">
                          <FolderKanban size={19} />
                        </div>

                        <div className="dashboard-project-info">
                          <strong>{project.name}</strong>

                          <span>
                            {projectRequirements.length} requirements
                          </span>
                        </div>

                        <ArrowUpRight size={17} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="dashboard-table-card">
              <div className="section-heading">
                <div>
                  <h2>AI Failure Analysis</h2>
                  <p>Recent analyzed test failures.</p>
                </div>

                <Bug size={20} />
              </div>

              {failureAnalyses.length === 0 ? (
                <div className="dashboard-empty">
                  <ShieldCheck size={30} />
                  <p>No failure analyses available.</p>
                </div>
              ) : (
                <div className="dashboard-failure-list">
                  {failureAnalyses.slice(0, 5).map((analysis) => (
                    <div
                      className="dashboard-failure-item"
                      key={analysis.id}
                    >
                      <div className="dashboard-failure-icon">
                        <AlertTriangle size={18} />
                      </div>

                      <div className="dashboard-failure-info">
                        <strong>
                          {analysis.failure_category || "Unknown failure"}
                        </strong>

                        <span>
                          Analysis #{analysis.id}
                        </span>
                      </div>

                      <span
                        className={`severity-badge ${getSeverityClass(
                          analysis.severity
                        )}`}
                      >
                        {analysis.severity || "Unclassified"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </section>

          {/* TEST CASE SUMMARY */}

          <section className="dashboard-summary-card">
            <div>
              <div className="dashboard-summary-icon">
                <ClipboardList size={22} />
              </div>

              <div>
                <h2>Test Coverage Overview</h2>
                <p>
                  {testCases.length} test cases are currently registered
                  across {requirements.length} requirements.
                </p>
              </div>
            </div>

            <div className="dashboard-summary-number">
              {testCases.length}
              <span>Test Cases</span>
            </div>
          </section>

          {/* FOOTER */}

          <footer className="dashboard-footer">
            <span>TestPilot AI</span>
            <span>Autonomous Software Testing Platform</span>
          </footer>

        </div>
      </main>
    </div>
  );
}
