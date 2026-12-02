# Map Link Chooser

[English](README.en.md) · [公開デモ](https://wazahyo.github.io/map-link-chooser/examples/index.html)

外部地図サービスを選択する軽量なJavaScriptライブラリ。フレームワーク非依存、実行時依存ゼロ、ビルド・APIキー不要。

## 導入

同じ版のmap-link-chooser.jsとmap-link-chooser.cssを配置する。

```html
<link rel="stylesheet" href="map-link-chooser.css">
<script src="map-link-chooser.js"></script>
<button id="map">地図アプリで開く</button>
<script>
const chooser = new MapLinkChooser();
document.querySelector('#map').onclick = () => chooser.open({lat:35.1709,lng:136.8815,name:'名古屋駅'});
</script>
```

### npm / CDN

1.0.0を公開済み。[npm](https://www.npmjs.com/package/map-link-chooser/v/1.0.0)・[GitHub Release](https://github.com/wazahyo/map-link-chooser/releases/tag/v1.0.0)。npm固定版の再取得と実CDNの内容・画面検証は成功。ローカルtarballも `npm install /path/to/package.tgz` で導入可能。

```sh
npm install map-link-chooser@1.0.0
```

CDNのJS/CSSも同じ版へ固定する。

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/map-link-chooser@1.0.0/map-link-chooser.css">
<script src="https://cdn.jsdelivr.net/npm/map-link-chooser@1.0.0/map-link-chooser.js"></script>
<button id="map">地図アプリで開く</button>
<script>
const chooser = new MapLinkChooser();
document.querySelector('#map').onclick = () => chooser.open({lat:35.1709,lng:136.8815,name:'名古屋駅'});
</script>
```

現行名のtarballを導入した利用側ではCommonJSを使える。

```js
const MapLinkChooser = require('map-link-chooser');
const links = new MapLinkChooser().getLinks({lat:35.1709,lng:136.8815,name:'名古屋駅'});
console.log(links);
```

ブラウザーでは取得したパッケージのJS/CSSを配信し、上のscript/link例と同様に読み込む。mainはmap-link-chooser.js、styleはmap-link-chooser.css。CSSは自動読込しない。NodeでopenするにはDOMが必要。ES Modules専用入口・minify版は今回提供しない。

## API・設定

| API | 動作 |
| --- | --- |
| `new MapLinkChooser(options={})` | オプションを設定 |
| `getLinks({lat,lng,name})` | 表示対象の `{label,url}[]` を返す |
| `open({lat,lng,name})` | 既存dialogを置換して開く。戻り値なし |
| `close()` | 当該インスタンスを閉じる。未表示なら何もしない。戻り値なし |

座標はWGS84の有限number。緯度[-90,90]、経度[-180,180]の端点を含む。文字列の座標は拒否。名称は任意で `String(name ?? '')` に変換する。保存・座標系変換は行わない。

| オプション | 既定・扱い |
| --- | --- |
| providers | `['google','apple','yahoo','osm']`。順序・重複を維持。空配列可 |
| autoDetectDevice | true。falseで端末フィルター無効 |
| locale | 'ja'。完全一致なら日本語、それ以外は英語 |
| title | truthyな値で既定見出しを上書き |

組み込みIDはgoogle/apple/yahoo/navitime/osm/gsi。NAVITIME・地理院地図は明示指定で利用可能。

```js
const chooser = new MapLinkChooser({providers:[
  'google',
  {id:'apple',devices:['ios']},
  {label:'独自地図',url:point=>'https://example.com/?lat='+point.lat+'&lng='+point.lng}
]});
```

組み込み参照はid/devicesのみ指定可。devices省略/undefinedは既存条件を継承（現在すべて制限なし）。空配列は非表示。端末値はios/android/desktopで、ブラウザー情報から推定しアプリ導入は判定しない。独自形式はlabel・url関数・任意devices。urlが関数ならid付きでも独自形式となる。設定変更は次のgetLinks/openへ反映し、表示中の一覧は自動更新しない。

### エラー・安全性

不正座標は `RangeError('Invalid coordinates')`。不正プロバイダーは `TypeError('Invalid provider')`。組み込み参照の不明ID/余分なキー等は `TypeError('Invalid built-in provider configuration')`、不正な端末配列は `TypeError('Invalid provider devices')`。コンストラクターではなくgetLinks/openで発生する。端末フィルター無効でも組み込み参照の検証を行う。

URLはHTTP(S)の絶対URLのみ許可し、他のスキームは `TypeError('Only HTTP(S) URLs are supported')`。URL解析エラーと独自url関数の例外は伝播する。名称等はtextContentで表示。リンクは別タブで開きnoopener/noreferrerを設定する。HTTP(S)許可は外部サイトやリダイレクトの安全性を保証しない。

## CSS

CSS読込後のルールで上書き可能。

```css
.map-link-chooser { --mlc-accent-color: #1756aa; --mlc-max-width: 32rem; }
.mlc-link { font-weight: bold; }
```

9変数: --mlc-background、--mlc-color、--mlc-border-color、--mlc-border-radius、--mlc-max-width、--mlc-font-size、--mlc-accent-color、--mlc-hover、--mlc-backdrop。

6クラス: .map-link-chooser、.mlc-title、.mlc-name、.mlc-list、.mlc-link、.mlc-cancel。

## 対応範囲・制約

対象は現行iOS Safari・Android Chrome・PC Chrome/Edge/Firefox/Safari。ネイティブdialog対応が必要。OS/ブラウザー設定に応じてアプリまたはWeb版が開く。導入アプリの判定・起動は保証しない。Apple等の表示はproviders/devicesで制御可能。

NAVITIMEは負座標で東京駅へ戻り、地理院地図は固定ズーム17で海外表示できなかったため既定から除外。明示指定でも制約がある。[公式資料・実表示記録](https://github.com/wazahyo/map-link-chooser/blob/main/docs/specs/1/url-verification.md)。

2026-12-02の#2限定受入: iPhone/Androidはユーザー実機確認で問題なし（機種・OS/ブラウザー版・サービス/アプリ状態別の詳細未提示）。Windows Chrome 158.0.8127.37は既定4種の名古屋駅付近Web表示・復帰を確認。Edgeは初期設定案内で未完了、PC Safari/Firefox未検証は許容。全環境・全地点・アプリ起動の保証ではない。[詳細](https://github.com/wazahyo/map-link-chooser/blob/main/docs/specs/2/test-plan.md)。

## 開発・検証

Node18以上の `npm test` は製品21件・検証基盤2件・Pages1件。ブラウザー開発はNode24。

```sh
npm ci
npx playwright install chromium
npm run test:browser:runner
npm run test:browser
npm run test:demo
npm run test:package
```

Playwrightは開発用のみ。製品DOM21項目×2幅、ランナー4件、デモ3幅、実tarballの隔離導入/API/DOMは別確認。通常ブラウザー回帰は外部地図へ通信しない。実機・実キー・外部表示・公開後npm/CDN確認は別。CIはPR/main push/手動で既存Node18/24・Node24ブラウザー試験を実行し、配布試験は上のコマンドで別実行する。

デモはexamples/index.htmlで座標・名称・サービス選択/順序・テーマを変更可能。入力は保存しない。Pages準備は `npm run prepare:pages`、公開はmainの手動Publish demo。復旧は検証済み版へ戻して再検証・再公開する。ソース差し戻しだけでは配信版は戻らない。[運用記録](https://github.com/wazahyo/map-link-chooser/blob/main/docs/specs/6/test-plan.md)。

[現行仕様](https://github.com/wazahyo/map-link-chooser/blob/main/docs/features/map-link-chooser/current-spec.md) · [変更記録](https://github.com/wazahyo/map-link-chooser/blob/main/docs/features/map-link-chooser/change-log.md) · [テスト方針](https://github.com/wazahyo/map-link-chooser/blob/main/docs/testing-policy.md) · [開発指示](https://github.com/wazahyo/map-link-chooser/blob/main/AGENTS.md)

## ライセンス

[MIT](LICENSE) · Copyright (c) 2026 wazahyo。
