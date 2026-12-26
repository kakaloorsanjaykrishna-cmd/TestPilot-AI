
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  Bug,
  CheckCircle2,
  Code2,
  FileText,
  GitBranch,
  Layers3,
  Play,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "Requirement Intelligence",
    description:
      "Organize software requirements and turn them into structured testing scenarios.",
    color: "blue",
  },
  {
    icon: Bot,
    title: "Test Case Management",
    description:
      "Create, organize and manage test cases with expected results and execution steps.",
    color: "purple",
  },
  {
    icon: Play,
    title: "Browser Automation",
    description:
      "Execute browser-based test scenarios using Playwright automation.",
    color: "green",
  },
  {
    icon: Bug,
    title: "Failure Intelligence",
    description:
      "Classify failed tests, investigate possible root causes and suggest corrective actions.",
    color: "orange",
  },
  {
    icon: FileText,
    title: "Automated Reporting",
    description:
      "Generate reports containing execution outcomes and testing information.",
    color: "cyan",
  },
  {
    icon: ShieldCheck,
    title: "Quality Monitoring",
    description:
      "Review test performance, execution history and application quality indicators.",
    color: "blue",
  },
];

const workflow = [
  {
    number: "01",
    title: "Requirement Analysis",
    description: "Register the application and organize its requirements.",
    icon: Layers3,
  },
  {
    number: "02",
    title: "Test Case Preparation",
    description: "Create test scenarios, steps and expected outcomes.",
    icon: FileText,
  },
  {
    number: "03",
    title: "Automated Execution",
    description: "Run browser tests through the Playwright engine.",
    icon: Play,
  },
  {
    number: "04",
    title: "Failure Analysis",
    description: "Inspect unsuccessful tests and identify likely causes.",
    icon: BrainCircuit,
  },
  {
    number: "05",
    title: "Reports & Insights",
    description: "Review results, execution trends and quality reports.",
    icon: CheckCircle2,
  },
];

const technologies = [
  { name: "Next.js", category: "Frontend" },
  { name: "React", category: "Frontend" },
  { name: "CSS", category: "UI Styling" },
  { name: "Python", category: "Backend" },
  { name: "FastAPI", category: "API Framework" },
  { name: "PostgreSQL", category: "Database" },
  { name: "Playwright", category: "Browser Automation" },
  { name: "LangGraph", category: "AI Workflow" },
];

