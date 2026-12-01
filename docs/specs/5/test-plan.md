# Issue #5 実装前確認計画

作成日: 2026-12-02。状態: 推奨案採用。初稿の暫定項目は末尾の採用契約で更新する。根拠は[Requirements](requirements.md)、[Design](design.md)、[Issue #5](https://github.com/wazahyo/map-link-chooser/issues/5)、現行仕様、docs/testing-policy.md、package.json、既存Node・ブラウザーテスト。製品コード・CI設定は変更しない。

## 判定の前提

既存契約を根拠とする期待結果と、新規CI・ランナーに関する暫定の期待結果を区別する。CI環境・ツール・イベント・通知・受入担当は未確定。以下の「暫定」は探索・設計段階の提案であり、承認済み仕様ではない。

| ID / 対応要件 | 種別・対象 | 入力・操作 | 期待結果・確認方法 |
| --- | --- | --- | --- |
| T-01 / AC-1 | 自動・正常・API | npm test、国内/海外座標、全6ID、既定、名称、順序、重複 | 既存Node21件成功。URLのパラメーターと返却形式を維持。外部地図の実表示は判定しない |
| T-02 / AC-1 | 自動・境界・API | 緯度±90、経度±180、0、負値、範囲外、欠落、文字列、非有限 | 端点は受理、範囲外等は既存RangeError。入力非変更。既存Nodeで確認 |
| T-03 / AC-1 | 自動・異常・安全性 | 不明ID、不正設定、禁止スキーム、相対URL、独自関数例外 | 既存TypeError等の契約、例外伝播、HTTP(S)許可を維持。外部サイトの安全性保証とは区別 |
| T-04 / AC-1 | 自動・設定・端末 | ios/android/desktop模擬、タッチ対応Mac、空条件、判定無効、共有定義 | 既存フィルター、検証、他インスタンス非干渉を維持。UA模擬を実機試験と表現しない |
| T-05 / AC-2 | 自動候補・画面・正常/空/異常 | tests/browser.htmlの既存21項目 | 通常表示、空一覧、ja/en、textContent、安全なリンク属性、設定との一致、エラー時の既存画面保持を維持 |
| T-06 / AC-2 | 自動候補・境界・画面回帰 | 長文1/100/1000/10000文字、100リンク、20回開閉、複数インスタンス、復帰元削除 | 既存DOM試験の折返し・到達性・独立性・後片付け・フォーカス契約を維持。画面幅・ブラウザーの採用値は暫定 |
| T-07 / AC-2,C-1 | 自動候補・CSS/公開API | 全9変数・代表クラス上書き、CommonJS/グローバル | 既存契約を維持。本体JS/CSSに差分なしを確認 |
| T-08 / AC-3,AC-4 | 自動追加候補・ランナー正常 | 正常な完了JSON・全予定項目成功 | 暫定: 成功終了。件数だけでなく必要な項目が実行されたことを確認 |
| T-09 / AC-4 | 自動追加候補・失敗検知 | 失敗項目、ページ例外、起動/配信失敗、不正JSON、空結果、欠落項目、未知状態 | 暫定: 非0終了と原因の識別。ブラウザーが起動しただけ、ページが表示されたただけで成功にしない |
| T-10 / AC-4 | 自動追加候補・未完了/後片付け | 完了出力なし、待機の停止、前回成功結果の残存、途中失敗、再実行 | 暫定: 有限の期限で失敗。今回の実行結果だけを採用し、配信・ブラウザーを成功/失敗時とも終了。期限・再試行方針は未確定 |
| T-11 / AC-3,AC-4 | CI結合・正常/異常 | 合意したイベントで正常実行と安全な意図的失敗を実施 | 暫定: 正常時にCI成功、意図的失敗時にCI失敗。ローカルの終了コード検証だけでCI検知済みとしない |
| T-12 / AC-3,C-1 | 権限・認証・CI | ワークフロー権限、forkの扱い、参照Secrets、配信対象・アドレスの確認 | 暫定: 検証に不要な書込み・Secretsを要求しない。未信頼コード実行の権限を管理者と確認。製品認証は追加しない |
| T-13 / AC-5,C-1 | 依存・互換性 | package.json、採用時の依存固定情報、本体の参照、利用方法 | 実行時依存ゼロ、ビルド・APIキー不要を維持。追加が必要な依存は開発用。導入・再現コマンドは選定後に確定 |
| T-14 / C-1 | DB・バックエンド | リポジトリ差分と構成確認 | 該当なし。DB・永続化・サーバーAPIがなく、DB試験・認証基盤・移行を新設しない |
| T-15 / AC-2 | 手動・画面回帰 | 既存ページ/デモで実Tab、Shift+Tab、Esc、キャンセル、枠外、再open、フォーカス復帰 | 現行操作契約を確認。syntheticイベントによる自動試験と実キーを区別。受入ブラウザーは未決 |
| T-16 / AC-2 | 手動・外部連携 | 必要と合意した地図・地点・端末でリンク選択 | 探索項目。実表示・アプリ有無を別記。NAVITIME/GSIの既知海外制約を故障判定へ混同しない。今回必須かは未決 |

## 実行順と記録

1. 環境・対象範囲を合意し、git status --shortで既存変更を確認する。node --version、npm --versionを記録する。
2. npm testでベースラインを確認し、不足があれば契約根拠とともに追加候補を記録する。
3. 手動ページの現行結果を保存し、自動ランナー採用後は同じ検証結果を得られることを確認する。既存#report JSONと実行完了を照合する。
4. 結果判定の正常・異常・未完了を単独で確認後、CIで成功と失敗を確認する。失敗再現用差分は隔離し、提出差分に残さない。手段は未決であり、現時点で注入やCI変更は行わない。
5. 合意した手動確認を実施し、最後にgit diff --check、製品差分、実行時依存の維持を確認する。

各結果はコミット、環境、操作/実行コマンド、期待/実際、成功・失敗・未実施、理由、必要な証跡を記録する。未実施・スキップ・実行不能を成功件数へ含めない。新規ランナーのコマンドは未存在のため記載せず、実装後にpackage.jsonと整合させる。証跡にSecrets・個人情報を含めない。

## 実装前の実績と未実施

requirements.md作成時にNode v24.18.1 / npm 11.16.0でnpm testが21件成功、失敗・スキップ0件。本書作成時の検証は最終報告に記載する。過去Issue #4のブラウザー21項目成功は履歴であり、今回の実行結果ではない。

新規ランナー・CI・依存固定情報が未実装なのでT-08～T-13の採用後検証は未実施。ブラウザー再実行・実機・外部表示も本書作成のためには実施していない。lint/buildは未定義。設計案の採用、対象環境、期限、通知、完全性判定、手動受入範囲を確定してから完了判定へ進む。

## 採用契約（2026-12-02）

ユーザーの「Issue #5は推奨案で進めてください」に基づき採用。初稿の未決事項・未着手表記は当時の記録であり、以下で更新する。

- GitHub ActionsでPR、mainへのpush、手動実行。Node18/24の依存不要Nodeテスト、Node24のChromium確認。通常幅1280×720、狭幅375×667。
- playwright 1.65.2を開発用依存に固定しpackage-lock.jsonを追加。公式Library/CI資料とnpmのenginesを確認した。PlaywrightはNode20以上なので、ブラウザー開発環境はNode24に分離。製品のNode18以上という利用条件は変更しない。
- tests/browser-runner.js、tests/browser-runner.test.js、tests/browser-runner.integration.js、.github/workflows/tests.yml、.gitignoreを追加。package.jsonへtest:browserとtest:browser:runnerを追加。既存npm testは維持し、検証基盤2件が加わり計23件。
- ブラウザーは既存21項目を再利用。予定名をソースのawait check形式から抽出し、順序・名前・件数・全成功を照合。新しい項目は同形式で追加する。空・欠落・重複・未知状態・不正JSON・ページ例外・未完了を成功にしない。前回結果を消して実行し、実行ごとにcontextを分離する。
- 各操作・完了待ち60秒、CLI全体180秒、Nodeジョブ5分・ブラウザージョブ10分、自動再試行なし。CI権限contents:read、Secrets・独自通知・成果物追加なし。ログ保存は既存リポジトリ設定に従う（期間未確認）。必須チェック・ブランチ保護は変更しない。
- 製品API・本体JS/CSS・既存Node/DOMテスト・デモは変更しない。追加製品ケースの必要性は今回確認されず、T5は理由付き省略。DB・バックエンドの作業なし。
- 手動受入はCodexブラウザーでDOMと実キー操作を確認。実機、全OS、外部地図の再表示、アプリ有無は今回対象外。外部URLは変更していない。
- 再現手順: npm ci、npx playwright install chromium、npm test、npm run test:browser:runner、npm run test:browser。Linux CIではブラウザー導入にnpx playwright install --with-deps chromiumを使う。
- ロールバックはCI・ランナー・開発依存・対応文書を一組で差し戻す。製品データの移行なし。ランナーから生成物や資格情報を配布物へ含めない。

参考: [Playwright Library](https://playwright.dev/docs/library)、[Playwright CI](https://playwright.dev/docs/ci)、[GitHub Actions](https://docs.github.com/en/actions/get-started/quickstart)、[setup-node](https://github.com/actions/setup-node)。

## 実装・確認結果（2026-12-02）

- npm ci: 成功、監査0件。npx playwright install chromium: 成功。
- npm test: Node v24.18.1 / npm 11.16.0で23件成功、失敗・スキップ0。
- npx --yes --package=node@18 node --test tests/links.test.js tests/browser-runner.test.js: Node18でも23件成功。
- npm run test:browser:runner: 4件成功。意図的な製品検証失敗、再実行成功、古い結果を消した未完了タイムアウト、ページ例外、子プロセス終了コード1を確認。
- npm run test:browser: Chromium159で1280×720・375×667の各21項目成功。
- Codex in-app browser / Windows Chrome158 / 639×774: 自動DOM21項目成功。実TabでGoogle→Apple、逆TabでGoogleへ復帰、Esc終了、再open・キャンセル終了、元ボタンへのフォーカス復帰を確認。
- CI正常: [run 46771674377](https://github.com/wazahyo/map-link-chooser/actions/runs/46771674377)、コミット530b1ceでNode18/24とブラウザージョブがすべて成功。
- CI失敗検知: [run 46771767586](https://github.com/wazahyo/map-link-chooser/actions/runs/46771767586)、一時コミットf24ead4の意図的なテスト例外をNode18/24ジョブがfailureとして検知。検証専用ファイルはe43414bで差し戻し、提出差分には存在しない。
- npm pack --dry-run --json: 配布対象はLICENSE、README.md、本体JS/CSS、package.jsonの5件。bundledは空、ランナー・テスト・開発依存本体は含まれない。
- git diff --check: 成功。基準コミットから本体JS/CSS、既存Node/DOM試験、デモ、LICENSEに差分なし。
- ローカルリンク存在・Markdown末尾空白も確認する。CIの最終コミット結果は後続の追記とPRチェックを参照。

T-01～T-07/T-13は既存契約・依存・差分、T-08～T-10は判定単体/実ブラウザー統合、T-11はCIの正常/失敗、T-12はcontents:read・Secrets不要の設定、T-14はDBなし、T-15はCodex操作で確認。T-16の外部地図再表示・実機は採用範囲外で未実施。forkの実行承認・Actionsログ保存期間はホスティング設定依存で未確認。lint/buildは未定義のため未実施。新規ツールを導入したが実行時依存はゼロ。

ローカル配信の初回起動はPowerShellの引用解釈で失敗したため、node.exeによる起動に修正して確認した。失敗時に生成された一時ファイルは削除済み。検証用の外部公開・デプロイ・DB操作は行っていない。

差し戻し後の [run 46771848185](https://github.com/wazahyo/map-link-chooser/actions/runs/46771848185) はe43414bで全3ジョブ成功。意図的失敗は提出差分から除去済み。Markdownリンク・末尾空白確認も成功。
