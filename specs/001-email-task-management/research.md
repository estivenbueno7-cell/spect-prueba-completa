# Research: Email Task Management

## Decisions

### Project shape and implementation language

- **Decision**: Use three small deployable parts: `backend/` (Java 21 and
  Spring Boot 3), `frontend/` (React with Vite using JavaScript), and
  `worker/` (Cloudflare Worker using JavaScript).
- **Rationale**: This follows the user's specified stack while avoiding an
  additional frontend language choice or a shared framework.
- **Alternatives considered**: TypeScript for the frontend and Worker. It is
  not required by the request and would add setup for this academic project.

### Task API and persistence

- **Decision**: Expose task CRUD under `/api/tasks`; persist tasks in
  PostgreSQL through Spring Data JPA. Include the entered email in list and
  mutation requests and scope every operation by the normalized email.
- **Rationale**: This meets the requested endpoint and prevents accidental
  cross-email list operations while preserving the explicit no-login model.
- **Alternatives considered**: Add account registration or email verification.
  The user explicitly selected email-only access without verification.

### Email-only access boundary

- **Decision**: Treat the email as a list key, not as proof of identity.
  Anyone who knows an address can access its tasks. The application is
  therefore scoped to an academic demonstration and must not be used for
  sensitive task data.
- **Rationale**: This records the user's explicit access-model choice and its
  privacy consequence instead of implying authentication that does not exist.
- **Alternatives considered**: One-time email verification or a browser-bound
  token. Both were rejected by the user's selection of email-only access.

### Notification integration and failure behavior

- **Decision**: After a task write commits, the backend sends a POST to the
  Cloudflare Worker. It includes the event, recipient, task identifier, and
  title; the shared secret is sent only in `x-secret`. The Worker validates
  the secret and payload, then calls Resend. On delivery failure, retain the
  task change and return clear notification-failure feedback to the user.
- **Rationale**: This follows the requested service boundary and satisfies the
  requirement that mail failure does not undo a successful task operation.
  Resend documents sending email from Cloudflare Workers and supports
  idempotency keys; use an event/task key to avoid duplicate sends on safe
  retries.
- **Alternatives considered**: Send email directly from the browser (rejected
  because it would expose provider credentials); send through the backend
  directly (rejected because the user specified a Worker); add a queue/outbox
  and retry subsystem (rejected as unnecessary complexity for the stated
  scope).
- **References**:
  - [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
    describes encrypted secret bindings available through the Worker
    environment.
  - [Resend with Cloudflare Workers](https://resend.com/docs/send-with-cloudflare-workers)
    documents Worker-based sending, a `RESEND_API_KEY`, verified sender
    domains, and idempotency keys.

### Secret and browser configuration

- **Decision**: Store the shared Worker secret and Resend API key as
  environment/platform-managed secrets. Keep the Worker endpoint and public
  backend URL as non-secret configuration; expose no secret to Vite client
  variables.
- **Rationale**: Vite documents that variables prefixed with `VITE_` are
  statically bundled into client code and must not contain secrets.
- **Alternatives considered**: Put the Worker secret or Resend key in frontend
  build configuration (rejected because browser users can inspect bundled
  values).
- **References**:
  - [Vite environment variables and modes](https://vite.dev/guide/env-and-mode)
    explains that `VITE_*` values are exposed in client-side bundles.

### CORS and deployment configuration

- **Decision**: Allow only the deployed Vercel frontend origin and explicitly
  configured local development origin in backend CORS settings. Configure
  per-environment variables in Railway, Vercel, and Wrangler rather than
  committing credentials.
- **Rationale**: This keeps the browser integration scoped to known frontends
  and follows the constitution's environment-variable and CLI deployment
  requirements.
- **Alternatives considered**: Allow every origin (rejected for deployed
  configuration); commit environment-specific credentials (prohibited by the
  constitution).

### Focused test strategy

- **Decision**: Use Spring Boot's JUnit-based test support for task validation,
  email scoping, state transitions, and notification failure behavior; use
  Vitest with React Testing Library for the key task-list flows; add focused
  Worker tests for secret rejection, payload validation, and Resend request
  construction, with provider HTTP calls stubbed.
- **Rationale**: These cover the user-visible and security-boundary behavior
  without requiring production credentials or a broad testing platform.
- **Alternatives considered**: Full browser automation and live-provider
  integration for every test (rejected as excessive and dependent on external
  accounts for a small academic project).
