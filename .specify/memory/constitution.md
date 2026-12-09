<!--
Sync Impact Report
Version change: unratified template -> 1.0.0
Modified principles: none; five principles established from the project requirements
Added sections: Technology and Deployment Constraints; Development Workflow
Removed sections: none
Follow-up TODO: confirm the original ratification date
-->

# TaskNotify Constitution

## Core Principles

### I. Simplicity and Academic Scope
Code MUST remain straightforward and understandable for an academic project.
Add abstractions, dependencies, and features only when required by an explicit
project need. Prefer the smallest implementation that satisfies the requirement.

### II. Approved Technology Stack
The backend MUST use Spring Boot 3, Java 21, Maven, and PostgreSQL. The frontend
MUST use React with Vite. Email notifications MUST be delivered through a
Cloudflare Worker. A change to these technologies requires a constitution
amendment so that project plans and implementation remain consistent.

### III. Proportionate Tests
Each behavior change MUST have focused tests for the changed behavior and
relevant edge cases. Tests MUST be repeatable and practical for the project's
scope; the required baseline is a basic test suite, not an unrequested
comprehensive testing platform.

### IV. Secret Management
All secrets, including credentials, tokens, and private keys, MUST be supplied
through environment variables, including platform-managed environment
variables. Secrets MUST NOT be committed to source control, included in example
values, or printed in logs.

### V. CLI-Based Deployment
Deployments MUST use the provider CLI: Railway for the backend and database,
Vercel for the frontend, and Wrangler for the Cloudflare Worker. Changing a
provider or deploying through a different mechanism requires a constitution
amendment.

## Technology and Deployment Constraints

- The PostgreSQL database is hosted on Railway with the backend.
- The frontend is deployed to Vercel; the email-notification Worker is deployed
  with Wrangler.
- Configuration that varies by environment MUST be externalized. Repository
  configuration and documentation MUST NOT contain real secret values.

## Development Workflow

- Before implementation, keep changes within the approved stack and the
  academic project's stated scope.
- Add or update focused tests with behavior changes, and run the relevant
  tests before considering the change complete.
- Before deployment, verify required environment variables are configured in
  the target platform and use only the CLI designated for that component.

## Governance

This constitution governs project decisions and supersedes conflicting local
conventions. Amendments MUST document the change and its rationale, update the
version and amendment date, and preserve the original ratification date once
confirmed. Version changes follow semantic versioning: MAJOR for incompatible
governance changes, MINOR for new or materially expanded principles, and PATCH
for clarifications or non-semantic refinements.

Project plans, code reviews, and relevant test and deployment checks MUST
verify compliance with the stack, simplicity, testing, secret-management, and
deployment principles. Any exception MUST be justified and approved through a
constitution amendment before implementation or deployment.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): confirm original adoption date | **Last Amended**: 2026-12-09
