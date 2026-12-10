# Notification Worker Contract

## Backend to Worker

- **Method and path**: `POST /notify`
- **Authentication**: Required `x-secret` header; compare against the
  Worker-side secret configured outside source control. Reject missing or
  incorrect values with `401` before sending an email.
- **Request JSON**:

```json
{
  "eventType": "TASK_CREATED",
  "taskId": "00000000-0000-4000-8000-000000000001",
  "recipientEmail": "user@example.edu",
  "taskTitle": "Read chapter one",
  "idempotencyKey": "TASK_CREATED/00000000-0000-4000-8000-000000000001"
}
```

- `eventType` is `TASK_CREATED` or `TASK_COMPLETED`.
- The Worker validates the event type, task ID, recipient address, and title.
- The Worker sends the message using the Resend API and a server-side
  `RESEND_API_KEY`; the sender address must belong to a verified Resend
  domain.
- The backend sends this request after its database transaction commits. It
  uses a bounded timeout. A Worker/provider error is surfaced as
  `notificationStatus: failed` in the task API response and does not roll back
  the task mutation.

## Worker Responses

- `200`: Email accepted by Resend; body contains a non-secret delivery
  reference.
- `400`: Invalid JSON or unsupported event.
- `401`: Missing or invalid `x-secret`.
- `502`: Resend rejected the request or could not accept the email.

Responses MUST NOT include the shared secret or Resend API key. The frontend
never calls this endpoint directly and never receives either secret.

## Environment Configuration

The backend's `WORKER_SHARED_SECRET` and Worker secret
`NOTIFICATION_SHARED_SECRET` contain the same randomly generated value. The
Worker also receives `RESEND_API_KEY` and `EMAIL_FROM` through its protected
configuration. Do not put secret values in Vite variables, committed files,
logs, or examples.
