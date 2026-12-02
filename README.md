# Map Link Chooser

外部地図サービスを選択する軽量な JavaScript ライブラリ。依存関係・APIキー・ビルド不要。

## Quick start

```html
<link rel="stylesheet" href="map-link-chooser.css">
<script src="map-link-chooser.js"></script>
<button id="map">地図アプリで開く</button>
<script>
const chooser = new MapLinkChooser();
document.querySelector('#map').onclick = () => chooser.open({lat:35.1709,lng:136.8815,name:'名古屋駅'});
</script>
```

## Configuration

providers: 配列の順序で表示。google, apple, yahoo, navitime, osm, gsi が組み込みID。
既定は google, apple, yahoo, osm の4種。NAVITIME・地理院地図は `new MapLinkChooser({providers:['navitime','gsi']})` のように明示指定で利用可能。
独自プロバイダーは {label, url: point => HTTP(S) URL, devices: ['ios','android','desktop']} で指定可能。devices は省略可能。組み込みはすべてHTTPS。独自プロバイダーのHTTPも実装上は許可される。
autoDetectDevice: true (既定)。false で端末フィルターを無効化。
locale: ja (既定) または en。title: 任意の見出し。

open({lat,lng,name}) は選択画面を開く。close() は閉じる。getLinks(point) は表示対象のリンクを返す。
緯度経度は WGS84 の数値。名称は任意。

## CSS

.map-link-chooser に CSS 変数 --mlc-background, --mlc-color, --mlc-border-color, --mlc-border-radius, --mlc-max-width, --mlc-font-size, --mlc-accent-color, --mlc-hover, --mlc-backdrop を指定可能。
.mlc-title, .mlc-name, .mlc-list, .mlc-link, .mlc-cancel も上書き可能。

## Compatibility

