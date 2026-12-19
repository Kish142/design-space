# ResKit – Product Vision & Overall Scope

Source of truth for the product website and design work. Provided by KISH on 2026-12-19. The release prioritization, supporting systems and success metrics are recommendations; the core module scope is based on the team's discussions.

## 1. Product overview

**ResKit is an AI-powered career management and job search platform** that helps professionals build better resumes, apply for relevant jobs, manage applications, prepare for interviews and advance their careers. Instead of separate tools for resumes, AI help, application tracking, interview prep and career guidance, ResKit brings the whole job search journey into one connected workspace.

- **Product:** ResKit
- **AI assistant:** Jobzzi (working name)
- **Target market:** India initially, future global expansion
- **Platform:** Web application and browser extension
- **Business model:** Subscription-based SaaS

## 2. Product vision

A personal AI career companion that understands each user's background, skills, experience, aspirations and job opportunities, and continuously helps them reach their goals. Not limited to resumes; supports the whole professional journey.

**Build. Apply. Prepare. Advance.**

## 3. Problems we solve

| User problem | ResKit's solution |
| --- | --- |
| Using the same resume for every application | Job-specific AI resume tailoring |
| Spending time manually modifying resumes | Automated resume customization |
| Not understanding job requirements | AI-powered job analysis |
| Not knowing whether they are suitable for a job | Skill matching and gap analysis |
| Repeatedly entering information on job portals | Browser extension and form autofill |
| Losing track of applied jobs | Centralized application management |
| Missing recruiter emails and updates | Intelligent email classification and status tracking |
| Forgetting upcoming interviews | Calendar integration and preparation reminders |
| Not knowing what to prepare | Personalized interview preparation |
| Not understanding weaknesses | AI assessments and performance analytics |
| Paying for multiple career-related tools | Unified career management platform |
| Uncertainty about future career direction | AI-powered career recommendations and roadmaps |

## 4. Product ecosystem

ResKit – AI-powered career workspace

- **My Profile** – career information & preferences
- **Dashboard** – career activity & overview
- **Resume Builder** – create, improve & tailor resumes
- **Applications** – track & manage opportunities
- **Ask AI** – context-aware AI assistance
- **Interview Practice** – assess, prepare & improve
- **Mail & Calendar** – recruiter communication & events
- **Career Opportunities** – career paths & skill development
- **ResKit Browser Extension** – job extraction · job analysis · resume tailoring · application tracking
- **Jobzzi – AI Intelligence Layer** – connects career information, job requirements and user activity across all modules

## 5. Modules and scope

### 5.1 Onboarding & My Profile
Goal: a centralized source of the user's professional information used across the app.
Scope: onboarding; import resume or enter manually; personal info; professional summary; work experience; skills and proficiency; education; projects; certifications; achievements; custom career information; career preferences; target job roles; multiple career profiles; publicly shareable professional profile with visibility controls.
AI: extract structured info from uploaded resumes; generate summaries; improve experience descriptions; identify relevant skills; recommend missing info; understand the user's background.
My Profile is the foundation and central source of career context for every other module.

### 5.2 Dashboard
Goal: one overview of job search activity, progress and upcoming actions.
Scope: application statistics; recent applications; status overview; saved jobs; upcoming interviews; pending follow-ups; resume activity; interview prep progress; recent activity; notifications; recommended actions.
AI: personalized recommendations; progress insights; flag applications needing follow-up; recommend prep for upcoming interviews; suggest next actions.
Helps users understand what is happening and what to do next.

### 5.3 Resume Builder
Goal: professional, customizable, job-ready resumes without design or writing skills.
Scope: multiple formats and templates; create from career profile or from scratch; resume management; career information editor; real-time preview; custom sections; section ordering; typography and layout customization; duplication; save and download; ATS-friendly formatting; version management.
AI: generate content; enhance experience descriptions; rephrase and summarize; recommend keywords; review quality; identify missing info; optimize for specific job requirements; generate cover letters.
**AI must not fabricate skills, qualifications, achievements or professional experience.**

