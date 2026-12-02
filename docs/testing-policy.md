# テスト方針

## Issue #7 配布物の検証（2026-12-02）

Node24・既存Playwright/Chromiumで `npm run test:package` を別実行する。実tarballを一時利用側へoffline/ignore-scriptsで導入し、6ファイルの内容・既存main/style・MIT・実行時依存ゼロ、変更/余分/欠落の検出を確認。導入先のJS/CSSに既存API21件・DOM21項目×2幅を適用し、日英のCommonJS/設定/HTML/CSS例も実行する。試験用ファイルは梱包せず導入先へ後からコピーする。通常回帰は外部地図へ通信しない。これは公開前検証で、npm/CDN実取得や実機の保証ではない。CIには追加していない。詳細はdocs/specs/7/test-plan.md。

## Issue #6の追加検証（2026-12-02）

npm testは公開物の正常・余分なファイル・変更・欠落を確認する1件を加え24件。npm run test:demoはNode24・既存Playwrightでデモ操作を3幅（1280×720、375×667、320×480）で検証する。製品DOM21項目は従来どおり別実行。通常自動検証は外部地図へ接続しない。Pagesはmainからの手動公開前に同じ版の全検証を実行する。公開後のスマートフォン・PC実機/外部表示とCIの実行実績は別に記録し、ローカル成功で代替しない。

## Issue #5以降の実行方法（2026-12-02）

以下が現在の実行構成。後続節の古い件数・「CIなし」は各調査時点の記録。

- Node.js 18以上: `npm test`（製品21件＋結果検証/配信2件）。依存導入不要。
- Node.js 24: `npm ci`、`npx playwright install chromium`、`npm run test:browser:runner`（異常・未完了・ページ例外・子プロセス終了コード4件）、`npm run test:browser`（既存DOM21項目×2画面幅）。
- CI: .github/workflows/tests.yml。PR/main push/手動、Node 18/24、ブラウザーはNode 24/Chromium、1280×720・375×667。contents:read、Secrets不要、Nodeジョブ5分・ブラウザージョブ10分上限。
- tests/browser-runner.jsは許可ファイルだけをループバック配信する。前回結果を消し、今回の完了JSONと予定項目の順序・名前・全成功を要求。空・欠落・未知状態・不正結果・失敗・ページ例外・未完了で失敗する。各操作・完了待ち60秒、CLI全体180秒、自動再試行なし。
- 予定項目名はtests/browser.jsの `await check('名前', ...)` から取得する。追加時はこの形式と一意な名前を維持する。手動ページと自動結果を分岐させない。
- ブラウザー取得には通信が必要。通常検証は外部地図へ接続しない。実機・実キー・外部表示は別に記録する。
- 失敗時はActionsログまたはローカルの例外・終了コードを確認。取得・起動・配信失敗と検証失敗を区別する。独自通知・成果物は追加せず、Actionsログの保存期間はリポジトリ設定に従う（期間未確認）。

製品JS/CSS・既存テストページは変更なし。実績はdocs/specs/5/test-plan.md。

調査日: 2026-12-01。根拠: package.json、tests/links.test.js、README.md、docs/specs/1/test-plan.md。

## 既存構成・実行

リポジトリルートで `npm test`。実体は `node --test tests/*.test.js`。個別実行は `node --test tests/links.test.js`。Node標準node:test、node:assert/strictを利用し、依存インストールは不要。READMEはNode.js 18以上とするが、package.jsonにengines指定はない。現在の確認環境はNode v24.18.1、npm 11.16.0で14件成功（既存3件＋追加11件）。Node 18では未実行。

| 既存テスト | 確認範囲 |
| --- | --- |
| provider order | OSM→Googleの順序、Googleのquery座標 |
| invalid coordinates | 緯度91のRangeError |
| custom provider and unsafe URL | 独自HTTPSリンク、javascript:の拒否 |

