# CyberShield

## Project Overview

CyberShield is a cloud-based cybersecurity incident management platform designed for cybersecurity students, entry-level security analysts, and small IT security teams.

The application aims to provide a centralized environment for reporting, classifying, tracking, and investigating cybersecurity incidents while incorporating modern software development practices and security controls.

This project is being developed from scratch as part of CMP2600 - Modern Technologies at American International College.

## Project Status

Currently in the planning and design phase. The features and technologies described below represent the planned implementation.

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
| Database | Google Cloud Firestore |
| Local Database Testing | Firestore Emulator |
| Containerization | Docker and Docker Compose |
| Cloud Deployment | Google Cloud Run |
| CI/CD Automation | GitHub Actions |
| Version Control | Git and GitHub |
| Project Management | Jira |
| Project Documentation | Confluence |
| AI Development Tools | GitHub Copilot and ChatGPT |

## Development Roadmap

### Sprint 1 - MVP Development
December 7-13, 2026

- Implement incident reporting and severity classification.
- Implement viewing saved incidents.
- Implement investigation status tracking.
- Configure the automated testing environment.
- Configure Docker and Docker Compose.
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
    ├── backend/
    ├── docs/
    ├── .github/
    │   └── workflows/
    ├── docker-compose.yml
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

GitHub Copilot and ChatGPT will support the development process through code generation, debugging, architecture planning, testing, security review, and documentation.

ChatGPT has assisted with initial project planning, Jira organization, and documentation preparation.

AI-generated recommendations and code will be reviewed, tested, and validated before integration. Specific examples of AI usage will be documented throughout each development sprint.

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
- Google Cloud Deployment: Pending

## Setup and Installation

Installation instructions, environment configuration, Docker commands, testing procedures, and troubleshooting documentation will be added during development.

## Future Enhancements

- Evidence attachments for screenshots and security logs.
- Investigation activity logs and audit trails.

## Author

Maria Albano

Cybersecurity Senior | CompTIA Security+ Certified

American International College

CMP2600 - Modern Technologies

Instructor: Dr. Hector M. Molina
