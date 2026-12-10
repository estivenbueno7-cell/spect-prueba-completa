# Tasks: Email Task Management

**Input**: Design documents from `specs/001-email-task-management/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`,
`contracts/`, and `quickstart.md`

**Tests**: Focused tests are required by the project constitution and are
included for the task API, frontend flows, and Worker boundary.

**Organization**: Tasks are grouped by user story so each story can be
implemented and validated as an incremental delivery.

## Phase 1: Setup

**Purpose**: Initialize each deployable project and shared repository hygiene.

- [ ] T001 [P] Create the Java 21 Spring Boot 3 Maven project and test dependencies in `backend/pom.xml` and `backend/src/main/java/com/tasknotify/TaskNotifyApplication.java`
- [ ] T002 [P] Create the React/Vite JavaScript project and test scripts in `frontend/package.json` and `frontend/vite.config.js`
- [ ] T003 [P] Create the Cloudflare Worker project and Wrangler configuration in `worker/package.json` and `worker/wrangler.jsonc`
- [ ] T004 [P] Add ignore rules for build output, dependencies, and local secret files in `.gitignore`

---

## Phase 2: Foundational

**Purpose**: Complete shared persistence, runtime configuration, and the
notification service boundary before user-story work.

- [ ] T005 [P] Configure PostgreSQL connection properties and allowed frontend origins through environment variables in `backend/src/main/resources/application.yml` and `backend/src/main/java/com/tasknotify/config/CorsConfiguration.java`
- [ ] T006 [P] Implement the JPA Task entity and repository; define `Task.id`, `Task.ownerEmail`, `Task.title`, `Task.description`, `Task.completed`, `Task.createdAt`, and `Task.completedAt` exactly as constrained in `specs/001-email-task-management/data-model.md` in `backend/src/main/java/com/tasknotify/task/Task.java` and `backend/src/main/java/com/tasknotify/task/TaskRepository.java`
- [ ] T007 [P] Implement `POST /notify` secret and payload validation, Resend request handling, and mocked-HTTP tests in `worker/src/index.js` and `worker/test/index.test.js`
- [ ] T008 [P] Implement and test the backend notification client using the `x-secret` header, configured Worker URL, bounded timeout, and no secret logging in `backend/src/main/java/com/tasknotify/notification/WorkerNotificationClient.java` and `backend/src/test/java/com/tasknotify/notification/WorkerNotificationClientTest.java`

**Checkpoint**: All components build, environment configuration is external,
the Task persistence model is available, and the Worker rejects unauthorized
or invalid requests.

---

## Phase 3: User Story 1 - Create and View Tasks by Email (Priority: P1)

**Goal**: Let a user enter an email, create tasks, see that email's task list,
and receive a creation notification without registering or logging in.

**Independent Test**: From a fresh page, enter a valid email, create a task,
verify it appears only in that email's list, and verify one creation email
when the notification service is available.

### Tests for User Story 1

- [ ] T009 [P] [US1] Test task creation, email normalization and scoping, title/description validation, notification failure behavior, and the create/list HTTP contract in `backend/src/test/java/com/tasknotify/task/TaskServiceTest.java` and `backend/src/test/java/com/tasknotify/task/TaskControllerTest.java`
- [ ] T010 [P] [US1] Test email entry, task creation, list rendering, validation feedback, and notification status in `frontend/src/test/TaskManagement.test.jsx`

### Implementation for User Story 1

- [ ] T011 [US1] Implement normalized email-scoped task creation and listing in `TaskService`; use `Task.ownerEmail`, `Task.title`, `Task.description`, and `Task.createdAt` as defined in `specs/001-email-task-management/data-model.md` in `backend/src/main/java/com/tasknotify/task/TaskService.java`
- [ ] T012 [US1] Implement `GET /api/tasks` and `POST /api/tasks` with request validation and contract response shapes in `backend/src/main/java/com/tasknotify/task/TaskController.java`
- [ ] T013 [US1] After a create transaction commits, request one `TASK_CREATED` notification and return `sent` or `failed` without rolling back the task in `backend/src/main/java/com/tasknotify/task/TaskController.java`
- [ ] T014 [US1] Implement email entry, task creation, list display, and clear API/notification feedback in `frontend/src/App.jsx`, `frontend/src/components/EmailEntryForm.jsx`, `frontend/src/components/TaskForm.jsx`, `frontend/src/components/TaskList.jsx`, and `frontend/src/api/tasks.js`

**Checkpoint**: A user can create and view tasks by email, and creation
notifications are requested without account registration.

---

## Phase 4: User Story 2 - Complete a Task (Priority: P2)

**Goal**: Let a user mark a task complete and receive one completion
notification.

**Independent Test**: Use a task in the email's list, mark it complete, and
verify its state and a single completion email. Repeat the action and verify
that no duplicate notification is sent.

### Tests for User Story 2