Node用fixture・mock・カバレッジ設定はない。tests/browser.htmlとtests/browser.jsは依存不要の実ブラウザーDOM/CSS試験で、npm testとは別実行。今回Codexブラウザーで1280×720と375×667の各11件が成功した。外部サービスの表示やキー操作は別途確認する。lint/buildスクリプトとCIはないため、それらの成功は報告しない。

## 変更に応じた確認観点

| 対象 | 正常・境界・異常の確認 |
| --- | --- |
| 座標 | 通常、0、±90/±180、負座標、範囲外、null、欠落、文字列、NaN、Infinity |
| プロバイダー | 全6種、順序、空配列、不明ID、不正構造、独自HTTPとHTTPS、禁止スキーム、不正URL、独自関数の例外 |
| 端末 | ios、タッチ対応Mac、android、desktop、devices一致・不一致、autoDetectDevice=false |
| 名称 | 省略、空、日本語、空白、&/#/?、文字列変換。Appleのエンコードと座標の保持 |
| 公開契約 | CommonJS/ブラウザーグローバル、オプション、返却形式、CSSクラスと変数 |

期待URLは外部サービスの仕様を確認して決め、実装文字列の写しだけを正しさの根拠にしない。通常の自動テストは外部ネットワークに依存させない。

## 手動確認

examples/index.htmlをブラウザーで開き、開閉、連続open、closeの再実行、選択、キャンセル、枠外、Esc、Tab、フォーカス復帰、空一覧、ja/en、名称の安全な表示、狭い画面、CSS上書きを確認する。今回のCodexブラウザーで開閉・Esc・キャンセル・枠外・フォーカス復帰・Googleの別タブ表示を確認済み。外部リンクは既定4種で国内1・海外3地点を確認した。file:直接アクセスは拒否されたため、検証ファイルに限定した読み取り専用ループバックHTTP配信で確認した。

ユーザー指定で今回の検証はCodexブラウザーのみを完了基準とした。iOS Safari、Android Chrome、PC Chrome/Edge/Firefox/Safariの実機確認は別途担当・バージョンを決める。画面幅変更はモバイル実機の保証ではない。サービスごとに入力、生成URL、公式資料と参照日、OS/ブラウザー、アプリ有無、地点表示、名称表示、証跡、判定を記録する。URL生成の成功と外部ページ表示の成功は別の判定。

## DB・認証・権限・不足箇所

DB、独自認証・権限制御は存在せず、その統合テストは対象外。外部サイトのログイン要求やOSによるアプリ選択は手動で記録する。現在の14件は全6種のURLシリアライズ、境界、端末判定、公開形式、既定4種・明示6種を確認する。外部サービス全体の適合・アクセシビリティは網羅しない。DOM/CSSは別の11項目で確認する。

Issue #1固有の候補は既存の `docs/specs/1/test-plan.md` を再利用する。要件はIssue本文とユーザー判断へ整合済み。現在の実績と未実施は同文書とurl-verification.mdを参照する。変更時は関係するテストを実行し、未実施を明記する。

## Issue #3で追加した回帰確認

現在のブラウザー検証は18項目。連続open20回、独立した2インスタンス、削除/無効化された復帰元、長文の日本語/連続英字、100リンク、全9変数と代表クラス上書きを追加した。Codexブラウザーで1280×720・375×667・320×480・640×360の各18件成功。前節の11件はIssue #1時点の記録。Nodeは14件を維持。実キー・外部タブは別に確認し、実タッチ・支援技術・全OSへの保証に広げない。詳細はdocs/specs/3/test-plan.md。

## Issue #4で追加した回帰確認

現在のNodeは21件、ブラウザーも21項目。新しい組み込み参照・端末条件、混在と重複、無効設定、共有定義の非変更、設定の再参照、既存URL関数互換性をNodeで確認する。ブラウザーではgetLinksと画面一致、フィルター無効、新設定エラー時の既存画面保持を追加。Codexブラウザー1280×720・375×667で成功。前節の14件/18項目は当時の実績。実機・新しい外部表示の保証は含めない。
