# Next Borno
## AI-Powered Universal Desktop Assistant

**Product Name:** Next Borno  
**Bangla Name:** নেক্সট বর্ণ  
**Company:** RedoNext Limited  
**Platforms:** macOS & Windows  
**Product Type:** AI-Powered Desktop Productivity Assistant  
**Tagline:** Your Voice. Your Words. Your AI.

---

# 1. Product Overview

Next Borno is an AI-powered universal desktop assistant designed to improve how people write, communicate, work, and interact with their computers.

It combines AI writing assistance, voice-to-text, contextual AI actions, intelligent form filling, personal productivity tools, and career assistance into one unified desktop application.

The application should work across different desktop environments and applications, allowing users to access AI capabilities without constantly switching between apps or browser tabs.

Next Borno aims to become an everyday AI productivity companion for developers, professionals, students, business owners, job seekers, and general computer users.

## Core Product Vision

Build a universal AI assistant that can:

- Understand what users say.
- Improve what users write.
- Understand selected text and application context.
- Help users complete repetitive tasks.
- Fill forms using approved personal information.
- Analyze job opportunities across multiple websites.
- Compare job requirements with resumes and professional profiles.
- Help users make better professional and career decisions.

## Core Modules

1. AI Writing Assistant
2. Universal Voice Input
3. Floating AI Toolbar
4. AI Chat Assistant
5. Smart Form Filling
6. Personal AI Profile
7. Universal AI Job Matcher
8. Resume & Career Assistant
9. Snippets & Quick Text
10. AI Provider & Model Management
11. Speech-to-Text Provider Management
12. History & Activity
13. Desktop Automation & Productivity

---

# 2. Target Platforms

Next Borno must support:

- macOS
- Windows

The application should provide a consistent experience across both operating systems while respecting platform-specific capabilities and limitations.

## Desktop Integration

- System tray integration on Windows.
- Menu bar integration on macOS.
- Global keyboard shortcuts.
- Floating assistant widget.
- Active application detection where permission allows.
- Clipboard integration with user permission.
- Accessibility API integration.
- Start on system startup.
- Native notifications.
- Application-level permission management.

---

# 3. AI Writing Assistant

The AI Writing Assistant helps users improve, rewrite, generate, and transform text in any supported desktop application.

## 3.1 Writing Actions

Users should be able to select text and perform the following actions:

- Improve Writing
- Fix Grammar
- Fix Spelling
- Rewrite
- Make Professional
- Make Friendly
- Make Formal
- Make Casual
- Make Concise
- Expand Text
- Summarize
- Simplify
- Explain
- Translate
- Change Tone
- Generate Reply
- Generate Email
- Generate Custom Text

## 3.2 Language Support

The application must support multilingual writing.

Priority languages:

- English
- Bengali
- Banglish
- Hindi
- Arabic
- Other languages supported by the selected AI model.

### Bengali & Banglish Features

- Banglish to Bengali conversion.
- Bengali to English translation.
- English to Bengali translation.
- Bengali grammar correction.
- Bengali sentence improvement.
- Banglish spelling correction.
- Natural Bengali rewriting.
- Mixed Bengali-English language detection.
- Preserve the original meaning and context.

Example:

Input:

`Ami kalke office a aste parbo na`

Output:

`আমি আগামীকাল অফিসে আসতে পারব না।`

Users should be able to choose whether the output should be Bengali, English, or Banglish.

## 3.3 Custom Writing Instructions

Users can create custom writing commands.

Examples:

- Rewrite like a professional developer.
- Make this message polite but direct.
- Write in simple Bengali.
- Make this suitable for a business email.
- Keep the message short.
- Use my preferred communication style.

Users can save and reuse their own instructions.

## 3.4 Writing Preferences

Allow users to configure:

- Preferred language.
- Default writing tone.
- Formality level.
- Response length.
- Grammar correction intensity.
- Whether to preserve emojis.
- Whether to preserve formatting.
- Whether to explain changes.

---

# 4. Universal Voice Input

Universal Voice Input allows users to dictate text into almost any application.

The user should be able to press a global shortcut, speak, and insert the transcribed text into the currently active application.

## 4.1 Voice Input Modes

- Push-to-Talk.
- Toggle Recording.
- Hold-to-Record.
- Continuous Dictation (optional).
- Quick Voice Command.

## 4.2 Voice Features

- Speech-to-text.
- Automatic punctuation.
- Sentence formatting.
- Grammar correction.
- Filler word removal.
- Repeated word removal.
- Speech cleanup.
- Language detection.
- Mixed-language transcription.
- Bengali speech recognition.
- English speech recognition.
- Banglish speech handling.
- Custom vocabulary.
- Technical terminology recognition.
- Name and brand recognition.

## 4.3 Voice Processing Modes

Users should be able to select:

**Raw Transcription**

Transcribe speech as accurately as possible without rewriting.

**Clean Transcription**

Remove unnecessary filler words and improve punctuation.

**AI-Enhanced Transcription**

Improve sentence structure while preserving the original meaning.

**Professional Transcription**

Convert spoken thoughts into professional written language.

## 4.4 Voice Insertion

After transcription:

1. Display the recognized text.
2. Allow users to review and edit it.
3. Provide an option to insert directly.
4. Insert into the active application where supported.
5. Provide clipboard fallback if direct insertion is unavailable.

## 4.5 Voice Indicators

- Recording indicator.
- Processing indicator.
- Transcription preview.
- Error and permission indicators.
- Clear microphone activity state.

The microphone must never silently record in the background.

---

# 5. Floating AI Toolbar

The Floating AI Toolbar provides quick AI actions when users select text in a supported application.

