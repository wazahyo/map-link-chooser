# Issue #4 実装作業の分解

作成日: 2026-12-02。状態: 推奨案を採用し、合意範囲の実装・検証を完了。[requirements.md](requirements.md)、[design.md](design.md)、[test-plan.md](test-plan.md) を読み合わせた。基準コミット: `4694859c8ba983f45a81568af05388c2775dd117`。

チェック欄は推奨案採用後の進捗。初稿の未決事項はrequirements.md末尾の契約で更新し、実績を以下の完了記録に記載する。Issue本文は変更せず、ここに分解する。

## 依存順

1で現行の互換性を調査し、2で新設定の契約を確定する。3・4で設定解決と検証を責務別に実装し、5・6で自動確認、7で必要な手動確認、8で最終文書を更新する。3・4は同じファイルなので順に差分を作る。現在実現済みの機能は再実装しない。

## 1. 調査: 現行の設定・例外・変更反映を記録

- [x] 対象ファイル（参照）: map-link-chooser.js、tests/links.test.js、tests/browser.js、README.md、docs/features/map-link-chooser/current-spec.md。結果記録: docs/specs/4/requirements.md、docs/specs/4/test-plan.md。
- 前提: Issue #4本文と既存仕様を読解済み。
- 完了条件: T-01/04～10/12/14の既存経路を確認し、設定の省略/空/不正/重複、HTTP、表示名文字列化、検証時点、非表示URL関数の非実行、options変更・point共有を現行事実と未確認に分ける。変更の必要性を推測で決めない。
- 確認コマンド: `git status --short`、`git rev-parse HEAD`、`npm test`、`node --check map-link-chooser.js`。
- レビュー単位: 調査記録のみ。製品の検証を厳格化しない。

## 2. 文書: 新しい設定契約と合否条件を確定

- [x] 対象ファイル: docs/specs/4/requirements.md、docs/specs/4/design.md、docs/specs/4/test-plan.md、docs/specs/4/tasks.md。
- 前提: 1の結果、Requirementsの要確認事項への回答。
- 完了条件: 上書き形式・対象項目・識別、優先順位、省略/空/null/重複、不正値、検証の時点・失敗単位・例外、生成後の反映、対象環境をAC-1～5/C-1へ対応づける。既存受理入力を拒否する案は互換性との競合を明記し、判断前に採用しない。暫定ケースは確定または保留理由を記録する。
- 確認コマンド: `git diff -- docs/specs/4`、`git diff --check`。未追跡文書は `Get-Content docs/specs/4/requirements.md,docs/specs/4/design.md,docs/specs/4/test-plan.md,docs/specs/4/tasks.md` で確認する。
- レビュー単位: 設定契約と期待結果の文書差分。未決事項に依存する実装へ先行しない。

## 3. 実装: 組み込みの端末条件上書きを解決

- [x] 対象ファイル: map-link-chooser.js。
- 前提: 2で設定形式・優先順位・対象範囲が確定。
- 完了条件: AC-2の確定入力を受けて呼び出し用の有効設定を解決し、既存フィルターへ適用する。共有の組み込み定義を変更せず、他インスタンスへ影響しない。ID文字列と既存独自オブジェクト、既定4種・全6ID・順序を維持。表示名/URL上書きは2で対象となった場合だけ含める。
- 確認コマンド: `git diff -- map-link-chooser.js`、`node --check map-link-chooser.js`、`npm test`。
- レビュー単位: 設定解決の最小差分。新API・グローバル登録・URL生成式・DOM・CSSの改修を混ぜない。

## 4. 実装: 確定した新設定の検証を追加

- [x] 対象ファイル: map-link-chooser.js。
- 前提: 2のエラー契約確定、3の設定解決差分。
- 完了条件: 新形式に必要な検証を定めた時点・失敗単位で行い、例外を隠さない。既存の座標・HTTP(S)・独自URL関数・label変換と例外伝播を維持。非表示項目の検証順とURL関数の実行可否を確定条件どおりにする。追加検証が不要なら理由を記録して対象外とする。
- 確認コマンド: `git diff -- map-link-chooser.js`、`node --check map-link-chooser.js`、`npm test`。
- レビュー単位: 検証とエラーの責務。既存形式全体の厳格化・HTTPS限定・ドメイン制限等を暗黙に導入しない。

## 5. テスト: 設定解決と互換性のNode回帰確認

- [x] 対象ファイル: tests/links.test.js。
- 前提: 2の確定期待、3・4の該当作業。
- 完了条件: T-01～12/14/15で関連する確定ケースを追加し、端末別の組み込み上書き、優先順位、独自との混在、例外、副作用、インスタンス非干渉を確認。既存14件と重複させず、ネットワークを不要にする。未決の挙動を正解として固定しない。
- 確認コマンド: `node --test tests/links.test.js`、`npm test`、`git diff -- tests/links.test.js`。
- レビュー単位: API・設定の自動テストのみ。端末模擬を実機成功とは記録しない。

