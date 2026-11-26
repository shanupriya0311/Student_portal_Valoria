import React from "react";

export default function ProgramDetailsView({ student }) {
  const currentProgram = student?.course || student?.programName || "SDE";
  const normalizedProgram = currentProgram.trim().toLowerCase();
  const registeredTrack = normalizedProgram.includes("salesforce")
    ? "Salesforce"
    : normalizedProgram.includes("ai") || normalizedProgram.includes("prompt engineering")
      ? "AI PE"
      : "SDE";

  const programsData = {
    SDE: {
      name: "Software Development Engineering (SDE)",
      code: "7178SD",
      badge: "Your Enrolled Internship Track",
      tagline: "Master Full-Stack Architectures, High-Performance Distributed Systems, and Production Codebases.",
      duration: "16 Weeks Intensive",
      hours: "200+ Live Hours",
      projects: "4 Production Capstones",
      mentorship: "1:1 Tech Leads",
      overview:
        "The Valoria SDE Track transforms ambitious engineers into high-velocity product engineers. You master modern TypeScript, React/Next.js, Go/Node microservices, database indexing, caching layers, and production Kubernetes deployments.",
      modules: [
        {
          week: "Weeks 1 - 4",
          title: "Modern Full-Stack Foundation & Data Architectures",
          desc: "Advanced TypeScript, React 19 paradigms, state architecture, PostgreSQL query profiling, indexing strategies, and PostgREST API design.",
          deliverable: "High-throughput Real-time SaaS Dashboard",
        },
        {
          week: "Weeks 5 - 8",
          title: "Scalable Backend & Distributed Systems",
          desc: "Microservices design patterns, Redis caching, message queues with Kafka/RabbitMQ, asynchronous workers, and auth systems (OAuth2, JWT).",
          deliverable: "Distributed Event-Driven Payment Pipeline",
        },
        {
          week: "Weeks 9 - 12",
          title: "System Design, Cloud Native & DevOps",
          desc: "Docker containerization, Kubernetes cluster orchestration, GitHub Actions CI/CD pipelines, AWS/GCP infrastructure as code (Terraform).",
          deliverable: "Multi-Region Cloud Deployment with Auto-scaling",
        },
        {
          week: "Weeks 13 - 16",
          title: "Enterprise Capstone & Mock Engineering Loops",
          desc: "Production capstone build, rigorous code reviews by senior engineering leaders, mock algorithmic rounds, and career portfolio prep.",
          deliverable: "Comprehensive Enterprise Product Capstone",
        },
      ],
      skills: ["React & Next.js", "TypeScript", "Node / Go", "PostgreSQL", "Redis", "Docker & K8s", "System Design", "CI/CD"],
    },
    Salesforce: {
      name: "Salesforce Cloud & CRM Engineering",
      code: "7178SF",
      badge: "Your Enrolled Internship Track",
      tagline: "Build Scalable Enterprise Applications on the World's #1 Cloud Platform.",
      duration: "16 Weeks Intensive",
      hours: "180+ Live Hours",
      projects: "3 Enterprise Implementations",
      mentorship: "Salesforce Certified Architects",
      overview:
        "The Valoria Salesforce track prepares students to build high-value enterprise applications. Master Apex backend programming, Lightning Web Components (LWC), complex flow automation, SOQL/SOSL optimization, and integration architecture.",
      modules: [
        {
          week: "Weeks 1 - 4",
          title: "Salesforce Architecture & Data Modeling",
          desc: "Enterprise data modeling, security architecture, profiles, permission sets, sharing rules, and declarative flow orchestration.",
          deliverable: "Custom CRM Data Architecture & Security Matrix",
        },
        {
          week: "Weeks 5 - 8",
          title: "Apex Core & Design Patterns",
          desc: "Object-oriented Apex, trigger frameworks, asynchronous processing (Queueable, Batch, Future), test-driven development, and governor limits management.",
          deliverable: "Automated Enterprise Order Management Engine",
        },
        {
          week: "Weeks 9 - 12",
          title: "Lightning Web Components (LWC) & Experience Cloud",
          desc: "Modern JavaScript, reactive UI components, Wire adapters, LMS messaging, SLDS styling, and customer-facing portal builds.",
          deliverable: "Interactive Partner Portal on Experience Cloud",
        },
        {
          week: "Weeks 13 - 16",
          title: "Integration, API Architecture & Certification Prep",
          desc: "REST/SOAP integrations, Webhooks, MuleSoft integration basics, and comprehensive prep for Platform Developer I (PD1) certification.",
          deliverable: "Real-time Third-party ERP Integration System",
        },
      ],
      skills: ["Apex", "LWC", "SOQL / SOSL", "Flows", "Platform Dev I", "REST Integration", "Sales Cloud", "Service Cloud"],
    },
    "AI PE": {
      name: "AI Prompt Engineering & Generative Systems",
      code: "7178FS",
      badge: "Your Enrolled Internship Track",
      tagline: "Architect Autonomous Multi-Agent Workflows, RAG Pipelines, and Production LLM Products.",
      duration: "16 Weeks Intensive",
      hours: "180+ Live Hours",
      projects: "5 Generative AI Applications",
      mentorship: "AI Research Engineers",
      overview:
        "Designed for the new era of generative intelligence. Learn to construct production-ready retrieval-augmented generation (RAG) architectures, evaluate LLM outputs, fine-tune models, and deploy autonomous multi-agent swarms with LangChain and LlamaIndex.",
      modules: [
        {
          week: "Weeks 1 - 4",
          title: "Foundations of LLMs & Advanced Prompt Engineering",
          desc: "Transformer architectures, tokenization, in-context learning, Chain-of-Thought prompting, ReAct frameworks, and structured output parsing.",
          deliverable: "Deterministic Enterprise Prompt Optimization Framework",
        },
        {
          week: "Weeks 5 - 8",
          title: "Vector Embeddings & Enterprise RAG Systems",
          desc: "Chunking algorithms, hybrid keyword-vector search, vector databases (Pinecone, pgvector), re-ranking models, and citation tracking.",
          deliverable: "Enterprise Knowledge Base Question-Answering Engine",
        },
        {
          week: "Weeks 9 - 12",
          title: "Autonomous Agents & Multi-Agent Swarms",
          desc: "Agent loops, tool calling, memory management, LangGraph orchestration, autonomous research agents, and human-in-the-loop workflows.",
          deliverable: "Autonomous Competitive Intelligence Swarm",
        },
        {
          week: "Weeks 13 - 16",
          title: "Fine-Tuning, Evals & Production Deployment",
          desc: "LoRA/QLoRA parameter-efficient fine-tuning, automated LLM-as-judge evaluation pipelines, guardrails, and cost-latency optimization.",
          deliverable: "Domain-Tuned Production AI Copilot with Monitoring",
        },
      ],
      skills: ["Prompt Engineering", "RAG & Vector DBs", "LangChain & LangGraph", "Python & PyTorch", "Agentic AI", "Model Evals", "Fine-Tuning", "API Security"],
    },
  };

  const currentData = programsData[registeredTrack];

  return (
    <div className="view-container program-view">
      <header className="view-header">
        <div className="header-badge-row">
          <span className="badge-pill badge-brand">Enrolled Internship Track: {registeredTrack}</span>
          <span className="badge-pill badge-outline">Class of 2026</span>
        </div>
        <div className="header-title-row">
          <div>
            <h1 className="view-title">Enrolled Internship Curriculum & Syllabus</h1>
            <p className="view-subtitle">
              Official 16-week technical syllabus, project milestones, and tech stack for your registered program: <strong className="text-gold">{currentData.name}</strong>.
            </p>
          </div>
        </div>
      </header>

      {/* Program Hero Banner - Shows ONLY the registered course */}
      <section className="program-hero-card">
        <div className="program-hero-meta">
          <div className="track-allocation-banner">
            <span className="allocation-pill">CONFIRMED ALLOCATION</span>
            <span className="allocation-id font-mono">Code: {currentData.code}</span>
          </div>
          <h2>{currentData.name}</h2>
          <p className="program-hero-tagline">{currentData.tagline}</p>
          <p className="program-hero-desc">{currentData.overview}</p>
        </div>

        <div className="program-metric-row">
          <div className="metric-box">
            <span className="metric-val">{currentData.duration}</span>
            <span className="metric-lbl">Course Length</span>
          </div>
          <div className="metric-box">
            <span className="metric-val">{currentData.hours}</span>
            <span className="metric-lbl">Live Mentorship</span>
          </div>
          <div className="metric-box">
            <span className="metric-val">{currentData.projects}</span>
            <span className="metric-lbl">Capstone Builds</span>
          </div>
          <div className="metric-box">
            <span className="metric-val">{currentData.mentorship}</span>
            <span className="metric-lbl">Mentorship Ratio</span>
          </div>
        </div>
      </section>

      {/* Skills Matrix for Registered Track */}
      <section className="skills-card">
        <h3 className="section-heading">Core Technologies & Competencies</h3>
        <div className="skills-pill-wrap">
          {currentData.skills.map((skill) => (
            <span key={skill} className="skill-pill">
              <span className="skill-dot" />
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* Weekly Module Breakdown for Registered Track */}
      <section className="modules-card">
        <div className="card-header-simple">
          <div>
            <h3 className="section-heading">16-Week Modular Syllabus</h3>
            <p className="card-desc">Structured progression from conceptual core to production engineering.</p>
          </div>
          <span className="badge-pill badge-outline">Hands-on Lab Track</span>
        </div>

        <div className="modules-stack">
          {currentData.modules.map((mod, index) => (
            <div key={mod.week} className="module-item">
              <div className="module-index-col">
                <span className="module-number">0{index + 1}</span>
                <span className="module-timeline">{mod.week}</span>
              </div>
              <div className="module-content-col">
                <h4 className="module-title">{mod.title}</h4>
                <p className="module-desc">{mod.desc}</p>
                <div className="module-deliverable">
                  <span className="deliverable-label">Key Milestone Project:</span>
                  <span className="deliverable-value">{mod.deliverable}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
