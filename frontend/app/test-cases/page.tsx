
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  ClipboardList,
  RefreshCw,
  X,
  Trash2,
  Eye,
  AlertCircle,
  FileText,
  ListChecks,
  ChevronDown,
  CalendarDays,
  Layers,
} from "lucide-react";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";

import {
  getProjects,
  getRequirements,
  getTestCases,
  createTestCase,
  deleteTestCase,
} from "@/src/services/api";

// ============================================
// TYPES
// ============================================

type Project = {
  id: number;
  name: string;
};

type Requirement = {
  id: number;
  project_id: number;
  title: string;
  description?: string;
};

type TestCase = {
  id: number;
  requirement_id: number;
  title: string;
  description: string;
  steps: string[];
  expected_result: string;
  priority: string;
  created_at?: string;
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function TestCasesPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);

  const [selectedProject, setSelectedProject] = useState("");
  const [selectedRequirement, setSelectedRequirement] = useState("");

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTestCase, setSelectedTestCase] =
    useState<TestCase | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    steps: [""],
    expected_result: "",
    priority: "medium",
  });

  // ==========================================
  // LOAD PROJECTS
  // ==========================================

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjects();
      setProjects(data);

      if (data.length > 0) {
        const projectId = String(data[0].id);
        setSelectedProject(projectId);
        await loadRequirements(projectId);
      } else {
        setRequirements([]);
        setTestCases([]);
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load projects. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD REQUIREMENTS
  // ==========================================

  const loadRequirements = async (projectId: string) => {
    if (!projectId) {
      setRequirements([]);
      setTestCases([]);
      setSelectedRequirement("");
      return;
    }

    try {
      const data = await getRequirements(Number(projectId));

      setRequirements(data);

      if (data.length > 0) {
        const requirementId = String(data[0].id);
        setSelectedRequirement(requirementId);
        await loadTestCases(requirementId);
      } else {
        setSelectedRequirement("");
        setTestCases([]);
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load project requirements.");
      setRequirements([]);
      setTestCases([]);
    }
  };

  // ==========================================
  // LOAD TEST CASES
  // ==========================================

  const loadTestCases = async (requirementId: string) => {
    if (!requirementId) {
      setTestCases([]);
      return;
    }

    try {
      setError("");

      const data = await getTestCases(Number(requirementId));
      setTestCases(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load test cases.");
      setTestCases([]);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // ==========================================
  // PROJECT CHANGE
  // ==========================================

  const handleProjectChange = async (projectId: string) => {
    setSelectedProject(projectId);
    setSelectedRequirement("");
    setRequirements([]);
    setTestCases([]);

    await loadRequirements(projectId);
  };

  // ==========================================
  // REQUIREMENT CHANGE
  // ==========================================

  const handleRequirementChange = async (requirementId: string) => {
    setSelectedRequirement(requirementId);
    await loadTestCases(requirementId);
  };

  // ==========================================
  // DYNAMIC TEST STEPS
  // ==========================================

  const addStep = () => {
    setForm((previous) => ({
      ...previous,
      steps: [...previous.steps, ""],
    }));
  };

  const removeStep = (index: number) => {
    setForm((previous) => ({
      ...previous,
      steps:
        previous.steps.length > 1
          ? previous.steps.filter((_, i) => i !== index)
          : [""],
    }));
  };

  const updateStep = (index: number, value: string) => {
    setForm((previous) => ({
      ...previous,
      steps: previous.steps.map((step, i) =>
        i === index ? value : step
      ),
    }));
  };

  // ==========================================
  // CREATE TEST CASE
  // ==========================================

  const handleCreateTestCase = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedRequirement) {
      setError("Select a requirement before creating a test case.");
      return;
    }

    const cleanedSteps = form.steps
      .map((step) => step.trim())
      .filter(Boolean);

    if (cleanedSteps.length === 0) {
      setError("Add at least one test step.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await createTestCase(Number(selectedRequirement), {
        title: form.title.trim(),
        description: form.description.trim(),
        steps: cleanedSteps,
        expected_result: form.expected_result.trim(),
        priority: form.priority,
      });

      setForm({
        title: "",
        description: "",
        steps: [""],
        expected_result: "",
        priority: "medium",
      });

      setShowCreateModal(false);
      setSuccess("Test case created successfully!");

      await loadTestCases(selectedRequirement);
    } catch (err: any) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create test case. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // DELETE TEST CASE
  // ==========================================

  const handleDeleteTestCase = async (testCaseId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this test case?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(testCaseId);
      setError("");
      setSuccess("");

      await deleteTestCase(testCaseId);

      setTestCases((previous) =>
        previous.filter((item) => item.id !== testCaseId)
      );

      setSelectedTestCase((previous) =>
        previous?.id === testCaseId ? null : previous
      );

      setSuccess("Test case deleted successfully!");
    } catch (err: any) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Unable to delete test case."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // FILTER TEST CASES
  // ==========================================

  const filteredTestCases = useMemo(() => {
    return testCases.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      const matchesPriority =
        priorityFilter === "all" ||
        item.priority.toLowerCase() === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [testCases, search, priorityFilter]);

  // ==========================================
  // HELPERS
  // ==========================================

  const getPriorityClass = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "critical":
        return "priority-critical";
      case "high":
        return "priority-high";
      case "low":
        return "priority-low";
      default:
        return "priority-medium";
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getRequirementName = (requirementId: number) => {
    return (
      requirements.find((item) => item.id === requirementId)?.title ||
      `Requirement #${requirementId}`
    );
  };

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      steps: [""],
      expected_result: "",
      priority: "medium",
    });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content test-cases-page">

          {/* PAGE HEADER */}

          <div className="test-cases-heading">
            <div>
              <div className="test-cases-title-icon">
                <ClipboardList size={25} />
              </div>

              <h1>Test Cases Management</h1>

              <p>
                Design, organize and manage software test cases.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => {
                resetForm();
                setError("");
                setShowCreateModal(true);
              }}
              disabled={!selectedRequirement}
            >
              <Plus size={18} />
              Create Test Case
            </button>
          </div>

          {/* ALERTS */}

          {success && (
            <div className="requirements-alert success-alert">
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

          {/* SELECTORS */}

          <section className="test-case-selector-card">
            <div className="test-case-selector">
              <label htmlFor="test-project">
                <Layers size={15} />
                Project
              </label>

              <div className="test-case-select-wrapper">
                <select
                  id="test-project"
                  value={selectedProject}
                  onChange={(event) =>
                    handleProjectChange(event.target.value)
                  }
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

                <ChevronDown size={16} />
              </div>
            </div>

            <div className="test-case-selector">
              <label htmlFor="test-requirement">
                <FileText size={15} />
                Requirement
              </label>

              <div className="test-case-select-wrapper">
                <select
                  id="test-requirement"
                  value={selectedRequirement}
                  onChange={(event) =>
                    handleRequirementChange(event.target.value)
                  }
                  disabled={requirements.length === 0}
                >
                  {requirements.length === 0 && (
                    <option value="">No requirements available</option>
                  )}

                  {requirements.map((requirement) => (
                    <option
                      key={requirement.id}
                      value={requirement.id}
                    >
                      {requirement.title}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} />
              </div>
            </div>
          </section>

          {/* STATISTICS */}

          <section className="test-case-stat-grid">
            <div className="test-case-stat-card">
              <div className="test-case-stat-icon blue">
                <ClipboardList size={20} />
              </div>
              <span>Total Test Cases</span>
              <strong>{testCases.length}</strong>
            </div>

            <div className="test-case-stat-card">
              <div className="test-case-stat-icon red">
                <AlertCircle size={20} />
              </div>
              <span>Critical Priority</span>
              <strong>
                {
                  testCases.filter(
                    (item) =>
                      item.priority.toLowerCase() === "critical"
                  ).length
                }
              </strong>
            </div>

            <div className="test-case-stat-card">
              <div className="test-case-stat-icon orange">
                <Layers size={20} />
              </div>
              <span>High Priority</span>
              <strong>
                {
                  testCases.filter(
                    (item) => item.priority.toLowerCase() === "high"
                  ).length
                }
              </strong>
            </div>

            <div className="test-case-stat-card">
              <div className="test-case-stat-icon green">
                <ListChecks size={20} />
              </div>
              <span>Total Test Steps</span>
              <strong>
                {testCases.reduce(
                  (total, item) => total + item.steps.length,
                  0
                )}
              </strong>
            </div>
          </section>

          {/* TEST CASE LIST */}

          <section className="test-case-list-card">
            <div className="test-case-list-header">
              <div>
                <h2>Test Cases</h2>
                <p>
                  {filteredTestCases.length} test case(s) found
                </p>
              </div>

              <div className="test-case-list-actions">
                <div className="requirements-search">
                  <Search size={17} />

                  <input
                    type="text"
                    placeholder="Search test cases..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <select
                  value={priorityFilter}
                  onChange={(event) =>
                    setPriorityFilter(event.target.value)
                  }
                  aria-label="Filter test cases by priority"
                >
                  <option value="all">All priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <button
                  className="secondary-button"
                  onClick={() => loadTestCases(selectedRequirement)}
                  disabled={!selectedRequirement}
                  aria-label="Refresh test cases"
                >
                  <RefreshCw size={17} />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="test-case-empty">
                <RefreshCw size={28} />
                <p>Loading test cases...</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="test-case-empty">
                <Layers size={38} />
                <h3>No projects available</h3>
                <p>Create a project before managing test cases.</p>
              </div>
            ) : requirements.length === 0 ? (
              <div className="test-case-empty">
                <FileText size={38} />
                <h3>No requirements available</h3>
                <p>Add a requirement to start creating test cases.</p>
              </div>
            ) : filteredTestCases.length === 0 ? (
              <div className="test-case-empty">
                <ClipboardList size={38} />
                <h3>No test cases found</h3>
                <p>
                  Create a test case or change your search filters.
                </p>
              </div>
            ) : (
              <div className="test-case-table-wrapper">
                <table className="test-case-table">
                  <thead>
                    <tr>
                      <th>Test Case</th>
                      <th>Requirement</th>
                      <th>Steps</th>
                      <th>Priority</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTestCases.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="test-case-title-cell">
                            <div className="test-case-row-icon">
                              <ClipboardList size={17} />
                            </div>

                            <div>
                              <strong>{item.title}</strong>
                              <span>TC-{item.id}</span>
                            </div>
                          </div>
                        </td>

                        <td className="test-case-requirement">
                          {getRequirementName(item.requirement_id)}
                        </td>

                        <td>
                          <span className="test-step-count">
                            <ListChecks size={15} />
                            {item.steps.length} steps
                          </span>
                        </td>

                        <td>
                          <span
                            className={`priority-badge ${getPriorityClass(
                              item.priority
                            )}`}
                          >
                            {item.priority}
                          </span>
                        </td>

                        <td>
                          <span className="test-case-date">
                            <CalendarDays size={14} />
                            {formatDate(item.created_at)}
                          </span>
                        </td>

                        <td>
                          <div className="test-case-action-buttons">
                            <button
                              className="test-case-view-button"
                              onClick={() => setSelectedTestCase(item)}
                              title="View test case"
                              aria-label={`View ${item.title}`}
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              className="test-case-delete-button"
                              onClick={() =>
                                handleDeleteTestCase(item.id)
                              }
                              disabled={deletingId === item.id}
                              title="Delete test case"
                              aria-label={`Delete ${item.title}`}
                            >
                              {deletingId === item.id ? (
                                <RefreshCw size={16} />
                              ) : (
                                <Trash2 size={16} />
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

          <div className="test-case-footer">
            TestPilot AI · Test Case Management
          </div>
        </div>
      </main>

      {/* =====================================
          CREATE TEST CASE MODAL
      ===================================== */}

      {showCreateModal && (
        <div
          className="requirement-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCreateModal(false);
            }
          }}
        >
          <div className="requirement-modal test-case-modal">
            <div className="requirement-modal-header">
              <div>
                <h2>Create Test Case</h2>
                <p>
                  Add a test case to the selected requirement.
                </p>
              </div>

              <button
                className="modal-close-button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTestCase}>
              <div className="requirement-form-group">
                <label htmlFor="test-title">Test Case Title *</label>

                <input
                  id="test-title"
                  type="text"
                  placeholder="e.g. Verify successful user login"
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                    })
                  }
                  minLength={2}
                  required
                />
              </div>

              <div className="requirement-form-group">
                <label htmlFor="test-description">
                  Description *
                </label>

                <textarea
                  id="test-description"
                  rows={3}
                  placeholder="Describe what this test case verifies..."
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* DYNAMIC STEPS */}

              <div className="test-case-steps-section">
                <div className="test-case-steps-heading">
                  <label>Test Steps *</label>

                  <button
                    type="button"
                    className="add-step-button"
                    onClick={addStep}
                  >
                    <Plus size={15} />
                    Add Step
                  </button>
                </div>

                {form.steps.map((step, index) => (
                  <div className="test-case-step-input" key={index}>
                    <span>{index + 1}</span>

                    <input
                      type="text"
                      placeholder={`Enter test step ${index + 1}`}
                      value={step}
                      onChange={(event) =>
                        updateStep(index, event.target.value)
                      }
                    />

                    <button
                      type="button"
                      onClick={() => removeStep(index)}
                      disabled={form.steps.length === 1}
                      aria-label={`Remove step ${index + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="requirement-form-group">
                <label htmlFor="expected-result">
                  Expected Result *
                </label>

                <textarea
                  id="expected-result"
                  rows={3}
                  placeholder="Describe the expected test outcome..."
                  value={form.expected_result}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      expected_result: event.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="requirement-form-group">
                <label htmlFor="test-priority">Priority</label>

                <select
                  id="test-priority"
                  value={form.priority}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      priority: event.target.value,
                    })
                  }
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="requirement-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={
                    submitting ||
                    !form.title.trim() ||
                    !form.description.trim() ||
                    !form.expected_result.trim() ||
                    !form.steps.some((step) => step.trim())
                  }
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={16} />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Test Case
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          VIEW TEST CASE DETAILS MODAL
      ===================================== */}

      {selectedTestCase && (
        <div
          className="requirement-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTestCase(null);
            }
          }}
        >
          <div className="requirement-modal test-case-detail-modal">
            <div className="requirement-modal-header">
              <div>
                <span className="test-case-detail-id">
                  TEST CASE TC-{selectedTestCase.id}
                </span>

                <h2>{selectedTestCase.title}</h2>

                <p>
                  {getRequirementName(
                    selectedTestCase.requirement_id
                  )}
                </p>
              </div>

              <button
                className="modal-close-button"
                onClick={() => setSelectedTestCase(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="test-case-detail-content">
              <div className="test-case-detail-field">
                <label>Description</label>
                <p>{selectedTestCase.description}</p>
              </div>

              <div className="test-case-detail-field">
                <label>Priority</label>

                <span
                  className={`priority-badge ${getPriorityClass(
                    selectedTestCase.priority
                  )}`}
                >
                  {selectedTestCase.priority}
                </span>
              </div>

              <div className="test-case-detail-field">
                <label>Test Steps</label>

                <div className="test-case-detail-steps">
                  {selectedTestCase.steps.map((step, index) => (
                    <div key={index}>
                      <span>{index + 1}</span>
                      <p>{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="test-case-detail-field expected-result-field">
                <label>Expected Result</label>
                <p>{selectedTestCase.expected_result}</p>
              </div>

              <div className="test-case-detail-field">
                <label>Created Date</label>
                <p>{formatDate(selectedTestCase.created_at)}</p>
              </div>
            </div>

            <div className="requirement-modal-actions">
              <button
                className="secondary-button"
                onClick={() => setSelectedTestCase(null)}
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
