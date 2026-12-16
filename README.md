# CyberShield

## Project Overview

CyberShield is a cloud-based cybersecurity incident management platform designed for cybersecurity students, entry-level security analysts, and small IT security teams.

The application aims to provide a centralized environment for reporting, classifying, tracking, and investigating cybersecurity incidents while incorporating modern software development practices and security controls.

This project is being developed from scratch as part of CMP2600 - Modern Technologies at American International College.

## Project Status

CyberShield has successfully completed its Sprint 1 MVP milestone and is currently undergoing Sprint 2 development.

As of December 14, 2026, the Node.js and Express backend, React frontend dashboard, incident management API, Docker containerization, and Google Cloud Run deployment have been successfully implemented.

During Sprint 2, automated backend testing was implemented using Jest and Supertest, while automated frontend testing was implemented using Vitest and React Testing Library. All 16 automated tests passed locally.

A GitHub Actions CI/CD pipeline has been successfully implemented, incorporating automated testing, Docker build verification, and automated deployment to Google Cloud Run.

Secure, keyless cloud authentication was configured using Google Cloud Workload Identity Federation and a dedicated deployment service account. Automated deployment is restricted to the main branch following successful testing and build verification.

The complete CI/CD pipeline successfully executed in 1 minute and 36 seconds. Post-deployment verification confirmed frontend and backend connectivity, incident reporting, investigation status updates, and dashboard functionality.

On December 15, 2026, Google Cloud Firestore replaced in-memory incident storage. Incident creation, retrieval, and status updates were verified against the production database. The original incident retained its ID, timestamp, severity, and investigation status after a new Cloud Run backend revision received 100% of traffic. The Firestore Emulator was integrated into automated testing and CI/CD. Pull requests #11 and #12 completed the integration and resolved a container startup failure. User authentication, role-based authorization, and deployment rollback verification remain pending.

## Planned Features

### Incident Management
- Cybersecurity incident reporting
- Severity classification: Low, Medium, High, and Critical
- Viewing saved incident records
- Investigation status tracking
- Incident filtering

### Security and Investigation
- User authentication
- Role-based access control (RBAC)
- Investigation-level access restrictions
- MITRE ATT&CK tactics and techniques mapping

### Dashboard and Analytics
- Incident statistics overview
- Incident severity and status visualization

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React and Vite |
| Backend | Node.js and Express |
| Database | Google Cloud Firestore (persistent incident storage) |
| Local Database Testing | Firebase Firestore Emulator (isolated database testing) |
| Containerization | Docker and Docker Compose (local configuration complete) |
| Cloud Deployment | Google Cloud Run |
| CI/CD Automation | GitHub Actions |
| Version Control | Git and GitHub |
| Project Management | Jira |
| Project Documentation | Confluence |
| AI Development Tools | GitHub Copilot and ChatGPT |

### Automated Testing

- Jest — Backend automated testing.
- Supertest — Express API endpoint and integration testing.
- Vitest — Frontend automated testing.
- React Testing Library — React component and user interaction testing.
- Testing Library User Event — Simulated user interactions.
- jest-dom — DOM assertions and interface validation.
- jsdom — Simulated browser environment for frontend testing.
### Automated Testing Procedures

CyberShield uses automated backend and frontend tests to verify core functionality and identify regressions.

#### Backend Testing

From the repository root, with Java 21 and Node.js 22 installed:

```powershell
npm.cmd --prefix backend ci
npx.cmd --yes firebase-tools@15.40.0 emulators:exec --only firestore --project demo-cybershield "npm --prefix backend test"
```

The emulator uses port 8081. GitHub Actions explicitly sets `FIRESTORE_EMULATOR_HOST=127.0.0.1:8081`. The test suite uses an isolated demo project and must never target production data.

Jest and Supertest verify API health, incident reporting, severity classification, input validation, incident retrieval, investigation status updates, and error handling.

#### Frontend Testing

```bash
cd frontend
npm ci
npm test
```

Vitest and React Testing Library verify dashboard rendering, incident submission, required fields, incident retrieval, status updates, dashboard statistics, and connection errors.

