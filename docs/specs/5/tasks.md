# Issue #5 実装タスク案

作成日: 2026-12-02。状態: 推奨案採用・実装中。初稿のタスクと末尾の進捗を区別する。根拠は[Requirements](requirements.md)、[Design](design.md)、[test-plan](test-plan.md)、[Issue #5](https://github.com/wazahyo/map-link-chooser/issues/5)。推奨案の採用と未決事項への回答はまだない。

実在する対象ファイル名のみを列挙する。新規ランナー・CI設定・依存固定情報は役割で示し、配置・名前・実行コマンドは選定後に確定する。下記は依存順。調査、実装、検証、文書を別タスクとし、DB・バックエンドのタスクや無関係なリファクタリングは作らない。

## T1 調査・受入範囲の確定

- 対象: docs/specs/5/requirements.md、docs/specs/5/design.md、docs/specs/5/test-plan.md、package.json、既存テスト、docs/testing-policy.md。
- 前提: なし。コードを変えず着手可能。
- 作業: ACごとの既存網羅を確認し、CIイベント・サービス・環境・期限・完全性判定・失敗証跡・権限・手動範囲を合意する。ブラウザー制御依存は必要性と代替案を比較し、採用時に版・配置・固定方法を明記する。
- 完了条件: 未決事項の回答または保留理由が記録され、実装する範囲と対象ファイル・新規コマンドが具体化されている。
- 確認: `git status --short`、`node --version`、`npm --version`、`npm test`、`git diff --check`。Issue本文と各文書は内容レビュー。

## T2 必要な開発用依存と実行入口の整備

- 対象: package.json。追加候補は依存固定情報（名前未確定）。
- 前提: T1でツール・導入範囲を合意。不要なら理由付きで省略。
- 作業: ブラウザー確認に必要な開発用依存だけを宣言し、既存npm testを維持する。利用者向けmain/style/filesと実行時依存は変えない。
- 完了条件: 開発用と実行時が分離され、再現可能な導入方法を決めている。ランナー追加と独立して依存差分をレビューできる。
- 確認: `npm test`、`git diff -- package.json`、`git diff --check`。新規の導入コマンドは選定後に本タスクへ追記する。現時点で未確定のコマンドを実行しない。

## T3 ブラウザー実行・結果取得の実装

- 対象: 新規ブラウザーランナー（名前未確定）。tests/browser.html、tests/browser.jsは既存契約では取得できない情報がある場合だけ変更候補。
- 前提: T1、必要ならT2。期待する完了・成功・失敗条件を合意済み。
- 作業: ループバック限定配信、ブラウザー起動、#run操作、今回の完了JSON検証、失敗終了、期限、プロセス後片付けを一つの実行責務として実装する。製品APIや本体は変更しない。
- 完了条件: 既存ページの検証を再利用でき、起動成功だけで合格にしない。未知状態・未実行・不正結果・未完了を失敗にする採用契約を実装。対応する実行入口をpackage.jsonに追加する場合は依存差分と区別してレビューする。
- 確認: `npm test`、`git diff --check`、既存tests/browser.htmlの手動実行と結果比較。新規コマンドはT1で決め、実装時に記載する。

## T4 結果判定・後片付けの自動テスト

- 対象: 新規ランナー用テスト（名前未確定）、T3のランナー。
- 前提: T3。製品テストとは責務を分ける。
- 作業: test-planのT-08～T-10について成功、失敗、空・欠落・不正結果、ページエラー、タイムアウト、再実行、資源解放を検証する。失敗注入用の製品公開APIを増やさない。
- 完了条件: 正常で0、採用した異常条件で非0を観測でき、後片付けを確認できる。期待結果の根拠を記録する。
- 確認: `npm test`、`git diff --check`。ランナーテストのコマンドは実ファイルと実行入口の確定後に追記する。

## T5 製品テストの不足補完（必要な場合のみ）

- 対象: tests/links.test.js、tests/browser.js、必要ならtests/browser.html。
- 前提: T1の不足一覧。ブラウザーの追加ケースはT3/T4の完了後に統合確認する。
- 作業: URL・座標・設定・端末・危険URL・DOMで、既存契約に対して不足すると確認できたケースのみ追加する。ランナーのテストと分け、件数だけを増やさない。
- 完了条件: 不足と追加テストが対応し、既存契約の期待結果を維持する。不足がなければ省略理由を記録する。製品不具合は扱いを確認し、ここで仕様変更や修正へ拡張しない。
- 確認: `node --test tests/links.test.js`、`npm test`、tests/browser.htmlの実行、採用後のブラウザーコマンド、`git diff --check`。

## T6 CI設定の実装

- 対象: 新規CI設定（名前未確定）。
- 前提: T1のサービス・イベント・権限合意、T2～T4、必要ならT5。
- 作業: NodeとDOMの確認を接続し、非0終了をCI失敗へ反映する。合意した期限・環境・権限だけを設定する。
- 完了条件: 必要なテストが実行され、失敗を無視する設定がない。Secrets、公開、デプロイ、自動マージ、ブランチ保護変更を必要性なく含めない。
- 確認: `npm test`、採用後のブラウザーコマンド、`git diff --check`、選定サービスの設定検証と実行結果レビュー。CI固有のコマンドはサービス確定後に追記する。

## T7 統合・失敗検知と手動回帰の確認

- 対象: T6のCI、既存テストページ、examples/index.html、docs/specs/5/test-plan.md。
- 前提: T6。手動・外部表示の受入範囲と失敗再現方法を合意済み。
- 作業: test-planのT-01～T-16を対象/対象外/未実施に分類し、CI正常・意図的失敗の両証跡と必要な手動操作を確認する。検証用変更は隔離して回収する。
- 完了条件: ACごとに結果と証跡があり、失敗や未実施を成功扱いしていない。製品API/CSS/実行時依存の維持、通常npm testと手動ページの継続利用を確認する。
- 確認: `npm test`、採用後のブラウザーコマンド、`git diff --exit-code -- map-link-chooser.js map-link-chooser.css examples/index.html LICENSE`、`git diff --check`、`git status --short`。CIは実行URLと成否を記録する。

## T8 開発文書と完了記録の更新

- 対象: README.md、docs/testing-policy.md、docs/features/map-link-chooser/current-spec.md、docs/features/map-link-chooser/change-log.md、docs/specs/5/の各文書。
- 前提: T7。結果と実装範囲が確定。
- 作業: 導入・実行・失敗の読み方、対象環境、CI条件、依存の区別、未実施と制約を反映する。製品仕様が変わらないことと検証方法の変更を区別する。
- 完了条件: 文書内のコマンド・ファイルが実在し実装と一致。履歴の件数は当時の実績と分かり、未決事項が隠されていない。過去Issueの結果を今回実績へ流用しない。
- 確認: `git diff --check`、`git status --short`、ローカルリンク存在・コマンドの内容レビュー。文書のみの差分で不要な再試験は増やさない。

## 過不足・未決事項

推奨案に必要な依存整備、実行、判定テスト、CI、統合、文書を分離した。DB・バックエンド・製品機能追加・無関係なリファクタリング・公開作業はタスクに含めない。依存不要ならT2、不足なしならT5を省略できる。DOMを手動だけにする案を採用した場合はT3/T4/T6の範囲を再分解する。

サービス・ツール・新規ファイル名・新規コマンド・環境・イベント・期限・証跡・権限・手動範囲は未確定であり、T1で確定するまで依存する実装へ進めない。ここに記した確認コマンドは既存コマンドまたは既存ファイルを対象とし、未存在の実装を実行済みとは扱わない。今回の依頼では文書だけを追加し、T1以降の実装タスクを完了済みにはしない。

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

## 進捗

T1～T4・T6を実装し、ローカル自動検証と最初のCI正常、意図的失敗の検知を確認。T5は既存製品テストで今回の要件を確認できるため追加不要として省略。T7の最終コミットCI確認とT8の完了記録を進める。具体コマンドは採用契約とtest-plan.md末尾に記録した。初稿にある未存在・未着手の表記は初稿時点の記録。

T7/T8完了: 差し戻し後e43414bのCI全ジョブ成功、Node18/24・通常幅/狭幅・Codex手動確認、配布物と文書を確認。最終の文書記録コミットについてもPRチェックを確認する。実装・検証タスクは完了し、PRのマージとIssueクローズは実施していない。
