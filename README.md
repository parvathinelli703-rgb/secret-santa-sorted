**Live demo:** https://secret-santa-sorted-cfv2fq.amplify.app

# Secret Santa, Sorted

A calm, privacy-first winter gift-exchange web app built for a 2-day hackathon and deployed on AWS.

Organisers create a group (name, INR budget, exchange date, and forbidden pairs), share one invite link, and run the draw. Participants join **without an account**, leave a private wishlist, and reveal their single sealed match behind a 256-bit personal link. **Nobody — including the organiser — can see anyone else's assignment.**

---

## Architecture

```mermaid
flowchart TB
    subgraph Client["Users (Mobile-First Web App)"]
        Org["Organiser Browser"]
        Part["Participant Browser<br/>(no account)"]
    end

    subgraph Edge["AWS Amplify Hosting"]
        SPA["React + Vite + TypeScript + Tailwind<br/>(Referrer-Policy: no-referrer)"]
    end

    subgraph Auth["Amazon Cognito"]
        Pool["Organiser User Pool<br/>(Email + Password JWT)"]
    end

    subgraph API["Amazon API Gateway (HTTP API)"]
        GW["Routes:<br/>/groups* (JWT Auth)<br/>/invite* & /p/* (Public / Token Auth)"]
    end

    subgraph Compute["AWS Lambda (Node.js 22 · arm64 · TypeScript)"]
        OrgFn["OrganiserFunction<br/>groups.ts"]
        PartFn["ParticipantFunction<br/>participants.ts"]
        Engine["@sss/shared<br/>Single-cycle draw +<br/>dropout splice/repair"]
    end

    subgraph Data["Amazon DynamoDB"]
        DDB[("SecretSantaTable<br/>Single-table (PK/SK)<br/>GSI1: Invite & TokenHash<br/>GSI2: Organiser Groups")]
    end

    Org --> SPA
    Part --> SPA
    Org -. "Sign up / Sign in" .-> Pool
    SPA -- "Bearer ID Token" --> GW
    SPA -- "Invite code / 256-bit token" --> GW
    GW -- "OrganiserJwt authorizer" --> OrgFn
    GW -- "No Cognito required" --> PartFn
    OrgFn --> Engine
    OrgFn -- "TransactWrite<br/>(never reads ASSIGN# for GET)" --> DDB
    PartFn -- "SHA-256 token lookup<br/>(reads own ASSIGN# only)" --> DDB
```

### Privacy & Security Guarantees

1. **Organiser stays blind**: `GET /groups`, `GET /groups/{id}`, `POST /groups/{id}/draw`, and `POST /groups/{id}/participants/{pid}/dropout` never return `ASSIGN#*`, participant tokens, or private wishlist text.
2. **Hashed personal links**: Every participant receives a 256-bit random `base64url` token returned once on join. Only its `SHA-256` hash is stored in DynamoDB (`GSI1PK = TOKEN#<hash>`).
3. **Referrer protection**: Both `index.html`, `amplify.yml`, and API responses enforce `Referrer-Policy: no-referrer` so secret tokens in `/waiting/<token>` and `/reveal/<token>` never leak in HTTP headers.
4. **Private dropout updates**: When a participant drops out, the organiser receives only `{ remainingCount, affectedCount }` — never *who* was affected (which would leak who drew the dropped guest on small groups).

---

## Core Algorithm (`packages/shared`)

- **Single-cycle draw (`runDraw`)**: Randomised backtracking with minimum-remaining-values (MRV) start selection and forward-checking degree pruning. Produces one Hamiltonian cycle covering all participants with zero self-draws and all forbidden pairs honoured. Fails with clear, specific errors when impossible (e.g., isolated participant or bipartite graph like $K_{2,3}$ with no Hamiltonian cycle).
- **Graceful dropout (`handleDropout`)**:
  1. **Direct splice** (`SPLICE`): Removes `B` and reconnects `A → B → C` as `A → C`. Only `A` is notified; every other assignment is untouched.
  2. **3-segment swap repair** (`SWAP_REPAIR`): If `A → C` is forbidden, splits the remaining path `C … A` into three segments and reconnects `A → Y`, `W → C`, `X → Z`, preserving the single-cycle invariant while keeping every other edge identical (prefers single-node relocations first; 3 givers notified).
  3. **Minimum-change backtracking fallback** (`BACKTRACK_REPAIR`): For tightly constrained graphs where no 3-segment swap exists, searches with existing edges prioritised first, or returns `422 IMPOSSIBLE_REPAIR` if no valid single cycle remains.

