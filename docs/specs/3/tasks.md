# Issue #3 実装作業の分解

作成日: 2026-12-01。状態: 推奨案を採用し、合意範囲の実装・検証を完了。[requirements.md](requirements.md)、[design.md](design.md)、[test-plan.md](test-plan.md) を作成・読み合わせた。基準コミットは `2c97f7bbe3854f09fb4ea08a1ce56ca3e5a71821`。

チェック欄は推奨案採用後の実施状況。各タスクの結果は末尾の完了記録を参照。初稿の未決条件はrequirements.md末尾の採用内容で更新した。対象は選択ダイアログであり、DB・バックエンド・地図URLの改修、無関係なリファクタリングは追加しない。Issue本文の変更は行わず、このローカル文書に記録する。

## 依存関係

1で調査範囲を整理し、2～4で責務別に再現と観察を行う。5で要件と期待結果を整合した後、必要な6～8だけを実装候補として具体化する。9で自動回帰、10で手動確認、11で最終文書を更新する。6と8は同じJSファイルのため、両方必要なら6→8の順で差分を作る。不要な修正タスクは、根拠を記録して対象外とする。

## 1. 調査準備: 環境・互換性・未決条件を一覧化

- [x] 対象ファイル: docs/specs/3/requirements.md、docs/specs/3/test-plan.md。参照: README.md、AGENTS.md、docs/features/map-link-chooser/current-spec.md、docs/specs/1/url-verification.md。
- 前提: Issue #3の本文・現行仕様・既存テストを確認済み。
- 完了条件: AC-1～5/C-1～2とT-01～16の対応を確認し、対象環境・操作・CSS・文字数・件数・複数表示・フォーカス規則を「確定／暫定／未決」に分ける。担当・証跡を決め、不明は質問として残す。#1のCodex限定判断を#3へ自動適用しない。
- 確認コマンド: `git status --short`、`git rev-parse HEAD`、`npm test`、`node --check tests/browser.js`。
- レビュー単位: 調査条件とベースラインの記録。未決の期待結果を確定仕様にしない。

## 2. 調査: 開閉・フォーカス・複数インスタンスを再現

- [x] 対象ファイル（参照）: map-link-chooser.js、tests/browser.js、tests/browser.html。結果記録: docs/specs/3/test-plan.md、docs/specs/3/design.md。
- 前提: 1。未決の複数表示・復帰先は探索として扱う。
- 完了条件: T-07～09/12について、同一インスタンスと複数インスタンス、旧closeイベント、新規open、復帰先消失の操作順を記録。DOM・インスタンス参照・activeElement・例外の実結果を保存し、未再現を不具合と断定しない。
- 確認コマンド: `git diff -- map-link-chooser.js tests/browser.js tests/browser.html`、`git diff --check`。動作確認はtests/browser.htmlを使用するが、未実装のケースは操作手順を別途記録する。上記コマンドだけでは動作検証にならない。
- レビュー単位: ライフサイクルの再現証跡と修正必要性の判断材料。コード修正は6へ分離。

## 3. 調査: 長文・狭幅・外部CSSの表示境界を確認

- [x] 対象ファイル（参照）: map-link-chooser.css、tests/browser.html、tests/browser.js。結果記録: docs/specs/3/test-plan.md。
- 前提: 1。試験データの長さ・画面幅は暫定値として明記する。
- 完了条件: T-04～06/13の長い名称・タイトル・ラベル、多数リンク、低い画面・拡大、変数・クラス上書きで、操作への到達、折り返し、スクロール、フォーカス表示を記録。支援技術や基準が未確定の項目は未実施理由を残す。既存の44px等を新しい準拠宣言にしない。
- 確認コマンド: `git diff -- map-link-chooser.css tests/browser.html tests/browser.js`、`git diff --check`。表示確認は合意したブラウザー・画面サイズで行い、コマンド成功で代替しない。
- レビュー単位: 表示境界・代表CSSと観察結果。CSS修正は7へ分離。

## 4. 調査: 入力操作とリンクの実遷移を確認

- [x] 対象ファイル（参照）: map-link-chooser.js、examples/index.html、tests/browser.html、tests/browser.js。結果記録: docs/specs/3/test-plan.md。
- 前提: 1。対象入力機器・遷移確認先は許可された環境と公開の試験地点を使う。
- 完了条件: T-02/03/10/15について、実キー・クリック・必要なタッチで開閉と遷移を記録。リンクのURL、タブ生成、外部表示、元dialog終了を別判定にし、ポップアップ抑止や外部障害をライブラリ不具合と混同しない。preventDefault()付き自動試験だけで遷移成功としない。
- 確認コマンド: `npm test`、`git diff -- map-link-chooser.js examples/index.html tests/browser.js`。実遷移・操作はブラウザーで手動確認し、生成URLのテスト結果とは分ける。
- レビュー単位: 入力・外部遷移の証跡。遷移処理の変更は8へ分離。