## 5.1 Toolbar Actions

- Improve
- Rewrite
- Grammar
- Translate
- Summarize
- Professional
- Friendly
- Shorten
- Expand
- Explain
- Custom Prompt

## 5.2 Toolbar Workflow

1. User selects text.
2. Floating toolbar appears when supported.
3. User selects an AI action.
4. Selected text is sent to the configured model.
5. AI generates an updated result.
6. User reviews the result.
7. User can replace the selected text, copy it, or insert it.

## 5.3 Context Menu

Users should be able to access common actions through a keyboard shortcut or context menu.

## 5.4 Application Compatibility

The toolbar should work with supported desktop applications, including:

- Browsers.
- Email applications.
- Messaging applications.
- Code editors.
- Office applications.
- Text editors.
- Other applications that expose compatible text-selection capabilities.

Some applications may restrict selection detection or text replacement. Clipboard-based fallback should be available.

---

# 6. AI Chat Assistant

Next Borno should include a dedicated AI chat interface.

## 6.1 Chat Features

- New conversation.
- Conversation history.
- Streaming responses.
- Markdown rendering.
- Code highlighting.
- Copy response.
- Regenerate response.
- Continue conversation.
- Attach supported files.
- Use selected text as context.
- Use clipboard content as context.
- Custom system instructions.
- Conversation search.

## 6.2 Context-Aware Chat

With explicit permission, users can provide context from:

- Active application.
- Selected text.
- Clipboard.
- Current browser page.
- Uploaded documents.
- Personal AI Profile.

The assistant must clearly indicate what context is being used.

## 6.3 Chat Organization

- Recent conversations.
- Pinned conversations.
- Archived conversations.
- Search conversations.
- Delete conversations.
- Rename conversations.

---

# 7. Smart Form Filling

Smart Form Filling helps users complete repetitive forms using information stored in their Personal AI Profile.

## 7.1 Supported Information

- Full name.
- Email address.
- Phone number.
- Address.
- Company.
- Job title.
- Professional summary.
- Education.
- Work experience.
- Skills.
- Portfolio URL.
- LinkedIn URL.
- Other user-defined information.

## 7.2 Workflow

1. User opens a supported form.
2. User activates Smart Form Filling.
3. Next Borno identifies available form fields.
4. The assistant maps fields to saved profile information.
5. User reviews the proposed values.
6. User approves the operation.
7. The application fills supported fields.

## 7.3 Important Requirements

- Never submit a form automatically.
- Always require explicit user approval before filling sensitive information.
- Allow field-by-field review.
- Allow users to edit proposed values.
- Never invent personal information.
- Do not store website passwords.
- Respect website access restrictions.

---

# 8. Personal AI Profile

Personal AI Profile stores user-approved information to improve AI responses and automate repetitive writing tasks.

## 8.1 Profile Information

### Personal Information

- Full name.
- Preferred name.
- Email.
- Phone number.
- Location.
- Personal website.
- LinkedIn profile.

### Professional Information

- Current designation.
- Professional summary.
- Company.
- Industry.
- Years of experience.
- Technical skills.
- Professional skills.
- Work experience.
- Education.
- Certifications.
- Projects.
- Portfolio.

### Communication Preferences

- Preferred language.
- Preferred tone.
- Writing style.
- Formality.
- Common phrases.
- Preferred greeting.
- Preferred sign-off.
- Custom AI instructions.

## 8.2 Profile Usage

The profile can be used for:

- Writing personalized emails.
- Generating professional replies.
- Filling forms.
- Creating cover letters.
- Analyzing job opportunities.
- Improving resumes.
- Preparing interview answers.
- Personalizing AI responses.

## 8.3 Privacy

- Users control every profile field.
- Sensitive fields can be excluded from AI context.
- Users can edit or delete their profile information.
- Profile data must not be shared with external services without user action and appropriate disclosure.

---

# 9. Universal AI Job Matcher

## 9.1 Overview

Universal AI Job Matcher is a major feature of Next Borno.

It allows users to browse job opportunities across different websites and instantly understand how well each job matches their resume, skills, experience, and professional background.

This feature must not be limited to LinkedIn.

It should work with multiple job portals, company career pages, recruitment platforms, and supported job listing websites.

### Supported Platforms

Initial platform targets:

- LinkedIn Jobs.
- BDJobs.
- Indeed.
- Glassdoor.
- Google Jobs.
- Wellfound.
- Remote OK.
- We Work Remotely.
- Company career websites.
- Other supported job portals.

Platform support must be implemented through a modular extraction architecture rather than hardcoding the entire system for one website.

Availability and extraction reliability may vary by website, browser, login state, page structure, and access restrictions.

## 9.2 Main Objective

When a user opens a job listing, Next Borno should be able to:

1. Identify the current job listing.
2. Extract the job description.
3. Identify required qualifications and skills.
4. Retrieve the user's selected resume or professional profile.
5. Compare the job requirements with the user's background.
6. Calculate a job compatibility score.
7. Explain matching strengths and missing requirements.
8. Recommend whether the user should apply.

## 9.3 Ways to Analyze a Job

Users should have multiple ways to provide a job description.

### Method 1: Current Browser Page

The user opens a job listing on a supported website and activates Next Borno.

The application extracts relevant information from the current page.

### Method 2: Global Shortcut

Users can activate the Job Matcher through a global keyboard shortcut.

The application attempts to retrieve the current job page or selected job description.

### Method 3: Floating Assistant

A floating Next Borno widget can appear on supported job pages.

Users can select:

`Analyze This Job`

### Method 4: Browser Integration