#### Automated Testing Results — December 14, 2026

| Test Suite | Passed | Failed |
|---|---:|---:|
| Backend | 8 | 0 |
| Frontend | 8 | 0 |
| Total | 16 | 0 |

All 16 automated tests passed locally and through GitHub Actions. The frontend production build and Docker build verification were also successful.

Frontend tests use mocked API responses to avoid modifying production incident data. Automated testing is triggered by pushes and pull requests through GitHub Actions.

Cloud deployment occurs only after successful automated testing and Docker build verification on the main branch.

On December 15, the backend test job successfully ran with the Firestore Emulator. The frontend suite again reported eight passing tests, and Docker build verification and automated deployment succeeded.


## Development Roadmap

### Sprint 1 — MVP Development
December 7–13, 2026

- [x] Implement core incident reporting and severity classification.
- [x] Implement basic incident retrieval and display.
- [x] Implement investigation status tracking.
- [x] Configure Docker and Docker Compose.
- [x] Deploy frontend and backend to Google Cloud Run.
- [x] Perform manual application and input validation testing.
- [ ] Configure automated testing — deferred to Sprint 2.
- [ ] Integrate Firestore persistent storage and Firestore Emulator — deferred to Sprint 2.

### Sprint 2 — Production Ready
December 14–16, 2026

- [x] Plan and activate Sprint 2 in Jira.
- [x] Verify existing Google Cloud Run deployment.
- [x] Configure Jest and Supertest for backend testing.
- [x] Configure Vitest and React Testing Library for frontend testing.
- [x] Successfully execute eight backend automated tests.
- [x] Successfully execute eight frontend automated tests.
- [x] Verify frontend production build.
- [x] Verify Docker build and application connectivity.
- [x] Configure GitHub Actions automated testing.
- [x] Configure secure cloud authentication using Workload Identity Federation.
- [x] Implement automated deployment to Google Cloud Run.
- [x] Successfully verify the complete CI/CD pipeline.
- [x] Perform post-deployment application testing.
- [x] Integrate Firestore persistent storage and Firestore Emulator.
- [x] Verify persistent data across backend redeployment.
- [x] Resolve Docker startup failure following Firestore integration.
- [ ] Implement deployment failure handling and rollback.
- [ ] Configure cloud monitoring and logging.
- [ ] Complete Sprint 2 review and retrospective.


### Sprint 3 - Feature Implementation
December 17-20, 2026

- Implement incident filtering.
- Implement user authentication.
- Implement role-based access control.
- Integrate MITRE ATT&CK mapping.
- Develop dashboard analytics.
- Improve application reliability, security, and user experience.
- Finalize testing and project documentation.

## Planned Repository Structure

```text
CyberShield/
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── cloudbuild.yaml
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── server.js
│   ├── firestore.js
│   └── tests/
├── docs/
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── firebase.json
├── .firebaserc
├── compose.yaml
├── .gitignore
└── README.md
```

## Development Workflow

CyberShield will follow professional software development practices, including:

- Feature branches for major development tasks.
- Frequent and descriptive Git commits.
- Pull requests and code review before merging into main.
- Automated testing and deployment.
- Agile sprint planning and time tracking.
- Continuous technical and project documentation.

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

### Sprint 2 — AI-Assisted Automated Testing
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

### Sprint 2 — AI-Assisted CI/CD Implementation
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

AI assistance accelerated implementation and troubleshooting while maintaining human oversight and security considerations. Deployment rollback verification remains pending.


### Sprint 2 — AI-Assisted Firestore Integration and Troubleshooting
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

#### AI-Assisted Safe Deployment and Rollback — December 16, 2026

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
the application requirements. Manual browser-based end-to-end testing was successfully completed in the local Docker and deployed Google Cloud environments. Automated testing was subsequently implemented during Sprint 2.

AI-generated code is subject to human review, security
considerations, and functional testing before production
deployment.

### Development Evidence

- Backend incident management commit: `02eeb52`
- AI-assisted frontend development commit: `ba358d0`
- Frontend branch: `feature/frontend-dashboard`