export default function HomePage() {
  return (
    <main className="landing-page">
      {/* NAVIGATION */}
      <nav className="landing-nav">
        <Link href="/" className="landing-brand">
          <span className="landing-brand-icon">
            <Bot size={23} />
          </span>
          <span>
            <strong>TestPilot AI</strong>
            <small>Autonomous QA Platform</small>
          </span>
        </Link>

        <div className="landing-nav-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#workflow">Workflow</a>
          <a href="#technology">Technology</a>
        </div>

        <Link href="/dashboard" className="landing-nav-button">
          Open Dashboard <ArrowRight size={16} />
        </Link>
      </nav>

      {/* HERO */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <div className="landing-eyebrow">
            <Sparkles size={15} />
            AI-POWERED SOFTWARE QUALITY ASSURANCE
          </div>

          <h1>
            Smarter Testing.
            <br />
            <span>Better Software.</span>
          </h1>

          <p className="landing-hero-description">
            TestPilot AI is an intelligent software testing platform that
            helps teams manage requirements, automate browser tests,
            investigate failures and understand software quality.
          </p>

          <div className="landing-hero-actions">
            <Link href="/dashboard" className="landing-primary-button">
              Explore Dashboard <ArrowRight size={18} />
            </Link>

            <a href="#about" className="landing-secondary-button">
              Discover the Project
            </a>
          </div>

          <div className="landing-hero-points">
            <span><CheckCircle2 size={15} /> Browser automation</span>
            <span><CheckCircle2 size={15} /> Failure intelligence</span>
            <span><CheckCircle2 size={15} /> Test reporting</span>
          </div>
        </div>

        <div className="landing-hero-visual">
          <div className="hero-glow" />
          <div className="hero-window">
            <div className="hero-window-top">
              <div className="hero-window-dots">
                <i /><i /><i />
              </div>
              <span>TestPilot AI / Execution Overview</span>
              <ShieldCheck size={17} />
            </div>

            <div className="hero-window-body">
              <div className="hero-window-heading">
                <div>
                  <small>TEST EXECUTION</small>
                  <h3>Quality Overview</h3>
                </div>
                <span className="hero-live-status">
                  <i /> System Ready
                </span>
              </div>

              <div className="hero-metric-grid">
                <div>
                  <span>Total Tests</span>
                  <strong>120</strong>
                  <small>Test scenarios</small>
                </div>
                <div>
                  <span>Passed</span>
                  <strong className="metric-green">96</strong>
                  <small>Successful tests</small>
                </div>
                <div>
                  <span>Failed</span>
                  <strong className="metric-red">24</strong>
                  <small>Need investigation</small>
                </div>
              </div>

              <div className="hero-progress-card">
                <div className="hero-progress-heading">
                  <span>Illustrative pass rate</span>
                  <strong>80%</strong>
                </div>
                <div className="hero-progress-track">
                  <span />
                </div>
              </div>

              <div className="hero-activity">
                <div><CheckCircle2 size={17} /><span>Browser test completed</span><b>Passed</b></div>
                <div><Bug size={17} /><span>Failure classification</span><b>Analyzed</b></div>
                <div><FileText size={17} /><span>Execution report</span><b>Ready</b></div>
              </div>
            </div>
          </div>
          <p className="hero-visual-caption">
            Conceptual preview — sample values, not live application data.
          </p>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="landing-section landing-about">
        <div className="landing-section-heading">
          <span className="landing-section-label">ABOUT THE PROJECT</span>
          <h2>What is TestPilot AI?</h2>
          <p>
            A centralized platform for managing and automating the software
            testing lifecycle, from requirements to execution and failure
            investigation.
          </p>
        </div>

        <div className="landing-about-grid">
          <article className="landing-about-card">
            <div className="landing-card-icon"><Workflow size={22} /></div>
            <h3>The Problem</h3>
            <p>
              Manual testing can be repetitive and time-consuming. Testing
              teams also need to manage test cases, track execution results
              and investigate failures across different tools.
            </p>
          </article>

          <article className="landing-about-card featured">
            <div className="landing-card-icon"><Zap size={22} /></div>
            <h3>Our Solution</h3>
            <p>
              TestPilot AI brings requirement management, browser
              automation, failure analysis and reporting together in one
              platform.
            </p>
          </article>

          <article className="landing-about-card">
            <div className="landing-card-icon"><ShieldCheck size={22} /></div>
            <h3>Who Can Use It?</h3>
            <p>
              Software developers, QA engineers, testing teams, automation
              engineers and organizations that want a more organized
              testing workflow.
            </p>
          </article>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="landing-section landing-features">
        <div className="landing-section-heading">
          <span className="landing-section-label">CORE CAPABILITIES</span>
          <h2>Everything in one testing workspace</h2>
          <p>
            Tools to organize testing, automate execution and understand
            failures.
          </p>
        </div>

        <div className="landing-feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="landing-feature-card" key={feature.title}>
                <div className={`landing-feature-icon ${feature.color}`}>
                  <Icon size={23} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="landing-section landing-workflow">
        <div className="landing-section-heading">
          <span className="landing-section-label">HOW IT WORKS</span>
          <h2>From requirements to quality insights</h2>
          <p>
            The platform organizes software testing into a connected
            workflow.
          </p>
        </div>

        <div className="landing-workflow-list">
          {workflow.map((step, index) => {
            const Icon = step.icon;

            return (
              <article className="landing-workflow-step" key={step.number}>
                <div className="workflow-step-number">{step.number}</div>
                <div className="workflow-step-icon"><Icon size={22} /></div>
                <div className="workflow-step-content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                {index !== workflow.length - 1 && (
                  <div className="workflow-step-connector" />
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="landing-section landing-architecture">
        <div className="landing-section-heading">
          <span className="landing-section-label">SYSTEM ARCHITECTURE</span>
          <h2>How the platform is built</h2>
          <p>
            A web frontend communicates with a Python API, which coordinates
            test execution, analysis and data persistence.
          </p>
        </div>

        <div className="architecture-flow">
          <div className="architecture-node">
            <Code2 size={25} />
            <strong>Frontend</strong>
            <span>Next.js + React</span>
          </div>
          <ArrowRight className="architecture-arrow" size={23} />
          <div className="architecture-node">
            <GitBranch size={25} />
            <strong>Backend API</strong>
            <span>Python + FastAPI</span>
          </div>
          <ArrowRight className="architecture-arrow" size={23} />
          <div className="architecture-node">
            <Play size={25} />
            <strong>Test Engine</strong>
            <span>Playwright</span>
          </div>
          <ArrowRight className="architecture-arrow" size={23} />
          <div className="architecture-node">
            <BrainCircuit size={25} />
            <strong>Analysis</strong>
            <span>Failure intelligence</span>
          </div>
        </div>

        <div className="architecture-database">
          <Layers3 size={20} />
          <div>
            <strong>PostgreSQL Database</strong>
            <span>Projects · Requirements · Test Cases · Executions · Reports</span>
          </div>
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section id="technology" className="landing-section landing-technology">
        <div className="landing-section-heading">
          <span className="landing-section-label">TECHNOLOGY STACK</span>
          <h2>Built with modern technologies</h2>
          <p>
            The tools used to build the frontend, backend, automation and
            analysis workflow.
          </p>
        </div>

        <div className="landing-tech-grid">
          {technologies.map((technology) => (
            <div className="landing-tech-card" key={technology.name}>
              <span>{technology.name}</span>
              <small>{technology.category}</small>
            </div>
          ))}
        </div>
        <p className="landing-tech-note">
          LangGraph is part of the intended AI workflow technology stack;
          the currently implemented capabilities depend on the services
          integrated in the project.
        </p>
      </section>

      {/* CTA */}
      <section className="landing-cta">
        <div>
          <span className="landing-section-label">EXPLORE THE PLATFORM</span>
          <h2>Ready to see TestPilot AI in action?</h2>
          <p>
            Explore the dashboard, review test executions and investigate
            software testing results.
          </p>
        </div>
        <Link href="/dashboard" className="landing-primary-button">
          Launch Dashboard <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <Link href="/" className="landing-footer-brand">
          <Bot size={19} /> TestPilot AI
        </Link>
        <span>Autonomous Software Testing & Failure Intelligence</span>
        <span>Built with Next.js, FastAPI and Playwright</span>
      </footer>
    </main>
  );
}