A browser extension or approved browser integration can provide structured access to the current webpage.

This may improve extraction reliability and reduce dependency on desktop accessibility APIs.

### Method 5: Selected Text

Users can select a job description and send it to Next Borno.

### Method 6: Copy and Paste

Users can manually paste the job description.

### Method 7: Job URL

Users can provide a public job listing URL.

The application can attempt to retrieve the page where permitted. If the page requires authentication or blocks access, users should be offered another extraction method.

### Method 8: Document Upload

Users can upload:

- Job description PDF.
- Job description DOCX.
- Text documents.
- Other supported formats.

## 9.4 Universal Job Extraction Engine

Build a generic extraction engine that can process job listings from different websites.

### Extraction Priority

1. JobPosting structured data / JSON-LD.
2. Website-specific extraction adapters.
3. Browser DOM extraction.
4. Browser extension extraction.
5. Selected text extraction.
6. Clipboard extraction.
7. Manual copy-paste.

### Extracted Job Information

- Job title.
- Company name.
- Company website.
- Job location.
- Employment type.
- Workplace type.
- Salary range.
- Experience requirements.
- Education requirements.
- Required skills.
- Preferred skills.
- Job responsibilities.
- Job description.
- Benefits.
- Application URL.
- Job posting date.
- Application deadline.
- Seniority level.
- Industry.
- Source website.

Missing information should remain marked as unavailable rather than being invented.

## 9.5 Platform Adapter Architecture

Each website should have a separate extraction adapter.

Suggested adapters:

- LinkedIn Adapter.
- BDJobs Adapter.
- Indeed Adapter.
- Glassdoor Adapter.
- Google Jobs Adapter.
- Generic Job Page Adapter.
- Company Career Page Adapter.

Each adapter should implement a common interface.

Example conceptual interface:

```typescript
interface JobSourceAdapter {
  id: string;
  name: string;

  canHandle(url: string): boolean;

  extractJob(
    context: BrowserPageContext
  ): Promise<ExtractedJob | null>;
}
```

The extraction engine should select the appropriate adapter based on the current page.

The matching engine must remain independent of individual website adapters.

This allows additional job websites to be supported without rewriting the core matching system.

## 9.6 Resume Management

Users should be able to upload and manage multiple resumes.

### Supported Formats

- PDF.
- DOCX.
- TXT.

### Resume Features

- Upload resume.
- Replace resume.
- Delete resume.
- Rename resume.
- Set default resume.
- Manage multiple resume versions.
- Extract resume information.
- Preview parsed resume.
- Edit extracted information.
- Compare multiple resumes.
- Associate a resume with a job application.

### Resume Parsing

Extract:

- Personal details.
- Professional summary.
- Work experience.
- Job titles.
- Employment dates.
- Technical skills.
- Soft skills.
- Education.
- Certifications.
- Projects.
- Achievements.
- Languages.
- Tools and technologies.

Users must be able to review and correct extracted information.

## 9.7 Job Matching Engine

The matching engine compares the extracted job requirements against the selected resume and professional profile.

### Matching Dimensions

1. Skills Match.
2. Experience Match.
3. Education Match.
4. Technical Requirements.
5. Responsibilities Match.
6. Seniority Match.
7. Industry Experience.
8. Location Compatibility.
9. Remote / Hybrid Compatibility.
10. Salary Compatibility, when salary preferences are available.

### Example Weighted Scoring Model

The initial scoring model may use configurable weights:

| Category | Suggested Weight |
|---|---:|
| Required Skills | 30% |
| Experience | 20% |
| Responsibilities | 15% |
| Technical Skills | 15% |
| Seniority | 10% |
| Education | 5% |
| Location / Work Type | 5% |

These weights should be configurable and may vary by job category.

The system must distinguish between:

- Required skills.
- Preferred skills.
- Optional qualifications.
- Critical requirements.

A missing mandatory qualification should be highlighted even if the overall score is high.

The score must be evidence-based and explainable. It should not be presented as a guarantee of interview or hiring success.

## 9.8 Job Match Results UI

After analysis, show a structured result.

### Overall Compatibility

Example:

**82% Match**

`Strong Match`

Display:

- Overall score.
- Match category.
- Confidence level.
- Short recommendation.
- Important missing requirements.

### Match Categories

| Score | Category |
|---|---|
| 90–100% | Excellent Match |
| 75–89% | Strong Match |
| 60–74% | Moderate Match |
| 40–59% | Low Match |
| 0–39% | Poor Match |

These thresholds are initial product defaults and should be configurable.

### Detailed Analysis

**Skills Match**

- Matched skills.
- Partially matched skills.
- Missing skills.
- Critical missing skills.

**Experience Match**

- Required years.
- User's relevant experience.
- Relevant job history.
- Experience gaps.

**Education Match**

- Required education.
- User's education.
- Relevant certifications.

**Responsibility Match**

- Matching responsibilities.
- Related experience.
- Missing experience areas.

**Work Arrangement**

- Remote.
- Hybrid.
- On-site.
- Location compatibility.

**Salary Analysis**

When available:

- Listed salary.
- User's expected salary.
- Salary compatibility.

### Recommendation

Provide a clear recommendation:

- Highly Recommended.
- Recommended.
- Apply with Improvements.
- Consider Carefully.
- Not Recommended.

Explain why the recommendation was made.

## 9.9 Evidence-Based Analysis

The matching engine should not rely only on an LLM-generated percentage.

Use a combination of:

1. Structured resume parsing.
2. Structured job requirement extraction.
3. Skill normalization.
4. Exact keyword matching.
5. Semantic similarity.
6. Weighted scoring.
7. LLM-generated explanations.

