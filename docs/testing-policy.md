# テスト方針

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
