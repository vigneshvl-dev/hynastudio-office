const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

// 1. Inject CSS if not present
if (!html.includes('/* Company OS Project Hub & Workspace Styles */')) {
  const css = `
    /* Company OS Project Hub & Workspace Styles */
    .proj-hub-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .proj-hub-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .proj-hub-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: rgba(109, 77, 224, 0.12);
      color: var(--ac);
      display: grid;
      place-items: center;
      font-size: 20px;
      font-weight: 800;
    }
    .proj-hub-title {
      font-size: 24px;
      font-weight: 800;
      color: var(--tx);
      margin: 0;
      letter-spacing: -0.02em;
    }
    .proj-hub-sub {
      font-size: 13px;
      color: var(--mu);
      margin-top: 2px;
    }
    .proj-hub-banner {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 18px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
      flex-wrap: wrap;
    }
    .proj-hub-banner-title {
      font-size: 17px;
      font-weight: 800;
      color: var(--tx);
      margin: 0 0 4px 0;
    }
    .proj-hub-banner-sub {
      font-size: 13px;
      color: var(--mu);
      margin: 0;
    }
    .proj-filter-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .proj-search-box {
      flex: 1;
      min-width: 240px;
      position: relative;
      display: flex;
      align-items: center;
    }
    .proj-search-input {
      width: 100%;
      padding: 10px 14px 10px 38px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: #ffffff;
      font-size: 13px;
      color: var(--tx);
      outline: none;
      transition: border-color .15s;
    }
    .proj-search-input:focus {
      border-color: var(--ac);
    }
    .proj-search-icon {
      position: absolute;
      left: 12px;
      color: var(--mu);
      font-size: 14px;
      pointer-events: none;
    }
    .proj-select-pill {
      padding: 9px 14px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: #ffffff;
      font-size: 13px;
      font-weight: 600;
      color: var(--tx);
      cursor: pointer;
      outline: none;
    }

    /* Project Hub Card */
    .proj-hub-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-top: 4px solid #10b981;
      border-radius: 14px;
      padding: 20px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.04);
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: transform .15s, box-shadow .15s;
    }
    .proj-hub-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(0,0,0,0.07);
    }
    .proj-key-pill {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .06em;
      padding: 3px 8px;
      border-radius: 6px;
      background: #f3f4f6;
      color: #374151;
      display: inline-block;
    }
    .proj-health-pill {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .04em;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.12);
      color: #059669;
      display: inline-block;
    }
    .proj-health-pill.at-risk {
      background: rgba(245, 158, 11, 0.14);
      color: #d97706;
    }
    .proj-health-pill.delayed {
      background: rgba(239, 68, 68, 0.14);
      color: #dc2626;
    }
    .proj-progress-bar-bg {
      width: 100%;
      height: 6px;
      border-radius: 999px;
      background: #f3f4f6;
      overflow: hidden;
      margin-top: 6px;
    }
    .proj-progress-bar-fill {
      height: 100%;
      border-radius: 999px;
      background: #7c3aed;
      transition: width .3s ease;
    }
    .proj-enter-ws-btn {
      color: #7c3aed;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: none;
      padding: 6px 0;
      transition: color .15s, transform .15s;
    }
    .proj-enter-ws-btn:hover {
      color: #6d28d9;
      transform: translateX(3px);
    }

    /* Workspace Detail Screen */
    .ws-topbar {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px 22px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }
    .ws-tabs-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 20px;
      overflow-x: auto;
      padding-bottom: 2px;
    }
    .ws-tab-btn {
      padding: 10px 18px;
      font-size: 13px;
      font-weight: 600;
      color: var(--mu);
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      transition: all .15s;
    }
    .ws-tab-btn:hover {
      color: var(--tx);
    }
    .ws-tab-btn.active {
      color: var(--ac);
      font-weight: 800;
      border-bottom-color: var(--ac);
    }

    /* Kanban 5-column layout */
    .ws-kanban-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(220px, 1fr));
      gap: 14px;
      align-items: start;
      overflow-x: auto;
      padding-bottom: 14px;
    }
    .ws-kanban-col {
      background: #f9fafb;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px;
      min-height: 480px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ws-kanban-col-hd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 6px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .06em;
      color: var(--mu);
    }
    .ws-issue-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: box-shadow .15s, border-color .15s;
    }
    .ws-issue-card:hover {
      box-shadow: 0 4px 10px rgba(0,0,0,0.06);
      border-color: #cbd5e1;
    }
    .ws-issue-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--tx);
      line-height: 1.4;
    }

    /* Team Allocations Chart */
    .alloc-chart-wrapper {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 20px;
    }
    .alloc-bar-container {
      display: flex;
      align-items: flex-end;
      justify-content: space-around;
      height: 220px;
      padding: 10px 10px 0 10px;
      border-bottom: 2px solid var(--border);
      gap: 12px;
    }
    .alloc-bar-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      height: 100%;
      justify-content: flex-end;
      gap: 6px;
    }
    .alloc-bar-pillar {
      width: 100%;
      max-width: 44px;
      background: #ea580c;
      border-radius: 4px 4px 0 0;
      transition: height .4s ease;
    }
    .alloc-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
    }
  </style>`;
  html = html.replace('</style>', css);
  console.log("Injected CSS styles successfully.");
}

