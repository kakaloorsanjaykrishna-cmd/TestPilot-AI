
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Download,
  RefreshCw,
  Search,
  Eye,
  FilePlus2,
  CalendarDays,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";
import api, { getDashboardData } from "@/src/services/api";

type Execution = {
  id: number;
  project_id?: number;
  status?: string;
  total_tests?: number;
  passed_tests?: number;
  failed_tests?: number;
  started_at?: string;
};

type Report = {
  id: number;
  execution_id: number;
  report_type: string;
  file_path: string;
  created_at: string;
};

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ReportsPage() {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const dashboard = await getDashboardData();
      const executionList: Execution[] = dashboard.executions || [];

      setExecutions(executionList);

      const reportResponses = await Promise.all(
        executionList.map(async (execution) => {
          try {
            const response = await api.get(
              `/reports/executions/${execution.id}`
            );

            return Array.isArray(response.data) ? response.data : [];
          } catch (err) {
            console.warn(
              `Could not load reports for execution ${execution.id}:`,
              err
            );
            return [];
          }
        })
      );

      const allReports = reportResponses
        .flat()
        .sort(
          (a: Report, b: Report) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );

      setReports(allReports);
    } catch (err) {
      console.error("Reports loading error:", err);
      setError("Unable to load reports. Please check your backend connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function generateReport(executionId: number) {
    try {
      setGeneratingId(executionId);
      setError("");
      setSuccess("");

      await api.post(`/reports/executions/${executionId}/generate`);

      setSuccess(`Report generated successfully for execution #${executionId}.`);

      await loadReports();
    } catch (err) {
      console.error("Report generation error:", err);
      setError(`Could not generate a report for execution #${executionId}.`);
    } finally {
      setGeneratingId(null);
    }
  }

  async function downloadReport(report: Report) {
    try {
      setDownloadingId(report.id);
      setError("");

      const response = await api.get(
        `/reports/${report.id}/download`,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], {
        type: "text/html",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `testpilot-execution-${report.execution_id}-report.html`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Report download error:", err);
      setError(`Unable to download report #${report.id}.`);
    } finally {
      setDownloadingId(null);
    }
  }

  const filteredReports = reports.filter((report) => {
    const search = searchTerm.toLowerCase();

    return (
      String(report.id).includes(search) ||
      String(report.execution_id).includes(search) ||
      (report.report_type || "").toLowerCase().includes(search)
    );
  });

  const completedExecutions = executions.filter(
    (execution) => execution.status?.toLowerCase() === "completed"
  );

  const availableExecutionIds = new Set(
    reports.map((report) => report.execution_id)
  );

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content reports-page">
          <div className="reports-heading">
            <div>
              <div className="reports-title-icon">
                <FileText size={25} />
              </div>

              <h1>Test Reports</h1>
              <p>
                Generate, review and download detailed software testing
                execution reports.
              </p>
            </div>

            <button
              className="reports-refresh-button"
              onClick={loadReports}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh Reports
            </button>
          </div>

          {error && (
            <div className="reports-message error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {success && (
            <div className="reports-message success">
              <CheckCircle2 size={18} />
              {success}
            </div>
          )}

          <section className="reports-stat-grid">
            <div className="reports-stat-card">
              <div className="reports-stat-icon blue">
                <FileText size={21} />
              </div>
              <p>Total Reports</p>
              <h2>{reports.length}</h2>
              <span>Generated reports</span>
            </div>

            <div className="reports-stat-card">
              <div className="reports-stat-icon green">
                <CheckCircle2 size={21} />
              </div>
              <p>Completed Executions</p>
              <h2>{completedExecutions.length}</h2>
              <span>Completed test runs</span>
            </div>

            <div className="reports-stat-card">
              <div className="reports-stat-icon purple">
                <FilePlus2 size={21} />
              </div>
              <p>Available for Reporting</p>
              <h2>
                {
                  completedExecutions.filter(
                    (execution) => !availableExecutionIds.has(execution.id)
                  ).length
                }
              </h2>
              <span>Completed runs without reports</span>
            </div>

            <div className="reports-stat-card">
              <div className="reports-stat-icon orange">
                <CalendarDays size={21} />
              </div>
              <p>Total Executions</p>
              <h2>{executions.length}</h2>
              <span>Recorded test runs</span>
            </div>
          </section>

          <section className="reports-generate-card">
            <div className="reports-generate-heading">
              <div className="reports-generate-icon">
                <FilePlus2 size={22} />
              </div>
              <div>
                <h2>Generate Execution Report</h2>
                <p>
                  Select a completed execution and generate its detailed HTML
                  report.
                </p>
              </div>
            </div>

            {completedExecutions.length === 0 ? (
              <div className="reports-no-executions">
                No completed executions are currently available.
              </div>
            ) : (
              <div className="reports-execution-list">
                {completedExecutions.map((execution) => {
                  const hasReport = availableExecutionIds.has(execution.id);

                  return (
                    <div
                      className="reports-execution-item"
                      key={execution.id}
                    >
                      <div className="reports-execution-info">
                        <div className="reports-execution-icon">
                          <FileText size={18} />
                        </div>
                        <div>
                          <strong>Execution #{execution.id}</strong>
                          <span>
                            {execution.total_tests ?? 0} tests ·{" "}
                            {execution.passed_tests ?? 0} passed ·{" "}
                            {execution.failed_tests ?? 0} failed
                          </span>
                        </div>
                      </div>

                      <button
                        className="reports-generate-button"
                        onClick={() => generateReport(execution.id)}
                        disabled={generatingId !== null}
                      >
                        {generatingId === execution.id ? (
                          <>
                            <RefreshCw size={15} />
                            Generating...
                          </>
                        ) : (
                          <>
                            <FilePlus2 size={15} />
                            {hasReport ? "Generate Again" : "Generate Report"}
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="reports-history-card">
            <div className="reports-section-heading">
              <div>
                <h2>Report History</h2>
                <p>Browse previously generated execution reports.</p>
              </div>

              <span className="reports-count">
                {filteredReports.length} reports
              </span>
            </div>

            <div className="reports-toolbar">
              <div className="reports-search">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search report ID, execution ID or type..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="reports-empty-state">
                <RefreshCw size={25} />
                <h3>Loading reports...</h3>
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="reports-empty-state">
                <FileText size={32} />
                <h3>No reports found</h3>
                <p>
                  Generate a report from a completed execution to see it here.
                </p>
              </div>
            ) : (
              <div className="reports-table-wrapper">
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>REPORT</th>
                      <th>EXECUTION</th>
                      <th>REPORT TYPE</th>
                      <th>CREATED AT</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredReports.map((report) => (
                      <tr key={report.id}>
                        <td>
                          <div className="reports-id-cell">
                            <div className="reports-row-icon">
                              <FileText size={17} />
                            </div>
                            <strong>Report #{report.id}</strong>
                          </div>
                        </td>

                        <td>EX-{report.execution_id}</td>

                        <td>
                          <span className="reports-type-badge">
                            {report.report_type || "Execution Report"}
                          </span>
                        </td>

                        <td>
                          <span className="reports-date">
                            <CalendarDays size={14} />
                            {formatDate(report.created_at)}
                          </span>
                        </td>

                        <td>
                          <div className="reports-actions">
                            <button
                              className="reports-action-button view"
                              title="View report details"
                              onClick={() => setSelectedReport(report)}
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              className="reports-action-button download"
                              title="Download HTML report"
                              onClick={() => downloadReport(report)}
                              disabled={downloadingId === report.id}
                            >
                              {downloadingId === report.id ? (
                                <RefreshCw size={16} />
                              ) : (
                                <Download size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {selectedReport && (
        <div
          className="reports-modal-overlay"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="reports-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="reports-modal-header">
              <div>
                <span>REPORT DETAILS</span>
                <h2>Report #{selectedReport.id}</h2>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                aria-label="Close report details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="reports-detail-grid">
              <div>
                <span>Report ID</span>
                <strong>{selectedReport.id}</strong>
              </div>

              <div>
                <span>Execution ID</span>
                <strong>{selectedReport.execution_id}</strong>
              </div>

              <div>
                <span>Report Type</span>
                <strong>{selectedReport.report_type || "Execution Report"}</strong>
              </div>

              <div>
                <span>Created At</span>
                <strong>{formatDate(selectedReport.created_at)}</strong>
              </div>
            </div>

            <div className="reports-file-path">
              <span>Report File Path</span>
              <p>{selectedReport.file_path}</p>
            </div>

            <div className="reports-modal-footer">
              <button
                className="reports-modal-download"
                onClick={() => downloadReport(selectedReport)}
                disabled={downloadingId === selectedReport.id}
              >
                <Download size={16} />
                Download HTML Report
              </button>

              <button
                className="reports-modal-close"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