Each important match or gap should reference the actual job requirement and relevant resume evidence.

Example:

| Job Requirement | Resume Evidence | Result |
|---|---|---|
| React | 4 years of React experience | Matched |
| TypeScript | Listed in skills and projects | Matched |
| AWS | No relevant experience found | Missing |
| Team Leadership | Tech Lead experience | Matched |

The system must not fabricate experience, skills, certifications, or qualifications.

## 9.10 Job Match Actions

After analysis, users can:

- Save Job.
- Compare Job.
- Improve Resume.
- Generate Cover Letter.
- Prepare for Interview.
- Add Application Note.
- Mark as Applied.
- Dismiss Job.
- Re-analyze with Another Resume.
- Copy Match Report.

---

# 10. AI Resume Optimizer

The Resume Optimizer helps users improve their resumes for specific job opportunities.

## Features

- Resume grammar correction.
- Professional summary improvement.
- Experience description improvement.
- Skills section optimization.
- ATS keyword suggestions.
- Job-specific resume tailoring.
- Better achievement descriptions.
- Resume formatting suggestions.
- Missing keyword identification.
- Resume comparison.
- Multiple resume versions.

## Job-Specific Optimization

Users can select a saved job and ask Next Borno to optimize their resume for that position.

The system should:

1. Identify relevant job requirements.
2. Identify matching experience.
3. Highlight missing keywords.
4. Recommend improvements.
5. Rewrite relevant sections.
6. Show before-and-after changes.
7. Allow users to approve individual changes.

### Important Rule

Never invent or exaggerate a user's experience.

If a skill is missing, suggest how to address the gap rather than adding false qualifications.

---

# 11. AI Cover Letter Generator

Generate job-specific cover letters based on:

- Selected resume.
- Personal AI Profile.
- Job description.
- Company name.
- Job title.
- User instructions.

## Features

- Professional cover letter.
- Short cover letter.
- Formal cover letter.
- Personalized cover letter.
- Bengali cover letter.
- English cover letter.
- Custom tone.
- Editable output.
- Copy and export.

The generated letter must only use verified information from the user's profile and resume.

---

# 12. AI Interview Preparation

Prepare users for interviews based on the job description and their resume.

## Features

- Generate likely interview questions.
- Technical interview questions.
- Behavioral interview questions.
- HR interview questions.
- Role-specific questions.
- Company-specific preparation where reliable information is available.
- Suggested answers.
- Resume-based questions.
- Skill gap explanations.
- Mock interview mode.
- Answer feedback.
- Communication improvement suggestions.

The assistant should clearly distinguish factual company information from AI-generated preparation suggestions.

---

# 13. Saved Jobs & Job Comparison

## Saved Jobs

Users can save analyzed jobs for future reference.

Each saved job should include:

- Job title.
- Company.
- Source website.
- Job URL.
- Location.
- Salary.
- Match score.
- Analysis date.
- Selected resume.
- Job status.
- Personal notes.

## Job Comparison

Allow users to compare multiple jobs.

Comparison dimensions:

- Overall match.
- Salary.
- Required skills.
- Experience requirements.
- Location.
- Remote / hybrid availability.
- Seniority.
- Responsibilities.
- Benefits.
- Career growth considerations.
- Missing qualifications.

The system should help users understand which opportunity best fits their priorities, rather than automatically choosing for them.

---

# 14. Application Tracker

A centralized application tracker for managing job applications across multiple websites.

## Application Status

- Interested.
- Saved.
- Preparing Application.
- Applied.
- Assessment.
- Interview Scheduled.
- Interview Completed.
- Offer Received.
- Rejected.
- Withdrawn.

## Application Information

- Company.
- Job title.
- Job source.
- Application URL.
- Application date.
- Resume version.
- Cover letter.
- Match score.
- Interview dates.
- Notes.
- Follow-up date.
- Status history.

## Application Management

- Kanban view.
- List view.
- Search.
- Filters.
- Sort by date.
- Status updates.
- Personal notes.
- Interview reminders.
- Application statistics.

Application submission must remain under the user's control unless a separate, explicitly approved workflow is implemented.

---

# 15. Skill Gap Analysis

Provide a dedicated view of skills required by jobs the user is interested in.

## Features

- Identify frequently required skills.
- Identify missing skills.
- Identify partially matched skills.
- Compare skills across saved jobs.
- Group skills by category.
- Show skill demand across selected job listings.
- Suggest learning priorities.
- Generate a personalized learning roadmap.

Example categories:

- Frontend Development.
- Backend Development.
- Mobile Development.
- Database.
- Cloud & DevOps.
- Project Management.
- Communication.
- Leadership.

Learning suggestions should be based on identified job requirements and the user's current background.

---

# 16. Snippets & Quick Text

Users can save frequently used text and insert it anywhere.

## Features

- Create snippets.
- Edit snippets.
- Delete snippets.
- Categorize snippets.
- Assign keyboard shortcuts.
- Search snippets.
- Insert snippets into active applications.
- Dynamic placeholders.

Example:

Shortcut: `/email`

Output:

`Thank you for your email. I will review the details and get back to you shortly.`

Suggested categories:

- Email Replies.
- Business Messages.
- Development.
- Customer Support.
- Personal.
- Custom.

---

# 17. AI Provider Management

Next Borno should support multiple AI providers.

OpenRouter should be the primary model gateway, with direct provider integrations available where necessary.

## Supported Providers

- OpenRouter.
- OpenAI.
- Anthropic.
- Google Gemini.
- Groq.
- Custom OpenAI-compatible APIs.
- Other supported providers.

## Provider Features

