# Feature Specification: Email Task Management

**Feature Branch**: `Not created`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "App de tareas. El usuario ingresa su correo, crea tareas con título y descripción, ve su lista, marca tareas como completadas y las elimina. Al crear una tarea y al completarla recibe un correo de notificación. No hay login."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and View Tasks by Email (Priority: P1)

As a user, I enter an email address to view the tasks associated with it and
create a task with a title and optional description without creating an account.

**Why this priority**: Task creation and access to the corresponding list are
the minimum useful task-management experience.

**Independent Test**: From a fresh page, enter an email, create a task, and
verify that the task appears in the list for that email and that a creation
notification is sent to it.

**Acceptance Scenarios**:

1. **Given** an email with no associated tasks, **When** the user opens the
   task list for that email, **Then** the list is empty and the user can create
   a task without registering or logging in.
2. **Given** a valid email and a non-empty task title, **When** the user
   creates a task with a description, **Then** the task appears in that
   email's list and a creation notification is sent to the entered email.
3. **Given** tasks associated with one email, **When** the user enters a
   different email, **Then** those tasks are not shown in the other email's
   list.

---

### User Story 2 - Complete a Task (Priority: P2)

As a user, I mark an incomplete task as completed and receive an email
notification of that change.

**Why this priority**: Completion is the primary way to track progress and is
the second event for which the user requested a notification.

**Independent Test**: Create a task, mark it complete, and verify its completed
state and the corresponding email notification.

**Acceptance Scenarios**:

1. **Given** an incomplete task in the current email's list, **When** the user
   marks it complete, **Then** the list shows it as completed and a completion
   notification is sent to the entered email.
2. **Given** a completed task, **When** the user views the list again,
   **Then** the task remains visibly completed.
3. **Given** a task already marked complete, **When** the user attempts to
   complete it again, **Then** it remains completed and no additional
   completion notification is sent.

---

### User Story 3 - Delete a Task (Priority: P3)

As a user, I remove a task from the list associated with the entered email.

**Why this priority**: Removing unwanted tasks completes the requested
management lifecycle but is not required to create and track tasks.

**Independent Test**: Create a task, delete it, and verify that it no longer
appears in the list.

**Acceptance Scenarios**:

1. **Given** a task in the current email's list, **When** the user deletes it,
   **Then** it no longer appears in that list.
2. **Given** a task associated with a different email, **When** the user
   attempts to delete it from the current email's list, **Then** the task is
   unchanged.

### Edge Cases

- A missing or malformed email is rejected with a clear message and does not
  create or retrieve tasks.
- A blank task title is rejected; an empty description is allowed.
- If notification delivery is unavailable, the task creation or completion
  remains saved and the user is told that the notification could not be sent.
- Repeating a completion action does not send duplicate completion emails.
- A task not associated with the currently entered email cannot be completed
  or deleted through that email's list.
- Email comparisons ignore leading or trailing whitespace and treat
  capitalization consistently.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST let a user enter an email address without
  registering or logging in.
- **FR-002**: The system MUST associate each task with the email address
  entered when the task is created.
- **FR-003**: The system MUST show the tasks associated with the entered email
  and MUST NOT show tasks associated with a different entered email.
- **FR-004**: The system MUST validate the email address before retrieving or
  changing tasks.
- **FR-005**: The system MUST let a user create a task with a required title
  and an optional description.
- **FR-006**: The system MUST send a creation notification to the task's
  associated email after a task is created.
- **FR-007**: The system MUST let a user mark an incomplete task as completed
  and show its completed state in the list.
- **FR-008**: The system MUST send one completion notification to the task's
  associated email when it is first marked complete.
- **FR-009**: The system MUST let a user delete a task associated with the
  entered email and remove it from that email's list.
- **FR-010**: The system MUST reject task changes for tasks not associated
  with the email used to access the list.
- **FR-011**: Failure to send a notification MUST NOT undo a successfully
  created or completed task, and the user MUST receive clear feedback.
- **FR-012**: The system MUST treat email addresses consistently regardless
  of surrounding whitespace or capitalization.

### Key Entities *(include if feature involves data)*

- **Task**: A user-created item with a title, optional description, completion
  state, associated email address, and creation time.
- **Email address**: The address entered by the user and used to associate and
  retrieve tasks and to receive notifications. It is not verified as proof of
  identity.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In an end-to-end evaluation, a user can enter an email, create a
  task, and find it in the corresponding list in under two minutes.
- **SC-002**: In all acceptance tests, tasks appear only in the list for the
  email address associated with them.
- **SC-003**: When notification delivery is available, 100% of successful task
  creations and first completions in end-to-end tests produce one matching
  email within one minute.
- **SC-004**: A user can create, view, complete, and delete tasks without
  creating an account or performing a login flow.

## Assumptions

- The project is an academic application and is not intended for sensitive or
  confidential task data.
- The user explicitly selected email-only access without verification. Anyone
  who knows an email address can view, create, complete, or delete tasks
  associated with it; the email address is not an authentication factor.
- A task title is required and its description may be empty.
- A completed task is not reopened in this feature; notification is sent only
  on its first transition to completed.
- Deletion removes the task from the user's list and does not send an email.
- If email delivery fails, the task change remains successful and the user is
  informed of the notification failure.
