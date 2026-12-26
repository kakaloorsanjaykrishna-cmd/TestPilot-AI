
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  FolderKanban,
  Globe,
  CalendarDays,
  Pencil,
  Trash2,
  ExternalLink,
  RefreshCw,
  X,
  Layers3,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

import Sidebar from "../../src/components/Sidebar";
import Header from "../../src/components/Header";

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../../src/services/api";

type Project = {
  id: number;
  name: string;
  application_url: string;
  description: string | null;
  status: string;
  created_at: string;
};

type ProjectForm = {
  name: string;
  application_url: string;
  description: string;
};

const emptyForm: ProjectForm = {
  name: "",
  application_url: "",
  description: "",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjects();
      setProjects(data as Project[]);
    } catch (err) {
      console.error("Projects loading failed:", err);
      setError("Unable to load projects. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const query = search.toLowerCase();

      const matchesSearch =
        project.name.toLowerCase().includes(query) ||
        project.application_url.toLowerCase().includes(query) ||
        (project.description || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        String(project.status).toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const activeCount = projects.filter(
    (project) => String(project.status).toLowerCase() === "active"
  ).length;

  const inactiveCount = projects.filter(
    (project) => String(project.status).toLowerCase() === "inactive"
  ).length;

  const openCreateModal = () => {
    setEditingProject(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setForm({
      name: project.name,
      application_url: project.application_url,
      description: project.description || "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingProject(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleFormChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    const name = form.name.trim();
    const applicationUrl = form.application_url.trim();

    if (name.length < 2 || name.length > 150) {
      setFormError("Project name must contain 2 to 150 characters.");
      return;
    }

    try {
      new URL(applicationUrl);
    } catch {
      setFormError("Please enter a valid application URL.");
      return;
    }

    const payload = {
      name,
      application_url: applicationUrl,
      description: form.description.trim() || null,
    };

    try {
      setSaving(true);

      if (editingProject) {
        await updateProject(editingProject.id, payload);
        setSuccess("Project updated successfully.");
      } else {
        await createProject(payload);
        setSuccess("Project created successfully.");
      }

      setModalOpen(false);
      setEditingProject(null);
      setForm(emptyForm);

      await loadProjects();
    } catch (err: any) {
      console.error("Project save failed:", err);

      const detail = err?.response?.data?.detail;
      setFormError(
        typeof detail === "string"
          ? detail
          : "Unable to save project. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: Project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteProject(project.id);
      setProjects((previous) =>
        previous.filter((item) => item.id !== project.id)
      );
      setSuccess(`"${project.name}" was deleted successfully.`);
    } catch (err: any) {
      console.error("Project deletion failed:", err);

      const detail = err?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Unable to delete this project."
      );
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status: string) => {
    const normalized = String(status || "").toLowerCase();

    if (normalized === "active") return "project-status active";
    if (normalized === "inactive") return "project-status inactive";

    return "project-status default";
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content projects-page">
          <div className="projects-heading">
            <div>
              <div className="page-eyebrow">
                <FolderKanban size={15} />
                WORKSPACE MANAGEMENT
              </div>

              <h1>Projects</h1>

              <p>
                Manage your applications and organize your automated testing
                workspace.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={openCreateModal}
            >
              <Plus size={18} />
              Create Project
            </button>
          </div>

          {error && (
            <div className="projects-alert error">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss error">
                <X size={16} />
              </button>
            </div>
          )}

          {success && (
            <div className="projects-alert success">
              <CheckCircle2 size={18} />
              <span>{success}</span>
              <button
                onClick={() => setSuccess("")}
                aria-label="Dismiss success message"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <section className="project-stats-grid">
            <div className="project-stat-card">
              <div className="project-stat-icon blue">
                <FolderKanban size={21} />
              </div>
              <div>
                <span>Total Projects</span>
                <h2>{projects.length}</h2>
                <small>Registered applications</small>
              </div>
            </div>

            <div className="project-stat-card">
              <div className="project-stat-icon green">
                <CheckCircle2 size={21} />
              </div>
              <div>
                <span>Active Projects</span>
                <h2>{activeCount}</h2>
                <small>Currently active</small>
              </div>
            </div>

            <div className="project-stat-card">
              <div className="project-stat-icon orange">
                <Clock3 size={21} />
              </div>
              <div>
                <span>Inactive Projects</span>
                <h2>{inactiveCount}</h2>
                <small>Not currently active</small>
              </div>
            </div>

            <div className="project-stat-card">
              <div className="project-stat-icon purple">
                <Layers3 size={21} />
              </div>
              <div>
                <span>Filtered Results</span>
                <h2>{filteredProjects.length}</h2>
                <small>Matching your search</small>
              </div>
            </div>
          </section>

          <section className="projects-toolbar">
            <div className="projects-toolbar-title">
              <h2>All Projects</h2>
              <span>{filteredProjects.length} projects</span>
            </div>

            <div className="projects-toolbar-actions">
              <div className="projects-search">
                <Search size={18} />
                <input
                  type="search"
                  placeholder="Search projects..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                className="projects-filter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter projects by status"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <button
                className="icon-button"
                onClick={loadProjects}
                title="Refresh projects"
                aria-label="Refresh projects"
                disabled={loading}
              >
                <RefreshCw size={17} />
              </button>
            </div>
          </section>

          {loading ? (
            <div className="projects-state">
              <RefreshCw className="loading-spinner" size={28} />
              <h3>Loading projects...</h3>
              <p>Fetching your projects from the backend.</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="projects-state">
              <div className="empty-project-icon">
                <FolderKanban size={30} />
              </div>

              <h3>
                {projects.length === 0
                  ? "No projects yet"
                  : "No matching projects"}
              </h3>

              <p>
                {projects.length === 0
                  ? "Create your first project to start organizing your tests."
                  : "Try changing your search or status filter."}
              </p>

              {projects.length === 0 && (
                <button
                  className="primary-button"
                  onClick={openCreateModal}
                >
                  <Plus size={18} />
                  Create Your First Project
                </button>
              )}
            </div>
          ) : (
            <section className="projects-grid">
              {filteredProjects.map((project) => (
                <article className="project-card" key={project.id}>
                  <div className="project-card-top">
                    <div className="project-card-icon">
                      <FolderKanban size={22} />
                    </div>

                    <span className={getStatusClass(project.status)}>
                      {project.status || "Unknown"}
                    </span>
                  </div>

                  <div className="project-card-content">
                    <h3>{project.name}</h3>

                    <p className="project-description">
                      {project.description ||
                        "No description has been added for this project."}
                    </p>

                    <a
                      className="project-url"
                      href={project.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Globe size={15} />
                      <span>{project.application_url}</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>

                  <div className="project-card-footer">
                    <div className="project-created-date">
                      <CalendarDays size={15} />
                      <span>{formatDate(project.created_at)}</span>
                    </div>

                    <div className="project-card-actions">
                      <button
                        className="project-action-button edit"
                        onClick={() => openEditModal(project)}
                        title="Edit project"
                        aria-label={`Edit ${project.name}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="project-action-button delete"
                        onClick={() => handleDelete(project)}
                        title="Delete project"
                        aria-label={`Delete ${project.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      </main>

      {modalOpen && (
        <div
          className="project-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="project-modal-header">
              <div>
                <span>PROJECT MANAGEMENT</span>
                <h2 id="project-modal-title">
                  {editingProject ? "Edit Project" : "Create New Project"}
                </h2>
              </div>

              <button
                className="icon-button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="project-form-field">
                <label htmlFor="project-name">Project Name *</label>
                <input
                  id="project-name"
                  name="name"
                  type="text"
                  placeholder="e.g. E-commerce Application"
                  value={form.name}
                  onChange={handleFormChange}
                  minLength={2}
                  maxLength={150}
                  required
                />
                <small>Enter a name between 2 and 150 characters.</small>
              </div>

              <div className="project-form-field">
                <label htmlFor="application-url">Application URL *</label>
                <input
                  id="application-url"
                  name="application_url"
                  type="url"
                  placeholder="https://example.com"
                  value={form.application_url}
                  onChange={handleFormChange}
                  required
                />
                <small>The application URL that TestPilot AI will test.</small>
              </div>

              <div className="project-form-field">
                <label htmlFor="project-description">Description</label>
                <textarea
                  id="project-description"
                  name="description"
                  placeholder="Describe your application and testing goals..."
                  value={form.description}
                  onChange={handleFormChange}
                  rows={4}
                />
                <small>Optional project details.</small>
              </div>

              {formError && (
                <div className="project-form-error">
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw className="loading-spinner" size={17} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {editingProject ? "Save Changes" : "Create Project"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
