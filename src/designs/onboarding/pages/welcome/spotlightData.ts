// Static, author-written mockup markup for the Welcome spotlight (no user input).
export type SpotlightIcon = "User" | "FileText" | "Puzzle" | "BriefcaseBusiness" | "AiIcon" | "MessagesSquare" | "Mail" | "TrendingUp";
export type SpotlightFeature = { id: string; phase: string; title: string; headline: string; description: string; benefits: string[]; icon: SpotlightIcon; mock: string };

export const spotlightFeatures: SpotlightFeature[] = [
  {
    "id": "my-profile",
    "phase": "Build",
    "title": "My Profile",
    "headline": "One profile powers everything",
    "description": "Import your resume or fill it in once. ResKit reuses it across resumes, applications and AI help.",
    "benefits": [
      "Import a resume — AI extracts the details",
      "Multiple career profiles, one per target role",
      "Share a public profile with visibility controls"
    ],
    "icon": "User",
    "mock": "<div class=\"m\" style=\"width:400px\"><div class=\"row\" style=\"gap:18px\"><div class=\"ring\" style=\"--p:86\"><span>86%</span></div><div style=\"flex:1\"><b style=\"font:600 17px var(--font-heading)\">Aarav Mehta</b><div style=\"font-size:12.5px;color:var(--text-muted);margin:3px 0 10px\">Senior Product Designer · Bengaluru</div><div class=\"wrap\"><span class=\"chip\">Figma</span><span class=\"chip\">Design Systems</span><span class=\"chip\">Research</span><span class=\"chip b\">+9</span></div></div></div><div style=\"margin-top:16px;padding-top:14px;border-top:1px solid var(--divider)\"><h6>Profile sections</h6><div class=\"wrap\"><span class=\"chip\">Experience ✓</span><span class=\"chip\">Education ✓</span><span class=\"chip\">Skills ✓</span><span class=\"chip w\">Certifications · add</span></div></div></div>\n <div class=\"m float\" style=\"right:0;bottom:14px;padding:11px 14px;display:flex;gap:9px;align-items:center\"><span class=\"ai-dot\">AI</span><span style=\"font:500 12.5px/17px var(--font-body);max-width:170px\">Imported 4 roles from your resume</span></div>"
  },
  {
    "id": "resume-builder",
    "phase": "Build",
    "title": "Resume Builder",
    "headline": "Job-ready resumes in minutes",
    "description": "Pick a template, edit with live preview and let AI tailor it to each job — never inventing experience.",
    "benefits": [
      "ATS-friendly templates with live preview",
      "AI rewrites, keywords and cover letters",
      "Versions for every role you target"
    ],
    "icon": "FileText",
    "mock": "<div class=\"m\" style=\"width:270px;padding:20px;transform:rotate(-2deg)\"><div style=\"font:600 17px var(--font-heading)\">Aarav Mehta</div><div style=\"font-size:11px;color:var(--text-muted)\">Product Designer</div><div style=\"height:2px;background:var(--primary);margin:10px 0 6px\"></div><h6 style=\"margin-top:12px\">Experience</h6><div class=\"ln\" style=\"width:90%\"></div><div class=\"ln\" style=\"width:100%\"></div><div class=\"ln\" style=\"width:70%\"></div><h6 style=\"margin-top:14px\">Skills</h6><div class=\"wrap\"><span class=\"chip\">Figma</span><span class=\"chip\">Systems</span></div><div class=\"ln\" style=\"margin-top:14px;width:85%\"></div><div class=\"ln\" style=\"width:60%\"></div></div>\n <div class=\"m float\" style=\"right:-8px;top:18px;width:196px\"><h6>Match for “Sr Designer, Acme”</h6><div class=\"row\"><b style=\"font:600 30px var(--font-heading);color:var(--primary)\">92%</b><span class=\"chip\">ATS ready</span></div><div class=\"bar2\" style=\"margin:8px 0\"><i style=\"width:92%\"></i></div><div class=\"wrap\"><span class=\"chip\">+ prototyping</span><span class=\"chip b\">+ B2B</span></div></div>"
  },
  {
    "id": "browser-extension",
    "phase": "Apply",
    "title": "Browser Extension",
    "headline": "Analyse any job while you browse",
    "description": "On LinkedIn, Naukri, Indeed and more, ResKit reads the posting and shows how well you fit.",
    "benefits": [
      "One-click job extraction & skill-gap check",
      "Tailored resume and autofill for applications",
      "Everything syncs to your tracker"
    ],
    "icon": "Puzzle",
    "mock": "<div class=\"m\" style=\"width:410px;padding:0;overflow:hidden\"><div style=\"padding:10px 14px;background:var(--surface-muted);display:flex;gap:6px;align-items:center\"><i style=\"width:9px;height:9px;border-radius:50%;background:#e7a7ab\"></i><i style=\"width:9px;height:9px;border-radius:50%;background:var(--warning-200)\"></i><i style=\"width:9px;height:9px;border-radius:50%;background:var(--success-200)\"></i><span style=\"margin-left:10px;font:500 11px var(--font-body);color:var(--text-muted)\">linkedin.com/jobs/…</span></div><div style=\"padding:18px\"><b style=\"font:600 16px var(--font-heading)\">Senior Product Designer</b><div style=\"font-size:12px;color:var(--text-muted);margin:2px 0 12px\">Acme Labs · Bengaluru · Hybrid</div><div class=\"ln\" style=\"width:95%\"></div><div class=\"ln\" style=\"width:80%\"></div><div class=\"ln\" style=\"width:88%\"></div></div></div>\n <div class=\"m float\" style=\"right:-8px;top:14px;width:190px;border-color:var(--primary-200)\"><div class=\"row\" style=\"margin-bottom:8px\"><span class=\"ai-dot\">R</span><b style=\"font:600 13px var(--font-heading)\">ResKit</b></div><div class=\"row\"><b style=\"font:600 28px var(--font-heading);color:var(--primary)\">86%</b><span style=\"font-size:11.5px;color:var(--text-muted)\">match</span></div><div class=\"wrap\" style=\"margin:8px 0\"><span class=\"chip\">React ✓</span><span class=\"chip w\">GraphQL gap</span></div><div class=\"chip\" style=\"background:var(--primary);color:#fff;border-color:var(--primary);padding:7px 12px\">Tailor resume</div></div>"
  },
  {
    "id": "applications",
    "phase": "Apply",
    "title": "Applications",
    "headline": "Every application, at a glance",
    "description": "Follow each job from saved to offer, with notes, contacts, resumes and reminders in one place.",
    "benefits": [
      "Pipeline from Saved to Offer received",
      "Follow-up reminders and status history",
      "Job-specific prep and AI chats"
    ],
    "icon": "BriefcaseBusiness",
    "mock": "<div style=\"display:flex;gap:10px;width:100%;justify-content:center;align-items:flex-start\"><div style=\"width:84px;background:var(--surface-muted);border-radius:12px;padding:10px 8px;margin-top:0px\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:8px\"><b style=\"font:600 11.5px var(--font-heading);color:var(--text-secondary)\">Saved</b><span class=\"chip b\" style=\"padding:1px 7px\">12</span></div><div class=\"m\" style=\"padding:9px;margin-bottom:6px;border-radius:10px;box-shadow:none\"><div class=\"ln\" style=\"width:80%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:55%;margin:0\"></div></div><div class=\"m\" style=\"padding:9px;border-radius:10px;box-shadow:none;opacity:1\"><div class=\"ln\" style=\"width:70%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:45%;margin:0\"></div></div></div><div style=\"width:84px;background:var(--surface-muted);border-radius:12px;padding:10px 8px;margin-top:22px\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:8px\"><b style=\"font:600 11.5px var(--font-heading);color:var(--text-secondary)\">Applied</b><span class=\"chip \" style=\"padding:1px 7px\">24</span></div><div class=\"m\" style=\"padding:9px;margin-bottom:6px;border-radius:10px;box-shadow:none\"><div class=\"ln\" style=\"width:80%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:55%;margin:0\"></div></div><div class=\"m\" style=\"padding:9px;border-radius:10px;box-shadow:none;opacity:1\"><div class=\"ln\" style=\"width:70%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:45%;margin:0\"></div></div></div><div style=\"width:84px;background:var(--surface-muted);border-radius:12px;padding:10px 8px;margin-top:0px\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:8px\"><b style=\"font:600 11.5px var(--font-heading);color:var(--text-secondary)\">Shortlisted</b><span class=\"chip w\" style=\"padding:1px 7px\">6</span></div><div class=\"m\" style=\"padding:9px;margin-bottom:6px;border-radius:10px;box-shadow:none\"><div class=\"ln\" style=\"width:80%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:55%;margin:0\"></div></div><div class=\"m\" style=\"padding:9px;border-radius:10px;box-shadow:none;opacity:1\"><div class=\"ln\" style=\"width:70%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:45%;margin:0\"></div></div></div><div style=\"width:84px;background:var(--surface-muted);border-radius:12px;padding:10px 8px;margin-top:22px\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:8px\"><b style=\"font:600 11.5px var(--font-heading);color:var(--text-secondary)\">Interviewing</b><span class=\"chip v\" style=\"padding:1px 7px\">3</span></div><div class=\"m\" style=\"padding:9px;margin-bottom:6px;border-radius:10px;box-shadow:none\"><div class=\"ln\" style=\"width:80%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:55%;margin:0\"></div></div><div class=\"m\" style=\"padding:9px;border-radius:10px;box-shadow:none;opacity:0.5\"><div class=\"ln\" style=\"width:70%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:45%;margin:0\"></div></div></div><div style=\"width:84px;background:var(--surface-muted);border-radius:12px;padding:10px 8px;margin-top:0px\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:8px\"><b style=\"font:600 11.5px var(--font-heading);color:var(--text-secondary)\">Offer</b><span class=\"chip t\" style=\"padding:1px 7px\">1</span></div><div class=\"m\" style=\"padding:9px;margin-bottom:6px;border-radius:10px;box-shadow:none\"><div class=\"ln\" style=\"width:80%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:55%;margin:0\"></div></div><div class=\"m\" style=\"padding:9px;border-radius:10px;box-shadow:none;opacity:0.5\"><div class=\"ln\" style=\"width:70%;margin:0 0 6px\"></div><div class=\"ln\" style=\"width:45%;margin:0\"></div></div></div></div>"
  },
  {
    "id": "ask-ai",
    "phase": "Prepare",
    "title": "Ask AI",
    "headline": "An assistant that knows your story",
    "description": "Ask about concepts, jobs or interviews. Pick the context — profile, a job, a resume — and get tailored answers.",
    "benefits": [
      "Context-aware: profile, job, company, resume",
      "Explain concepts, code and documents",
      "Full chat history, one thread per topic"
    ],
    "icon": "AiIcon",
    "mock": "<div class=\"m\" style=\"width:380px;display:grid;gap:10px\"><div class=\"wrap\"><span class=\"chip\">Profile</span><span class=\"chip b\">Job: Acme · Sr Designer</span><span class=\"chip\" style=\"opacity:.55\">+ context</span></div><div class=\"bub u\">How should I explain my design-systems work in the interview?</div><div class=\"row\" style=\"align-items:flex-start\"><span class=\"ai-dot\">AI</span><div class=\"bub a\">Lead with impact: you cut UI inconsistencies by 60% across 3 products. Then walk through <b>one</b> decision and its trade-offs…</div></div><div class=\"row\" style=\"background:var(--surface-input);padding:9px 12px;border-radius:10px;color:var(--text-muted);font-size:12.5px\">Ask a follow-up…<span style=\"margin-left:auto\" class=\"ai-dot\">↑</span></div></div>"
  },
  {
    "id": "interview-practice",
    "phase": "Prepare",
    "title": "Interview Practice",
    "headline": "Practise the right questions",
    "description": "Role-based assessments adapt to your level, score every answer and show exactly where to improve.",
    "benefits": [
      "MCQ, written, coding, behavioural & voice",
      "Skill-wise scores and explanations",
      "A personalised prep plan, not just more questions"
    ],
    "icon": "MessagesSquare",
    "mock": "<div class=\"m\" style=\"width:410px\"><div class=\"wrap\" style=\"margin-bottom:14px\"><span class=\"chip\">MCQ</span><span class=\"chip b\">Written</span><span class=\"chip v\">Coding</span><span class=\"chip w\">Behavioural</span><span class=\"chip t\">Voice</span></div><h6>Skill-wise score</h6><div style=\"display:grid;grid-template-columns:110px 1fr 34px;gap:10px;align-items:center;margin:9px 0;font:500 12.5px var(--font-body)\"><span>System design</span><div class=\"bar2\"><i style=\"width:78%\"></i></div><b style=\"font-family:var(--font-heading)\">78</b></div><div style=\"display:grid;grid-template-columns:110px 1fr 34px;gap:10px;align-items:center;margin:9px 0;font:500 12.5px var(--font-body)\"><span>Prototyping</span><div class=\"bar2\"><i style=\"width:91%\"></i></div><b style=\"font-family:var(--font-heading)\">91</b></div><div style=\"display:grid;grid-template-columns:110px 1fr 34px;gap:10px;align-items:center;margin:9px 0;font:500 12.5px var(--font-body)\"><span>Communication</span><div class=\"bar2\"><i style=\"width:64%\"></i></div><b style=\"font-family:var(--font-heading)\">64</b></div><div style=\"display:grid;grid-template-columns:110px 1fr 34px;gap:10px;align-items:center;margin:9px 0;font:500 12.5px var(--font-body)\"><span>Research</span><div class=\"bar2\"><i style=\"width:72%\"></i></div><b style=\"font-family:var(--font-heading)\">72</b></div><div class=\"chip w\" style=\"margin-top:6px\">Focus next: Communication</div></div>"
  },
  {
    "id": "mail-calendar",
    "phase": "Prepare",
    "title": "Mail & Calendar",
    "headline": "Never miss a recruiter reply",
    "description": "Connect Gmail and Calendar. ResKit sorts job mail, updates statuses and reminds you before interviews.",
    "benefits": [
      "Job emails matched to applications",
      "Status updates — you confirm uncertain ones",
      "Interview reminders with prep links"
    ],
    "icon": "Mail",
    "mock": "<div class=\"m\" style=\"width:410px;display:grid;gap:9px\"><div class=\"row\" style=\"padding:9px 11px;border-radius:10px;background:var(--surface-muted)\"><span class=\"ai-dot\" style=\"background:var(--info)\">A</span><div style=\"flex:1;font:500 12.5px/17px var(--font-body)\"><b>Acme Labs</b><br><span style=\"color:var(--text-muted)\">We’d like to schedule your interview…</span></div><span class=\"chip v\">Interview</span></div><div class=\"row\" style=\"padding:9px 11px;border-radius:10px;background:var(--surface-muted)\"><span class=\"ai-dot\" style=\"background:var(--teal-100)\">N</span><div style=\"flex:1;font:500 12.5px/17px var(--font-body)\"><b>Nimbus</b><br><span style=\"color:var(--text-muted)\">Thank you for applying…</span></div><span class=\"chip\">Applied</span></div><div style=\"border-top:1px solid var(--divider);padding-top:10px\"><h6>Tomorrow · 11:00</h6><div class=\"row\" style=\"padding:10px 12px;border-radius:10px;background:var(--success-300);border-left:4px solid var(--success)\"><div style=\"flex:1;font:600 13px/18px var(--font-heading)\">Design interview · Acme Labs<br><span style=\"font:500 11.5px var(--font-body);color:var(--text-muted)\">Prep checklist ready</span></div><span class=\"chip\">Prepare</span></div></div></div>"
  },
  {
    "id": "career-opportunities",
    "phase": "Advance",
    "title": "Career Opportunities",
    "headline": "See where your career can go",
    "description": "Explore roles and paths that fit your background, find skill gaps and follow a learning roadmap.",
    "benefits": [
      "Role suggestions and alternative paths",
      "Skill-gap analysis against target roles",
      "Roadmaps with progress tracking"
    ],
    "icon": "TrendingUp",
    "mock": "<div class=\"m\" style=\"width:410px\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:12px\"><div><h6 style=\"margin:0\">Target role</h6><b style=\"font:600 16px var(--font-heading)\">Design Lead</b></div><span class=\"chip\">78% ready</span></div><div style=\"display:grid;gap:0\"><div style=\"display:grid;grid-template-columns:22px 1fr;gap:12px\"><div style=\"display:flex;flex-direction:column;align-items:center\"><i style=\"width:14px;height:14px;border-radius:50%;margin-top:4px;background:var(--success);border:2.5px solid var(--success)\"></i><i style=\"flex:1;width:2px;background:var(--border-default)\"></i></div><div style=\"padding:0 0 14px\"><div class=\"row\" style=\"justify-content:space-between;font:600 13px var(--font-heading)\"><span>Design systems</span><span class=\"chip \">Strong</span></div><div class=\"bar2\" style=\"margin-top:7px\"><i style=\"width:100%\"></i></div></div></div><div style=\"display:grid;grid-template-columns:22px 1fr;gap:12px\"><div style=\"display:flex;flex-direction:column;align-items:center\"><i style=\"width:14px;height:14px;border-radius:50%;margin-top:4px;background:#fff;border:2.5px solid var(--warning)\"></i><i style=\"flex:1;width:2px;background:var(--border-default)\"></i></div><div style=\"padding:0 0 14px\"><div class=\"row\" style=\"justify-content:space-between;font:600 13px var(--font-heading)\"><span>Team leadership</span><span class=\"chip w\">Learning</span></div><div class=\"bar2\" style=\"margin-top:7px\"><i style=\"width:55.00000000000001%\"></i></div></div></div><div style=\"display:grid;grid-template-columns:22px 1fr;gap:12px\"><div style=\"display:flex;flex-direction:column;align-items:center\"><i style=\"width:14px;height:14px;border-radius:50%;margin-top:4px;background:#fff;border:2.5px solid var(--error)\"></i></div><div style=\"padding:0 0 14px\"><div class=\"row\" style=\"justify-content:space-between;font:600 13px var(--font-heading)\"><span>Product strategy</span><span class=\"chip r\">Gap</span></div><div class=\"bar2\" style=\"margin-top:7px\"><i style=\"width:20%\"></i></div></div></div></div></div>"
  }
];
