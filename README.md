# 🚀 TestPilot AI

### AI-Powered Autonomous Software Testing Platform

\<p align="center">   \<strong>Intelligent Testing. Automated Execution. Actionable Insights.\</strong> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Project-TestPilot%20AI-2563EB?style=for-the-badge](https://img.shields.io/badge/Project-TestPilot%20AI-2563EB?style=for-the-badge)" alt="Project"/>   \<img src="[https://img.shields.io/badge/Frontend-Next.js-black?style=for-the-badge&logo=next.js](https://img.shields.io/badge/Frontend-Next.js-black?style=for-the-badge\&logo=next.js)" alt="Next.js"/>   \<img src="[https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge\&logo=fastapi)" alt="FastAPI"/>   \<img src="[https://img.shields.io/badge/Testing-Playwright-45BA4B?style=for-the-badge&logo=playwright](https://img.shields.io/badge/Testing-Playwright-45BA4B?style=for-the-badge\&logo=playwright)" alt="Playwright"/>   \<img src="[https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql](https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge\&logo=postgresql)" alt="PostgreSQL"/> \</p>

---

## 📌 Overview

**TestPilot AI** is an intelligent software testing and quality assurance platform designed to simplify and streamline the software testing lifecycle.

The platform brings project management, requirement management, test case creation, automated browser testing, execution monitoring, failure analysis, and reporting into a unified environment.

By combining browser automation, structured test execution, and intelligent failure analysis, TestPilot AI helps development and QA teams identify application issues, understand test failures, and gain actionable insights into software quality.

## 🎯 Key Features

### 1. Project Management

- Create and manage software testing projects.
- Organize project information.
- Monitor project testing activities.

### 2. Requirement Management

- Manage application testing requirements.
- Organize requirements for test coverage.
- Connect testing activities with project requirements.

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
          +------------+------------+
          |                         |
     FRONTEND                    BACKEND
     Next.js                     FastAPI
          |                         |
          |                  +------+------+
          |                  |             |
          |              API Routes    Services
          |                  |             |
          |                  +------+------+
          |                         |
          |               +---------+---------+
          |               |                   |
          |          Test Engine       Failure Analysis
          |               |                   |
          |          Playwright          Analysis Graph
          |               |                   |
          |               +---------+---------+
          |                         |
          |                     Database
          |                    PostgreSQL
          |                         |
          +-------------------------+
                    REST API
```

## 🛠️ Technology Stack

| Layer              | Technologies      |
| ------------------ | ----------------- |
| Frontend           | Next.js, React.js |
| Styling            | CSS               |
| Backend            | Python, FastAPI   |
| Browser Automation | Playwright        |
| Database           | PostgreSQL        |
| API Communication  | REST API          |
| Version Control    | Git, GitHub       |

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

Make sure the following tools are installed:

- Python 3.11+
- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/kakaloorsanjaykrishna-cmd/TestPilot-AI.git

cd TestPilot-AI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Install Playwright browser dependencies if required:

```bash
python -m playwright install chromium
```

Configure the required database and application environment variables according to the backend configuration.

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

API Documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

---

## 🔌 Application Modules

| Module           | Description                         |
| ---------------- | ----------------------------------- |
| Home             | Project introduction and navigation |
| Dashboard        | Testing overview and statistics     |
| Projects         | Project organization                |
| Requirements     | Requirement management              |
| Test Cases       | Test case management                |
| Executions       | Automated test execution            |
| Failure Analysis | Test failure investigation          |
| Analytics        | Testing insights                    |
| Reports          | Execution reports                   |
| Settings         | Application configuration           |

---

## 📸 Screenshots

Screenshots of the application can be added here.

### Dashboard

\<!-- Add dashboard screenshot here -->

### Project Management

\<!-- Add projects screenshot here -->

### Test Execution

\<!-- Add execution screenshot here -->

### Failure Analysis

\<!-- Add failure analysis screenshot here -->

### Analytics

\<!-- Add analytics screenshot here -->

---

## 🔮 Future Enhancements

- AI-assisted test case generation.
- Advanced failure root-cause analysis.
- Natural-language test scenario creation.
- Expanded test coverage analytics.
- CI/CD pipeline integration.
- Multi-browser testing support.
- Advanced test execution scheduling.
- Enhanced reporting and quality metrics.

---

## 🔐 Security

- Keep database credentials and API keys in environment variables.
- Never commit `.env` files or sensitive credentials.
- Use appropriate access controls when deploying the application.
- Avoid publishing real user data or confidential test evidence.

---

## 👨‍💻 Author

**S. Sanjay Krishna**

B.Tech – Computer Science and Engineering

GitHub: [@kakaloorsanjaykrishna-cmd](https://github.com/kakaloorsanjaykrishna-cmd)

Project Repository: [TestPilot AI](https://github.com/kakaloorsanjaykrishna-cmd/TestPilot-AI)

---

## 📄 License

This project currently does not specify an open-source license.

---

\<p align="center">
&#x20; \<strong>TestPilot AI – Making Software Testing Smarter and More Efficient.\</strong>
\</p>

\<p align="center">
&#x20; Built with dedication  and technology.
\</p>
