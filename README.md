# Map Link Chooser

外部地図サービスを選択する軽量な JavaScript ライブラリ。依存関係・APIキー・ビルド不要。

## Quick start

```html
<link rel="stylesheet" href="map-link-chooser.css">
<script src="map-link-chooser.js"></script>
<button id="map">地図アプリで開く</button>
<script>
const chooser = new MapLinkChooser({providers:['google','apple','yahoo','navitime','osm','gsi']});
document.querySelector('#map').onclick = () => chooser.open({lat:35.1709,lng:136.8815,name:'名古屋駅'});
</script>
```

## Configuration

providers: 配列の順序で表示。google, apple, yahoo, navitime, osm, gsi が組み込みID。
独自プロバイダーは {label, url: point => HTTPS URL, devices: ['ios','android','desktop']} で指定可能。devices は省略可能。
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
各サービスの URL と実機動作は未検証。特に Yahoo!マップ、NAVITIME は公開前に確認すること。

## Demo / tests

examples/index.html をブラウザで開く。Node.js 18 以上で npm test を実行。

MIT License.
