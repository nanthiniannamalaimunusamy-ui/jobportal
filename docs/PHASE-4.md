# Phase 4: Employer Workflows

## Overview
Phase 4 implements employer-facing features for job management, applicant tracking, and interview scheduling. Employers can create and publish jobs, review applications, update candidate status, and schedule interviews. All employer operations are available through `/api/employer/*` endpoints following the same pattern as Phase 3 candidate workflows.

## Key Features

### Job Management
- **Create jobs**: Employers can create job postings with full details (title, description, employment type, remote type, skills, location, salary range)
- **Publish/Close jobs**: Draft jobs can be published, and published jobs can be closed to stop accepting applications
- **List jobs**: View all jobs with filtering by status and search functionality
- **Update jobs**: Edit job details
- **Delete jobs**: Remove jobs without any applications

### Application Tracking
- **List applications**: View all applications across all jobs with filtering by status
- **Get application details**: View full candidate information, resume, cover letter, and application history
- **Update application status**: Change status through pipeline: applied → under_review → (shortlisted|rejected|interview) → (accepted|rejected|offered)
- **Status history tracking**: All status changes are recorded with employer notes and timestamp
- **Auto-notifications**: Candidates receive notifications when their application status changes

### Interview Management
- **Schedule interviews**: Create interviews for shortlisted candidates with scheduled date/time, mode (online/onsite/phone), and meeting details
- **List interviews**: View all scheduled interviews with filtering by status
- **Reschedule interviews**: Update interview timing or details
- **Cancel interviews**: Mark interviews as cancelled (candidate is notified)
- **Auto-notifications**: Candidates receive notifications for interview scheduling/rescheduling/cancellation

### Dashboard Overview
- **Quick metrics**: View count of jobs (total/draft/published), applications, interviews, notifications, and companies
- **Recent applications**: Display 5 most recent applications for quick review

### Notifications
- **List notifications**: View all system notifications in reverse chronological order
- **Mark as read**: Track which notifications have been reviewed

## Backend Architecture

### Service Layer (employerService.js)
12+ methods handling all employer business logic:
- `getOverview()`: Dashboard metrics
- `listJobs()`: Paginated job listing with filtering and search
- `createJob()`: Create new job (auto-creates company if needed)
- `updateJob()`: Edit job details
- `publishJob()`: Change status to published
- `closeJob()`: Change status to closed
- `deleteJob()`: Remove job (only if no applications)
- `listApplications()`: Paginated applications with filtering
- `getApplication()`: Single application with full details
- `updateApplicationStatus()`: Update status with history and notifications
- `listInterviews()`: Paginated interviews with filtering
- `scheduleInterview()`: Create interview and update application status
- `rescheduleInterview()`: Update interview details
- `cancelInterview()`: Cancel interview and notify candidate
- `listNotifications()`: Get employer notifications
- `markNotificationRead()`: Mark notification as read

### API Routes (employerRoutes.js)
All routes require `requireAuth` + `allowRoles('employer', 'admin')` middleware.

**Jobs:**
- `GET /employer/jobs` - List jobs with optional status/search filters
- `POST /employer/jobs` - Create job
- `PUT /employer/jobs/:jobId` - Update job
- `PATCH /employer/jobs/:jobId/publish` - Publish job
- `PATCH /employer/jobs/:jobId/close` - Close job
- `DELETE /employer/jobs/:jobId` - Delete job

**Applications:**
- `GET /employer/applications` - List applications with filtering
- `GET /employer/applications/:applicationId` - Get application details
- `PATCH /employer/applications/:applicationId/status` - Update status

**Interviews:**
- `GET /employer/interviews` - List interviews
- `POST /employer/interviews` - Schedule interview
- `PATCH /employer/interviews/:interviewId` - Reschedule interview
- `PATCH /employer/interviews/:interviewId/cancel` - Cancel interview

**Notifications:**
- `GET /employer/notifications` - List notifications
- `PATCH /employer/notifications/:notificationId/read` - Mark read