## 6. テスト: 新設定と画面の一致をブラウザーで自動確認

- [x] 対象ファイル: tests/browser.js、tests/browser.html。
- 前提: 5と対象ブラウザー環境の確定。
- 完了条件: T-13/14に対応し、新設定のgetLinks()と画面のラベル・順序・URL・空一覧・端末フィルターが一致することを確認。既存18項目の開閉・フォーカス・CSSも回帰確認し、Nodeとは別に結果を保存する。追加例の形式は実装済みの契約と一致させる。
- 確認コマンド: `node --check tests/browser.js`、`git diff -- tests/browser.js tests/browser.html`。tests/browser.htmlをブラウザーで開いて実行する。npm testの成功をDOM検証の代替にしない。
- レビュー単位: ブラウザーテストとその操作用UI。製品の画面やデザインは変更しない。

## 7. テスト: 合意した環境で設定例と異常系を手動確認

- [x] 対象ファイル（参照）: tests/browser.html、examples/index.html、README.md、map-link-chooser.js。結果記録: docs/specs/4/test-plan.md。
- 前提: 2で実機/模擬・外部確認範囲と担当を確定、5・6完了。
- 完了条件: T-13/15～18の該当範囲について、設定例、画面、失敗時の既存表示、必要なら実遷移を確認。OS・ブラウザー・端末・入力・例外・証跡を記録し、実機不足・外部障害を成功としない。認証・権限・DBは追加せず、対象外の確認は理由を記録する。
- 確認コマンド: `npm test`、`git diff --check`は回帰・差分のみ。実操作は合意したブラウザー等で確認し、失敗時は該当調査・実装タスクへ戻る。
- レビュー単位: 手動結果と合否。外部権限やアカウント状態を無断で変更しない。

## 8. 文書: 設定例・異常系・現行仕様を最終更新

- [x] 対象ファイル: README.md、docs/features/map-link-chooser/current-spec.md、docs/features/map-link-chooser/change-log.md、docs/specs/4/requirements.md、docs/specs/4/design.md、docs/specs/4/test-plan.md、docs/specs/4/tasks.md。
- 前提: 5～7の結果と受入条件の判定。
- 完了条件: T-16として既存の設定例、確定した組み込み上書き例、端末条件、異常系、互換性・URL安全範囲を実装と照合。実際の検証環境と未保証・未実施を明記する。現行仕様を実装より先に確定させず、過去Issue記録は保持する。
- 確認コマンド: `git diff -- README.md docs/features/map-link-chooser docs/specs/4`、`git diff --check`、`git status --short`。
- レビュー単位: 最終文書のみ。公開・PR・マージ・Issueクローズは別の明示依頼の範囲で扱う。

## 過不足と未決事項

- 一覧・順序・独自URL・表示名・独自の端末フィルターは既存実装を活用し、機能を二重に作らない。
- 新設定の形式・識別・上書き範囲、優先順位、検証規則と既存受理入力、生成後の変更、point共有、安全なURLの範囲、受入環境・担当が未決。これらに依存する実装は2の確定が前提。
- 既存APIとの互換性維持と検証厳格化は衝突し得るため、仕様変更と既存機能修正を分ける。無関係なリファクタリングは計画しない。
- DB・バックエンド・認証・永続化・設定画面・サービス追加/削除・既存URL修正のタスクは現段階では不要。要件が変わる場合だけ再計画する。
- 新しい依存・実装ファイル・クラスは現時点では不要な見込み。map-link-chooser.css、package.json等は原則変更しない。

## 今回の作成時確認

Issue本文・コメント0件、Requirements、Design、test-plan、現行実装・既存テストを確認。npm testは既存14件成功、node --check tests/browser.jsは成功。ブラウザーは今回未実行で、過去の18件成功を追加機能の成功として扱わない。

作成物はdocs/specs/4/の文書のみ。コード・テスト・依存・設定・機能の現行仕様は変更しない。文書リンク・空白・作業ツリーは作成後に確認する。

## 推奨案採用後の完了記録

| タスク | 結果 |
| --- | --- |
| 1 | 既存形式・URL・例外・参照・端末のベースラインを確認 |
| 2 | id/devices形式、端末条件のみ、空/省略/不正値、既存優先、Codex範囲をrequirements.mdへ反映 |
| 3 | getLinks内で組み込み参照を解決し、共有定義を変えず端末条件を適用 |
| 4 | 新形式の不正ID/キー/devicesをリンク生成時のTypeErrorで拒否。既存形式の検証は維持 |
| 5 | Node7件追加。全21件成功 |
| 6 | DOM3項目追加。21項目が通常幅・375px幅で成功 |
| 7 | 設定例のdesktop表示とEsc・フォーカス復帰をCodexで確認。実機・外部表示の再保証は範囲外 |
| 8 | README・現行仕様・変更記録・Issue文書を更新 |

新依存・CSS・既存URL・デモ・DB・認証・ログの変更なし。コミット・push・PR作成・Issue操作は今回行わない。