- Add provider.
- Edit provider.
- Remove provider.
- API key management.
- Connection testing.
- Provider status.
- Model discovery.
- Model selection.
- Default provider.
- Default model.
- Provider-specific settings.
- Usage tracking.
- Request history.
- Error handling.
- Fallback provider.

## Model Management

Users should be able to configure different models for different tasks.

Example:

| Task | Model Configuration |
|---|---|
| AI Chat | User-selected model |
| Writing | Fast model |
| Complex Analysis | Reasoning-capable model |
| Job Matching | High-quality analysis model |
| Resume Parsing | Cost-efficient model |
| Translation | Language-optimized model |
| Voice Cleanup | Fast model |

The exact model list must come from the connected provider rather than being hardcoded.

## AI Configuration

- Temperature where supported.
- Maximum output tokens.
- Streaming.
- Custom system prompts.
- Request timeout.
- Retry policy.
- Fallback model.
- Context limits.

---

# 18. Speech-to-Text Provider Management

Speech recognition should be managed separately from LLM providers.

## Potential Providers

- OpenAI Whisper.
- Groq Whisper.
- Deepgram.
- AssemblyAI.
- Other supported speech recognition APIs.

## Features

- Add provider.
- Configure API key.
- Test connection.
- Select default provider.
- Configure language.
- Select transcription model.
- Configure transcription settings.
- Manage provider fallback.
- Display transcription errors.

The architecture should allow adding new providers without changing the core voice interface.

---

# 19. Clipboard-Aware Assistant

With explicit permission, Next Borno can provide AI actions based on clipboard content.

## Features

- Explain copied text.
- Rewrite copied text.
- Translate copied text.
- Summarize copied text.
- Convert copied text into a professional message.
- Extract information.
- Generate replies.
- Detect copied code and explain it.

Clipboard monitoring must be configurable and transparent.

The application should not silently upload clipboard content to an external AI service.

---

# 20. Application-Aware Context

Next Borno should be able to adapt its suggestions based on the active application, where the operating system permits access.

Examples:

**Email Application**

- Improve email.
- Generate replies.
- Rewrite subject lines.
- Summarize long emails.

**Messaging Application**

- Generate quick replies.
- Translate messages.
- Improve tone.
- Rewrite professionally.

**Code Editor**

- Explain code.
- Generate documentation.
- Improve comments.
- Explain errors.
- Refactor selected code.

**Browser**

- Summarize selected webpage content.
- Explain text.
- Analyze job listings.
- Improve form responses.

**Document Editor**

- Rewrite paragraphs.
- Summarize documents.
- Improve grammar.
- Translate content.

Context access must be permission-based and clearly visible.

---

# 21. Advanced AI Features

These features can be introduced after the core product is stable.

## 21.1 Screenshot Context

Users can capture or select a screenshot and ask AI to:

- Explain the screen.
- Extract text.
- Summarize information.
- Explain an error.
- Understand a user interface.
- Suggest next steps.

Screenshot capture must always be initiated or approved by the user.

## 21.2 Meeting Transcription

- Record approved audio input.
- Transcribe meetings.
- Generate meeting summaries.
- Extract action items.
- Identify decisions.
- Generate follow-up emails.
- Export meeting notes.

Recording should clearly indicate when it is active and comply with applicable consent requirements.

## 21.3 Local AI Models

Potential future support for local inference through compatible runtimes.

Benefits:

- Offline processing.
- Reduced external data sharing.
- Greater privacy control.
- Lower API costs for suitable workloads.

## 21.4 Workflow Automation

Future capabilities may include:

- Repetitive text automation.
- Multi-step AI workflows.
- Custom user-defined actions.
- Context-based suggestions.
- Approved desktop actions.

Any action that changes external data or submits information must require appropriate user authorization.

---

# 22. Desktop Application Navigation

The main application should have a clear sidebar-based navigation system.

## Suggested Navigation

### Overview

- Dashboard.
- Recent Activity.
- Usage Overview.
- Quick Actions.

### AI Workspace

- AI Assistant.
- AI Writing.
- Voice Input.
- Floating Toolbar Settings.
- Chat History.

### Career Assistant

- My Resumes.
- Job Matcher.
- Saved Jobs.
- Job Comparison.
- Resume Optimizer.
- Cover Letter Generator.
- Interview Preparation.
- Skill Gap Analysis.
- Application Tracker.

### Personalization

- Personal AI Profile.
- Writing Preferences.
- Snippets.
- Custom Dictionary.
- Custom Instructions.

### AI Configuration

- AI Providers.
- Model Management.
- Speech Providers.
- Usage & Costs.

### System

- Keyboard Shortcuts.
- Permissions.
- History.
- Notifications.
- Settings.
- About.

Navigation can be adjusted during UI design, but the major modules should remain accessible.

---

# 23. User Experience & Design Guidelines

Next Borno should have a modern, minimal, professional desktop interface.

## Design Principles

- Clean and uncluttered.
- Easy navigation.
- Consistent spacing.
- Clear typography.
- Fast interactions.
- Minimal modal usage.
- Keyboard-first workflow.
- Accessible color contrast.
- Responsive layouts.
- Native desktop behavior.

## Theme Support

- Light mode.
- Dark mode.
- System theme.
- Configurable accent color.

## Main UI Components

- Sidebar navigation.
- Header.
- Dashboard cards.
- Floating assistant widget.
- AI response panel.
- Text editor.
- Provider cards.
- Model selector.
- Voice recording controls.
- Job match score panel.
- Resume preview.
- Job comparison table.
- Application tracker.
- Settings panels.

## Interaction Guidelines

