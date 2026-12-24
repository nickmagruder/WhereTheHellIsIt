# Where the Hell Is It?

A cross-platform app for tracking physical items and their locations, with photo support. Built for small teams and families.

**Stack:** React Native (Expo) + Next.js · AWS AppSync (GraphQL) · Aurora Serverless v2 (PostgreSQL) · AWS Cognito · AWS CDK

See `tutorial.md` for a step-by-step build log and `AGENTS.md` for the full architecture reference.

---

## Changelog

> Newest entries at top.

### 2026-12-24

Upgrade to Expo SDK 58 (#15)

- `apps/mobile` moves from Expo SDK 52 to 58: `expo-router` 58.1, React Native 0.88 and React 19.3, plus the peer packages Expo Router needs
- `packages/ui-mobile` has matching `react` and `react-native` dev dependencies, so the lockfile doesn't keep an older React Native
- `pnpm audit --audit-level=high` passes: 0 high advisories, down from 3
- Removed the `tar`, `@expo/metro-config>postcss` and `@expo/plist>@xmldom/xmldom` overrides. The `tar` one broke `expo prebuild`, which now works for Android
- `engines.node` is now `^22.13.0 || ^24.3.0 || >=26.0.0`, the range React Native 0.88 accepts
- Not tested: native builds, devices, iOS prebuild and NativeWind

### 2026-12-23 (2)

Follow clankers standards (#6)

- Agents follow the standard git flow in clankers `standards/git.md`: branch, commit, push, open the PR and get an AI review. "Git is handled by the user" is gone
- `AGENTS.md` working rules keep only this repo's facts: public repo, disabled deploys, the project board, changelog order and PLAN.md marks. The end-of-task steps point to clankers
- `AGENTS.md` also lists the key files, and tells tools that don't load the global rules to read them first

### 2026-12-23

Fix most of the `pnpm audit` failure (#11)

- Raised direct dependencies: `next` 15.5.31, `aws-cdk-lib` 2.279.0 with the matching `aws-cdk` CLI, `vitest` 4, `zod` 4, `drizzle-orm` 0.45 and `@graphql-codegen/cli` 7
- Refreshed vulnerable transitive packages in the lockfile
- Overrides: `tar` raised to `^8.2.0`; added scoped ones for `postcss` (under `next` and `@expo/metro-config`) and `@xmldom/xmldom` (under `@expo/plist`)
- `validateEnv` uses zod 4's `error.issues`, and now has tests
- Still open: 3 high advisories in `image-size` and `decode-uri-component`, which come in through Expo SDK 52

### 2026-03-17 (7)

Phase 1.2: Drizzle Schema

- Created `packages/db/src/schema/` with all 6 table definitions in FK dependency order: `users`, `spaces`, `space_members`, `locations`, `items`, `photos`
- `roleEnum` (`pgEnum`) and `uploadStatusEnum` enforced at DB level
- `ltree` column in `locations` via `customType` + GIST index; self-referential `parent_id` FK deferred to migration SQL (TypeScript circular inference workaround)
- `search_vector` in `items` via `customType` + `generatedAlwaysAs` (GENERATED ALWAYS AS STORED); GIN indexes on `search_vector` and `tags` array
- `photos.primary_photo_id` circular FK with `items` deferred to migration SQL
- Created `packages/db/drizzle.config.ts`; updated `packages/db/src/index.ts`
- Added `db:generate`, `db:migrate`, `db:studio`, `db:seed` scripts to root `package.json`
- Drizzle ORM v0.36 API notes: index third arg is array (not object); `generatedAlwaysAs` takes 1 arg; GIN/GIST via `.using(method, column)`
- All 24 turbo tasks (`lint` + `type-check`) pass

### 2026-03-17 (6)

Fix audit: add `pnpm.overrides` for `tar` (forced `>=7.5.11`) and `fast-xml-parser` (forced `>=5.5.6`) to resolve 7 high-severity transitive CVEs from `@expo/cli` and `@aws-sdk/*`; audit now passes with 0 high/critical findings

### 2026-03-17 (5)

Fix CI: remove redundant `version: 9` from all three workflow pnpm setup steps — `pnpm/action-setup@v4` reads the version from `packageManager` in `package.json` automatically; specifying both causes `ERR_PNPM_BAD_PM_VERSION`

### 2026-03-17 (4)

Phase 1.1: Docker Compose for Local Dev

- Created `docker-compose.yml` — PostgreSQL 16 Alpine with `pg_trgm` loaded via `shared_preload_libraries`; matches `DATABASE_URL` in `.env.example` (dev:dev@localhost:5432/wherethehellistit)
- Named volume `pgdata` for persistent local data between restarts
- `ltree` and `pg_trgm` extensions enabled in migrations via `CREATE EXTENSION IF NOT EXISTS` (bundled with PostgreSQL 16, no extra install needed)
- Start with: `docker compose up -d`

### 2026-03-17 (3)

Phase 0: Foundation — Monorepo, Tooling, CI scaffolded

- Created root `package.json` (pnpm workspaces, turbo scripts), `pnpm-workspace.yaml`, `turbo.json` (v2 "tasks" format: lint → type-check → test → build)
- Created `tsconfig.base.json` (strict: true, exactOptionalPropertyTypes: true, moduleResolution: bundler)
- Created `.eslintrc.base.js` + `.eslintrc.js` (ESLint 8, @typescript-eslint v7, jsx-a11y, prettier)
- Created `.prettierrc`, `.gitignore`, `.nvmrc` (Node 22), `.env.example`
- Scaffolded all 9 packages with package.json + tsconfig.json + src/index.ts + vitest.config.ts (passWithNoTests: true): tokens, config, db, graphql, auth, api, ui-web, ui-mobile, test-utils
- Scaffolded apps/web (Next.js 15) and apps/mobile (Expo SDK 52) stubs
- Implemented `packages/config/src/env.ts` — Zod schema + validateEnv() for all 15 environment variables
- Created `infra/` CDK project: cdk.json (tsx runner), bin/app.ts (all 6 stacks + cdk-nag AwsSolutionsChecks + cost tags), lib/config.ts, 6 stub stacks (AuthStack, DatabaseStack, StorageStack, ApiStack, LambdaStack, WebStack)
- Created `.github/workflows/ci.yml` (lint + type-check + test + cdk synth + pnpm audit), deploy-staging.yml (disabled until Phase 3), deploy-prod.yml (manual trigger, disabled until Phase 11)

### 2026-03-17 (2)

- Added working rules to `CLAUDE.md`: user handles git; Claude must update changelog, docs, and memory at end of every task

### 2026-03-17

- Initialized repository
- Completed architecture planning phase (ADRs 001–006)
- Created `CLAUDE.md` architecture reference
- Created `tutorial.md` build log
