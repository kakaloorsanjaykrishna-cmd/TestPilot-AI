
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  FileText,
  RefreshCw,
  X,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";

import {
  getProjects,
  getRequirements,
  createRequirement,
} from "@/src/services/api";

type Project = {
  id: number;
  name: string;
};

type Requirement = {
  id: number;
  project_id: number;
  title: string;
  description?: string;
  priority: string;
  created_at?: string;
};

export default function RequirementsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
  });

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const projectData = await getProjects();
      setProjects(projectData);

      if (projectData.length > 0) {
        const projectId = String(projectData[0].id);
        setSelectedProject(projectId);
        await loadRequirements(projectId);
      } else {
        setRequirements([]);
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load projects. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const loadRequirements = async (projectId: string) => {
    if (!projectId) {
      setRequirements([]);
      return;
    }

    try {
      setError("");
      const data = await getRequirements(Number(projectId));
      setRequirements(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load requirements for this project.");
      setRequirements([]);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleProjectChange = async (projectId: string) => {
    setSelectedProject(projectId);
    await loadRequirements(projectId);
  };

  const handleCreateRequirement = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedProject) {
      setError("Please create or select a project first.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await createRequirement(Number(selectedProject), {
        title: form.title.trim(),
        description: form.description.trim() || null,
        priority: form.priority,
      });

      setForm({
        title: "",
        description: "",
        priority: "medium",
      });

      setShowModal(false);
      setSuccess("Requirement created successfully!");

      await loadRequirements(selectedProject);
    } catch (err: any) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create requirement. Please check the input and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRequirements = useMemo(() => {
    return requirements.filter((requirement) => {
      const matchesSearch =
        requirement.title.toLowerCase().includes(search.toLowerCase()) ||
        (requirement.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesPriority =
        priorityFilter === "all" ||
        requirement.priority.toLowerCase() === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [requirements, search, priorityFilter]);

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

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content requirements-page">
          <div className="requirements-heading">
            <div>
              <h1>Requirements Management</h1>
              <p>
                Define, organize and manage your software testing
                requirements.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowModal(true)}
              disabled={projects.length === 0}
            >
              <Plus size={18} />
              Add Requirement
            </button>
          </div>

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

          <section className="requirements-toolbar">
            <div className="requirements-project-select">
              <label htmlFor="project-select">Select Project</label>
              <select
                id="project-select"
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
            </div>

            <div className="requirements-filters">
              <div className="requirements-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search requirements..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value)
                }
                aria-label="Filter by priority"
              >
                <option value="all">All priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <button
                className="secondary-button"
                onClick={() => loadRequirements(selectedProject)}
                disabled={!selectedProject}
                aria-label="Refresh requirements"
              >
                <RefreshCw size={17} />
              </button>
            </div>
          </section>

          <section className="requirements-stats">
            <div className="requirement-stat-card">
              <span>Total Requirements</span>
              <strong>{requirements.length}</strong>
            </div>

            <div className="requirement-stat-card">
              <span>Critical Priority</span>
              <strong>
                {
                  requirements.filter(
                    (item) => item.priority.toLowerCase() === "critical"
                  ).length
                }
              </strong>
            </div>

            <div className="requirement-stat-card">
              <span>High Priority</span>
              <strong>
                {
                  requirements.filter(
                    (item) => item.priority.toLowerCase() === "high"
                  ).length
                }
              </strong>
            </div>

            <div className="requirement-stat-card">
              <span>Other Priorities</span>
              <strong>
                {
                  requirements.filter(
                    (item) =>
                      !["critical", "high"].includes(
                        item.priority.toLowerCase()
                      )
                  ).length
                }
              </strong>
            </div>
          </section>

          <section className="requirements-table-card">
            <div className="requirements-table-heading">
              <div>
                <h2>Project Requirements</h2>
                <p>
                  {filteredRequirements.length} requirement(s) found
                </p>
              </div>
            </div>

            {loading ? (
              <div className="requirements-empty">
                <RefreshCw size={25} />
                <p>Loading requirements...</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="requirements-empty">
                <ClipboardList size={35} />
                <h3>No projects found</h3>
                <p>Create a project before adding requirements.</p>
              </div>
            ) : filteredRequirements.length === 0 ? (
              <div className="requirements-empty">
                <FileText size={35} />
                <h3>No requirements found</h3>
                <p>
                  Add a requirement or adjust your search and filters.
                </p>
              </div>
            ) : (
              <div className="requirements-table-wrapper">
                <table className="requirements-table">
                  <thead>
                    <tr>
                      <th>Requirement</th>
                      <th>Description</th>
                      <th>Priority</th>
                      <th>Created</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRequirements.map((requirement) => (
                      <tr key={requirement.id}>
                        <td>
                          <div className="requirement-title-cell">
                            <FileText size={17} />
                            <span>{requirement.title}</span>
                          </div>
                        </td>

                        <td className="requirement-description">
                          {requirement.description || "No description"}
                        </td>

                        <td>
                          <span
                            className={`priority-badge ${getPriorityClass(
                              requirement.priority
                            )}`}
                          >
                            {requirement.priority}
                          </span>
                        </td>

                        <td>{formatDate(requirement.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="requirements-footer">
            TestPilot AI · Requirements Management
          </div>
        </div>
      </main>

      {showModal && (
        <div
          className="requirement-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="requirement-modal">
            <div className="requirement-modal-header">
              <div>
                <h2>Add Requirement</h2>
                <p>Define a new requirement for your project.</p>
              </div>

              <button
                className="modal-close-button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateRequirement}>
              <div className="requirement-form-group">
                <label htmlFor="requirement-title">
                  Requirement Title *
                </label>
                <input
                  id="requirement-title"
                  type="text"
                  placeholder="e.g. User login functionality"
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  minLength={2}
                  maxLength={255}
                  required
                />
              </div>

              <div className="requirement-form-group">
                <label htmlFor="requirement-description">
                  Description
                </label>
                <textarea
                  id="requirement-description"
                  placeholder="Describe what the application should do..."
                  rows={5}
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                />
              </div>

              <div className="requirement-form-group">
                <label htmlFor="requirement-priority">
                  Priority
                </label>
                <select
                  id="requirement-priority"
                  value={form.priority}
                  onChange={(event) =>
                    setForm({ ...form, priority: event.target.value })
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
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting || !form.title.trim()}
                >
                  {submitting ? "Creating..." : "Create Requirement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
