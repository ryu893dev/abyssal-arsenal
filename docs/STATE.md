# STATE.md — Current Development Checkpoint

- Current Phase: Phase 0 (進行中)
- Last Completed Task: T-001
- Next Task ID: T-002
- Build Status: Passed
- Last Updated: 2026-12-11

## Completed Summary
- T-001 で Vite、TypeScript (strict)、React、Tailwind CSS、vite-plugin-pwa、Vitest を導入。npm スクリプトとロックファイルを追加した。
- タイトルとインライン SVG（`src/ui/ArsenalMark.tsx`）を表示する初期画面を作成。ゲームロジックは未実装。

## Verified
- Node.js 24.22.3 / npm 11.19.1 で `npm ci`、`npm run typecheck`、`npm run build`、`npm run test`（1件成功）を確認。`npm audit` の検出は0件。
- 本番ビルドでマニフェストと Service Worker の生成を確認。`npm run dev` で起動し、Chromium（390x844）で初期画面と Tailwind CSS の適用を確認した。

## Known Issues / Notes for Next Session
- 次は T-002 のデザインシステム構築。アイコンには専用 SVG または Canvas を使い、絵文字は使わない。PWA の専用アイコンとオフライン対応の仕上げは T-030。
- `workbox-build@7.4.1` の間接依存の脆弱性対策として `glob` を overrides で指定。Workbox 更新時に再確認すること。
