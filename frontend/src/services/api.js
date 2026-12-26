
import axios from "axios";

// ============================================
// AXIOS CONFIGURATION
// ============================================

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// ============================================
// RESPONSE NORMALIZATION
// ============================================

export const normalizeList = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.value)) {
    return data.value;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (data && typeof data === "object" && data.id !== undefined) {
    return [data];
  }

  return [];
};

// ============================================
// BACKEND HEALTH CHECK
// ============================================

export const checkBackendHealth = async () => {
  try {
    const response = await axios.get(
      "http://127.0.0.1:8000/",
      { timeout: 5000 }
    );

    return {
      connected: response.status >= 200 && response.status < 300,
      data: response.data,
    };
  } catch (error) {
    console.error("Backend health check failed:", error);

    return {
      connected: false,
      error: "Backend is unavailable",
    };
  }
};

// ============================================
// PROJECT APIs
// ============================================

export const getProjects = async () => {
  const response = await api.get("/projects/");
  return normalizeList(response.data);
};

export const getProject = async (projectId) => {
  const response = await api.get(`/projects/${projectId}`);
  return response.data;
};

export const createProject = async (projectData) => {
  const response = await api.post("/projects/", projectData);
  return response.data;
};

export const updateProject = async (projectId, projectData) => {
  const response = await api.put(
    `/projects/${projectId}`,
    projectData
  );

  return response.data;
};

export const deleteProject = async (projectId) => {
  const response = await api.delete(`/projects/${projectId}`);
  return response.data;
};

// ============================================
// REQUIREMENTS APIs
// ============================================

export const getRequirements = async (projectId) => {
  const response = await api.get(
    `/requirements/projects/${projectId}`
  );

  return normalizeList(response.data);
};

export const createRequirement = async (
  projectId,
  requirementData
) => {
  const response = await api.post(
    `/requirements/projects/${projectId}`,
    requirementData
  );

  return response.data;
};

// ============================================
// TEST CASE APIs
// ============================================

export const getTestCases = async (requirementId) => {
  const response = await api.get(
    `/test-cases/requirements/${requirementId}`
  );

  return normalizeList(response.data);
};

export const getTestCase = async (testCaseId) => {
  const response = await api.get(
    `/test-cases/${testCaseId}`
  );

  return response.data;
};

export const createTestCase = async (
  requirementId,
  testCaseData
) => {
  const response = await api.post(
    `/test-cases/requirements/${requirementId}`,
    testCaseData
  );

  return response.data;
};

export const deleteTestCase = async (testCaseId) => {
  const response = await api.delete(
    `/test-cases/${testCaseId}`
  );

  return response.data;
};

// ============================================
// TEST EXECUTION APIs
// ============================================

export const getProjectExecutions = async (projectId) => {
  const response = await api.get(
    `/executions/projects/${projectId}`
  );

  return normalizeList(response.data);
};

export const getExecution = async (executionId) => {
  const response = await api.get(
    `/executions/${executionId}`
  );

  return response.data;
};

export const createExecution = async (executionData) => {
  const response = await api.post(
    "/executions/",
    executionData
  );

  return response.data;
};

// ============================================
// FAILURE ANALYSIS APIs
// ============================================

export const getFailureAnalyses = async () => {
  const response = await api.get("/failure-analysis/");
  return normalizeList(response.data);
};

// ============================================
// DASHBOARD EXECUTION AGGREGATION
// ============================================

export const getAllExecutions = async (projects = []) => {
  if (!Array.isArray(projects) || projects.length === 0) {
    return [];
  }

  const executionResults = await Promise.all(
    projects.map(async (project) => {
      try {
        return await getProjectExecutions(project.id);
      } catch (error) {
        console.error(
          `Failed to load executions for project ${project.id}:`,
          error
        );

        return [];
      }
    })
  );

  return executionResults.flat();
};

// ============================================
// DASHBOARD DATA
// ============================================

export const getDashboardData = async () => {
  const projects = await getProjects();

  const [
    requirementsResults,
    testCasesResults,
    executions,
    failureAnalyses,
  ] = await Promise.all([
    // Load requirements for all projects
    Promise.all(
      projects.map(async (project) => {
        try {
          return await getRequirements(project.id);
        } catch (error) {
          console.error(
            `Failed to load requirements for project ${project.id}:`,
            error
          );

          return [];
        }
      })
    ),

    // Load test cases for all project requirements
    Promise.all(
      projects.map(async (project) => {
        try {
          const requirements = await getRequirements(project.id);

          const testCases = await Promise.all(
            requirements.map(async (requirement) => {
              try {
                return await getTestCases(requirement.id);
              } catch (error) {
                console.error(
                  `Failed to load test cases for requirement ${requirement.id}:`,
                  error
                );

                return [];
              }
            })
          );

          return testCases.flat();
        } catch (error) {
          console.error(
            `Failed to load test cases for project ${project.id}:`,
            error
          );

          return [];
        }
      })
    ),

    // Load executions
    getAllExecutions(projects),

    // Load failure analyses
    getFailureAnalyses(),
  ]);

  const requirements = requirementsResults.flat();
  const testCases = testCasesResults.flat();

  // ==========================================
  // CALCULATE STATISTICS
  // ==========================================

  const totalExecutions = executions.length;

  const totalTests = executions.reduce(
    (sum, execution) =>
      sum + Number(execution.total_tests || 0),
    0
  );

  const passedTests = executions.reduce(
    (sum, execution) =>
      sum + Number(execution.passed_tests || 0),
    0
  );

  const failedTests = executions.reduce(
    (sum, execution) =>
      sum + Number(execution.failed_tests || 0),
    0
  );

  const completedExecutions = executions.filter(
    (execution) =>
      execution.status?.toLowerCase() === "completed"
  ).length;

  const failedExecutions = executions.filter(
    (execution) =>
      execution.status?.toLowerCase() === "failed"
  ).length;

  const passRate =
    totalTests > 0
      ? Number(((passedTests / totalTests) * 100).toFixed(1))
      : 0;

  // ==========================================
  // RECENT EXECUTIONS
  // ==========================================

  const recentExecutions = [...executions]
    .sort((a, b) => {
      const dateA = new Date(a.started_at || 0).getTime();
      const dateB = new Date(b.started_at || 0).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const statistics = {
    totalProjects: projects.length,
    totalRequirements: requirements.length,
    totalTestCases: testCases.length,
    totalExecutions,
    completedExecutions,
    failedExecutions,
    totalTests,
    passedTests,
    failedTests,
    passRate,
  };

  // ==========================================
  // FINAL DASHBOARD RESPONSE
  // ==========================================

  return {
    projects,
    requirements,
    testCases,
    executions,
    recentExecutions,
    failureAnalyses,

    // Both names supported for compatibility
    statistics,
    stats: statistics,
  };
};

// ============================================
// DEFAULT EXPORT
// ============================================

export default api;
