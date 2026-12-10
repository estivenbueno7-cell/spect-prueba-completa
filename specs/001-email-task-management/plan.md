# Implementation Plan: Email Task Management

**Branch**: `001-email-task-management` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-email-task-management/spec.md`

## Summary

Deliver a simple task list scoped by an entered email address, with create,
list, complete, and delete operations. Persist task changes in PostgreSQL
through a Spring Boot REST API. After a successful create or first completion,
the backend calls a shared-secret-protected Cloudflare Worker, which sends the
notification through Resend. Task changes remain committed if notification
delivery fails, and the UI receives a clear notification status.

## Technical Context

**Language/Version**: Java 21; JavaScript for React/Vite and Cloudflare Worker

**Primary Dependencies**: Spring Boot 3, Spring Data JPA, React, Vite, Resend
API, Wrangler

**Storage**: PostgreSQL

**Testing**: JUnit 5 and Spring MVC test support; Vitest and React Testing
Library; focused Worker tests with external HTTP calls stubbed

**Target Platform**: Railway (backend and PostgreSQL), Vercel (frontend),
Cloudflare Workers (notification Worker)

**Project Type**: Full-stack web application with separate frontend, backend,
and notification Worker

**Performance Goals**: Load the normal task list within 2 seconds. Complete
create and completion requests, including a bounded notification attempt,
within 5 seconds. When delivery is available, the notification arrives within
1 minute.

**Constraints**: No login or email verification; anyone who knows an email
address can access its tasks. Task changes must not be rolled back if email
delivery fails. Shared secrets and provider credentials must remain in
environment/platform-managed variables and outside the frontend bundle.
Deployments use Railway CLI, Vercel CLI, and Wrangler.

**Scale/Scope**: Academic application; one task list per entered email and a
small set of CRUD and notification flows. No production-scale throughput
target is defined.

## Constitution Check (Before and After Design)

| Principle | Gate | Evidence |
|---|---|---|
| Simplicity and Academic Scope | PASS | Three small deployable parts follow the requested architecture; no account or queue subsystem is added. |
| Approved Technology Stack | PASS | Java 21, Spring Boot 3, Maven, PostgreSQL, React/Vite, and Cloudflare Worker are used as specified. |
| Proportionate Tests | PASS | Focused tests cover task behavior, UI flows, Worker validation, and notification failure without a comprehensive test platform. |
| Secret Management | PASS | Worker shared secret and Resend key are server-side environment/platform secrets; no secrets are exposed to Vite. |
| CLI-Based Deployment | PASS | Railway, Vercel, and Wrangler CLIs are the deployment paths. |

No constitution violations or exceptions are required.

The check was repeated after producing `research.md`, `data-model.md`,
`contracts/`, and `quickstart.md`. It remains PASS: the design preserves the
approved stack, keeps secrets server-side in environment configuration, uses
focused tests, and introduces no unnecessary deployment or authentication
subsystems.

## Project Structure

### Documentation (this feature)

```text
specs/001-email-task-management/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── tasks-api.yaml
│   └── notification-worker.md
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── pom.xml
└── src/
    ├── main/java/com/tasknotify/
    │   ├── TaskNotifyApplication.java
    │   ├── task/
    │   │   ├── Task.java
    │   │   ├── TaskRepository.java
    │   │   ├── TaskService.java
    │   │   └── TaskController.java
    │   ├── notification/WorkerNotificationClient.java
    │   └── config/CorsConfiguration.java
    ├── main/resources/application.yml
    └── test/java/com/tasknotify/
frontend/
├── package.json
└── src/
    ├── App.jsx
    ├── api/tasks.js
    ├── components/
    │   ├── EmailEntryForm.jsx
    │   ├── TaskForm.jsx
    │   └── TaskList.jsx
    └── test/
worker/
├── package.json
├── wrangler.jsonc
├── src/index.js
└── test/
```

**Structure Decision**: Use one directory per separately deployed component.
Keep backend task logic together under `task/`, isolate the Worker client and
CORS configuration, and keep the React app limited to the email entry, task
form, list, and API client. The repository currently contains no application
source, so these are proposed paths for implementation rather than existing
files.