### 5.4 Applications
Goal: organize, monitor and manage the whole application lifecycle.
Scope: applied jobs; saved jobs and wishlist; company and job info; job description; source; date; associated tailored resume; cover letter; recruiter contacts; notes; status history; follow-up reminders; search and filters; job-specific interview prep; job-specific AI conversations.
Lifecycle: Saved → Applied → Shortlisted → Interviewing → Offer Received; also Rejected, Withdrawn, Needs confirmation.
AI: analyze job descriptions; assess suitability; recommend follow-ups; generate recruiter messages; suggest job-specific prep; detect status changes through connected services when available.

### 5.5 Preparation – Ask
Goal: a personalized conversational AI assistant for learning, career development and interview prep.
Scope: AI conversations; chat history; conversation management; context selection; follow-ups; markdown and structured responses; code explanations; document-based discussions.
Context options: career profile; professional experience; specific skills; job description; applied job; company; resume; interview preparation; general questions.
AI: explain technical and non-technical concepts; answer general and career questions; interview guidance; explain with examples; suggest learning strategies; analyze documents; personalized recommendations.
General-purpose, with deeper career intelligence when context is available.

### 5.6 Preparation – Practice
Goal: improve interview readiness through personalized assessments, realistic practice, intelligent feedback and continuous analysis.
Practice types: multiple-choice (conceptual understanding); written answers (knowledge and explanation); coding challenges (programming and problem solving); scenario-based (practical understanding); behavioural (professional communication); voice interviews (simulate verbal interviews); video interviews (realistic interview experience).
Scope: AI-generated assessments; skill-, experience-, role- and job-based practice; difficulty selection; assessment history; performance analytics; skill-wise scores; notes; answer explanations; improvement recommendations; coding editor and test cases.
AI: dynamic question generation; difficulty adapts to performance; evaluate written answers; explain right and wrong answers; identify knowledge gaps; recommend improvement areas; personalized prep plans; coding feedback; simulate interview conversations.
The aim is to practise the right questions and fix weaknesses systematically, not just provide more questions.

### 5.7 Mail & Calendar
Goal: reduce manual application management by integrating recruiter communications and interview schedules.
Mail: connect Gmail (other providers possible); sync; classify job-related vs unrelated; associate emails with applications; identify new opportunities; detect shortlisted, rejected and offer emails; read and respond; AI drafts; notify on important mail.
Calendar: sync; upcoming interviews; reminders; event management; job-specific prep reminders; interview info.
AI: classification; summarization; status detection; recruiter communication analysis; interview info extraction; personalized replies.
Sending emails and uncertain status changes require user confirmation.

### 5.8 Career Opportunities
Goal: help professionals understand potential career paths and build the skills for their goals.
Scope: personalized career recommendations; suitable role suggestions; alternative paths; role exploration; required skill analysis; skill gap identification; personalized learning roadmaps; career assessments; learning progress tracking; career transition guidance.
AI: analyze background; recommend paths; identify transferable skills; compare skills to target roles; generate roadmaps; create assessments; evaluate learning progress.
Extends ResKit into long-term professional development.

### 5.9 ResKit Browser Extension
Goal: bring ResKit into the user's existing job search workflow.
Platforms: LinkedIn, Naukri, Indeed, Foundit, Instahyre, Wellfound, direct company career sites (expanding progressively).
Scope: detect job pages; extract job details, company info, required skills and qualifications; analyze job descriptions; show suitability insights; generate tailored resumes and cover letters; validate resume before download; generate appropriate resume filenames; assist with uploads where technically supported; autofill; save to wishlist; capture submission status; sync with web app; manual JD selection when auto-extraction fails.
AI: JD analysis; resume-to-job matching; skill gap analysis; resume tailoring; cover letters; job-specific recommendations.
Tracking distinguishes confirmed submissions from those needing manual confirmation. Portal restrictions and site changes must be considered.

## 6. How AI powers ResKit

AI is a shared intelligence layer, not an isolated chatbot.

