# Odisha ExamLab engineering rules

Use this file as the entry point for future sessions. Follow the linked project policies.

## Before work

- Read [the tracker](PROJECT_TRACKER.md), the current [roadmap](docs/ROADMAP.md)
  milestone and relevant documentation before implementation. Inspect Git status,
  existing code, configuration and tests before modifying anything.
- State the scope and a short plan. Make the smallest sufficient change in small,
  reviewable steps. Never rewrite unrelated files or components. Preserve user
  changes, working features and public interfaces. Implement only the assigned
  task, never unrelated roadmap features.
- Ask for approval before irreversible changes, major architecture changes,
  breaking changes, deployment, purchases or paid integrations. Obtain explicit
  authorization before committing, pushing or merging.

## Implementation

- Use pnpm and strict TypeScript. Separate UI, business logic, validation,
  database access and server operations. Reuse existing code and avoid
  duplication, unnecessary dependencies and speculative abstractions.
- Use environment variables. Never expose credentials, service-role keys or
  protected answer keys in code, logs, client bundles or responses. Authorize
  on the server, validate untrusted input and use least-privilege PostgreSQL
  RLS and version-controlled migrations.
- Never fabricate exam data, previous-year questions (PYQs), official sources,
  answer keys or test results. Follow [content policy](docs/CONTENT_POLICY.md).

## Completion

- Test changed functionality and relevant regressions. Follow the applicable
  [testing gates](docs/TESTING.md), inspect the diff and review untracked files.
  Report failures and skipped checks. Never claim behavior works without actual
  verification.
- Update relevant documentation after architectural changes, record decisions
  and keep the tracker and changelog current. Report limitations and costs.
