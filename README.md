# 🚀 TestPilot AI

### AI-Powered Autonomous Software Testing Platform

<p align="center">
  <strong>Intelligent Testing. Automated Execution. Actionable Insights.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-TestPilot%20AI-2563EB?style=for-the-badge" alt="Project"/>
  <img src="https://img.shields.io/badge/Frontend-Next.js-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/Testing-Playwright-45BA4B?style=for-the-badge&logo=playwright" alt="Playwright"/>
  <img src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql" alt="PostgreSQL"/>
</p>

<p align="center">
  <a href="https://github.com/kakaloorsanjaykrishna-cmd/TestPilot-AI">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=flat&logo=github" alt="GitHub Repository"/>
  </a>
  <img src="https://img.shields.io/badge/Status-Development-blue?style=flat" alt="Development Status"/>
</p>

---

## 📌 Overview

**TestPilot AI** is an intelligent software testing and quality assurance platform designed to simplify and streamline the software testing lifecycle.

It brings project management, requirement management, test case management, automated browser testing, execution monitoring, failure analysis, analytics, and reporting into a unified platform.

By combining browser automation, structured test execution, and intelligent failure analysis, TestPilot AI helps QA engineers and development teams identify application issues, investigate test failures, and understand software quality.

## 🎯 Key Features

### 1. Project Management
- Create and manage software testing projects.
- Organize project information.
- Monitor project testing activities.

### 2. Requirement Management
- Manage software testing requirements.
- Organize requirements and testing activities.
- Support requirement-based test organization.

### 3. Test Case Management
- Create and maintain test cases.
- Organize test scenarios and testing steps.
- Manage test case information.

### 4. Automated Test Execution
- Browser automation using Playwright.
- Execute automated browser test scenarios.
- Collect execution results.
- Capture screenshots and failure evidence.

### 5. Intelligent Failure Analysis
- Analyze failed test executions.
- Identify failure information and evidence.
- Assess failure severity.
- Generate structured failure analysis results.

### 6. Analytics Dashboard
- Monitor testing activities.
- Review execution statistics.
- Visualize testing performance and outcomes.

### 7. Reporting System
- Generate execution reports.
- Maintain test execution evidence.
- Review testing results.

### 8. Settings and Configuration
- Centralized application settings.
- Backend connectivity monitoring.

---

## 🏗️ System Architecture

```text
                    TESTPILOT AI
                         |
             +-----------+-----------+
             |                       |
          FRONTEND                 BACKEND
          Next.js                  FastAPI
             |                       |
             |                   API Routes
             |                       |
             |                    Services
             |                       |
             |             +---------+---------+
             |             |                   |
             |        Test Engine       Failure Analysis
             |             |                   |
             |         Playwright         Analysis Graph
             |             |                   |
             |             +---------+---------+
             |                       |
             |                   Database
             |                  PostgreSQL
             |                       |
             +------ REST API -------+
```

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React.js |
| Styling | CSS |
| Backend | Python, FastAPI |
| Browser Automation | Playwright |
| Database | PostgreSQL |
| API Communication | REST API |
| Version Control | Git, GitHub |

---

## 📂 Project Structure

```text
TestPilot-AI/
│
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── browser/
│   │   ├── database/
│   │   │   └── repositories/
│   │   ├── graph/
│   │   ├── reports/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── test_engine/
│   │   ├── utils/
│   │   └── main.py
│   │
│   ├── failure_evidence/
│   ├── screenshots/
│   ├── requirements.txt
│   ├── test_browser.py
│   └── test_saved_case.py
│
├── frontend/
│   ├── app/
│   │   ├── analytics/
│   │   ├── dashboard/
│   │   ├── executions/
│   │   ├── failure-analysis/
│   │   ├── projects/
│   │   ├── reports/
│   │   ├── requirements/
│   │   ├── settings/
│   │   ├── test-cases/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   └── services/
│   │
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following tools:

- Python 3.11+
- Node.js and npm
- PostgreSQL
- Git

### 1