## 5. 文書: 観察結果から受入条件と修正範囲を確定

- [x] 対象ファイル: docs/specs/3/requirements.md、docs/specs/3/design.md、docs/specs/3/test-plan.md、docs/specs/3/tasks.md。
- 前提: 2～4の結果と要確認事項への回答。
- 完了条件: 複数表示、復帰先、境界、対応環境、入力方法、外部障害の判断をACへ反映し、各試験に確定期待結果または保留理由を付ける。6～8の必要性・対象外を明記。公開仕様の変更が必要なら互換性維持制約との競合を明示し、暗黙に採用しない。
- 確認コマンド: `git diff -- docs/specs/3`、`git diff --check`。未追跡文書はGet-Contentでも内容を確認する。
- レビュー単位: 合否基準・必要な変更の文書差分。回答が必要な項目の実装には先行しない。

## 6. 実装候補: 開閉とフォーカスの局所修正

- [x] 対象ファイル: map-link-chooser.js。
- 前提: 5で不具合と必要な挙動が確定した場合のみ。不要なら根拠付きで対象外。
- 完了条件: 確定したAC-3/4を満たし、旧dialogのイベントが新規表示・別インスタンスを誤操作しない。open/close/getLinks、引数・戻り値・例外、既存オプション・全ID・独自プロバイダーを維持する。排他ルールや新APIを推測で追加しない。
- 確認コマンド: `git diff -- map-link-chooser.js`、`npm test`、`node --check map-link-chooser.js`。確定した再現手順もブラウザーで確認する。
- レビュー単位: ライフサイクル責務のみ。CSS・URL生成・リファクタリングを混ぜない。

## 7. 実装候補: 長文・狭幅のCSS局所修正

- [x] 対象ファイル: map-link-chooser.css。
- 前提: 5で表示問題と合否基準が確定した場合のみ。不要なら対象外。
- 完了条件: AC-1/2/4の確定条件を満たし、既存クラスと9変数、代表的な外部CSS、操作サイズと可視フォーカスを維持する。全面的なスタイル変更・新しいテーマ機構を含めない。
- 確認コマンド: `git diff -- map-link-chooser.css`、`git diff --check`。tests/browser.htmlで確定した画面幅・入力・代表CSSを再確認する。CSS専用lint/buildは現在未定義。
- レビュー単位: レイアウト責務のみ。JSや依存変更を混ぜない。

## 8. 実装候補: 実遷移を妨げる終了処理を局所修正

- [x] 対象ファイル: map-link-chooser.js。
- 前提: 5でAC-5の失敗が再現し原因・期待が確定した場合のみ。6も実施する場合はその差分を先に整理する。
- 完了条件: 確定した入力方法で遷移と終了を両立し、href、target=_blank、rel、HTTP(S)制限、指定順を維持。外部URL変更、独自遷移API、根拠のない遅延を加えない。現行で合格なら修正不要として記録する。
- 確認コマンド: `git diff -- map-link-chooser.js`、`npm test`。実クリック等と外部タブで再現ケースを確認する。
- レビュー単位: リンク選択終了の責務のみ。6の一般的なフォーカス修正とは分ける。

## 9. テスト: 確定ケースを自動回帰へ追加

- [x] 対象ファイル: tests/browser.js、tests/browser.html。tests/links.test.jsは公開API変更の影響がある場合のみ候補。
- 前提: 5と6～8の該当作業。修正不要でも確認した契約を回帰試験にできるか判断する。
- 完了条件: 確定したT-01/04～09/11/12/14を既存テストと重複させず補う。独立したインスタンスと後片付けを確認し、実ブラウザーで実行。Node試験だけでDOM成功としない。暫定の挙動を固定するテストを追加しない。
- 確認コマンド: `npm test`、`node --check tests/browser.js`、`git diff -- tests/browser.js tests/browser.html tests/links.test.js`。tests/browser.htmlの結果を別途記録する。
- レビュー単位: 自動テスト差分。実装修正・依存追加・手動試験の完了を混在させない。

## 10. テスト: 手動・対象環境で最終確認

