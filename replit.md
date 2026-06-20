# TeacherHub

A mobile app where teachers create accounts, share teaching documents, tests, and video links with each other across schools and provinces.

## Run & Operate

- Mobile app: Expo workflow (`artifacts/mobile: expo`) — scan QR code via Expo Go app on your phone
- `pnpm --filter @workspace/api-server run dev` — run the API server (not used by mobile currently)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) with expo-router
- State: AsyncStorage (local persistence, no backend DB for mobile)
- API: Express 5 (api-server exists but mobile is frontend-only for now)

## Where things live

- Mobile app: `artifacts/mobile/`
- App screens: `artifacts/mobile/app/`
- Auth context: `artifacts/mobile/context/AuthContext.tsx`
- Data context: `artifacts/mobile/context/DataContext.tsx`
- Colors: `artifacts/mobile/constants/colors.ts`

## Architecture decisions

- Mobile app is frontend-only (AsyncStorage) — no DB provisioned on first build.
- Seed data (3 demo teachers + 5 demo resources) seeded on first launch via `SEEDED_KEY = "teacherhub_seeded_v2"`.
- Teacher accounts are stored in AsyncStorage under key `teacherhub_users`.
- Seed teachers (id: seed-1, seed-2, seed-3) have no email/password — they are demo-only.

## Product

- Teachers register with name, email, school, province, grade, subject
- Browse and filter resources (documents, tests, video links) on the Feed tab
- Explore tab: search resources and teachers by keyword
- Share tab: upload new resources (with optional external link)
- Profile tab: view own stats, bio, phone, TikTok, other links; edit profile; logout
- Resource detail: view full details, open external links, like, see teacher profile
- Teacher profile: view bio, contact info, TikTok, links, all their resources

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Seed data is controlled by `SEEDED_KEY = "teacherhub_seeded_v2"` — bump the key to re-seed.
- Do NOT restart the Expo workflow for normal code changes (HMR handles it). Restart only for package installs or Metro errors.
- To clear all app data during testing, bump the SEEDED_KEY constant in DataContext.tsx.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for mobile development guidelines
