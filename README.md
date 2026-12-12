# CyberShield

## Project Overview

CyberShield is a cloud-based cybersecurity incident management platform designed for cybersecurity students, entry-level security analysts, and small IT security teams.

The application aims to provide a centralized environment for reporting, classifying, tracking, and investigating cybersecurity incidents while incorporating modern software development practices and security controls.

This project is being developed from scratch as part of CMP2600 - Modern Technologies at American International College.

## Project Status

CyberShield has reached its Sprint 1 MVP milestone.

As of December 12, 2026, the Node.js and Express backend, React frontend dashboard, incident management API, Docker containerization, and Google Cloud Run deployment have been successfully implemented.

Manual testing in both local Docker containers and Google Cloud confirmed incident reporting, severity classification, incident retrieval, investigation status tracking, and input validation.

Incident data is temporarily stored in process memory. Permanent Google Cloud Firestore integration, automated testing, authorization controls, and complete CI/CD automation are deferred to Sprint 2.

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
| Database | Google Cloud Firestore (planned; not integrated) |
| Local Database Testing | Firestore Emulator (planned) |
| Containerization | Docker and Docker Compose (local configuration complete) |
| Cloud Deployment | Google Cloud Run |
| CI/CD Automation | GitHub Actions |
| Version Control | Git and GitHub |
| Project Management | Jira |
| Project Documentation | Confluence |
| AI Development Tools | GitHub Copilot and ChatGPT |

## Development Roadmap
### Sprint 1 — MVP Development

- [x] Implement core incident reporting and severity classification.
- [x] Implement basic incident retrieval and display.
- [x] Implement investigation status tracking.
- [x] Configure Docker and Docker Compose.
- [x] Deploy frontend and backend to Google Cloud Run.
- [x] Perform manual application and input validation testing.
- [ ] Configure automated testing — deferred to Sprint 2.
- [ ] Integrate Firestore persistent storage and Firestore Emulator — deferred to Sprint 2.

### Sprint 1 - MVP Development
December 7-13, 2026

- Implement incident reporting and severity classification.
- Implement viewing saved incidents.
- Implement investigation status tracking.
- Configure the automated testing environment.
- [x] Configure Docker and Docker Compose.
- Attempt initial Google Cloud Run deployment.

### Sprint 2 - Production Ready
December 14-16, 2026

- Configure GitHub Actions CI/CD pipeline.
- Automate frontend and backend testing.
- Automate deployment to Google Cloud Run.
- Configure deployment failure handling and rollback.
- Verify cloud monitoring and logging.
- Complete sprint review and retrospective.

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

  CyberShield/
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── cloudbuild.yaml
├── backend/
│   ├── Dockerfile
│   └── .dockerignore
├── docs/
├── .github/
│   └── workflows/
├── compose.yaml
├── .gitignore
└── README.md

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
the application requirements. Manual browser-based end-to-end testing was successfully completed in the local Docker and deployed Google Cloud environments. Comprehensive automated testing remains pending.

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

## Project Resources

- [Jira Project Board](https://cybershieldalbano.atlassian.net/jira/software/projects/CS/boards/1/backlog)
- [Confluence Documentation](https://cybershieldalbano.atlassian.net/wiki/spaces/CS/pages/753673/CyberShield+Project+Overview)
- [MVP Development Log and Evidence](https://cybershieldalbano.atlassian.net/wiki/spaces/CS/pages/2326530/MVP+Development+Log+and+Evidence)
- [Live CyberShield Application](https://cybershield-frontend-673868771437.us-central1.run.app)
- [Google Cloud Backend Health Endpoint](https://cybershield-backend-673868771437.us-central1.run.app/api/health)

## Setup and Installation

### Prerequisites

- Node.js and npm for running the frontend and backend outside Docker.
- Docker Engine and Docker Compose v2 (Docker Desktop on Windows or macOS, or Docker Engine with the Compose plugin on Linux).
- Git
- Visual Studio Code
- Windows PowerShell or another compatible terminal

### Clone the Repository

```bash
git clone https://github.com/Albano277/CyberShield.git
cd CyberShield
```

### Backend Setup

From the project root, open a terminal and run:

```powershell
cd backend
npm.cmd install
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

Automated testing is not yet configured. The manual
verification below is not a substitute for an automated
test suite.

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
the Docker Engine is running:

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

Incident records are currently held in backend process memory
and are lost when that process or container restarts. Permanent
Firestore integration and persistent storage remain pending.

### Cloud Deployment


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

#### Current MVP Limitations

Incident records are temporarily stored in backend process memory and may be lost when the Cloud Run instance restarts or scales to zero.

Firestore persistent storage, authentication, authorization, comprehensive automated testing, and CI/CD automation are deferred to Sprint 2.

The current application is intended for educational demonstration using simulated incident data and is not suitable for processing confidential cybersecurity information.


## Future Enhancements

- Evidence attachments for screenshots and security logs.
- Investigation activity logs and audit trails.

## Author

Maria Albano

Cybersecurity Senior | CompTIA Security+ Certified

American International College

CMP2600 - Modern Technologies

Instructor: Dr. Hector M. Molina
