# AIコーディングエージェント共通指示

## Project Overview

フレームワーク非依存、実行時依存ゼロ、ビルド・APIキー不要の地図リンク選択ライブラリ。実装はルートのmap-link-chooser.jsとmap-link-chooser.css。READMEとdocs/features/map-link-chooser/current-spec.mdを先に読む。バックエンド・DBはない。

## Commands

- `npm test`: 既存Nodeテスト。個別は `node --test tests/links.test.js`。
- `git diff --check`: 差分の空白確認。
- `git status --short`、`git diff`: 作業前後の変更確認。
- examples/index.htmlをブラウザーで開く: 手動デモ。

READMEはNode.js 18以上。lint/buildは未定義。必要性がない依存インストールやlockファイル生成は避ける。

## Code Style

既存の素のJavaScript、IIFE、strict mode、class、CommonJSとブラウザーグローバルの公開方式を尊重する。既存ファイルの書式に合わせ、無関係な整形をしない。表示文字列にはtextContentを使う。HTTP(S)以外のURL拒否を維持する。

## Testing

docs/testing-policy.mdに従う。変更した契約を確認するテストとnpm testを実行し、結果・未実施・理由を報告する。外部サービスの公式仕様適合と実表示は別に確認し、Nodeテストだけで実機対応を保証しない。

## Git Workflow

作業前に既存の変更・未追跡ファイルを確認し、他者の成果を上書き・削除しない。ブランチ名やコミット形式の既存規約は確認されていないため、依頼や組織規約に従う。コミット・push・公開・デプロイは依頼の権限範囲でのみ行う。

## Boundaries

公開API、組み込みIDと順序、CSS契約、座標検証、依存ゼロ構成を変更するときは影響と根拠を明示する。DB・認証・通信・ログ・依存・CIを無関係に追加しない。Secretsや個人情報を文書・ログへ出力しない。外部URLや本番手順を推測で確定しない。文書だけの依頼では実装・設定を変更しない。

## Workflow

1. 依頼範囲、README、現行仕様、関連実装とテスト、作業ツリーを確認する。
2. 実装事実、変更案、未確認事項を分け、既存文書との矛盾を記録する。
3. 最小の差分を作り、変更に応じて検証する。
4. 機能のcurrent-spec.mdとchange-log.mdを更新し、結果・根拠・未確認事項を報告する。

## 指示ファイルの役割

- AGENTS.md: 複数ツール共通のリポジトリ全体の作業指示。
- Steering: 長期的な設計・開発方針を補足する役割。現在このリポジトリには存在しない。
- Issue単位のai-instructions.md: 個別依頼の範囲・完了条件・制約を補足する役割。現在存在しない。
- docs/specs/1/: Issue #1の要件・設計・試験・タスク草案。共通指示や現行仕様の代わりにしない。

ツール固有の指示ファイルは今回の調査では見つからない。指示の複製を増やさず、必要な場合は共通文書を参照する。明示された依頼を優先し、矛盾や判断不能な事項を隠さない。
