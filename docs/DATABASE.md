# Database foundation · Phase 1.3

PostgreSQL 17 migrations under supabase/migrations are authoritative. The
[local workflow](../supabase/README.md) requires no hosted database.
Public means eligible for the Data API, subject to grants and RLS. The private
schema is excluded. See [permissions](SECURITY.md).

## Implemented relationships

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : provisions
  PROFILES ||--o{ USER_ROLES : holds
  ROLES ||--o{ USER_ROLES : defines
  PROFILES ||--o{ USER_TARGET_EXAMS : selects
  EXAMS ||--o{ USER_TARGET_EXAMS : selected
  EXAM_AUTHORITIES ||--o{ EXAM_FAMILIES : groups
  EXAM_FAMILIES ||--o{ EXAMS : contains
  EXAMS ||--o{ EXAM_CYCLES : schedules
  EXAM_CYCLES ||--o{ EXAM_PATTERNS : versions
  SOURCE_REFERENCES o|--o{ EXAM_PATTERNS : substantiates
  EXAM_PATTERNS ||--o{ EXAM_SECTIONS : orders
  EXAM_SECTIONS ||--o{ SECTION_TOPICS : maps
  EXAMS ||--o{ EXAM_TOPICS : maps
  SUBJECTS ||--o{ TOPICS : organizes
  TOPICS o|--o{ TOPICS : subdivides
  TOPICS ||--o{ SECTION_TOPICS : covers
  TOPICS ||--o{ EXAM_TOPICS : covers
  QUESTIONS ||--o{ QUESTION_VERSIONS : versions
  SOURCE_REFERENCES o|--o{ QUESTION_VERSIONS : substantiates
  QUESTION_VERSIONS ||--o{ QUESTION_TOPICS : maps
  TOPICS ||--o{ QUESTION_TOPICS : tags
  QUESTION_VERSIONS ||--o{ QUESTION_EXAMS : maps
  EXAMS ||--o{ QUESTION_EXAMS : tags
  QUESTION_VERSIONS ||--o{ QUESTION_TRANSLATIONS : localizes
  QUESTION_VERSIONS ||--o{ QUESTION_OPTIONS : orders
  QUESTION_OPTIONS ||--o{ OPTION_TRANSLATIONS : localizes
  QUESTION_TRANSLATIONS ||--o{ OPTION_TRANSLATIONS : includes
  QUESTION_OPTIONS ||--o| QUESTION_ANSWER_KEYS : identifies
  QUESTION_TRANSLATIONS ||--o| QUESTION_EXPLANATIONS : explains
  QUESTION_VERSIONS ||--o{ TRANSLATION_ASSIGNMENTS : delegates
  PROFILES ||--o{ TRANSLATION_ASSIGNMENTS : receives
```

The standalone private audit_logs table retains actor and entity UUIDs without
foreign keys so account deletion does not erase audit history. Event times use
timestamptz. Correlate events by transaction ID. See the security guide for
retention and access.

## Configuration and taxonomy

A family is a discovery card. OSSSC groups independent recruitments with
separate cycles. Catalog publication is independent of rule verification.
Section counts and exact numeric marks roll up to a pattern's declared totals.
The totals are intentionally redundant to catch mismatches with source material.
The gross maximum includes qualifying sections. Merit and qualifying flags
are independent. Penalty is a nonnegative amount to subtract. Optional timed
sections share the overall time budget. A null section language list inherits
the pattern languages. Verification requires matching totals, supported
languages, a complete duration and verified official evidence. Archive a
verified pattern before verifying its replacement in the same transaction.

Topics form a same-subject hierarchy of arbitrary depth, including micro-topics.
A parent must exist first. Reparent by adding a new node and explicitly remapping
future content. Exam-level and section-level mappings support reuse. Keep
source evidence append-only. Only trusted operators maintain catalog, taxonomy,
official sources and pattern data.

## Question lifecycle

The stable questions row fixes provenance. A revision holds immutable format,
difficulty, optional source, year and shift. Map revisions to exams and topics.
Use ordered option positions shared by all languages. The composite foreign
key on the private answer row binds it to one option of that exact version.
Store explanations privately per translation.

Draft → review → verified → published → archived. Review may return to draft.
Only draft children can change. Entering review requires a topic, a translated
stem, at least two options, complete option translations and one valid key.
Verified PYQs additionally require official verified evidence and an exam link.
The public draft RPC accepts editorial or AI-generated practice only. Trusted
operators must verify provenance and rights before recording official material.
An editor must never put answers or hints in visible text.

Create corrections as new revision numbers under the existing identity through
a trusted transaction. Archive the previous publication and publish its verified
replacement atomically. Retain prior revisions. Foreign keys restrict deletion,
and history triggers protect versions. Unpublish catalog rows instead of
deleting them. Auth deletion cascades to profiles, roles, translation assignments
and target preferences. Revisit retention before creating real student records.

Only single-answer MCQs are implemented. Additional formats may add version-bound
payloads and scoring validators. Future media should reference private Storage
objects via revision and locale, with independent access policies.

## Proposed examination engine · no tables or scoring implemented

```mermaid
erDiagram
  TESTS ||--o{ TEST_VERSIONS : revisions
  TEST_VERSIONS ||--o{ TEST_SECTIONS : includes
  TEST_SECTIONS ||--o{ TEST_QUESTIONS : orders
  QUESTION_VERSIONS ||--o{ TEST_QUESTIONS : pins
  TEST_VERSIONS ||--o{ EXAM_ATTEMPTS : instantiates
  PROFILES ||--o{ EXAM_ATTEMPTS : owns
  EXAM_ATTEMPTS ||--o{ ATTEMPT_ANSWERS : saves
  TEST_QUESTIONS ||--o{ ATTEMPT_ANSWERS : identifies
  EXAM_ATTEMPTS ||--o{ SCORE_SUMMARIES : revisions
```

Pin the exact test, pattern, question revisions, chosen language and randomized
order at server start. Persist the server deadline and immutable manifest for
recovery. Use an answer row per attempt and ordered question, with a revision
counter, review flag and stale-write rejection. Lock the attempt and finalize
once per idempotency key, enforcing the server deadline. Compute exact penalties,
qualifying results and merit scores separately in trusted code. Return a saved
result on retries. Check ownership and release policy before disclosing any
explanation or answer. Regrading should append an approved audited score
revision retaining the original outcome. Decide release schedules, interruption
allowances, randomization, rounding, appeal authority and retention before implementation.

## Phase 1.4 accounts

Migration 20261225000600 extends profiles with nullable full_name for legacy
accounts, updated_at, onboarding_step and onboarding_completed_at. The Auth
insert trigger accepts a bounded name, ignores other metadata and provisions
only student access. A missing profile can be repaired via ensure_profile().
All user RPCs derive the UUID from auth.uid(). No client supplies an owner.

save_account locks that profile, advances basic → targets → finish and
atomically replaces preferences in the targets and settings operations.
An empty selection is valid. available_targets requires published ancestors,
a non-development family and an individual exam with a verified pattern.
A restrictive insert policy enforces the same check on direct inserts.
Duplicate IDs collapse to one selection. Profile edits and target changes
emit audit events without names or email. my_roles returns only caller roles.

## Fixed practice paper

Migration 00700 adds private.practice_attempts linked to profiles with
cascade deletion. One open attempt per student. The authenticated-only
practice_mock function locks the owner's row, accepts zero-based answers
and flags, and finalizes on submission or first access after 20 minutes.
No background job is required. JSON maps suit this bounded paper.
Preserve mixed-v1 ordering, answers and explanations in server-only paper.ts
because review scores are derived at read time. Version changes require a
new identifier and dispatch by paper before introducing another paper.
General test composition and attempt analytics remain future work.

Migration 00800 adds practice_history(), an authenticated, owner-scoped
read of the five latest completed mixed-v1 attempts. Expired attempts count
at their deadline even before the next visit. Dashboard rendering grades
responses server-side and passes only scores and IST finish times to the UI.
