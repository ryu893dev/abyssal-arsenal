# STATE.md — Current Development Checkpoint

- Current Phase: Phase 0 (進行中)
- Last Completed Task: T-002
- Next Task ID: T-003
- Build Status: Passed
- Last Updated: 2026-12-11

## Completed Summary
- T-001 で Vite、TypeScript (strict)、React、Tailwind CSS、vite-plugin-pwa、Vitest を導入。npm スクリプトとロックファイルを追加した。
- タイトルとインライン SVG（`src/ui/ArsenalMark.tsx`）を表示する初期画面を作成。ゲームロジックは未実装。
- T-002 で配色変数、書体、等幅数字、SVG紋章と再利用可能な MetalFrame、Safe Area 対応の縦画面を実装。

## Verified
- T-002 完了時に `npm run typecheck`、`npm run build`、`npm run test`（2件成功）を確認。
- T-002 で Chromium（375×812、390×844、430×932、1280×900）での表示、460px上限、Safe Area 擬似指定、等幅数字を確認。

## Known Issues / Notes for Next Session
- 次は T-003 の数値処理とゲームデータ型。
- `workbox-build@7.4.1` の間接依存の脆弱性対策として `glob` を overrides で指定。Workbox 更新時に再確認すること。
