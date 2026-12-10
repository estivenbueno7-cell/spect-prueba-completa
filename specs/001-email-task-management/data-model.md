# Data Model: Email Task Management

## Task

Represents one user-created task. Tasks are scoped by the entered email
address; no account or verified owner entity exists.

| Field | Type | Constraints and behavior |
|---|---|---|
| `id` | UUID | Required, unique, generated when a task is created. |
| `ownerEmail` | String | Required, valid email, maximum 254 characters. Trim surrounding whitespace and normalize to lowercase before storage and comparison. |
| `title` | String | Required; trim surrounding whitespace; 1–200 characters after trimming. |
| `description` | String or null | Optional; 0–2,000 characters. Empty input is stored as an empty value or null consistently. |
| `completed` | Boolean | Required; defaults to `false`. A task may transition from false to true once. |
| `createdAt` | UTC timestamp | Required; assigned on creation and immutable. |
| `completedAt` | UTC timestamp or null | Null until first completion; assigned at the completion transition and then immutable. |

### Lifecycle

1. Creation stores a task with `completed = false`, `createdAt` assigned, and
   `completedAt = null`.
2. The first completion sets `completed = true` and assigns `completedAt`.
   Repeating the operation leaves the entity unchanged and does not request
   another completion email.
3. Deletion removes the task. This feature does not retain a deleted-task
   record.

### Ownership and Privacy

`ownerEmail` is a list key, not an authenticated identity. Every list or
mutation operation includes the normalized email and applies it in the same
query/update/delete condition as the task ID. A task belonging to another
email is treated as not found. Anyone who knows an address can use it; this
model is intended only for non-sensitive academic data.

## Notification Event (Transient)

No notification entity is persisted for this feature.

| Field | Type | Constraints and behavior |
|---|---|---|
| `eventType` | Enum | `TASK_CREATED` or `TASK_COMPLETED`. |
| `taskId` | UUID | Required; identifies the triggering task. |
| `recipientEmail` | String | Required; copied from the normalized task owner email. |
| `taskTitle` | String | Required; copied from the task for message content. |
| `idempotencyKey` | String | Deterministic per event and task, such as `<eventType>/<taskId>`. |

The backend sends this event only after the task write commits. The Worker
validates its shared secret and payload before requesting a Resend email. A
delivery error does not undo the committed task change.
