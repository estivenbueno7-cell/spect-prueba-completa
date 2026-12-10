# Quickstart: Email Task Management

This guide validates the task flows and notification integration without
committing or displaying credentials.

## Prerequisites

- Java 21 and Maven
- Node.js and npm
- PostgreSQL available locally or through the configured Railway environment
- Wrangler CLI for local Worker testing and deployment
- A Resend account with a verified sender domain for real email delivery

## Configure Environment

Provide values through the local shell or deployment platform's environment
configuration; do not commit a populated secrets file.

Backend:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `NOTIFICATION_WORKER_URL`
- `WORKER_SHARED_SECRET`
- `FRONTEND_ORIGIN`

Worker:

- `NOTIFICATION_SHARED_SECRET` (same value as backend `WORKER_SHARED_SECRET`)
- `RESEND_API_KEY`
- `EMAIL_FROM` (address on the verified sender domain)

Frontend:

- `VITE_API_BASE_URL` (public backend URL only; never put a secret in a
  `VITE_*` variable)

## Run and Validate Locally

1. Start PostgreSQL and provide its connection values to the backend.
2. Start the Worker locally with Wrangler and configure its secret values
   without printing them.
3. Start the backend with `mvn spring-boot:run` from `backend/`.
4. Start the frontend with `npm install` and `npm run dev` from `frontend/`.
5. Run focused backend tests with `mvn test` from `backend/`.
6. Run frontend tests with `npm test` from `frontend/`.
7. Run the Worker test command defined in `worker/package.json`; tests stub
   the Resend HTTP request and never require a real API key.

## End-to-End Scenarios

1. Enter a valid email address. Verify that an empty task list is displayed
   without account registration or login.
2. Create a task with a title and description. Verify it appears in the list
   and one creation email is sent when the Worker and Resend are available.
3. Enter a different email. Verify the first address's tasks are not listed.
4. Mark the task complete. Verify its completed state and one completion
   email.
5. Repeat the completion action. Verify no second completion email is
   requested.
6. Delete the task and verify it no longer appears in the list.
7. Make the Worker unavailable and create or complete a task. Verify the task
   change remains saved and the UI reports that its notification failed.
8. Submit an invalid email or blank title. Verify the request is rejected with
   a clear validation message and no task or email is created.
9. Attempt a Worker request with a missing or incorrect `x-secret`. Verify it
   is rejected and no email is sent.

## Deployment Smoke Check

Deploy the backend and database with Railway CLI, the frontend with Vercel
CLI, and the Worker with Wrangler. Configure the production frontend origin
for backend CORS and add each secret through its provider's environment or
secret configuration. After deployment, repeat scenarios 1–6 using a
non-sensitive test email address.