Additional AI usage, development decisions, and supporting
screenshots are documented in Confluence.


## Security Considerations

- Secure authentication and authorization.
- Least-privilege access to investigation records.
- Input validation and appropriate error handling.
- Secure management of credentials and environment variables.
- No hardcoded credentials or sensitive information in the repository.
- Synthetic cybersecurity incident data for development and testing.

### Firestore Runtime Security — December 15, 2026

- A dedicated backend runtime service account is configured for Cloud Run, separate from the CI/CD deployment identity.
- Local and CI database tests use the Firestore Emulator rather than production records.
- The production API remains publicly accessible; application authentication and role-based authorization are not yet implemented. Use synthetic incident data only.

### Dependency Security Audit — December 14, 2026

Following the installation of automated testing frameworks,
npm security audits were performed on both the frontend
and backend dependencies.

| Audit | Result |
|---|---|
| Backend production dependencies | 0 vulnerabilities |
| Backend development dependencies | 18 moderate vulnerabilities |
| Frontend dependencies | 0 vulnerabilities |

The backend vulnerabilities were identified in development
dependencies associated with the testing framework.

The following command verified that no known vulnerabilities
were reported in the backend production dependencies:

    npm audit --omit=dev

Forced dependency updates were avoided because npm indicated
that they could introduce breaking changes.

The backend production Docker image excludes development
dependencies using:

    npm ci --omit=dev

The remaining development dependency vulnerabilities will
require further review and remediation. These audit results predate the Firestore SDK installation and should be rechecked.

## Project Resources