現行の iOS Safari、Android Chrome、PC Chrome/Edge/Firefox/Safari を対象とする。ネイティブ dialog 対応ブラウザが必要。
HTTPS リンクを使用し、OS・ブラウザの設定に応じてアプリまたは Web 版が開く。インストール済みアプリの判定やアプリ起動の保証は行わない。
Apple Maps を非対応環境で隠す場合は providers の設定で制御する。
2026-12-01のCodex in-app browser確認では、既定4種で名古屋駅・ブエノス・アイレス・シドニー・ニューヨークの表示を確認。Appleは日本語・記号を含む名称も表示できた。全OS・ブラウザー・アプリの動作保証ではない。
NAVITIMEは負座標で東京駅へ戻り、地理院地図は固定ズーム17で海外の地図を表示できなかったため、既定一覧から除外した。明示指定時もこれらの制約がある。
公式資料・入力・結果・未確認範囲は [Issue #1の検証記録](docs/specs/1/url-verification.md) を参照。

## Demo / tests

examples/index.html をブラウザで開く。Node.js 18 以上で npm test を実行（Nodeテスト21件）。
画面の回帰検証は tests/browser.html を開き「自動DOM検証を実行」。追加パッケージ不要で21項目を確認する。npm testとは別実行。
Issue #1時点のCodexブラウザーでは1280×720・375×667の両方で11件成功し、既存デモの開閉・Esc・キャンセル・枠外・フォーカス復帰・外部リンク選択も確認済み。

MIT License.

## 自動ブラウザー検証・CI

`npm test`はNode.js 18以上、依存インストール不要の23件（製品21件＋検証基盤2件）。ブラウザー検証の開発環境はNode.js 24を使用する。

```sh
npm ci
npx playwright install chromium
npm run test:browser:runner
npm run test:browser
```

Playwrightは開発用依存のみ。ライブラリ利用時の依存・ビルド・APIキーは不要。ブラウザーランナーは既存21項目をChromiumの1280×720・375×667で実行し、失敗・欠落・不正結果・ページ例外・未完了で非0終了する。追加する検証は既存の `await check('名前', ...)` 形式と一意な名前を維持する。全体上限180秒、各操作・完了待ち60秒、自動再試行なし。

GitHub ActionsはPR、mainへのpush、手動起動に対応。Node 18/24のNodeテストと、Node 24のブラウザー検証を分ける。ブラウザーの取得・OS依存導入はCIで行う。失敗はActionsの該当ジョブログで確認し、環境起動・取得の失敗と検証項目の失敗を区別する。独自通知・成果物保存・ブランチ保護は追加しない。実機・全ブラウザー・外部地図の実表示は別の確認であり、このCIでは保証しない。

## 開発ドキュメント

- [製品概要](docs/product-overview.md)
- [アーキテクチャ](docs/architecture.md)
- [現行仕様（JavaScript API・画面）](docs/features/map-link-chooser/current-spec.md)
- [変更記録](docs/features/map-link-chooser/change-log.md)
- [テスト方針](docs/testing-policy.md)
- [AIエージェント共通指示](AGENTS.md)
- [文書分類・調査結果・未確認事項](docs/documentation-audit.md)

`docs/specs/1/` はIssue #1の要件・設計・試験と完了記録。機能の現行仕様は上記current-spec.mdを参照。
DBやサーバーAPIは存在しない。デモ公開の準備・確認手順は下記を参照。

Issue #3では長い名称・タイトル・リンクラベルを折り返すようCSSを補い、複数インスタンス・連続開閉などの追加試験を実施した。Codexブラウザーで18項目が1280×720・375×667・320×480・640×360の全条件で成功。実機・実タッチ・規格準拠の保証ではない。詳細は [Issue #3の検証記録](docs/specs/3/test-plan.md) を参照。

## 組み込みプロバイダーの端末条件

```js
const chooser = new MapLinkChooser({
  providers: [
    'google',
    {id: 'apple', devices: ['ios']},
    {label: '独自地図', url: point => 'https://example.com/?lat=' + point.lat + '&lng=' + point.lng}
  ]
});
```

配列の順序と重複を維持する。削除は配列から外す。`{id:'apple'}` は組み込みURL・表示名・端末条件を使い、devices省略/undefinedは既存条件を継承する。現在の組み込みに端末制限はない。`devices:[]` は非表示。`autoDetectDevice:false` は端末フィルターを無効化する。

新形式で指定できるのはidとdevices。表示名・URLの変更は従来の独自プロバイダーを使う。urlが関数ならidが付いていても従来形式として扱う。既存のID文字列・独自オブジェクト・HTTP(S)許可は変わらない。設定変更は次のgetLinks()/open()へ反映され、表示中の一覧は自動更新しない。

新形式の不明ID、不正なidや余分な列挙可能キーは `TypeError('Invalid built-in provider configuration')`。devicesがnull・非配列、またはios/android/desktop以外や欠落要素を含む場合は `TypeError('Invalid provider devices')`。例: `{id:'unknown'}`、`{id:'apple',label:'変更'}`、`{id:'apple',devices:'ios'}` は不正。

これらはコンストラクターではなくgetLinks()/open()のリンク生成時に発生する。端末フィルター無効でも新形式の設定検証は行う。部分的に黙って除外しない。HTTP(S)許可はサイトの信頼性や外部リダイレクトの安全を保証しない。

Issue #4ではNode21件、Codexブラウザー21項目が1280×720・375×667で成功。端末判定はNodeで模擬確認しており、実機・アプリ起動の保証ではない。詳細は [Issue #4確認結果](docs/specs/4/test-plan.md)。

## 設定を試せるデモと公開準備

[公開デモを試す](https://wazahyo.github.io/map-link-chooser/examples/index.html)

Issue #6の公開デモ実機確認は [Issue #2](https://github.com/wazahyo/map-link-chooser/issues/2) へ引き継ぎ、2026-12-02に下記の範囲でユーザー受入済み。

| 環境 | 確認結果・範囲 |
| --- | --- |
| iPhone | ユーザーの実機確認で問題なし。機種・OS/ブラウザー版・サービス/地点別・アプリ有無別の詳細は未提示 |
| Android | ユーザーの実機確認で問題なし。機種・OS/ブラウザー版・サービス/地点別・アプリ有無別の詳細は未提示 |
| Windows Chrome 158.0.8127.37 | 既定4種の名古屋駅付近のWeb地図とデモへの復帰を確認。AppleもWeb表示可能。アプリ導入状態は未確認 |
| Windows Edge | 初期設定案内により検証未完了。ブラウザー設定変更なし |
| PC Safari・Firefox | 未検証。今回の最低限受入では未検証を許容 |

アプリ起動は保証しない。全機種・全サービス・アプリ有無別の全組合せに対する保証ではない。詳細は [Issue #2の確認記録](docs/specs/2/test-plan.md) を参照。

examples/index.htmlで緯度・経度・任意名称、6サービスの選択と表示順、既定/暗色テーマを変更できる。「初期状態に戻す」で名古屋駅・既定4種へ戻る。入力は保存しない。本体API・CSSは変更していない。

`npm run test:demo`はNode24と既存Playwrightでデモを1280×720・375×667・320×480で検証する。`npm test`は公開物検証1件を含む24件。`npm run prepare:pages`はOSの一時ディレクトリへデモHTMLと製品JS/CSSだけをコピー・照合し、そのディレクトリを表示する。利用者向けビルドは不要。

公開はmainの「Publish demo」を手動実行する。Pagesの公開元はGitHub Actionsに設定済み。Node・製品DOM・ランナー・デモ試験に成功した同一版の3静的ファイルだけを公開する。入口はデプロイ結果のサイトURL配下のexamples/index.html。2026-12-02に初回公開し、Codexブラウザーで上記URLの設定・テーマ・座標入力とエラー・リセットを確認した。

更新も同じ手動処理を使う。復旧はmain上で以前の検証済み版へ必要な差分を戻し、再検証・再公開する。ソース差し戻しだけでは配信版は戻らない。Pages管理者と停止手順・復旧演習の範囲を確認する。復旧演習は未実施。詳細は [Issue #6の記録](docs/specs/6/test-plan.md)。
