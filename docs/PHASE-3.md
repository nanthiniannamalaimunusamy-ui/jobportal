# Phase 3

Completed:

- Candidate job search with filtering and pagination
- Saved jobs/bookmarks
- Job applications and withdrawal flow
- Resume upload, primary resume selection, and deletion
- Candidate notifications and read tracking
- Employer profile lookup from candidate view
- Candidate dashboard metrics and recent jobs
- Candidate-facing client routes and navigation

Notes:

- Resume uploads are stored locally under the repository-level `uploads/` directory.
- Candidate workflows now use dedicated `/api/candidate/*` endpoints rather than the generic admin CRUD routes.
