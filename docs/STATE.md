# STATE.md — Current Development Checkpoint

- Current Phase: Phase 0 (進行中)
- Last Completed Task: T-003
- Next Task ID: T-004
- Build Status: Passed
- Last Updated: 2026-12-11

## Completed Summary
- T-001 で Vite、TypeScript (strict)、React、Tailwind CSS、vite-plugin-pwa、Vitest を導入。npm スクリプトとロックファイルを追加した。
- タイトルとインライン SVG（`src/ui/ArsenalMark.tsx`）を表示する初期画面を作成。ゲームロジックは未実装。
- T-002 で配色変数、書体、等幅数字、SVG紋章と再利用可能な MetalFrame、Safe Area 対応の縦画面を実装。
- T-003 でsrc/engine に和英の数値表示、安全演算、武器・Affix・呪い・敵・転生の型、Zod によるセーブスキーマ v1 と初期値を追加。

## Verified
- T-003 完了時に `npm run typecheck`、`npm run build`、`npm run test`（20件成功）を確認。
- T-002 で Chromium（375×812、390×844、430×932、1280×900）での表示、460px上限、Safe Area 擬似指定、等幅数字を確認。

## Known Issues / Notes for Next Session
- 次は T-004 の保存基盤。saveSchema で復元データを検証する。演算は安全整数範囲に制限し、範囲外の正確な整数表示には bigint を使う。
- `workbox-build@7.4.1` の間接依存の脆弱性対策として `glob` を overrides で指定。Workbox 更新時に再確認すること。