### Data Population
Comprehensive populate chains to avoid N+1 queries:
- Jobs: company (with owner), employer, category, skills
- Applications: job, candidate, resume, company, employer
- Interviews: job, application, candidate, company, employer
- Notifications: actor user details

## Frontend Architecture

### API Client (client/src/api/employer.js)
18 methods wrapping HTTP calls to `/api/employer/*` endpoints:
- Job operations: overview, jobs(), createJob(), updateJob(), publishJob(), closeJob(), deleteJob()
- Application operations: applications(), getApplication(), updateApplicationStatus()
- Interview operations: interviews(), scheduleInterview(), rescheduleInterview(), cancelInterview()
- Notification operations: notifications(), markNotificationRead()

### Employer Pages
All pages use React Query for state management and are lazy-loaded.

**EmployerJobsPage.jsx:**
- Filter jobs by status (all/draft/published/closed)
- Display job cards with title, type, location, views, and applicant count
- Action buttons for publish/close/delete based on status
- Uses employerApi.jobs(), publishJob(), closeJob(), deleteJob()

**EmployerApplicationsPage.jsx:**
- Filter applications by status
- Display applicant cards with candidate name, job title, cover letter excerpt
- Action buttons: Shortlist, Reject, Interview
- Uses employerApi.applications(), updateApplicationStatus()

**EmployerInterviewsPage.jsx:**
- List all scheduled interviews in chronological order
- Display candidate name, job title, scheduled date/time, mode, meeting link
- Cancel button for upcoming interviews
- Uses employerApi.interviews(), cancelInterview()

**EmployerNotificationsPage.jsx:**
- Display notifications with "New" badge for unread
- Mark as read functionality
- Reverse chronological order
- Uses employerApi.notifications(), markNotificationRead()

### Dashboard Navigation
DashboardLayout now shows context-aware navigation:
- **Candidate navigation**: Dashboard, Jobs, Saved Jobs, Applications, Resumes, Notifications, Profile
- **Employer navigation**: Dashboard, Jobs, Applications, Interviews, Notifications, Profile
- Selection based on `user.role` from AuthContext

## Data Relationships

### Application Workflow
```
created (applied) 
  ↓
under_review
  ↓
shortlisted (can proceed to interview or rejection)
  ├→ rejected
  └→ interview
       ↓
    (accepted|offered|rejected)
```

### Interview States
- `scheduled`: Created and awaiting execution
- `rescheduled`: Updated after initial scheduling
- `completed`: Interview has taken place (can be set externally)
- `cancelled`: Interview was cancelled

## Validation & Testing

### Server Validation
- Express validator middleware for all POST/PATCH requests
- ObjectId validation for route parameters
- Role-based access control: employers can only view/modify their own jobs/applications/interviews

### Frontend Components
- React Hook Form integration (ready for forms in future updates)
- React Query for data caching and synchronization
- Error handling via toast notifications
- Loading states handled by React Query

### Build Status
- Backend: `npm run lint --workspace server` ✓ passes (no errors)
- Frontend: `npm run build --workspace client` ✓ passes (31 JS chunks + CSS optimized)

## Integration Points

### Authentication
- All employer routes require valid JWT in Authorization header
- Role verification ensures only employers can access `/api/employer/*` routes

### Notifications System
- Automatic notification creation on application status changes
- Automatic notification creation on interview scheduling/rescheduling/cancellation
- Notifications include actor reference, type, message, and metadata for linking

### File Storage
- Resume files already stored via Phase 3's upload middleware
- Applications reference stored resumes for candidate review

## Next Steps for Phase 5
- Create job posting wizard UI (multi-step form for detailed job creation)
- Build applicant pipeline board (kanban-style status management)
- Add interview scheduling calendar view
- Implement bulk application status updates
- Add employer messaging/communication with candidates
- Create job analytics dashboard (views, applications over time, time-to-hire metrics)
- Add saved candidate profiles for future job matches