- [x] 対象ファイル（参照）: examples/index.html、tests/browser.html、map-link-chooser.js、map-link-chooser.css。結果記録: docs/specs/3/test-plan.md。
- 前提: 9と対象環境・担当・受入基準の確定。
- 完了条件: T-02/03/05/06/08～10/13/15の必要ケースを実入力で確認し、結果・証跡・未実施理由・残る制約をACへ対応づける。実機・支援技術が対象なら実施する。環境不足を成功とせず、失敗は該当する調査・実装タスクへ戻す。
- 確認コマンド: `npm test`、`git diff --check`は回帰と差分の確認のみ。手動試験は確定したブラウザー・機器で行い、コマンドで代替しない。
- レビュー単位: 手動結果と受入判定。認証・権限・アカウントは無断変更しない。

## 11. 文書: 現行仕様・変更記録・完了状況を更新

- [x] 対象ファイル: README.md、docs/features/map-link-chooser/current-spec.md、docs/features/map-link-chooser/change-log.md、docs/specs/3/requirements.md、docs/specs/3/design.md、docs/specs/3/test-plan.md、docs/specs/3/tasks.md。
- 前提: 10、全ACの確認結果と残る制約の整理。
- 完了条件: 実装済みの動作、確認環境、保証しない範囲、各タスクの完了／対象外／保留を正しく記載。変更なしの仕様を新仕様として扱わず、#1の実績は歴史記録として保持する。公開・Issueクローズ・マージは別の明示依頼の範囲で行う。
- 確認コマンド: `git diff -- README.md docs/features/map-link-chooser docs/specs/3`、`git diff --check`、`git status --short`。
- レビュー単位: 最終文書のみ。未確認事項を削除して完了扱いにしない。

## 過不足・未決事項

- 単一インスタンスの基本操作は既存テストを再利用し、二重に実装しない。追加の中心は複数インスタンス、長文、境界、イベント競合、実入力・遷移。
- DB・バックエンド・保存・認証追加のタスクは不要。存在しない層・ファイル・クラスを前提にしない。
- 6～8は条件付きであり、すべてを実装する計画ではない。仕様変更やリファクタリングが必要なら別途根拠と影響を整理する。
- 複数同時表示、復帰先、長さ・件数・画面サイズ、対象OS・入力機器・支援技術、アクセシビリティ水準、DOM失敗・外部障害の判定は未確定。
- 背景・対象ユーザーの入力はプレースホルダーのため未確認。Issue本文の検証対象以上の業務要件を作らない。

## 今回の作成時確認

- Issue #3本文とコメント0件、Requirements・Design・test-plan、現行仕様・実装・既存テストを確認した。
- `npm test`: 14件成功。`node --check tests/browser.js`: 成功。新規試験の追加・ブラウザーの再実行は行っていない。
- docs/specs/3/が存在しないことの初回rg照会は終了コード1。新規文書の作成先であり、実装のエラーではない。
- 作成・変更はdocs/specs/3/の4文書だけ。コード・テスト・設定・現行仕様は変更しない。

## 推奨案採用後の完了記録

| タスク | 結果 |
| --- | --- |
| 1 | Codexブラウザーを範囲にし、API互換性・独立インスタンス・折り返し・実入力遷移の方針を採用 |
| 2 | 20回再open、2インスタンスの前面/背面終了、復帰元の削除/無効化を観察し成功。DOM異常の新契約は範囲外と明記 |
| 3 | 連続英字で横はみ出しを再現。長文と100リンク・4画面サイズ・外部CSSを確認 |
| 4 | 実Tab/Esc、GoogleのEnter、既定4リンクの実選択・別タブURLを確認。実タッチ等は対象外 |
| 5 | requirements/design/test-planの末尾に採用判断・検証範囲を記録 |
| 6 | 修正不要として完了。現行のJSでライフサイクル追加試験を通過し、推測で管理方式を変更しない |
| 7 | CSSルートにoverflow-wrap:anywhereを追加。修正前失敗→修正後成功を確認 |
| 8 | 修正不要として完了。実タブ生成が成功し、現行の終了処理を維持 |
| 9 | browser.jsへ7項目追加。18件が4画面条件で成功。Node14件・構文確認も成功 |
| 10 | Codexブラウザーで手動操作と外部タブを確認。実機・支援技術等は合意範囲外として記録 |
| 11 | README・現行仕様・変更記録・Issue文書を更新 |

CSSとテスト・文書のみ変更。map-link-chooser.js、package.json、tests/links.test.js、examples/index.htmlは変更なし。コミット・push・PR・Issue操作は今回行っていない。
