# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── emoji-memory-match/ # 🎮 Emoji Memory Match web game
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Emoji Memory Match Game (`artifacts/emoji-memory-match`)

A full-featured memory card matching game with 20 progressive levels.

### Features
- **20 Progressive Levels**: 2×2 (Level 1) → 10×6 (Level 20)
- **Flip Animations**: Framer Motion 3D card flip effects
- **Match/Mismatch Effects**: Color-coded visual feedback
- **Game Header**: Live level, moves count, timer, and progress bar
- **Level Select Screen**: Grid of 20 levels with lock/unlock state persisted in localStorage
- **Level Complete Modal**: Stars rating, stats, Next Level / Replay buttons
- **Unity Ads Integration**: Interstitial after every 2nd level; Rewarded ad to unlock next level
  - Falls back to a simulated countdown overlay in demo/dev mode
  - Replace `your_unity_game_id` in `src/lib/unityAds.ts` with your actual Unity Game ID

### Key Files
- `src/App.tsx` — Root app, handles screen routing, unlock logic, ad triggers
- `src/lib/gameData.ts` — Level configs, emoji pool, card generation
- `src/lib/unityAds.ts` — Unity Ads SDK wrapper with demo fallback
- `src/hooks/useGame.ts` — Core game logic (flip, match, timer)
- `src/components/GameCard.tsx` — 3D flip card component
- `src/components/GameBoard.tsx` — Responsive grid board
- `src/components/GameHeader.tsx` — HUD (level, moves, timer, progress)
- `src/components/LevelCompleteModal.tsx` — Win/loss modal with stars
- `src/pages/LevelSelect.tsx` — Level picker with reward ad button
- `src/pages/GamePage.tsx` — Game screen orchestrator

### Unity Ads Setup
1. Register at https://unity.com/products/unity-ads
2. Create a game project and get your Game ID
3. Set `GAME_ID` in `src/lib/unityAds.ts`
4. Set `TEST_MODE = false` for production
5. Update placement IDs to match your Unity dashboard

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/`.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec and Orval codegen config.

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.