- [ ] T015 [P] [US2] Test first completion, repeated completion, email scoping, notification failure, and the completion HTTP contract in `backend/src/test/java/com/tasknotify/task/TaskCompletionTest.java` and `backend/src/test/java/com/tasknotify/task/TaskControllerTest.java`
- [ ] T016 [P] [US2] Test completion state and notification feedback in `frontend/src/test/TaskCompletion.test.jsx`

### Implementation for User Story 2

- [ ] T017 [US2] Implement the one-way completion transition; set `Task.completed` and `Task.completedAt` according to `specs/001-email-task-management/data-model.md` in `backend/src/main/java/com/tasknotify/task/TaskService.java`
- [ ] T018 [US2] Implement `PATCH /api/tasks/{id}/complete` scoped by the entered email and matching `specs/001-email-task-management/contracts/tasks-api.yaml` in `backend/src/main/java/com/tasknotify/task/TaskController.java`
- [ ] T019 [US2] Request a `TASK_COMPLETED` notification only for the first committed completion and return `not_sent_duplicate` for repeated completion in `backend/src/main/java/com/tasknotify/task/TaskController.java`
- [ ] T020 [US2] Add a completion action and completed-state display to `frontend/src/components/TaskList.jsx` and handle its response in `frontend/src/api/tasks.js`

**Checkpoint**: A task can be completed once, remains visibly completed, and
does not generate duplicate completion emails.

---

## Phase 5: User Story 3 - Delete a Task (Priority: P3)

**Goal**: Let a user remove a task from the list associated with the entered
email.

**Independent Test**: Delete a task from the current email's list and verify it
is absent; verify a different email cannot delete it.

### Tests for User Story 3

- [ ] T021 [P] [US3] Test deletion, missing tasks, email-scoped ownership, and the delete HTTP contract in `backend/src/test/java/com/tasknotify/task/TaskDeletionTest.java` and `backend/src/test/java/com/tasknotify/task/TaskControllerTest.java`
- [ ] T022 [P] [US3] Test task removal from the visible list and deletion error feedback in `frontend/src/test/TaskDeletion.test.jsx`

### Implementation for User Story 3

- [ ] T023 [US3] Implement deletion scoped to `Task.id` and `Task.ownerEmail` as defined in `specs/001-email-task-management/data-model.md` in `backend/src/main/java/com/tasknotify/task/TaskService.java`
- [ ] T024 [US3] Implement `DELETE /api/tasks/{id}?email=...` and return not-found for a task outside the entered email's list in `backend/src/main/java/com/tasknotify/task/TaskController.java`
- [ ] T025 [US3] Add a delete action and remove successfully deleted tasks from the list in `frontend/src/components/TaskList.jsx` and `frontend/src/api/tasks.js`

**Checkpoint**: A user can delete tasks from their email-scoped list without
changing tasks associated with another email.

---

## Phase 6: Polish and Cross-Cutting Concerns

**Purpose**: Verify the full flow, deployment configuration, and secret
handling.

- [ ] T026 [P] Verify environment variable names, allowed CORS origins, and secret-free configuration guidance in `specs/001-email-task-management/quickstart.md`
- [ ] T027 Run the local validation and CLI deployment smoke scenarios in `specs/001-email-task-management/quickstart.md`

---

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; tasks T001–T004 can run in parallel.
- **Foundational (Phase 2)**: Starts after Setup; tasks T005–T008 can run in
  parallel because they own separate files and components.
- **User Story 1 (Phase 3)**: Starts after Foundation; its test tasks T009 and
  T010 can run in parallel, followed by implementation.
- **User Story 2 (Phase 4)**: Starts after User Story 1 because it extends the
  shared task-list UI and API flow; tests T015 and T016 can run in parallel.
- **User Story 3 (Phase 5)**: Starts after User Story 2 to avoid conflicts in
  the shared service, controller, and list files; tests T021 and T022 can run
  in parallel.
- **Polish (Phase 6)**: Starts after all desired stories are complete.

### Story Completion Order

`Setup -> Foundational -> US1 -> US2 -> US3 -> Polish`

### Parallel Opportunities

- Setup: T001, T002, T003, and T004 work in independent paths.
- Foundation: T005, T006, T007, and T008 work in separate components.
- Each story's backend and frontend test files can be prepared in parallel.
- Implementation within a story is sequenced where tasks modify the same
  service, controller, or React list component.

## Parallel Examples

### Setup

```text
T001 backend project scaffold
T002 frontend project scaffold
T003 Worker project scaffold
T004 repository ignore rules
```

### User Story 1 Tests

```text
T009 backend service tests
T010 frontend flow tests
```

## Implementation Strategy

### MVP First

1. Complete Setup and Foundational tasks.
2. Complete User Story 1.
3. Validate email-scoped task creation/listing and creation email independently.
4. Stop for an academic demonstration if only the MVP is needed.

### Incremental Delivery

1. Deliver US1 as the basic useful task-list experience.
2. Add US2 completion and its email notification.
3. Add US3 deletion.
4. Run the full quickstart and CLI deployment smoke scenarios.