- Show loading states.
- Show clear error messages.
- Provide retry actions.
- Allow cancellation where possible.
- Preserve user input after recoverable errors.
- Avoid unexpected text replacement.
- Preview generated content before insertion.

---

# 24. Technical Architecture

The existing OpenTypeless repository should be audited before implementation.

The goal is to reuse its working functionality where appropriate and build Next Borno as a branded, maintainable product.

Do not rewrite the entire codebase without a technical reason.

## 24.1 Suggested Technology Stack

### Desktop Framework

- Tauri 2.

### Frontend

- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Lucide Icons.

### Desktop Backend

- Rust.
- Tauri commands.
- Native OS integrations.

### Local Database

- SQLite.

### AI Integration

- OpenRouter API.
- Direct provider APIs.
- OpenAI-compatible API support.

### Voice

- Configurable speech-to-text providers.
- Native microphone access through approved permissions.

### Browser Integration

- Browser extension where appropriate.
- Browser messaging protocol.
- Website-specific extraction adapters.
- Generic page extraction.

### Document Processing

- PDF parsing.
- DOCX parsing.
- Text extraction.
- Resume parsing pipeline.

The final stack should be determined after auditing the existing repository and its dependencies.

---

# 25. Proposed Application Architecture

Use modular architecture with clear separation between UI, platform integrations, AI services, and business logic.

Suggested high-level structure:

```text
next-borno/
│
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── assistant/
│   │   ├── writing/
│   │   ├── voice/
│   │   ├── career/
│   │   │   ├── resumes/
│   │   │   ├── job-matcher/
│   │   │   ├── saved-jobs/
│   │   │   ├── job-comparison/
│   │   │   ├── resume-optimizer/
│   │   │   ├── cover-letters/
│   │   │   ├── interview-prep/
│   │   │   ├── skill-gap/
│   │   │   └── applications/
│   │   ├── profile/
│   │   ├── snippets/
│   │   ├── providers/
│   │   ├── history/
│   │   └── settings/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── assistant/
│   │   ├── voice/
│   │   ├── writing/
│   │   └── career/
│   │
│   ├── services/
│   │   ├── ai/
│   │   ├── speech/
│   │   ├── writing/
│   │   ├── career/
│   │   ├── browser/
│   │   ├── documents/
│   │   └── storage/
│   │
│   ├── adapters/
│   │   └── job-sources/
│   │       ├── linkedin/
│   │       ├── bdjobs/
│   │       ├── indeed/
│   │       ├── glassdoor/
│   │       ├── google-jobs/
│   │       ├── generic/
│   │       └── index.ts
│   │
│   ├── hooks/
│   ├── stores/
│   ├── types/
│   ├── utils/
│   └── styles/
│
├── src-tauri/
│   ├── src/
│   ├── capabilities/
│   └── tauri.conf.json
│
├── browser-extension/
│   ├── src/
│   ├── manifest.json
│   └── README.md
│
├── docs/
│   ├── PRODUCT_OVERVIEW.md
│   ├── FEATURES.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── AI_PROVIDERS.md
│   ├── VOICE_SYSTEM.md
│   ├── JOB_MATCHER.md
│   ├── JOB_SOURCE_ADAPTERS.md
│   ├── RESUME_SYSTEM.md
│   ├── UI_GUIDELINES.md
│   ├── SECURITY.md
│   ├── PRIVACY.md
│   ├── ROADMAP.md
│   └── DEVELOPMENT_GUIDELINES.md
│
└── README.md
```

This is a suggested structure. Adjust it to the existing repository rather than forcing an unnecessary restructuring.

---

# 26. Job Matcher Technical Architecture

The Job Matcher should be an independent domain module.

## Core Services

### Job Extraction Service

Responsible for:

- Detecting job pages.
- Selecting the correct adapter.
- Extracting structured job information.
- Normalizing job data.
- Validating extracted fields.
- Returning extraction confidence.

### Resume Parsing Service

Responsible for:

- Reading uploaded documents.
- Extracting resume text.
- Identifying sections.
- Extracting skills and experience.
- Normalizing professional information.
- Allowing manual corrections.

### Job Matching Service

Responsible for:

- Comparing resume and job requirements.
- Matching skills.
- Evaluating experience.
- Calculating compatibility.
- Identifying gaps.
- Producing structured results.

### AI Explanation Service

Responsible for:

- Explaining match results.
- Generating recommendations.
- Suggesting resume improvements.
- Generating cover letters.
- Preparing interview questions.

### Application Tracking Service

Responsible for:

- Saving jobs.
- Updating statuses.
- Managing notes.
- Tracking application history.
- Scheduling follow-ups.

## Data Flow

```text
Job Website
    |
    v
Browser Integration / Desktop Context
    |
    v
Job Extraction Engine
    |
    v
Platform Adapter
    |
    v
Normalized Job Data
    |
    +----------------------+
    |                      |
    v                      v
Resume Parser         Personal Profile
    |                      |
    +----------+-----------+
               |
               v
        Job Matching Engine
               |
               v
        Compatibility Score
               |
               v
       AI Explanation Layer
               |
               v
        Match Result UI
               |
       +-------+--------+
       |       |        |
       v       v        v
     Save    Optimize  Apply Prep
```

---

# 27. Database Design

Use a local-first database architecture for desktop functionality.

SQLite is the suggested default for the initial release.

All tables should have appropriate primary keys, timestamps, indexes, and foreign keys.

The exact schema should be finalized after the repository audit.

## Suggested Tables

### User Profile

`user_profile`

- id
- full_name
- preferred_name
- email
- phone
- location
- professional_summary
- current_designation
- company
- linkedin_url
- portfolio_url
- created_at
- updated_at

