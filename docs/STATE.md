# STATE.md — Current Development Checkpoint

- Current Phase: Phase 1 (完了)
- Last Completed Task: T-008
- Next Task ID: T-009
- Build Status: Passed
- Last Updated: 2026-12-12

## Completed Summary
- T-001 で Vite、TypeScript (strict)、React、Tailwind CSS、vite-plugin-pwa、Vitest を導入。npm スクリプトとロックファイルを追加した。
- タイトルとインライン SVG（`src/ui/ArsenalMark.tsx`）を表示する初期画面を作成。
- T-002 で配色変数、書体、等幅数字、SVG紋章と再利用可能な MetalFrame、Safe Area 対応の縦画面を実装。
- T-003 で src/engine に和英の数値表示、安全演算、武器・Affix・呪い・敵・転生の型、Zod によるセーブスキーマ v1 と初期値を追加。
- T-004 でIndexedDB 優先・localStorage 代替の自動保存（15秒、visibilitychange）、重要イベント用 saveNow、UTF-8 Base64 復元と出力、JSON 出力、v0→v1 移行と上書き防止を実装。
- T-005 で純粋TSの60Hz戦闘更新、独立した両手の攻撃間隔、反撃・撃破・再挑戦・階層進行とバケット計算を追加。クリ率は100ごとに確定昇格し端数だけ抽選（倍率1/1.8/3.5/8/20）。
- T-006 で上部44dvhのCanvas、60Hz固定更新、DPR・リサイズ対応、祭壇背景キャッシュ、騎士と亡霊、HP・進行ゲージ、戦闘記録を実装。
- T-007 で4種の武器軌跡・火花、撃破25ms／血撃35ms／オーバーキル45ms／神撃55msの最長停止、減衰シェイク、反転フラッシュと放物線の数値表示を実装。
- T-008 でWeb Audio合成（4武器SE・±6%・クリティカル低音、Dマイナー／フリジアン8小節）、コンプレッサーとリミッター、タップ解除・復帰、上部の個別ミュートと音量調整を追加。
- 配信基盤として main への push で dist を GitHub Pages に配信するワークフローを追加。開発時は /、ビルドとプレビューでは /abyssal-arsenal/ を使用。

## Verified
- Pages対応後に npm ci（キャッシュ使用）、npm run typecheck、npm run build、npm run test（58件成功）を確認。Chromium 390×844 で開発・プレビュー両方の戦闘、プレビューのマニフェストと Service Worker のスコープ、オフライン再読み込みを確認。
- T-008 完了時に `npm run typecheck`、`npm run build`、`npm run test`（58件成功）を確認。Chromiumで初回タップ・BGM/SE別操作を確認。OfflineAudioContextで4種・BGM・無音を測定し、毎秒120回の神撃＋BGMでピーク約0.74。390×844・DPR 2で音声＋双剣血撃は単独実行で約60fps、ビルド同時実行で約44fps。
- T-007 完了時に `npm run typecheck`、`npm run build`、`npm run test`（55件成功）を確認。Chromiumで試し斬り4武器×5階層のタップと表示ダメージ、階層進行を確認。
- T-006 完了時に `npm run typecheck`、`npm run build`、`npm run test`（52件成功）を確認。Chromium 375×812、390×844、430×932、1280×900で寸法とDPR 1〜3を確認。390×844・DPR 2は高さ371.36px、120フレーム平均約60fps（実機未測定）。
- T-005 完了時に `npm run typecheck`、`npm run build`、`npm run test`（51件成功）を確認。
- T-004 完了時に `npm run typecheck`、`npm run build`、`npm run test`（36件成功）を確認。
- T-002 で Chromium（375×812、390×844、430×932、1280×900）での表示、460px上限、Safe Area 擬似指定、等幅数字を確認。
- T-004 で Chromium の IndexedDB と、IndexedDB を無効にした場合の localStorage で、15秒周期の保存とセーブコード復元後の再読み込みを確認。npm audit は検出0件。

## Known Issues / Notes for Next Session
- 初回は Settings → Pages → Build and deployment → Source で GitHub Actions を選択。必要に応じて Actions → Deploy to GitHub Pages → Run workflow から main を実行。公開先は https://ryu893dev.github.io/abyssal-arsenal/ 。
- 次は T-009。Phase 2 の武器マスターデータとSVGを実装する。試し斬り・階層進行・音量はセッション限り。iOS／Android実機で音色と音声解除、フレームレートを要確認。
- 保存処理は src/main.tsx で起動する。将来のセーブ管理 UI は同一セッションの exportCode / importCode を使用すること。新しいデータと競合した場合は再読み込みが必要。
- 演算は安全整数範囲に制限し、範囲外の正確な整数表示には bigint を使う。
- `workbox-build@7.4.1` の間接依存の脆弱性対策として `glob` を overrides で指定。Workbox 更新時に再確認すること。