| AI capability | Used in |
| --- | --- |
| Information extraction | Onboarding, Extension, Mail |
| Content generation | Resume, Cover Letter, Email |
| Semantic matching | Job Analysis, Career Opportunities |
| Content improvement | Profile, Resume, Ask |
| Personalized conversation | Ask |
| Question generation | Practice, Career Assessments |
| Answer evaluation | Interview Preparation |
| Classification | Mail, Application Tracking |
| Recommendation | Dashboard, Career Opportunities |
| Adaptive learning | Interview Preparation |
| Summarization | Resume, Mail, Ask |

Context inputs: career profile; skills & experience; job descriptions; application history; assessment results; career preferences. Layer: context retrieval · analysis · generation · evaluation. Outputs: tailored resumes; job insights; interview questions; career recommendations; personalized feedback; intelligent assistance.
Each AI request receives only the context necessary for the task, subject to user permissions. Different models may be used by task complexity, accuracy, speed and cost.

## 7. End-to-end user journey

1. **Join ResKit** – register, complete onboarding, create a career profile.
2. **Build a resume** – create a base resume from existing career information.
3. **Discover a job** – browse job portals or company career sites.
4. **Analyze the opportunity** – the extension extracts job info and gives personalized insights.
5. **Tailor the application** – generate a customized resume and cover letter.
6. **Apply for the job** – use the tailored documents and application assistance.
7. **Track the application** – manage status, contacts and follow-ups.
8. **Prepare for the interview** – assessments specific to company, role and requirements.
9. **Improve performance** – review AI feedback, find weaknesses, practise.
10. **Advance the career** – explore new opportunities and build skills for future roles.

## 8. Roadmap (recommended)

**V1 – Core job search platform:** authentication and accounts; onboarding and My Profile; Dashboard; Resume Builder; Browser Extension; AI job analysis and resume tailoring; cover letter generation; application tracking; Ask AI; MCQ and written interview practice; basic performance analytics; subscription and usage management.

**V2 – Intelligent automation and preparation:** mail and calendar integration; automated application status updates; advanced autofill; coding practice environment; advanced prep analytics; adaptive assessments; voice mock interviews; Career Opportunities; personalized career roadmaps.

**Future – Comprehensive career intelligence:** video mock interviews; advanced AI career coaching; deeper career performance analytics; additional job portal integrations; global expansion; advanced job recommendations.

## 9. Essential supporting systems

Authentication and authorization; subscription and payments; AI usage limits and cost monitoring; notification management; document storage; privacy and consent management; data export and account deletion; AI response validation; error handling and retries; analytics and monitoring; admin dashboard; user feedback and support; database backup and recovery.

## 10. Target audience

Primary: fresh graduates; early-career professionals; experienced professionals; active job seekers; software engineers and IT professionals; professionals seeking a career switch.
Secondary: students preparing for placements; professionals returning to work; passive job seekers; professionals seeking promotion and advancement.

## 11. Unique selling proposition

The strongest differentiator is **connected, context-aware career intelligence**: resume building, applications and interview prep are connected rather than independent.

| Traditional approach | ResKit approach |
| --- | --- |
| One generic resume | Personalized resume for every job |
| Manual job application tracking | Centralized, intelligent tracking |
| Generic interview question banks | Personalized AI assessments |
| AI without career context | Context-aware career assistant |
| Static interview preparation | Adaptive practice based on performance |
| Multiple disconnected tools | Unified career workspace |
| Focused only on getting a job | Continuous career advancement |

## 12. Success metrics

Time saved per application; tailored resumes generated successfully; resume quality and accuracy; application tracking accuracy; application-to-interview conversion; interview prep engagement; assessment improvement; retention; free-to-paid conversion; AI operational cost per active user.

## 13. Final positioning

**Category:** AI-powered career management and job search platform.
**Mission:** Simplify the job search journey and empower professionals to achieve better career outcomes through personalized AI assistance.
**Pillars:** **Build** (create and personalize resumes) · **Apply** (simplify and manage applications) · **Prepare** (knowledge, skills and interview confidence) · **Advance** (discover and pursue better opportunities).

ResKit is not just an AI resume builder. It is an end-to-end career workspace that helps users from discovering their next opportunity to preparing for it and advancing their careers.