- [Jira Project Board](https://cybershieldalbano.atlassian.net/jira/software/projects/CS/boards/1/backlog)
- [Confluence Documentation](https://cybershieldalbano.atlassian.net/wiki/spaces/CS/pages/753673/CyberShield+Project+Overview)
- [MVP Development Log and Evidence](https://cybershieldalbano.atlassian.net/wiki/spaces/CS/pages/2326530/MVP+Development+Log+and+Evidence)
- [Live CyberShield Application](https://cybershield-frontend-673868771437.us-central1.run.app)
- [Google Cloud Backend Health Endpoint](https://cybershield-backend-673868771437.us-central1.run.app/api/health)

## Setup and Installation

### Prerequisites

- Node.js 22 and npm for running the frontend and backend outside Docker.
- Java 21 for local Firestore Emulator execution.
- Docker Engine and Docker Compose v2 (Docker Desktop on Windows or macOS, or Docker Engine with the Compose plugin on Linux).
- Git
- Visual Studio Code
- Windows PowerShell or another compatible terminal

### Clone the Repository

```bash
git clone https://github.com/Albano277/CyberShield.git
cd CyberShield
```

### Local Firestore Emulator Setup

From the repository root, start the isolated emulator in a separate terminal:

```powershell
npx.cmd --yes firebase-tools@15.40.0 emulators:start --only firestore --project demo-cybershield
```

Keep the emulator running. Use the demo project for local development, not the production database.

### Backend Setup

From the project root, open another terminal and run:

```powershell
cd backend
npm.cmd ci
$env:FIRESTORE_EMULATOR_HOST = "127.0.0.1:8081"
$env:GOOGLE_CLOUD_PROJECT = "demo-cybershield"
npm.cmd start
```

Keep the backend terminal running while using the application.

### Frontend Setup

Open a separate terminal from the project root and run:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open the local application in your browser:

http://localhost:5173/

### Troubleshooting

- If PowerShell blocks npm.ps1 due to execution policy
  restrictions, use npm.cmd instead of npm.
- If the dashboard displays Backend Disconnected,
  verify that the backend server is running and that
  the frontend API configuration is correct.
- If frontend styling appears incorrect, check App.css
  and index.css for conflicting global styles.
- If Docker commands report that the Engine is unavailable,
  start Docker Desktop and wait for the Engine to become
  ready. On Linux, start the Docker service, then verify
  connectivity with `docker info` and check Compose with
  `docker compose version`.
- If a port is already in use, identify the process using
  host port 3000 or 8080 and stop it, or change the host-side
  port mapping in `compose.yaml`. If changing the backend's
  host port, also update the frontend build argument
  `VITE_API_URL` to the new browser-accessible backend URL
  and rebuild the frontend.
  On Windows PowerShell, inspect listeners with
  `Get-NetTCPConnection -LocalPort 3000,8080 -State Listen`;
  on Linux, use `sudo ss -ltnp | grep -E ':(3000|8080)'`.
  For example, map a conflicting frontend host port as
  `"3001:8080"`. If host port 8080 is occupied, map the
  backend as `"8081:8080"` and set `VITE_API_URL` to
  `http://localhost:8081` before rebuilding.

### Automated Testing

Automated backend and frontend testing is configured. Follow the Automated Testing Procedures above. Manual verification complements the automated suite.

### Docker Containerization

Docker containerization is configured for local development:

- `backend/Dockerfile` uses `node:22-slim`, installs production
  dependencies with `npm ci --omit=dev`, and runs as the
  non-root `node` user.
- `frontend/Dockerfile` builds the React/Vite app with
  `node:22-slim`, then serves `dist` with the unprivileged
  `nginxinc/nginx-unprivileged` image on container port 8080.
- `backend/.dockerignore` and `frontend/.dockerignore` exclude
  local dependencies, generated output, Git metadata, npm
  debug logs, environment files, coverage, and temporary files.
- `compose.yaml` builds both services and connects them to a
  shared Docker bridge network. The frontend receives
  `VITE_API_URL=http://localhost:8080` at build time because
  API requests originate in the user's browser. Neither service
  overrides its Dockerfile's non-root runtime configuration.

#### Start the Docker Services

Run these commands from the repository root after confirming
the Docker Engine is running. The original Compose configuration predates Firestore integration; configure the backend container to reach an isolated emulator before testing incident endpoints. On Docker Desktop, the emulator must be reachable at `host.docker.internal:8081`. Do not connect local test containers to production. Full Compose database connectivity has not yet been reverified after the Firestore migration:

```sh
docker compose up --build -d
docker compose ps
```

Open the application and API at:

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:8080](http://localhost:8080)

Verify backend health and retrieve the current incident list
(PowerShell; use `curl` on Linux or macOS):

```sh
curl.exe -f http://localhost:8080/api/health
curl.exe -f http://localhost:8080/api/incidents
```

In PowerShell, manually report a High-severity incident, retrieve
it, and update its investigation status:

```powershell
$incident = Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:8080/api/incidents" `
  -ContentType "application/json" `
  -Body (@{
    title = "Suspicious login attempt"
    description = "Manual verification incident"
    severity = "High"
  } | ConvertTo-Json)

$incident
$incidents = Invoke-RestMethod -Uri "http://localhost:8080/api/incidents"
$incidents | Where-Object { $_.id -eq $incident.id }

Invoke-RestMethod `
  -Method Patch `
  -Uri "http://localhost:8080/api/incidents/$($incident.id)" `
  -ContentType "application/json" `
  -Body (@{ status = "Investigating" } | ConvertTo-Json)
```

Manual verification confirmed incident reporting, severity
classification, retrieval, and investigation status updates.
Use `docker compose logs --tail=100` to inspect service logs.
Stop and remove the containers and network with:

```sh
docker compose down
```

Production incident records are now stored in Firestore independently of the backend container. Persistence across Cloud Run revisions was verified on December 15.

### Cloud Deployment

On December 12, 2026, CyberShield was successfully deployed to Google Cloud Run.

| Configuration | Value |
|---|---|
| Google Cloud Project | cybershield-albano |
| Region | us-central1 |
| Container Registry | Google Artifact Registry |
| Build Service | Google Cloud Build |
| Backend Service | cybershield-backend |
| Frontend Service | cybershield-frontend |
| Container Port | 8080 |
| Minimum Instances | 0 |
| Maximum Instances | 1 |

#### Live Application URLs

- [CyberShield Live Application](https://cybershield-frontend-673868771437.us-central1.run.app)
- [Backend Health Endpoint](https://cybershield-backend-673868771437.us-central1.run.app/api/health)

#### Deployment Process

- Created a dedicated Google Cloud project.
- Enabled Cloud Run, Cloud Build, and Artifact Registry APIs.
- Cloned the GitHub repository into Google Cloud Shell.
- Built and deployed the backend container.
- Verified the backend health endpoint.
- Configured the frontend with the deployed backend URL.
- Built and uploaded the frontend container using Google Cloud Build.
- Successfully deployed the frontend to Cloud Run.
- Verified frontend and backend communication.

The frontend build configuration is preserved in `frontend/cloudbuild.yaml`.

#### Deployment Challenges and Solutions

During the initial backend deployment, Google Cloud returned an HTTP 403 permissions error. I resolved this issue by assigning the Cloud Run Builder role to the build service account.

Furthermore, attempts to push the frontend Docker image directly from Google Cloud Shell encountered network connectivity errors. With assistance from ChatGPT, I resolved this issue by using Google Cloud Build to build and upload the container image to Artifact Registry.

Both services were subsequently deployed successfully.

#### Manual Cloud Testing

| Test | Result |
|---|---|
| Backend health endpoint | Passed - HTTP 200 |
| Frontend and backend connectivity | Passed |
| Incident reporting | Passed |
| Severity classification | Passed |
| Incident retrieval | Passed |
| Investigation status updates | Passed |
| Frontend required-field validation | Passed |
| Backend empty-request validation | Passed - HTTP 400 |
| Dashboard statistics updates | Passed |

### Automated CI/CD and Cloud Deployment
December 14, 2026

CyberShield successfully implemented a complete GitHub Actions CI/CD pipeline that automates testing, Docker image builds, and deployment to Google Cloud Run.

#### Pipeline Workflow

1. Execute backend automated tests using Jest and Supertest.
2. Execute frontend automated tests using Vitest and React Testing Library.
3. Verify Docker builds for both application services.
4. Authenticate to Google Cloud using Workload Identity Federation.
5. Build and push commit-specific Docker images to Artifact Registry.
6. Deploy backend and frontend containers to Google Cloud Run.
7. Perform post-deployment health checks.

#### Deployment Security

- Keyless authentication using Workload Identity Federation and OpenID Connect (OIDC).
- Dedicated deployment service account.
- IAM permissions assigned following least-privilege principles.
- Automated deployment restricted to the main branch.
- No permanent service account keys stored in GitHub.
- Deployment occurs only after successful testing and Docker build verification.

#### CI/CD Verification Results

| Pipeline Job | Result | Duration |
|---|---|---|
| Backend Automated Tests | Passed | 11 seconds |
| Frontend Automated Tests | Passed | 11 seconds |
| Docker Build Verification | Passed | 14 seconds |
| Google Cloud Run Deployment | Passed | 59 seconds |
| Complete Pipeline | Success | 1 minute 36 seconds |

#### Development Evidence

- Pull request: [#9 — Secure CI/CD Pipeline](https://github.com/Albano277/CyberShield/pull/9)
- Merge commit: `9031956`
- Workflow configuration: `.github/workflows/ci-cd.yml`
- [GitHub Actions Execution History](https://github.com/Albano277/CyberShield/actions)

Post-deployment verification confirmed successful frontend and backend connectivity, incident reporting, investigation status updates, and dashboard statistics.

Commit-specific Docker image tags support deployment traceability and rollback procedures. On December 16, 2026, deployment concurrency protection, previous revision capture, automatic rollback logic, and post-rollback health checks were implemented. Manual rollback and production restoration were successfully verified. Automatic rollback execution during a deployment failure remains untested.

### Persistent Firestore Integration — December 15, 2026

The Express backend now uses Google Cloud Firestore to store incident records in the `incidents` collection. Records include an ID, title, description, severity, status, and creation timestamp. The Firestore Emulator provides isolated database testing locally and in GitHub Actions.

#### Deployment Troubleshooting

The initial deployment following pull request #11 failed because the Docker image did not contain `firestore.js`. Google Cloud Logs Explorer identified the missing module. Pull request #12 corrected the Dockerfile, and local container startup and incident retrieval were verified before merging.

#### Production Verification

| Verification | Result |
|---|---|
| Backend automated test job with emulator | Passed |
| Frontend automated tests | 8 passed |
| Docker build verification | Passed |
| Cloud Run deployment | Passed |
| Workflow #16, attempt #2 | Success — 1 minute 54 seconds |
| Incident creation and retrieval | Passed |
| Firestore document and dashboard status match | Passed |
| Persistence across backend redeployment | Passed |
| Latest backend revision | `cybershield-backend-00007-4zd` — 100% traffic |

#### Development Evidence

- [Pull request #11 — Firestore integration](https://github.com/Albano277/CyberShield/pull/11)
- [Pull request #12 — Docker startup hotfix](https://github.com/Albano277/CyberShield/pull/12)
- [Successful CI/CD workflow #16](https://github.com/Albano277/CyberShield/actions/runs/49714539496)
- Jira: CS-8 and CS-45.

## Safe Deployment and Rollback — December 16, 2026

### Deployment Safeguards

- Automated tests must pass before Docker builds and production deployment.
- Production deployment is restricted to the main branch.
- Concurrency protection prevents overlapping production deployments.
- Previous Cloud Run revisions are captured before deployment.
- Automatic rollback logic restores previous revisions when deployment or post-deployment verification fails.
- Post-rollback health checks verify application availability.

### Testing and Verification

| Test | Result |
|---|---|
| Intentional frontend test failure — Workflow #20 | Expected failure; Docker builds skipped |
| Restored frontend tests — Workflow #21 | Passed |
| Rollback configuration — Workflow #22 | Passed |
| Manual Cloud Run rollback | Successful |
| Production traffic restoration | Successful |
| Firestore data persistence | Verified |
| Production deployment — Workflow #24 | Passed in 2m 32s |

### Manual Rollback Procedure

1. Open Google Cloud Console and navigate to Cloud Run.
2. Select the affected CyberShield service.
3. Open Revision History and select Manage traffic.
4. Send 100% of traffic to a previously verified working revision.
5. Save the configuration and verify application connectivity.
6. Confirm that existing Firestore incident records remain accessible.

During testing, backend traffic was successfully redirected to revision `cybershield-backend-00007-4zd` and subsequently restored to `cybershield-backend-00008-p96`.

### Verification Limitations

Manual rollback and production restoration were successfully tested. Automatic rollback is implemented but has not been exercised during a production deployment failure. The simulated feature-branch test failure verified that failed tests prevent subsequent Docker builds; production deployment is independently restricted to the main branch.

### Related Project Resources

- [Pull Request #14](https://github.com/Albano277/CyberShield/pull/14)
- [CS-50: Safe Deployment and Rollback](https://cybershieldalbano.atlassian.net/browse/CS-50)
- [CS-55: Deployment Failure Handling](https://cybershieldalbano.atlassian.net/browse/CS-55)
- [CS-56: Rollback Testing](https://cybershieldalbano.atlassian.net/browse/CS-56)

## Current MVP Limitations

- A separate incident type field is not yet implemented.
- Full local Docker Compose database connectivity requires re-verification after the Firestore migration.
- User authentication and role-based authorization are not yet implemented.
- Automatic rollback is implemented, but execution during a production deployment failure has not yet been verified. Manual rollback and production restoration were successfully tested.
- Cloud monitoring and logging configuration remain pending.
- Advanced incident filtering, investigation findings, and additional reporting features are planned for future development.
- Backend development dependencies have 18 moderate vulnerabilities requiring further review and remediation.

## Future Enhancements

- Evidence attachments for screenshots and security logs.
- Investigation activity logs and audit trails.

## Author

Maria Albano

Cybersecurity Senior | CompTIA Security+ Certified

American International College

CMP2600 - Modern Technologies

Instructor: Dr. Hector M. Molina