### Profile Skills

`profile_skills`

- id
- profile_id
- skill_name
- category
- proficiency
- years_of_experience
- created_at

### Resumes

`resumes`

- id
- title
- file_path
- file_type
- extracted_text
- parsed_data
- is_default
- created_at
- updated_at

### Resume Versions

`resume_versions`

- id
- resume_id
- version_name
- file_path
- parsed_data
- created_at

### AI Providers

`ai_providers`

- id
- provider_name
- provider_type
- base_url
- is_enabled
- configuration
- created_at
- updated_at

API keys must not be stored as ordinary plaintext database fields. Use the operating system's secure credential storage.

### AI Models

`ai_models`

- id
- provider_id
- model_identifier
- display_name
- capabilities
- is_enabled
- created_at

### AI Task Configuration

`ai_task_config`

- id
- task_name
- provider_id
- model_id
- configuration
- updated_at

### Speech Providers

`speech_providers`

- id
- provider_name
- configuration
- is_enabled
- created_at

### Conversations

`conversations`

- id
- title
- created_at
- updated_at

### Messages

`messages`

- id
- conversation_id
- role
- content
- metadata
- created_at

### Snippets

`snippets`

- id
- title
- content
- category
- shortcut
- created_at
- updated_at

### Saved Jobs

`saved_jobs`

- id
- job_title
- company_name
- source_website
- job_url
- location
- employment_type
- workplace_type
- salary_information
- job_description
- extracted_data
- created_at
- updated_at

### Job Matches

`job_matches`

- id
- saved_job_id
- resume_id
- overall_score
- score_breakdown
- matched_skills
- missing_skills
- analysis
- recommendation
- confidence
- created_at

### Applications

`applications`

- id
- saved_job_id
- resume_id
- status
- applied_at
- follow_up_at
- notes
- created_at
- updated_at

### Application History

`application_history`

- id
- application_id
- previous_status
- new_status
- note
- created_at

### Custom Instructions

`custom_instructions`

- id
- title
- instruction
- category
- created_at
- updated_at

### User Preferences

`user_preferences`

- id
- preference_key
- preference_value
- updated_at

### Activity History

`activity_history`

- id
- activity_type
- description
- metadata
- created_at

## Database Requirements

- Use database migrations.
- Enforce referential integrity.
- Add indexes for frequently searched fields.
- Validate stored JSON structures.
- Avoid unnecessary duplication.
- Define retention policies.
- Support export and deletion.
- Store file paths and metadata safely.
- Never store API keys in plaintext.

---

# 28. Security & Privacy

Security and privacy must be core product requirements.

## API Key Security

- Use macOS Keychain.
- Use Windows Credential Manager.
- Never expose API keys in frontend logs.
- Never commit API keys to source control.
- Provide key replacement and deletion.
- Mask secrets in the interface.

## Personal Data

- Store profile data locally by default.
- Allow users to delete their data.
- Allow users to export their data.
- Avoid collecting unnecessary information.
- Explain when data is sent to external AI providers.
- Provide controls for disabling context sharing.

## Browser Privacy

- Do not store website login credentials.
- Do not bypass CAPTCHA.
- Do not bypass authentication restrictions.
- Do not circumvent anti-bot mechanisms.
- Respect website terms and access restrictions.
- Extract only information required for the requested operation.
- Avoid collecting unrelated page content.

## AI Data Handling

Before sending content to an external AI provider:

- Identify the data being sent.
- Use only the required context.
- Respect provider configuration.
- Provide clear privacy settings.
- Allow users to disable external AI processing where possible.

## Sensitive Actions

Require explicit confirmation before:

- Submitting forms.
- Sending messages.
- Applying for jobs.
- Uploading documents.
- Changing external account data.
- Performing irreversible actions.

---

# 29. Performance & Reliability

The application should be lightweight and responsive.

## Requirements

- Fast application startup.
- Low idle CPU usage.
- Controlled memory usage.
- Background processing where appropriate.
- Streaming AI responses.
- Request cancellation.
- Retry handling.
- Graceful API failures.
- Offline access to locally stored information.
- Local caching where appropriate.

## Reliability

- Preserve unsent content.
- Recover from interrupted requests.
- Show actionable errors.
- Prevent duplicate operations.
- Handle provider rate limits.
- Support fallback providers.
- Validate extracted job information.
- Display extraction failures instead of fabricated results.

---

# 30. Development Roadmap

Implementation should be divided into manageable phases.

## Phase 1 — Repository Audit & Foundation

- Audit OpenTypeless repository.
- Review existing features.
- Review existing architecture.
- Review dependency licenses.
- Identify reusable components.
- Confirm macOS and Windows compatibility.
- Establish Next Borno branding.
- Define application architecture.
- Define database migrations.
- Establish design system.

## Phase 2 — AI Foundation

- AI provider management.
- OpenRouter integration.
- Direct provider support.
- Model discovery.
- Model selection.
- API key management.
- Streaming responses.
- AI chat.
- Error handling.
- Usage tracking.

## Phase 3 — AI Writing

- Writing assistant.
- Grammar correction.
- Rewrite.
- Translation.
- Bengali and Banglish support.
- Custom prompts.
- Writing preferences.
- Floating toolbar.

## Phase 4 — Universal Voice

- Microphone integration.
- Global shortcuts.
- Push-to-talk.
- Speech provider management.
- Transcription.
- Punctuation.
- Text cleanup.
- Bengali and English voice support.
- Active application text insertion.

## Phase 5 — Personalization

