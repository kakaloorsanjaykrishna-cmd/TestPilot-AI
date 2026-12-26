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
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=flat&logo=github" alt="GitHub"/>
  </a>
  <img src="https://img.shields.io/badge/Status-Development-blue?style=flat" alt="Status"/>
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

### 1. Clone the Repository

```bash
git clone https://github.com/kakaloorsanjaykrishna-cmd/TestPilot-AI.git

cd TestPilot-AI
```

### 2. Backend Setup

Navigate to the backend folder:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate the virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install Python dependencies:

```powershell
python -m pip install -r requirements.txt
```

Install the Playwright Chromium browser:

```powershell
python -m playwright install chromium
```

Configure the required database connection and application environment variables according to the backend configuration.

Start the backend server:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Backend URL:**

http://127.0.0.1:8000

**API Documentation:**

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the frontend development server:

```powershell
npm run dev
```

**Frontend URL:**

http://localhost:3000

---

## 🔌 Application Modules

| Module | Description |
|---|---|
| Home | Project introduction and navigation |
| Dashboard | Testing overview and statistics |
| Projects | Project organization |
| Requirements | Requirement management |
| Test Cases | Test case management |
| Executions | Automated test execution |
| Failure Analysis | Test failure investigation |
| Analytics | Testing insights |
| Reports | Execution reports |
| Settings | Application configuration |

---

## 📸 Screenshots

Add actual application screenshots to showcase the interface.

### Dashboard
<img width="1917" height="907" alt="image" src="https://github.com/user-attachments/assets/2a146063-1814-4ce3-b625-ea52dcc5f6e1" />
<img width="1917" height="872" alt="image" src="https://github.com/user-attachments/assets/0218cf6f-6dd9-4691-a0a6-ec29642464fb" />
<img width="1906" height="752" alt="image" src="https://github.com/user-attachments/assets/c980308b-248e-4148-a6d2-4e25342a85af" />
<img width="1777" height="915" alt="image" src="https://github.com/user-attachments/assets/9e615718-6ba7-443b-9eee-8275cdf87f93" />



![Dashboard Screenshot](docs/screenshots/dashboard.png)

<img width="1907" height="912" alt="image" src="https://github.com/user-attachments/assets/812fd383-12d9-4adc-b2d5-eb3ebbc3119f" 

<img width="1917" height="922" alt="image" src="https://github.com/user-attachments/assets/f5da49d1-51b9-4ce8-adfd-1837f54ad76a" />


<img width="1505" height="655" alt="image" src="https://github.com/user-attachments/assets/5173bf89-425f-4741-8c80-f37ee0ee96d5" />


### Project Management

<img width="1917" height="910" alt="image" src="https://github.com/user-attachments/assets/6cd28f19-74b2-48a9-88ec-381baf1c5a16" />


<img width="1917" height="906" alt="image" src="https://github.com/user-attachments/assets/b8041286-af85-47ca-9289-62a1cf633dd5" />


### Test Execution


<img width="1917" height="887" alt="image" src="https://github.com/user-attachments/assets/01ecc0d8-afa0-482b-869d-a83afaea78d5" />


### Failure Analysis
<img width="1577" height="835" alt="image" src="https://github.com/user-attachments/assets/4a95ddd0-af81-4f6e-ba6e-ad7af48d3034" />

<img width="916" height="830" alt="image" src="https://github.com/user-attachments/assets/d525cfd9-4bd5-40c3-89aa-b40c1d575a5d" />


### Analytics

<img width="1561" height="667" alt="image" src="https://github.com/user-attachments/assets/d8f51cac-2e0d-49b0-90fc-21860115535d" />
<img width="1533" height="522" alt="image" src="https://github.com/user-attachments/assets/5cb72153-0f49-441d-b803-4aa3da306094" />
<img width="1608" height="662" alt="image" src="https://github.com/user-attachments/assets/67a89c11-f5fc-4260-939d-e63b1505204e" />





> Note: These screenshot paths are placeholders. Add the corresponding image files before expecting them to display on GitHub.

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

- Store database credentials and API keys in environment variables.
- Never commit `.env` files or sensitive credentials.
- Use appropriate access controls in production.
- Avoid publishing confidential test evidence or real user data.

---

## 👨‍💻 Author

**S. Sanjay Krishna**

B.Tech – Computer Science and Engineering

GitHub: [@kakaloorsanjaykrishna-cmd](https://github.com/kakaloorsanjaykrishna-cmd)

Project Repository: [TestPilot AI](https://github.com/kakaloorsanjaykrishna-cmd/TestPilot-AI)

---

## 📄 License

No open-source license has currently been specified for this project.

---

<p align="center">
  <strong>TestPilot AI</strong>
  <br/>
  Making Software Testing Smarter and More Efficient.
  <br/><br/>
  Built with passion and dedication.
</p>