// 2. Add default employees and project seeds before HynaDB definition
const seedDefinitions = `
    const DEFAULT_COMPANY_EMPLOYEES = [
      { id: "emp_vignesh", initials: "VV", name: "Vignesh V.L", designation: "Software Engineering", roleBadge: "Lead", department: "Engineering", email: "vigneshvelappan73051@gmail.com", joined: "2024-01-10", badge: "Lead", ctc: "₹12,00,000", monthly: "₹1,00,000", isPaid: 1, avatarBg: "#e0e7ff", avatarColor: "#4338ca", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_abishake", initials: "AM", name: "Abishake M", designation: "Intern", roleBadge: "Intern", department: "Engineering", email: "abishake@hynastudio.com", joined: "2024-06-01", badge: "Intern", ctc: "₹3,60,000", monthly: "₹30,000", isPaid: 1, avatarBg: "#fef3c7", avatarColor: "#d97706", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_deepshika", initials: "DR", name: "Deepshika Regi F G", designation: "Intern", roleBadge: "Intern", department: "Engineering", email: "deepshika@hynastudio.com", joined: "2024-06-01", badge: "Intern", ctc: "₹3,60,000", monthly: "₹30,000", isPaid: 1, avatarBg: "#fce7f3", avatarColor: "#be185d", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_algin", initials: "AJ", name: "Algin Jerfiya", designation: "Intern", roleBadge: "Intern", department: "Engineering", email: "algin@hynastudio.com", joined: "2024-06-01", badge: "Intern", ctc: "₹3,60,000", monthly: "₹30,000", isPaid: 1, avatarBg: "#dbeafe", avatarColor: "#1d4ed8", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_muneer", initials: "MU", name: "Muneer", designation: "Intern", roleBadge: "Intern", department: "Engineering", email: "muneer@hynastudio.com", joined: "2024-06-01", badge: "Intern", ctc: "₹3,60,000", monthly: "₹30,000", isPaid: 1, avatarBg: "#f3e8ff", avatarColor: "#7e22ce", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_dhanush", initials: "DM", name: "Dhanush M", designation: "Intern", roleBadge: "Intern", department: "Engineering", email: "dhanush@hynastudio.com", joined: "2024-06-01", badge: "Intern", ctc: "₹3,60,000", monthly: "₹30,000", isPaid: 1, avatarBg: "#ccfbf1", avatarColor: "#0f766e", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_francis", initials: "FS", name: "Francis Sahaya Kenilan", designation: "Engineer", roleBadge: "Engineer", department: "Engineering", email: "francis@hynastudio.com", joined: "2024-03-15", badge: "Engineer", ctc: "₹6,00,000", monthly: "₹50,000", isPaid: 1, avatarBg: "#e0f2fe", avatarColor: "#0369a1", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_sesh", initials: "SH", name: "Sesh Hari", designation: "Intern", roleBadge: "Intern", department: "Engineering", email: "sesh@hynastudio.com", joined: "2024-06-01", badge: "Intern", ctc: "₹3,60,000", monthly: "₹30,000", isPaid: 1, avatarBg: "#fef9c3", avatarColor: "#a16207", capacity: "40 hrs/wk", availability: "100%" },
      { id: "emp_kirutheka", initials: "KS", name: "Kirutheka Sri J V", designation: "Intern", roleBadge: "Intern", department: "Engineering", email: "kirutheka@hynastudio.com", joined: "2024-06-01", badge: "Intern", ctc: "₹3,60,000", monthly: "₹30,000", isPaid: 1, avatarBg: "#ffe4e6", avatarColor: "#be123c", capacity: "40 hrs/wk", availability: "100%" }
    ];

    const AGENTA_PROJECT_SEED = {
      id: "proj_agenta",
      key: "AGENTA",
      name: "Agentic AI & Automation",
      description: "Research AI agents and Intelligent automation.",
      start: "2026-11-27",
      deadline: "2026-12-12",
      amount: "₹15,00,000",
      status: "Active",
      health: "ON TRACK",
      priority: "High",
      lead_id: "emp_vignesh",
      lead_name: "Vignesh V.L (Software Engineering)",
      allocated_count: 9,
      milestones: [],
      risks: [],
      audit_trail: [
        { id: "at_1", user: "Vignesh V.L", action: "Created new issue on backlog: Real-World Applications & Future Trends", timestamp: "29/11/2026 19:48" },
        { id: "at_2", user: "Vignesh V.L", action: "Created new issue on backlog: AI Agent Security & Testing", timestamp: "29/11/2026 19:48" },
        { id: "at_3", user: "Vignesh V.L", action: "Created new issue on backlog: AI Tools & Function Calling", timestamp: "29/11/2026 19:48" },
        { id: "at_4", user: "Vignesh V.L", action: "Created new issue on backlog: Multi-Agent Systems", timestamp: "29/11/2026 19:48" },
        { id: "at_5", user: "Vignesh V.L", action: "Created new issue on backlog: AI Agent Frameworks", timestamp: "29/11/2026 19:48" },
        { id: "at_6", user: "Vignesh V.L", action: "Created new issue on backlog: Large Language Models (LLMs)", timestamp: "29/11/2026 19:48" },
        { id: "at_7", user: "Vignesh V.L", action: "Created new issue on backlog: Fundamentals of AI Agents", timestamp: "29/11/2026 19:48" },
        { id: "at_8", user: "Vignesh V.L", action: "Completed issue: Intelligent Workflow Automation", timestamp: "29/11/2026 19:45" },
        { id: "at_9", user: "Vignesh V.L", action: "Completed issue: Project Team Member Allocation & Onboarding", timestamp: "29/11/2026 19:42" }
      ],
      docs: "### Company OS: Agentic AI & Automation\\n\\nHigh-performance AI agent operating hub and execution pipeline.\\n\\n- Sprints: S1 Fundamental LLM Agents, S2 Tool Calling & Memory, S3 Autonomous Multi-Agent Swarms.\\n- Operating Lead: Vignesh V.L (Software Engineering)\\n- Team Allocation: 9 Engineers & Interns.\\n- Review Cadence: Daily standup, automated test gating, sprint reviews.",
      tasks: [
        { id: "AGENTA-101", summary: "Project Team Member Allocation & Onboarding", type: "Task", priority: "Medium", assignee: "Vignesh V.L", assigneeRole: "Lead", reviewer: "Francis Sahaya Kenilan", status: "Completed" },
        { id: "AGENTA-102", summary: "Intelligent Workflow Automation", type: "Task", priority: "Medium", assignee: "Francis Sahaya Kenilan", assigneeRole: "Engineer", reviewer: "Vignesh V.L (Software Engineering)", tester: "Abishake M (Intern)", status: "Completed" },
        { id: "AGENTA-103", summary: "Fundamentals of AI Agents", type: "Task", priority: "High", assignee: "Abishake M (Intern)", status: "To Do" },
        { id: "AGENTA-104", summary: "Large Language Models (LLMs)", type: "Task", priority: "High", assignee: "Algin Jerfiya (Intern)", status: "To Do" },
        { id: "AGENTA-105", summary: "AI Agent Frameworks", type: "Task", priority: "High", assignee: "Deepshika Regi F G (Intern)", status: "To Do" },
        { id: "AGENTA-106", summary: "Multi-Agent Systems", type: "Task", priority: "High", assignee: "Muneer (Intern)", status: "To Do" },
        { id: "AGENTA-107", summary: "AI Tools & Function Calling", type: "Task", priority: "Medium", assignee: "Dhanush M (Intern)", status: "To Do" },
        { id: "AGENTA-108", summary: "AI Agent Security & Testing", type: "Task", priority: "Medium", assignee: "Sesh Hari (Intern)", status: "To Do" },
        { id: "AGENTA-109", summary: "Real-World Applications & Future Trends", type: "Task", priority: "Medium", assignee: "Kirutheka Sri J V (Intern)", status: "To Do" }
      ]
    };
`;

