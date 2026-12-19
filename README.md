# CyberShield

Cybersecurity incident management platform | CMP2600 - Modern Technologies | American International College

## Project Overview

CyberShield provides cybersecurity students, entry-level analysts, and small security teams with a centralized environment for reporting, classifying, tracking, and investigating simulated cybersecurity incidents. It demonstrates secure application development, cloud infrastructure, automated testing, DevSecOps, and Agile project management.

**Final implementation status (December 18, 2026):** Core MVP functionality and planned priority enhancements are implemented and deployed. The final Docker integration pipeline #47 succeeded, with 77 passing automated tests (37 backend and 40 frontend). MITRE ATT&CK mapping and advanced analytics are deferred.

## Live Application and Usage

- [Live CyberShield](https://cybershield-frontend-673868771437.us-central1.run.app)
- [Backend health](https://cybershield-backend-673868771437.us-central1.run.app/api/health)

An approved Firebase email/password account and matching Firestore user role are required. Contact the project author privately for authorized demonstration access. Passwords are not published in this repository. Use synthetic incident data only.

1. Sign in with an approved account.
2. Enter an incident title, description, incident type and severity (Low, Medium, High or Critical), then select Report Incident.
3. Review dashboard counts and saved incidents. Select View Details to inspect an individual record.
4. Update investigation status (Open, Investigating or Resolved) and save investigation findings (up to 5,000 characters).
5. Combine severity, status and type filters. Clear Filters restores all authorized records. Older records without a type appear as Unclassified. Filtering does not change stored records or dashboard totals.
6. Administrators can manage user roles and assign investigations. Analysts can view and update only assigned incidents; new analyst reports are self-assigned. Administrators can see all incidents, including unassigned records.
7. Sign out when finished.

## Technology Stack and Architecture

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Firebase Authentication |
| Backend | Node.js 22, Express, Firebase Admin SDK |
| Persistence | Google Cloud Firestore |
| Testing | Jest, Supertest, Vitest, React Testing Library, Firestore Emulator |
| Containers | Docker, Compose, unprivileged Nginx |
| Cloud | Google Cloud Run, Artifact Registry, Cloud Build, Cloud Logging and Monitoring |
| Automation | GitHub Actions, Workload Identity Federation |
| Project management | Git/GitHub, Jira, Confluence |
| AI assistance | ChatGPT, GitHub Copilot |

```text
Browser -> React/Nginx (Cloud Run frontend)
   |-- Firebase Authentication (email/password, ID token)
   +-- HTTPS + Bearer token -> Express API (Cloud Run backend)
                               |-- Verify Firebase ID token
                               |-- Check Firestore role and assignment
                               +-- Firestore: incidents and users
GitHub Actions -> tests -> Docker builds -> Artifact Registry -> Cloud Run
```

The browser calls the backend directly using the build-time `VITE_API_URL`. Firebase ID tokens are verified by the backend. Firestore user documents keyed by Firebase UID determine approved roles. Direct client database access is denied by Firestore rules; the backend uses its runtime service account. Incident records persist independently of container revisions. Records include title, description, type, severity, status, findings, creation timestamp and assignment metadata where applicable.

### API overview

| Method and path | Purpose | Access |
|---|---|---|
| GET /api/health | Service health | Public |
| GET /api/me | Current user profile | Approved user |
| GET /api/incidents | List authorized incidents | Approved user |
| POST /api/incidents | Report incident | Approved user |
| PATCH /api/incidents/:id | Update status/findings | Admin or assigned analyst |
| GET /api/admin/users | List users | Admin |
| PATCH /api/admin/users/:uid | Change role | Admin (not own role) |
| PATCH /api/admin/incidents/:id/assignment | Assign/unassign incident | Admin |

Missing or invalid authentication returns HTTP 401; insufficient permissions return HTTP 403. Input validation and generic error handling are implemented.

## Repository Structure

```text
CyberShield/
  .github/workflows/ci-cd.yml
  backend/
    Dockerfile, .dockerignore
    server.js, firestore.js, auth.js, authorization.js
    tests/incidents.test.js
    package.json, package-lock.json
  frontend/
    Dockerfile, .dockerignore, cloudbuild.yaml
    src/App.jsx, App.css, App.test.jsx, Login.jsx, firebase.js
    package.json, package-lock.json
  docs/
  Dockerfile
  .dockerignore
  compose.yaml
  firebase.json
  .firebaserc
  .gitignore
  README.md
```

## Setup and Installation

Prerequisites: Git, Node.js 22/npm, Java 21 for emulator testing, Docker Engine and Compose v2. Windows examples use `npm.cmd` to avoid PowerShell execution policy issues; on macOS/Linux use `npm`, `npx` and `curl` instead.

```powershell
git clone https://github.com/Albano277/CyberShield.git
cd CyberShield
npm.cmd --prefix backend ci
npm.cmd --prefix frontend ci
```

### Local development and testing

The recommended independently isolated development workflow is automated testing against the Firestore Emulator and mocked frontend authentication/API responses. Do not point tests at production. Full authenticated local end-to-end setup requires a matching Firebase authentication project, approved user role documents and backend database credentials or emulator configuration; this final configuration has not been verified. Use the deployed application for authenticated demonstrations.

From the repository root:

```powershell
npx.cmd --yes firebase-tools@15.40.0 emulators:exec --only firestore --project demo-cybershield "npm.cmd --prefix backend test"
npm.cmd --prefix frontend test -- --run
npm.cmd --prefix frontend run build
```

The emulator uses port 8081 and the isolated project `demo-cybershield`. The backend tests guard against accidental production database access. CI explicitly sets `FIRESTORE_EMULATOR_HOST=127.0.0.1:8081`.

For a local frontend development server, run `npm.cmd --prefix frontend run dev` and open http://localhost:5173. The default API URL is http://localhost:8080. For backend startup only, run `npm.cmd --prefix backend start` in another terminal. These commands do not establish authenticated local database connectivity. Do not supply production credentials for local tests.

### Docker setup and verification

From the repository root:

```powershell
docker build -t cybershield-root:final .
docker run -d --name cybershield-root-test -p 8082:8080 cybershield-root:final
curl.exe -i http://localhost:8082/api/health
docker exec cybershield-root-test whoami
docker stop cybershield-root-test
docker rm cybershield-root-test
```

Expected health response: HTTP 200; runtime user: `node`. Wait for startup before issuing requests. The root Dockerfile builds the backend, installs production dependencies only, and uses an allowlisted build context. The existing service Dockerfiles remain in use for Compose and Cloud Run.

```powershell
docker compose up --build -d
docker compose ps
docker compose logs --tail=30 backend
curl.exe -i http://localhost:8080/api/health
curl.exe -i http://localhost:8080/api/incidents
curl.exe -I http://localhost:3000
docker compose down
```

Expected results: both containers running, backend health HTTP 200, unauthenticated incidents HTTP 401, frontend HTTP 200. The frontend is available at http://localhost:3000 while Compose is running. These checks passed December 18. Authenticated Firestore operations through final local Compose remain unverified. The frontend uses a multi-stage build and unprivileged Nginx; both service images preserve non-root execution. Compose uses a shared bridge network and browser-facing API URL.

## Automated Testing and Verification

| Suite | Passing tests |
|---|---:|
| Backend (Jest/Supertest) | 37 |
| Frontend (Vitest/React Testing Library) | 40 |
| Total | 77 |

Backend tests cover validation, health, persistence, authentication, role enforcement, assignments, and investigation updates. Frontend tests cover rendering, reporting, status, details, findings, login/logout, role-specific controls, and eight filtering acceptance tests. The final pipeline #47 passed all four jobs in 2m 51s; the frontend report explicitly shows 40/40 tests. Backend 37/37 was verified during the authentication/RBAC milestone and subsequent backend CI jobs passed.

## Cloud Deployment and CI/CD

Project: `cybershield-albano`; region: `us-central1`; services: `cybershield-backend` and `cybershield-frontend`; container port: 8080. The initial deployment used Cloud Build and Artifact Registry. `frontend/cloudbuild.yaml` preserves the frontend build configuration.

The workflow `.github/workflows/ci-cd.yml` runs backend and frontend tests on pushes and pull requests, then verifies both Compose image builds. Successful pushes to main trigger keyless Google Cloud authentication, commit-tagged image builds and pushes, deployment of both services and health checks. Feature-branch deployments are intentionally skipped. The root Dockerfile was independently tested locally; CI verifies the service Dockerfiles through Compose.

| Final pipeline #47 | Result | Duration |
|---|---|---|
| Backend tests | Passed | 24s |
| Frontend tests | Passed | 19s |
| Docker builds | Passed | 42s |
| Cloud Run deployment | Passed | 1m 23s |
| Overall | Success | 2m 51s |

Workload Identity Federation restricts deployment identity to the repository and main branch. A dedicated deployment service account is separate from the backend runtime service account. No permanent service account keys are required. The frontend API URL is supplied at build time. Firebase web configuration identifies the project and is not a service account secret; passwords and private credentials must not be committed.

### Deployment safeguards and monitoring

Concurrency protection prevents overlapping production deployments. Previous working revisions are captured before deployment; automatic rollback logic and post-rollback health checks are implemented. A simulated feature-branch test failure blocked Docker builds; manual rollback and restoration were verified, including persistent Firestore data. Automatic rollback on an actual production deployment failure remains untested.

To roll back manually, open Cloud Run, select the affected service, open revision history and Manage traffic, direct 100% of traffic to a previously verified compatible revision, then verify health, application access and Firestore records. Consider frontend/backend compatibility before changing traffic.

Cloud Run built-in monitoring and logs were reviewed December 16: request latency, CPU, memory, instance activity, startup logs, deployment/audit events and HTTP 200 health checks. Custom uptime checks and alerting policies remain future enhancements.

### Troubleshooting

| Symptom | Resolution or diagnostic |
|---|---|
| PowerShell blocks npm.ps1 | Use npm.cmd; do not weaken execution policy. |
| Docker engine unavailable | Start Docker Desktop or Docker service; check docker info. |
| Empty reply immediately after startup | Wait for readiness, inspect docker compose logs, retry health. |
| Port conflict | Check listeners; adjust host port and frontend VITE_API_URL, rebuild. |
| Backend disconnected | Check health endpoint, API URL and browser/network logs. |
| HTTP 401 | Sign in with a valid account; check token handling. |
| HTTP 403 after login | Verify exact Firebase UID, Firestore users collection and role field; check for trailing spaces. |
| Cloud build HTTP 403 | Review build identity IAM; initial issue resolved with Cloud Run Builder role. |
| Image upload network error | Initial frontend upload resolved using Cloud Build. |
| Cannot find module './firestore' | Include required modules in Dockerfile; hotfix PR #12 resolved this. |
| Node dependency engine warning | Review compatible versions; Firebase dependency versions were adjusted for Node 22. Avoid forced audit fixes. |

## Agile Development and Evidence

| Sprint | Dates | Outcomes |
|---|---|---|
| 1: MVP | Dec 7-13 | Core incident workflow, dashboard, Docker, initial cloud deployment |
| 2: Production Ready | Dec 14-16 | Automated tests, CI/CD, Firestore, rollback safeguards, monitoring review |
| 3: Feature Implementation | Dec 17-20 | Incident type, details, findings, authentication, RBAC, filtering, final Docker and cloud verification |

Instructor feedback after Sprint 1 prioritized persistent storage and authentication; both were implemented. Sprint 3 final implementation board shows seven of nine stories complete, 28 of 36 story points. CS-33 (MITRE ATT&CK) and CS-39 (advanced statistics) are deferred. Basic dashboard counts are implemented. Jira tracks stories, subtasks and time; Confluence records decisions, evidence and retrospectives.

Feature branches, descriptive commits, pull requests, manual review and automated checks were used throughout. Selected evidence:

| PR | Milestone |
|---|---|
| [#6](https://github.com/Albano277/CyberShield/pull/6) | Docker containerization |
| [#7](https://github.com/Albano277/CyberShield/pull/7) | Cloud deployment |
| [#8](https://github.com/Albano277/CyberShield/pull/8) | Automated tests |
| [#9](https://github.com/Albano277/CyberShield/pull/9) | Secure CI/CD |
| [#11](https://github.com/Albano277/CyberShield/pull/11), [#12](https://github.com/Albano277/CyberShield/pull/12) | Firestore and startup hotfix |
| [#14](https://github.com/Albano277/CyberShield/pull/14) | Safe deployment and rollback |
| [#16](https://github.com/Albano277/CyberShield/pull/16), [#17](https://github.com/Albano277/CyberShield/pull/17), [#18](https://github.com/Albano277/CyberShield/pull/18) | Type, details, findings |
| [#19](https://github.com/Albano277/CyberShield/pull/19) | Authentication and RBAC |
| [#20](https://github.com/Albano277/CyberShield/pull/20) | Combined filtering |
| [#21](https://github.com/Albano277/CyberShield/pull/21) | Root Dockerfile and final verification |

[GitHub Actions history](https://github.com/Albano277/CyberShield/actions) â€” final technical merge `b71328e`.

## AI-Assisted Development

CyberShield uses ChatGPT and GitHub Copilot to support
software development, troubleshooting, and technical
documentation.

### ChatGPT

ChatGPT assisted with:

- Project architecture and development planning.
- Node.js and Express API development guidance.
- React frontend component generation.
- Troubleshooting conflicting Vite CSS styles.
- Git feature branch and commit workflow guidance.
- Jira and Confluence documentation.
- Docker configuration, Compose orchestration, and container troubleshooting.
- Google Cloud Run deployment guidance and configuration.
- Troubleshooting Google Cloud IAM permissions.
- Resolving Artifact Registry connectivity issues using Google Cloud Build.
- Generating the frontend Cloud Build YAML configuration.
- Developing manual API validation commands and reviewing deployment results.

### Sprint 2 â€” AI-Assisted Automated Testing
December 14, 2026

#### AI Tool Used: ChatGPT

ChatGPT assisted with the development of automated backend and frontend tests, testing framework configuration, dependency security analysis, and Docker regression verification.

#### AI-Assisted Development Tasks

- Generate Jest and Supertest tests for existing Express API endpoints.
- Modify the Express server to support automated testing.
- Generate Vitest and React Testing Library tests for the React dashboard.
- Configure mocked API responses to isolate frontend tests from production data.
- Analyze npm dependency vulnerabilities without introducing breaking changes.

#### AI-Generated Code Example

File: `backend/server.js`

```javascript
// AI-assisted modification to support automated API testing.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`CyberShield backend running on port ${PORT}`);
    });
}

module.exports = app;
```

This modification allows Supertest to import the Express application without automatically starting the production server.

#### Human Verification and AI Impact

All AI-generated testing code was reviewed and executed locally. Eight backend tests and eight frontend tests passed successfully. Furthermore, the frontend production build and Docker regression checks confirmed that the testing implementation did not prevent the application from building or establishing backend connectivity.

AI assistance accelerated test development while maintaining human oversight, security awareness, and responsibility for implementation decisions.

### Sprint 2 â€” AI-Assisted CI/CD Implementation
December 14, 2026

#### AI Tool Used: ChatGPT

ChatGPT assisted with configuring the GitHub Actions CI/CD workflow, integrating automated testing and Docker build verification, and implementing secure automated deployment to Google Cloud Run.

#### AI-Assisted Development Tasks

- Generate the GitHub Actions workflow configuration.
- Configure job dependencies to prevent deployment when testing or Docker builds fail.
- Resolve Node.js runtime deprecation warnings by updating GitHub Actions versions.
- Configure Workload Identity Federation for keyless cloud authentication.
- Configure deployment service account permissions.
- Troubleshoot YAML indentation and whitespace errors.
- Implement post-deployment health checks.

#### AI-Assisted Code Example

File: `.github/workflows/ci-cd.yml`

```yaml
  deploy:
    name: Deploy to Google Cloud Run
    runs-on: ubuntu-latest
    needs: [docker-build]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'

    permissions:
      contents: read
      id-token: write
```

This configuration restricts automated deployment to pushes to the main branch following successful automated testing and Docker build verification.

#### Human Verification and AI Impact

I reviewed the AI-assisted configuration, corrected YAML formatting errors, verified Google Cloud IAM permissions, and monitored GitHub Actions execution.

The complete CI/CD pipeline successfully executed in 1 minute and 36 seconds following the merge of pull request #9. Furthermore, manual post-deployment testing confirmed successful incident reporting, investigation status updates, and frontend and backend connectivity.

AI assistance accelerated implementation and troubleshooting while maintaining human oversight and security considerations. Rollback was subsequently implemented and manually verified on December 16.


### Sprint 2 â€” AI-Assisted Firestore Integration and Troubleshooting
December 15, 2026

ChatGPT assisted with persistent database integration, isolated emulator testing, runtime IAM configuration, CI/CD changes, and diagnosis of a failed Cloud Run deployment.

The deployment logs revealed `MODULE_NOT_FOUND` for `./firestore`. The Dockerfile copied only `server.js`, so the newly introduced database module was missing from the runtime image.

#### AI-Assisted Code Example

File: `backend/Dockerfile`

```dockerfile
COPY --chown=node:node server.js firestore.js ./
```

This correction includes both application modules while preserving the existing non-root runtime configuration.

#### Human Verification and AI Impact

I reviewed the Cloud Run logs, rebuilt the corrected image, verified container startup on port 8080, and confirmed incident retrieval returned HTTP 200 against the emulator. I committed the correction on a hotfix branch and merged pull request #12 after successful checks. The subsequent automated deployment succeeded. I also compared the live incident record with its Firestore document and verified persistence after redeployment. AI assistance helped identify the root cause, but the implementation and verification remained my responsibility.

#### AI-Assisted Safe Deployment and Rollback â€” December 16, 2026

ChatGPT assisted with implementing deployment failure handling, concurrency protection, previous Cloud Run revision capture, and automatic rollback logic for Jira CS-50, CS-55, and CS-56.

##### AI Prompt Summary

The development request focused on configuring GitHub Actions to prevent unsuccessful deployments from disrupting CyberShield, retain previous working Cloud Run revisions, and establish a recovery procedure.

##### Example of AI-Assisted Code

The following configuration was implemented in `.github/workflows/ci-cd.yml`:

```yaml
concurrency:
  group: cybershield-production
  cancel-in-progress: false
```

This configuration prevents overlapping production deployment jobs and avoids cancelling an active deployment when another deployment is requested.

The automatic rollback step uses the following condition:

```yaml
if: ${{ failure() && steps.previous-revisions.outcome == 'success' }}
```

This condition allows the rollback step to execute following a failure when the previous working revisions have been successfully captured.

##### Troubleshooting and Human Verification

During implementation, I encountered duplicate YAML steps and trailing whitespace. ChatGPT assisted with identifying and correcting these issues. I reviewed the changes using Git diff and verified formatting using Git diff --check before committing.

I intentionally simulated a frontend test failure, verified that subsequent Docker builds were skipped, removed the temporary failing test, and confirmed that automated testing passed again.

I also performed a controlled manual Cloud Run rollback, restored production traffic, and verified that existing Firestore incident records remained accessible.

##### Impact of AI Assistance

AI assistance helped me understand deployment safeguards, rollback procedures, and production recovery strategies while reducing troubleshooting time. I remained responsible for reviewing the configuration, executing commands, validating results, and approving changes.

Pull Request #14 was successfully merged, and GitHub Actions workflow #24 completed in 2 minutes and 32 seconds.

Automatic rollback execution during a production deployment failure remains untested. Manual rollback and production restoration were successfully verified.

### GitHub Copilot

On December 10, 2026, GitHub Copilot was used within
Visual Studio Code to generate CSS for the CyberShield
React dashboard.

#### Prompt Used

> Review my frontend/src/App.jsx file and generate CSS for frontend/src/App.css. Create a professional cybersecurity incident management dashboard called CyberShield using a dark navy background, blue accents, responsive statistic cards, severity indicators, incident reporting forms, and an incident management table. Include accessible color contrast, visible focus indicators, responsive layouts, and clear CSS comments. Use the existing class names in App.jsx. Do not modify App.jsx, backend files, or install additional dependencies. Only generate the App.css code for my review.

#### Example of AI-Generated Code

The following CSS was generated by GitHub Copilot
to create responsive incident statistic cards:

```css
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
```

### Docker Containerization Assistance

AI-assisted development supported the Docker milestone by:

- Correcting backend `/app` ownership before switching to the `node` user, so `npm ci` can run without root privileges.
- Including the existing frontend `public` directory in the Vite build stage.
- Configuring Docker Compose to build both services, publish their local ports, pass the browser-facing `VITE_API_URL`, and connect them to a shared bridge network.

The backend Dockerfile applies least privilege during dependency installation and runtime:

```dockerfile
RUN chown node:node /app
COPY --chown=node:node package.json package-lock.json ./
USER node
RUN npm ci --omit=dev
```

The frontend Dockerfile separates the Node.js build from its unprivileged Nginx runtime:

```dockerfile
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY src ./src
COPY public ./public
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
```

### AI Impact and Human Review

AI-assisted development accelerated frontend implementation
and reduced the time required to create dashboard styling.

The generated CSS was reviewed, applied, and visually
verified in the browser. Conflicting default Vite styles
were identified and corrected.

The Docker and local API configuration was reviewed against
the application requirements. Manual browser-based end-to-end testing was completed in the original MVP local Docker environment and in Google Cloud. Final local authenticated database operations remain unverified. Automated testing was subsequently implemented during Sprint 2.

AI-generated code is subject to human review, security
considerations, and functional testing before production
deployment.

### Development Evidence

- Backend incident management commit: `02eeb52`
- AI-assisted frontend development commit: `ba358d0`
- Frontend branch: `feature/frontend-dashboard`

Additional AI usage, development decisions, and supporting
screenshots are documented in Confluence.


### Sprint 3 - AI-assisted security and filtering

ChatGPT assisted with incident classification, detail views, investigation findings, Firebase authentication, backend authorization, role administration, assignment controls, filtering and regression tests. These are task summaries rather than verbatim prompts. I reviewed generated changes, corrected file placement and test failures, ran automated tests, inspected production behavior and approved each merge.

Example from `frontend/src/App.jsx` (combined filtering):

```javascript
const filteredIncidents = incidents.filter(incident =>
  (!severityFilter || incident.severity === severityFilter) &&
  (!statusFilter || incident.status === statusFilter) &&
  (!typeFilter || (incident.type || 'Unclassified') === typeFilter)
)
```

Filtering operates on already authorized records and does not modify Firestore. Eight new tests verified filtering, combined criteria, reset, empty results, legacy records and absence of API mutations. Production testing verified combined High/Resolved/Phishing filters, reset and no-match feedback.

Example from the root `Dockerfile` (AI-assisted, PR #21):

```dockerfile
USER node
RUN npm ci --omit=dev
COPY --chown=node:node backend/server.js backend/firestore.js backend/auth.js backend/authorization.js ./
```

The root image built in 8.7 seconds, ran as `node`, and returned HTTP 200 for health. The root Dockerfile contains an explicit AI-assistance comment. AI assistance is also documented in pull requests and Confluence. Production role verification identified accidental whitespace in Firestore collection/document identifiers and fields; correcting the identifiers restored access without weakening authorization. Admin role changes and assignment, analyst restrictions, findings updates and unauthenticated HTTP 401 were verified.

## Security Considerations and Known Limitations

- Firebase authentication and server-side role/assignment enforcement are implemented. Role information displayed by the frontend is loaded at session initialization; refresh or sign in again after role changes. Backend authorization is checked on requests.
- Use only synthetic incidents. This academic prototype is not a certified production security product. No passwords or private service account keys should be published.
- Authenticated local Compose database operations and a complete independent local authentication setup remain unverified; production authenticated operations and isolated automated tests passed.
- Automatic rollback on a real deployment failure remains untested; manual rollback and restoration passed.
- Custom uptime checks, alerts, detailed investigation audit trails, evidence attachments, MITRE ATT&CK mapping and advanced analytics are future work.
- Historical December 14 npm audits reported zero backend production and frontend vulnerabilities and 18 moderate backend development vulnerabilities. These results predate later SDK changes and are not current security guarantees. Re-run `npm audit` in both service directories and `npm audit --omit=dev` for production dependencies; review remediation without forced breaking upgrades.

## Project Resources

- [Jira Project Board](https://cybershieldalbano.atlassian.net/jira/software/projects/CS/boards/1/backlog)
- [Confluence Documentation](https://cybershieldalbano.atlassian.net/wiki/spaces/CS/pages/753673/CyberShield+Project+Overview)
- [MVP Development Log and Evidence](https://cybershieldalbano.atlassian.net/wiki/spaces/CS/pages/2326530/MVP+Development+Log+and+Evidence)
- [Live CyberShield Application](https://cybershield-frontend-673868771437.us-central1.run.app)
- [Google Cloud Backend Health Endpoint](https://cybershield-backend-673868771437.us-central1.run.app/api/health)

## Author

Maria Albano
Cybersecurity Senior | CompTIA Security+ Certified
American International College
CMP2600 - Modern Technologies