- Personal AI Profile.
- Custom instructions.
- Snippets.
- Dictionary.
- Clipboard integration.
- User preferences.

## Phase 6 — Universal Job Matcher

- Resume upload.
- Resume parsing.
- Resume management.
- Generic job extraction.
- LinkedIn adapter.
- BDJobs adapter.
- Generic job page adapter.
- Job matching engine.
- Match score.
- Skill gap analysis.
- Job match result UI.

## Phase 7 — Career Assistant

- Indeed adapter.
- Glassdoor adapter.
- Additional job source adapters.
- Saved jobs.
- Job comparison.
- Resume optimizer.
- Cover letter generator.
- Interview preparation.
- Application tracker.

## Phase 8 — Smart Form Filling

- Form field detection.
- Profile mapping.
- Field review.
- Approved autofill.
- Browser integration improvements.

## Phase 9 — Advanced Features

- Screenshot context.
- Meeting transcription.
- Local AI models.
- Advanced desktop automation.
- Workflow builder.

## Phase 10 — Commercial Release

- macOS packaging.
- Windows packaging.
- Installer and updater.
- Application signing.
- Performance optimization.
- Security review.
- Documentation.
- Release testing.
- Commercial licensing and distribution preparation.

---

# 31. MVP Scope

The first release should focus on the most valuable and reliable capabilities.

## Must Have

- macOS and Windows desktop application.
- AI provider management.
- OpenRouter integration.
- Model management.
- AI chat.
- AI writing assistant.
- Universal voice input.
- Global keyboard shortcuts.
- Floating AI toolbar.
- Bengali and English support.
- Banglish conversion.
- Personal AI Profile.
- Snippets.
- Secure API key storage.
- Light and dark themes.

## Career Assistant MVP

- Resume upload.
- Resume parsing.
- Multiple resume support.
- Generic job description extraction.
- LinkedIn job analysis.
- BDJobs job analysis.
- Job URL input where accessible.
- Selected text and copy-paste fallback.
- Job match score.
- Skill gap analysis.
- Detailed match explanation.
- Save analyzed jobs.

## Post-MVP

- Additional job source adapters.
- Job comparison.
- Resume optimization.
- Cover letter generation.
- Interview preparation.
- Application tracker.
- Smart form filling.
- Meeting transcription.
- Local AI models.
- Advanced automation.

---

# 32. Testing Strategy

## Desktop Testing

- macOS compatibility.
- Windows compatibility.
- Startup behavior.
- System tray and menu bar.
- Global shortcuts.
- Microphone permissions.
- Accessibility permissions.
- Clipboard behavior.
- Text insertion.
- Application shutdown and recovery.

## AI Testing

- Provider connection.
- Model discovery.
- Streaming.
- API failures.
- Rate limits.
- Model fallback.
- Bengali output quality.
- Banglish conversion.
- Context handling.
- Response consistency.

## Job Matcher Testing

Test with supported job pages and representative sample data from:

- LinkedIn.
- BDJobs.
- Indeed.
- Glassdoor.
- Generic company career pages.

Validate:

- Correct job title.
- Correct company.
- Correct description.
- Correct skill extraction.
- Correct resume parsing.
- Accurate score calculations.
- Evidence-based explanations.
- Handling of missing information.
- Manual fallback.
- Restricted or inaccessible pages.

Do not claim a platform is fully supported until it passes repeatable compatibility tests.

## Security Testing

- API key storage.
- Local database security.
- File access.
- Clipboard permission.
- Browser permissions.
- Sensitive data handling.
- Logging and telemetry.
- External data transmission.
- Form submission safeguards.

---

# 33. Product Success Metrics

Measure product quality using practical metrics.

## Desktop Assistant

- Daily active users.
- Voice input usage.
- Writing action usage.
- Average AI response time.
- Successful text insertion rate.
- Provider connection success rate.
- User retention.

## Career Assistant

- Successful resume parsing rate.
- Successful job extraction rate.
- Job analysis completion rate.
- Supported website extraction reliability.
- Saved jobs per user.
- Resume optimization usage.
- Application tracking usage.
- User satisfaction with match explanations.

Avoid using the job match score itself as a measure of hiring success. It is a decision-support estimate, not an outcome guarantee.

---

# 34. Product Positioning

Next Borno combines several productivity categories into one desktop assistant.

Product inspiration and competitive references:

- Wispr Flow — Voice input.
- Grammarly — Writing assistance.
- Raycast — Desktop productivity.
- Superwhisper — Voice workflows.
- OpenRouter — AI model access.
- AI career platforms — Resume and job matching.

These are product references, not dependencies or assets to copy.

## Core Differentiators

1. Universal AI writing across desktop applications.
2. Bengali, English, and Banglish-first experience.
3. Flexible AI provider and model selection.
4. Universal voice input.
5. Context-aware floating AI assistant.
6. Smart form filling.
7. Cross-platform job matching.
8. Resume-based career assistance.
9. Local-first personal profile and data management.
10. One unified desktop productivity experience.

---

# 35. Final Product Definition

Next Borno is a universal AI-powered desktop productivity and career assistant that helps people write better, communicate faster, automate repetitive tasks, and make smarter professional decisions.

It combines voice input, AI writing, contextual assistance, intelligent form filling, personal AI memory, and a universal job matching engine into one desktop application.

Its career assistant must work across multiple job websites, including LinkedIn, BDJobs, Indeed, Glassdoor, company career pages, and other supported platforms.

The product should be modular, privacy-conscious, extensible, and reliable, with macOS and Windows as its primary platforms.

**Next Borno — Your Voice. Your Words. Your AI.**

**Product by RedoNext Limited.**