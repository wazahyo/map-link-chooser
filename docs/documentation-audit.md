# 文書分類・調査記録

調査日: 2026-12-01。実装HEAD: c5d0fd33cad34b3a7332b07bb2d98f27c080f0a1。

## 分類（作成前の評価と採用構成）

| 候補 | 判断・理由 |
| --- | --- |
| README.md | 更新。導入説明を保持し、HTTP許可の説明と文書導線を補う |
| docs/product-overview.md | 新規。目的・利用場面・制約を整理 |
| docs/architecture.md | 新規。単一クラスの構成・データ流・運用未確定範囲を整理 |
| docs/testing-policy.md | 新規。全体の実績と不足を整理。Issue計画は再利用 |
| AGENTS.md | 新規。共通の作業指示。詳細な別途の作成プロンプトは今回提示されていないため、依頼に列挙された範囲で作成 |
| docs/api-spec.md | 独立作成不要。HTTP APIなし。JavaScript APIを機能current-spec.mdに集約 |
| docs/screen-spec.md | 独立作成不要。単一dialogと静的デモを同current-spec.mdに集約 |
| docs/db-operations-rollback.md | 不要。DBなし。配布・復旧の未確定事項はarchitecture.mdに記録 |
| docs/features/map-link-chooser/current-spec.md | 新規。継続更新する機能のAPI・画面の参照先 |
| docs/features/map-link-chooser/change-log.md | 新規。文書整備と今後の機能変更の記録先 |
| docs/specs/1/の4文書 | 既存利用・変更なし。Issue固有の草案として保持 |

調査開始時点でdocs/は全体が未追跡だった。既存のrequirements.md、design.md、test-plan.md、tasks.mdは今回の作成物ではない。

## 根拠・不整合

- README.md、package.json、map-link-chooser.js、map-link-chooser.css、examples/index.html、tests/links.test.js、LICENSE、およびdocs/specs/1/の全4文書を読んだ。
- READMEの独自URL説明はHTTPSを指定していたが、実装はHTTPも許可。本更新で一致させた。組み込みはHTTPS。
- requirements.mdは具体要件未確定。一方design.md/test-plan.md/tasks.mdは外部Issueの本文確認を前提としている。本調査では外部Issueを再取得しておらず、その内容・ACは未確認のまま保持した。
- tasks.mdの「対象リポジトリへはまだ配置していない」は、現在ローカルdocs/specs/1/に存在する状態と異なる。履歴的な文脈は不明。
- design.mdの「AGENTS.mdは見つからなかった」は当時の調査記録。本整備後の現状とは異なる。
- READMEの「現行ブラウザーを対象」は対応目標。自動テスト3件から互換性を立証できない。

## 実行・検証記録

- `Get-Location`、`Get-ChildItem -Force`、`rg --files`と隠しファイルを含む列挙、`git ls-files`: ルート・未追跡文書を含む構成を確認。
- `Get-Content`で上記根拠ファイルを確認。src、DB/SQL/マイグレーション、環境変数ファイル、lock、依存、Docker、Wrangler、CI、デプロイ・ログ設定は見つからない。Secretsの値は出力していない。
- `git status --short`: 作業開始時は `?? docs/`。
- `git log -5 --oneline`、`git rev-parse HEAD`: HEADと既存コミットを確認。
- `node --version`: v24.18.1。`npm --version`: 11.16.0。
- `npm test`: 3件成功、失敗0。コード・テスト変更なし。
- 親階層D:/とD:/github/のAGENTS.mdの確認は該当ファイルなし。この任意パス照会を含むコマンド束の終了コードは1だったが、npm test自体は成功した。
- lint/buildはpackage.jsonに未定義のため未実行。依存インストール、公開、デプロイ、DB操作は不要で未実行。
- ブラウザー・実機操作と外部資料検証は未実施。リンク生成と外部地図の有効性を区別した。
- `git diff --check`: 成功（Gitの追跡差分が対象）。Pythonで今回整備したMarkdown内のローカルリンクを確認し、すべて存在した。
- `git diff --exit-code -- map-link-chooser.js map-link-chooser.css package.json tests examples LICENSE`: 成功。実装・設定・既存テストに差分なし。新規文書7ファイル、README更新1ファイル。

## 推定を含む箇所・人間の確認事項

対象ユーザーは組み込み例から「Web開発者とページ利用者」として記述したもので、業務要件として確定していない。Steering等の役割と今後の変更指針は本整備で示す作業方針で、既存運用実績ではない。

1. Issue #1の最新本文とrequirements.mdの整合、名称表示・海外座標・非対応サービス除外の受入条件。
2. 全サービスの公式URL仕様・利用条件・公開可否・実際の地点表示。
3. 対象OS/ブラウザーの具体的バージョン、端末・アプリ有無、アクセシビリティの確認担当。
4. npm公開の有無、配布先、版管理・承認・復旧・キャッシュ手順と担当者。実運用手順は未確定。
5. Node.jsのサポート範囲、テスト不足の優先順位、独自HTTP URL許可を今後も維持するか。

不明な仕様、運用判断、本番手順、外部公開可否は確定させていない。

## 後続作業: Issue #1（2026-12-01）

上記の「コード変更なし」「3件成功」「外部未確認」は初回の文書整備時の記録。後続の「#1のタスクを進めて」という依頼で実装・テスト変更を実施した。Issue本文を再取得し、requirements.mdのプレースホルダーとtasks.mdの配置状態を更新。ユーザー指定で既定4種へ変更、14件のテストが成功。公式資料・限定ブラウザー表示の結果はdocs/specs/1/url-verification.md。以前の6種維持の方針に対する例外と未完了事項も同文書へ記録した。

## 後続作業: Issue #1 最終確認完了（2026-12-01）

ユーザー指定で今回の検証をCodexブラウザーに限定し、開発タスク1～7を完了。tests/browser.html / tests/browser.jsを追加し、実DOM/CSS 11件が通常幅・375px幅で成功。既存デモの実操作と、追加の海外地点も確認した。最終結果と既知制約はdocs/specs/1/url-verification.md。初回の「ブラウザー未実施」「Issue未完了」は当時の記録であり、後続の結果で更新された。実機・全OS・アプリ起動は保証しない。