---

## DynamoDB Single-Table Schema

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full key layout table.

| Entity | `PK` | `SK` | GSIs |
|---|---|---|---|
| Group | `GROUP#<groupId>` | `META` | `GSI1`: `INVITE#<code>` / `GROUP` · `GSI2`: `ORG#<sub>` / `GROUP#<ts>#<id>` |
| Forbidden Pair | `GROUP#<groupId>` | `FORBIDDEN#<pairId>` | — |
| Participant | `GROUP#<groupId>` | `PART#<participantId>` | `GSI1`: `TOKEN#<sha256(token)>` / `PARTICIPANT` |
| Assignment | `GROUP#<groupId>` | `ASSIGN#<giverId>` | — |
| Notification Log | `GROUP#<groupId>` | `NOTIF#<ts>#<participantId>` | — |

---

## Local Setup & Quickstart

**Prerequisites**: Node.js >= 20, npm.

```bash
# 1. Install all workspaces
npm install

# 2. Run unit tests for draw & dropout logic
npm test

# 3. Start local in-memory API server (port 4000, mirrors all Lambda routes)
npm run dev:api

# 4. In a second terminal, start the React frontend (port 5173)
npm run dev:web
```

Open `http://localhost:5173`:
- Click **Start exchange** → **Continue as local host** to explore the 3-step wizard and dashboard (a seeded group is ready with invite code `SNOW2026`).
- Visit `/join/SNOW2026` to join as a guest without an account.

---

## AWS Deployment

**Prerequisites**: AWS CLI configured with credentials, AWS SAM CLI, and an AWS account.

### 1. Deploy Backend & Infrastructure (AWS SAM)

```bash
sam build -t template.yaml
sam deploy --guided --region ap-south-1
```

Suggested parameters:
- `StageName`: `prod`
- `AllowedOrigin`: initially `*`, then tighten to your Amplify Hosting URL (e.g., `https://main.d123456.amplifyapp.com`) once deployed.

Note the CloudFormation **Outputs**:
- `ApiEndpoint`
- `UserPoolId`
- `UserPoolClientId`
- `AwsRegion`

### 2. Deploy Frontend (AWS Amplify Hosting)

1. Push this repository to GitHub/GitLab.
2. In **AWS Amplify Console** → **Create new app**, connect the repo. Amplify automatically detects `amplify.yml`.
3. Add these environment variables in Amplify (see `packages/frontend/.env.example`):
   ```env
   VITE_API_URL=<ApiEndpoint>
   VITE_COGNITO_REGION=<AwsRegion>
   VITE_COGNITO_USER_POOL_ID=<UserPoolId>
   VITE_COGNITO_CLIENT_ID=<UserPoolClientId>
   ```
4. Deploy. Because this is a client-side SPA, configure a rewrite rule in Amplify Console → **Rewrites and redirects**:
   - Source: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json)$)([^.]+$)/>`
   - Target: `/index.html`
   - Type: `200 (Rewrite)`
5. Re-run `sam deploy` setting `AllowedOrigin` to your Amplify URL for strict CORS.

---

## Repository Structure

```text
secret-santa-sorted/
├── template.yaml              # AWS SAM infrastructure as code
├── amplify.yml                # AWS Amplify Hosting build spec & security headers
├── ARCHITECTURE.md            # Implementation plan & DynamoDB schema
└── packages/
    ├── shared/                # Pure TS draw/dropout engine, types, node:test unit tests
    ├── backend/               # DynamoDB repository, Lambda handlers, local dev server
    └── frontend/              # React + Vite + Tailwind app (all 6 screens + motion)
```

---

## AI Tools Used

- **Antigravity (Google DeepMind agentic coding assistant, Gemini model)**: Used for architecture planning, drafting TypeScript algorithms and unit tests, scaffolding AWS SAM infrastructure, designing and implementing the React/Tailwind UI components, running automated verification checks, and writing documentation. All code, invariants, and tests were reviewed and verified locally.

---

## License

MIT — built for the Winter & Festive Season Hackathon.
