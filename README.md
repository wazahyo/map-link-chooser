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

examples/index.html をブラウザで開く。Node.js 18 以上で npm test を実行（Nodeテスト14件）。
画面の回帰検証は tests/browser.html を開き「自動DOM検証を実行」。追加パッケージ不要で18項目を確認する。npm testとは別実行。
Issue #1時点のCodexブラウザーでは1280×720・375×667の両方で11件成功し、既存デモの開閉・Esc・キャンセル・枠外・フォーカス復帰・外部リンク選択も確認済み。

MIT License.

## 開発ドキュメント

- [製品概要](docs/product-overview.md)
- [アーキテクチャ](docs/architecture.md)
- [現行仕様（JavaScript API・画面）](docs/features/map-link-chooser/current-spec.md)
- [変更記録](docs/features/map-link-chooser/change-log.md)
- [テスト方針](docs/testing-policy.md)
- [AIエージェント共通指示](AGENTS.md)
- [文書分類・調査結果・未確認事項](docs/documentation-audit.md)

`docs/specs/1/` はIssue #1の要件・設計・試験と完了記録。機能の現行仕様は上記current-spec.mdを参照。
公開・配布・デプロイの手順は未整備。DBやサーバーAPIは存在しない。

Issue #3では長い名称・タイトル・リンクラベルを折り返すようCSSを補い、複数インスタンス・連続開閉などの追加試験を実施した。Codexブラウザーで18項目が1280×720・375×667・320×480・640×360の全条件で成功。実機・実タッチ・規格準拠の保証ではない。詳細は [Issue #3の検証記録](docs/specs/3/test-plan.md) を参照。