if (!html.includes('const DEFAULT_COMPANY_EMPLOYEES')) {
  html = html.replace('const HynaDB = {', seedDefinitions + '\n    const HynaDB = {');
  console.log("Added DEFAULT_COMPANY_EMPLOYEES and AGENTA_PROJECT_SEED.");
}

// 3. Ensure HynaDB.load() seeds company data
if (!html.includes('this.seedDefaultCompanyData(parsed);')) {
  html = html.replace('return parsed;\n            }', 'this.seedDefaultCompanyData(parsed);\n              return parsed;\n            }');
  html = html.replace('this.save(emptyDb);\n        return emptyDb;', 'this.seedDefaultCompanyData(emptyDb);\n        this.save(emptyDb);\n        return emptyDb;');
  console.log("Hooked seedDefaultCompanyData into HynaDB.load().");
}

// 4. Add methods to HynaDB
const dbMethods = `
      seedDefaultCompanyData(db) {
        let changed = false;
        if (!Array.isArray(db.employees)) { db.employees = []; changed = true; }
        if (!Array.isArray(db.projects)) { db.projects = []; changed = true; }
        if (!Array.isArray(db.project_members)) { db.project_members = []; changed = true; }
        if (!Array.isArray(db.attendance)) { db.attendance = []; changed = true; }

        DEFAULT_COMPANY_EMPLOYEES.forEach(seedEmp => {
          const exists = db.employees.find(e => e.id === seedEmp.id || (e.email && e.email.toLowerCase() === seedEmp.email.toLowerCase()));
          if (!exists) {
            db.employees.push({ ...seedEmp });
            changed = true;
          }
        });

        let agenta = db.projects.find(p => p.id === "proj_agenta" || p.key === "AGENTA");
        if (!agenta) {
          agenta = JSON.parse(JSON.stringify(AGENTA_PROJECT_SEED));
          db.projects.push(agenta);
          changed = true;
        } else {
          if (!agenta.tasks || !agenta.tasks.length) {
            agenta.tasks = JSON.parse(JSON.stringify(AGENTA_PROJECT_SEED.tasks));
            changed = true;
          }
          if (!agenta.key) { agenta.key = "AGENTA"; changed = true; }
          if (!agenta.health) { agenta.health = "ON TRACK"; changed = true; }
          if (!agenta.lead_name) { agenta.lead_name = "Vignesh V.L (Software Engineering)"; changed = true; }
        }

        DEFAULT_COMPANY_EMPLOYEES.forEach(emp => {
          const isMember = db.project_members.some(pm => pm.project_id === agenta.id && (pm.employee_id === emp.id || pm.employee_email === emp.email));
          if (!isMember) {
            db.project_members.push({
              id: "pm_" + emp.id,
              project_id: agenta.id,
              employee_id: emp.id,
              employee_email: emp.email,
              role: emp.id === "emp_vignesh" ? "lead" : "member",
              assigned_by: "vigneshvelappan73051@gmail.com",
              assigned_at: new Date().toISOString()
            });
            changed = true;
          }
        });

        const todayStr = new Date().toISOString().slice(0, 10);
        const hasTodayAttendance = db.attendance.some(a => a.date === todayStr);
        if (!hasTodayAttendance) {
          const sampleArrivals = [
            { empId: "emp_abishake", email: "abishake@hynastudio.com", time: "08:42 AM", isLate: false },
            { empId: "emp_deepshika", email: "deepshika@hynastudio.com", time: "08:51 AM", isLate: false },
            { empId: "emp_algin", email: "algin@hynastudio.com", time: "08:48 AM", isLate: false },
            { empId: "emp_muneer", email: "muneer@hynastudio.com", time: "08:55 AM", isLate: false },
            { empId: "emp_dhanush", email: "dhanush@hynastudio.com", time: "08:58 AM", isLate: false },
            { empId: "emp_francis", email: "francis@hynastudio.com", time: "08:35 AM", isLate: false },
            { empId: "emp_sesh", email: "sesh@hynastudio.com", time: "09:18 AM", isLate: true }
          ];
          sampleArrivals.forEach(arr => {
            const emp = db.employees.find(e => e.id === arr.empId || e.email === arr.email);
            if (emp) {
              db.attendance.push({
                id: uid("att"),
                employee_id: emp.id,
                employee_name: emp.name,
                employee_email: emp.email,
                date: todayStr,
                time: arr.time,
                iso: todayStr + "T09:00:00.000Z",
                is_late: arr.isLate,
                status: "Present",
                verified: true
              });
              changed = true;
            }
          });
        }

        if (changed) {
          this.save(db);
        }
        return db;
      },

      updateProjectTaskStatus(projectId, taskId, newStatus, actor) {
        const db = this.load();
        const project = db.projects.find(p => p.id === projectId);
        if (!project) throw new Error("Project not found");
        project.tasks = project.tasks || [];
        const task = project.tasks.find(t => t.id === taskId);
        if (!task) throw new Error("Task not found");
        const oldStatus = task.status;
        task.status = newStatus;
        project.audit_trail = project.audit_trail || [];
        project.audit_trail.unshift({
          id: uid("at"),
          user: actor.name || "Team Member",
          action: "Moved task " + taskId + " from \\"" + oldStatus + "\\" to \\"" + newStatus + "\\"",
          timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        const completedCount = project.tasks.filter(t => t.status === "Completed").length;
        project.completed_tasks = completedCount;
        project.total_tasks = project.tasks.length;
        project.progress = project.tasks.length > 0 ? Math.round((completedCount / project.tasks.length) * 100) : 0;
        this.save(db);
        return { project, task };
      },

      createProjectTask(projectId, taskInput, actor) {
        const db = this.load();
        const project = db.projects.find(p => p.id === projectId);
        if (!project) throw new Error("Project not found");
        project.tasks = project.tasks || [];
        const key = project.key || "PROJ";
        const maxNum = project.tasks.reduce((max, t) => {
          const match = String(t.id).match(/\\d+/);
          return match ? Math.max(max, parseInt(match[0], 10)) : max;
        }, 100);
        const newId = key + "-" + (maxNum + 1);
        const newTask = {
          id: newId,
          summary: taskInput.summary,
          type: taskInput.type || "Task",
          priority: taskInput.priority || "Medium",
          assignee: taskInput.assignee || "Unassigned",
          assigneeRole: taskInput.assigneeRole || "Engineer",
          status: "To Do"
        };
        project.tasks.push(newTask);
        project.audit_trail = project.audit_trail || [];
        project.audit_trail.unshift({
          id: uid("at"),
          user: actor.name || "Lead",
          action: "Created new issue on backlog: " + taskInput.summary,
          timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        const completedCount = project.tasks.filter(t => t.status === "Completed").length;
        project.completed_tasks = completedCount;
        project.total_tasks = project.tasks.length;
        project.progress = project.tasks.length > 0 ? Math.round((completedCount / project.tasks.length) * 100) : 0;
        this.save(db);
        return newTask;
      },

      addProjectMilestone(projectId, milestoneInput, actor) {
        const db = this.load();
        const project = db.projects.find(p => p.id === projectId);
        if (!project) throw new Error("Project not found");
        project.milestones = project.milestones || [];
        const ms = {
          id: uid("ms"),
          title: milestoneInput.title,
          dueDate: milestoneInput.dueDate || new Date().toISOString().slice(0, 10),
          status: "Active"
        };
        project.milestones.push(ms);
        project.audit_trail = project.audit_trail || [];
        project.audit_trail.unshift({
          id: uid("at"),
          user: actor.name || "Lead",
          action: "Defined timeline milestone: " + milestoneInput.title,
          timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.save(db);
        return ms;
      },

      addProjectRisk(projectId, riskInput, actor) {
        const db = this.load();
        const project = db.projects.find(p => p.id === projectId);
        if (!project) throw new Error("Project not found");
        project.risks = project.risks || [];
        const risk = {
          id: uid("rk"),
          title: riskInput.title,
          impact: riskInput.impact || "Medium",
          likelihood: riskInput.likelihood || "Medium",
          status: "Logged"
        };
        project.risks.push(risk);
        project.audit_trail = project.audit_trail || [];
        project.audit_trail.unshift({
          id: uid("at"),
          user: actor.name || "Lead",
          action: "Logged impediment risk: " + riskInput.title + " (" + risk.impact + " impact)",
          timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.save(db);
        return risk;
      },

      saveProjectDocs(projectId, content, actor) {
        const db = this.load();
        const project = db.projects.find(p => p.id === projectId);
        if (!project) throw new Error("Project not found");
        project.docs = content;
        project.audit_trail = project.audit_trail || [];
        project.audit_trail.unshift({
          id: uid("at"),
          user: actor.name || "Lead",
          action: "Updated project documentation & sprint specs",
          timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.save(db);
        return project.docs;
      },
`;

if (!html.includes('seedDefaultCompanyData(db)')) {
  html = html.replace('save(db) {', dbMethods + '\n      save(db) {');
  console.log("Added HynaDB methods for workspace tasks and company data.");
}

fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
console.log("dashboard.html updated successfully with seed data and DB methods.");
