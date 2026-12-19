# Secret Santa, Sorted — Architecture Plan & DynamoDB Schema

## 1. Implementation Plan

1. **Repository & Infrastructure (`template.yaml`, `amplify.yml`)**: npm workspaces monorepo (`packages/shared`, `packages/backend`, `packages/frontend`) with AWS SAM defining DynamoDB (single table), Cognito User Pool (organiser only), API Gateway HTTP API (with JWT authorizer on organiser routes only), Lambda (Node.js 22 TypeScript), and Amplify Hosting build config.
2. **Core Engine (`packages/shared`)**: Pure TypeScript randomised backtracking Hamiltonian cycle generator + minimal-disruption dropout splicing & 3-segment swap repair (with backtracking fallback). Deterministic seeded RNG hook for thorough unit testing with `node --test`.
3. **Backend API (`packages/backend`)**: Single-table DynamoDB repository with `TransactWriteCommand` atomic draws/repairs, SHA-256 hashed 256-bit participant tokens, organiser endpoints that strictly never read or return `ASSIGN#*` or wishlist text, and a zero-dependency local dev server mirroring the exact API routes for instant local preview/demo.
4. **Frontend (`packages/frontend`)**: React + Vite + TypeScript + Tailwind CSS with Fraunces & Inter typography, evergreen `#0F2A22` / cream `#F6F1E7` / muted gold `#C8A24A` / berry `#7B273A` palette, low-opacity snowfall canvas (`prefers-reduced-motion` aware), 3D gift-card flip reveal, one-time confetti burst, and all 6 mobile-first screens.
5. **Verification & Documentation**: Unit tests for draw/dropout/edge cases, TypeScript builds for all packages, frontend production build, `sam validate`, live local end-to-end API smoke test, README with Mermaid architecture diagram and AI tools disclosure, and clean logical git commits.

## 2. DynamoDB Single-Table Schema (`SecretSantaTable`)

- **Keys**: `PK` (S), `SK` (S)
- **Billing**: `PAY_PER_REQUEST`, SSE enabled
- **GSI1** (`GSI1PK`, `GSI1SK`): Invite code lookup & participant token-hash lookup
- **GSI2** (`GSI2PK`, `GSI2SK`): Organiser's groups ordered by creation time

| Entity | PK | SK | Key Attributes | GSI1 | GSI2 |
|---|---|---|---|---|---|
| Group | `GROUP#<groupId>` | `META` | `groupId`, `organiserSub`, `name`, `budgetInr`, `exchangeDate`, `inviteCode`, `status` (`OPEN` \| `DRAWN`), `participantCount`, `drawnAt`, `createdAt`, `updatedAt` | `INVITE#<inviteCode>` / `GROUP` | `ORG#<organiserSub>` / `GROUP#<createdAt>#<groupId>` |
| Forbidden Pair | `GROUP#<groupId>` | `FORBIDDEN#<pairId>` | `pairId`, `a`, `b`, `kind` (`ID` \| `NAME`), `createdAt` | — | — |
| Participant | `GROUP#<groupId>` | `PART#<participantId>` | `participantId`, `name`, `wishlist`, `status` (`ACTIVE` \| `DROPPED`), `tokenHash`, `revealedAt`, `notificationNote`, `joinedAt`, `updatedAt` | `TOKEN#<sha256(token)>` / `PARTICIPANT` | — |
| Assignment | `GROUP#<groupId>` | `ASSIGN#<giverId>` | `giverId`, `receiverId`, `version`, `updatedAt` | — | — |
| Notification Log | `GROUP#<groupId>` | `NOTIF#<ts>#<participantId>` | `participantId`, `reason` (`DROPOUT_SPLICE` \| `DROPOUT_REPAIR`), `message`, `createdAt` | — | — |

### Privacy Invariants Enforced by Schema & API
- Organiser endpoints **never** query `ASSIGN#*` and **never** return `wishlist` contents or `tokenHash`.
- Participant raw tokens (256-bit random `base64url`) are returned **once** on join and stored only as `SHA-256(token)`.
- On dropout, the organiser receives only `{ remainingCount, affectedCount }` (never *who* was affected, preventing inference on small groups).
