
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  TrendingUp,
  XCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";
import { getDashboardData } from "@/src/services/api";

type Project = {
  id: number;
  name: string;
};

type Execution = {
  id: number;
  project_id?: number;
  status?: string;
  total_tests?: number;
  passed_tests?: number;
  failed_tests?: number;
  started_at?: string;
};

type FailureAnalysis = {
  id: number;
  category?: string;
  failure_category?: string;
  failure_type?: string;
  severity?: string;
};

type DashboardData = {
  projects?: Project[];
  executions?: Execution[];
  failureAnalyses?: FailureAnalysis[];
  statistics?: {
    totalProjects?: number;
    totalExecutions?: number;
    totalTests?: number;
    passedTests?: number;
    failedTests?: number;
    passRate?: number;
    completedExecutions?: number;
    failedExecutions?: number;
  };
  stats?: {
    totalProjects?: number;
    totalExecutions?: number;
    totalTests?: number;
    passedTests?: number;
    failedTests?: number;
    passRate?: number;
    completedExecutions?: number;
    failedExecutions?: number;
  };
};

const CHART_COLORS = ["#22c55e", "#ef4444", "#f59e0b", "#3b82f6", "#a78bfa"];

function formatDate(value?: string) {
  if (!value) return "Unknown";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

export default function AnalyticsPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboardData();
      setData(response as DashboardData);
    } catch (err) {
      console.error("Analytics loading error:", err);
      setError("Unable to load analytics. Please check your backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const projects = data?.projects || [];
  const executions = data?.executions || [];
  const failureAnalyses = data?.failureAnalyses || [];
  const statistics = data?.statistics || data?.stats || {};

  const totalExecutions =
    statistics.totalExecutions ?? executions.length;

  const totalTests = statistics.totalTests ?? 0;
  const passedTests = statistics.passedTests ?? 0;
  const failedTests = statistics.failedTests ?? 0;

  const passRate =
    statistics.passRate ??
    (totalTests > 0 ? (passedTests / totalTests) * 100 : 0);

  const executionTrends = useMemo(() => {
    const grouped: Record<
      string,
      { date: string; passed: number; failed: number }
    > = {};

    executions.forEach((execution) => {
      const date = formatDate(execution.started_at);

      if (date === "Unknown") return;

      if (!grouped[date]) {
        grouped[date] = { date, passed: 0, failed: 0 };
      }

      grouped[date].passed += execution.passed_tests || 0;
      grouped[date].failed += execution.failed_tests || 0;
    });

    return Object.values(grouped).slice(-7);
  }, [executions]);

  const resultDistribution = [
    { name: "Passed", value: passedTests },
    { name: "Failed", value: failedTests },
  ].filter((item) => item.value > 0);

  const projectPerformance = useMemo(() => {
    return projects.map((project) => {
      const projectExecutions = executions.filter(
        (execution) => execution.project_id === project.id
      );

      const passed = projectExecutions.reduce(
        (sum, execution) => sum + (execution.passed_tests || 0),
        0
      );

      const failed = projectExecutions.reduce(
        (sum, execution) => sum + (execution.failed_tests || 0),
        0
      );

      return {
        name:
          project.name.length > 18
            ? project.name.slice(0, 18) + "..."
            : project.name,
        passed,
        failed,
      };
    }).filter((project) => project.passed + project.failed > 0);
  }, [projects, executions]);

  const failureCategories = useMemo(() => {
    const grouped: Record<string, number> = {};

    failureAnalyses.forEach((analysis) => {
      const category =
        analysis.category ||
        analysis.failure_category ||
        analysis.failure_type ||
        "Uncategorized";

      const label = category.replaceAll("_", " ");

      grouped[label] = (grouped[label] || 0) + 1;
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
    }));
  }, [failureAnalyses]);

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content analytics-page">
          <div className="analytics-heading">
            <div>
              <div className="analytics-title-icon">
                <BarChart3 size={25} />
              </div>

              <h1>Analytics Dashboard</h1>
              <p>
                Monitor testing performance, execution trends and failure
                patterns across your projects.
              </p>
            </div>

            <button
              className="analytics-refresh-button"
              onClick={loadAnalytics}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh Analytics
            </button>
          </div>

          {error && (
            <div className="analytics-error">
              {error}
            </div>
          )}

          {loading ? (
            <div className="analytics-loading">
              <RefreshCw size={25} />
              <p>Loading analytics data...</p>
            </div>
          ) : (
            <>
              <section className="analytics-stat-grid">
                <div className="analytics-stat-card">
                  <div className="analytics-stat-icon blue">
                    <Activity size={21} />
                  </div>
                  <span>Total Executions</span>
                  <h2>{totalExecutions}</h2>
                  <small>Recorded test executions</small>
                </div>

                <div className="analytics-stat-card">
                  <div className="analytics-stat-icon purple">
                    <ClipboardList size={21} />
                  </div>
                  <span>Total Tests</span>
                  <h2>{totalTests}</h2>
                  <small>Tests included in executions</small>
                </div>

                <div className="analytics-stat-card">
                  <div className="analytics-stat-icon green">
                    <CheckCircle2 size={21} />
                  </div>
                  <span>Passed Tests</span>
                  <h2>{passedTests}</h2>
                  <small>Successfully passed tests</small>
                </div>

                <div className="analytics-stat-card">
                  <div className="analytics-stat-icon red">
                    <XCircle size={21} />
                  </div>
                  <span>Failed Tests</span>
                  <h2>{failedTests}</h2>
                  <small>Tests requiring investigation</small>
                </div>
              </section>

              <section className="analytics-passrate-card">
                <div>
                  <div className="analytics-passrate-icon">
                    <TrendingUp size={22} />
                  </div>
                  <div>
                    <h2>Overall Pass Rate</h2>
                    <p>Percentage of tests that passed successfully.</p>
                  </div>
                </div>

                <strong>{Number(passRate).toFixed(1)}%</strong>

                <div className="analytics-progress-track">
                  <div
                    className="analytics-progress-fill"
                    style={{
                      width: `${Math.min(100, Math.max(0, Number(passRate)))}%`,
                    }}
                  />
                </div>
              </section>

              <section className="analytics-chart-grid">
                <div className="analytics-chart-card">
                  <div className="analytics-chart-heading">
                    <div>
                      <h2>Execution Trends</h2>
                      <p>Passed and failed tests by execution date.</p>
                    </div>
                  </div>

                  {executionTrends.length > 0 ? (
                    <ResponsiveContainer width="100%" height={290}>
                      <LineChart data={executionTrends}>
                        <CartesianGrid
                          stroke="#26354b"
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="date"
                          stroke="#94a3b8"
                          tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />
                        <YAxis
                          stroke="#94a3b8"
                          allowDecimals={false}
                          tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#172338",
                            border: "1px solid #334155",
                            borderRadius: 9,
                            color: "#f1f5f9",
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="passed"
                          name="Passed"
                          stroke="#22c55e"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="failed"
                          name="Failed"
                          stroke="#ef4444"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="analytics-chart-empty">
                      No dated execution data available.
                    </div>
                  )}
                </div>

                <div className="analytics-chart-card">
                  <div className="analytics-chart-heading">
                    <div>
                      <h2>Test Result Distribution</h2>
                      <p>Overall passed vs. failed tests.</p>
                    </div>
                  </div>

                  {resultDistribution.length > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height={245}>
                        <PieChart>
                          <Pie
                            data={resultDistribution}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={4}
                          >
                            {resultDistribution.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={CHART_COLORS[index]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              background: "#172338",
                              border: "1px solid #334155",
                              borderRadius: 9,
                              color: "#f1f5f9",
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="analytics-chart-legend">
                        <span>
                          <i className="legend-green" />
                          Passed: {passedTests}
                        </span>
                        <span>
                          <i className="legend-red" />
                          Failed: {failedTests}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="analytics-chart-empty">
                      No test result data available.
                    </div>
                  )}
                </div>

                <div className="analytics-chart-card">
                  <div className="analytics-chart-heading">
                    <div>
                      <h2>Project Performance</h2>
                      <p>Passed and failed tests across projects.</p>
                    </div>
                  </div>

                  {projectPerformance.length > 0 ? (
                    <ResponsiveContainer width="100%" height={290}>
                      <BarChart data={projectPerformance}>
                        <CartesianGrid
                          stroke="#26354b"
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          stroke="#94a3b8"
                          tick={{ fill: "#94a3b8", fontSize: 11 }}
                        />
                        <YAxis
                          stroke="#94a3b8"
                          allowDecimals={false}
                          tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#172338",
                            border: "1px solid #334155",
                            borderRadius: 9,
                            color: "#f1f5f9",
                          }}
                        />
                        <Legend />
                        <Bar
                          dataKey="passed"
                          name="Passed"
                          fill="#22c55e"
                          radius={[5, 5, 0, 0]}
                        />
                        <Bar
                          dataKey="failed"
                          name="Failed"
                          fill="#ef4444"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="analytics-chart-empty">
                      No project performance data available.
                    </div>
                  )}
                </div>

                <div className="analytics-chart-card">
                  <div className="analytics-chart-heading">
                    <div>
                      <h2>Failure Categories</h2>
                      <p>Distribution of saved failure analyses.</p>
                    </div>
                  </div>

                  {failureCategories.length > 0 ? (
                    <ResponsiveContainer width="100%" height={290}>
                      <BarChart
                        data={failureCategories}
                        layout="vertical"
                        margin={{ left: 15, right: 15 }}
                      >
                        <CartesianGrid
                          stroke="#26354b"
                          strokeDasharray="3 3"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          allowDecimals={false}
                          stroke="#94a3b8"
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={125}
                          stroke="#94a3b8"
                          tick={{ fill: "#94a3b8", fontSize: 11 }}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#172338",
                            border: "1px solid #334155",
                            borderRadius: 9,
                            color: "#f1f5f9",
                          }}
                        />
                        <Bar
                          dataKey="value"
                          name="Analyses"
                          fill="#3b82f6"
                          radius={[0, 5, 5, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="analytics-chart-empty">
                      No failure analysis data available.
                    </div>
                  )}
                </div>
              </section>

              <section className="analytics-summary-card">
                <h2>Analytics Summary</h2>
                <p>
                  Tracking {projects.length} projects, {totalExecutions} test
                  executions and {failureAnalyses.length} saved failure
                  analyses.
                </p>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
