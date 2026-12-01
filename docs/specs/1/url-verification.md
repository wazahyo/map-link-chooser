# Issue #1 URL調査・表示検証記録

確認日: 2026-12-01。基準実装: c5d0fd33cad34b3a7332b07bb2d98f27c080f0a1。
Issue本文とコメント0件をGitHub接続ツールで取得した。公式資料の記述、ローカルURL生成、外部ページの表示を区別する。

## 一次資料との照合

| サービス | 資料・確認した仕様 | 現行との差異・未確認 |
| --- | --- | --- |
| Google Maps | [Maps URLs](https://developers.google.com/maps/documentation/urls/get-started): search、api=1、queryに座標ペア、URLエンコード。APIキー不要 | 現行は座標検索として一致。名称は渡さない。地点の詳細情報まで保証するものではない |
| Apple Maps | [Unified Maps URLs](https://developer.apple.com/documentation/mapkit/unified-map-urls): 新形式/placeのcoordinate/name。旧MapLinksの資料URLは新資料へ転送 | 現行のll/qは新資料の形式と異なるが、Webでcoordinate/nameへ転送されることを確認。旧OSの互換性は未検証のため新形式へ置換しない |
| Yahoo!マップ | [公式URL仕様](https://map.yahoo.co.jp/blog/archives/20220218_map_urlspec.html): 世界測地系lat/lonによる中心表示、zoomは2～20 | 現行のlat/lon、zoom=17は一致。名称は検索として追加せず座標を優先 |
| NAVITIME | [公式地点登録マニュアル](https://inquiry.navitime.co.jp/spot_registration/pdf/manual.pdf): 旧map/index.jsp、datum/unitを伴う度分秒形式の例 | 現在のmaps/poiを規定する公開仕様は確認できず。別製品のAPI 2.0の座標仕様を流用しない。現行URLの国内表示は確認、負座標は失敗 |
| OpenStreetMap | [OSM Wiki / Browsing](https://wiki.openstreetmap.org/wiki/Browsing): mlat/mlonがマーカー、#map=zoom/lat/lonが表示位置 | 現行と一致。名称パラメーターなし。Wikiはコミュニティ資料で長期互換性保証なし |
| 地理院地図 | [公式共有ヘルプ](https://cyberjapandata.gsi.go.jp/help/intro/kinolist/8-kyoyu.html)、[公式移行案内](https://maps.gsi.go.jp/development/migrate_watchizu/)、[公式タイル一覧](https://maps.gsi.go.jp/development/ichiran.html) | #zoom/lat/lonは現行と表示結果が一致。標準地図の海外はズーム2～8、詳細地図は日本周辺。固定17では海外を表示できない。名称を渡す実装なし |

各資料の参照日は上記確認日。Google/Appleの資料では負の経度や南緯の例も確認。Yahooの世界測地系記述と実表示以外の地理的な網羅保証はしない。NAVITIMEの現行URLの正式な測地系・範囲は未確認。地理院地図の測地系の厳密な同一性や極域も本調査では確定しない。

## ブラウザー確認条件

Windows上のChatGPT in-app browser、1280×720の画面でAXとスクリーンショットを確認。ブラウザーエンジンのバージョン、ユーザーエージェント、アプリ起動は記録できていない。iOS/AndroidやREADME対象全ブラウザーの確認結果とはしない。ログイン操作・位置情報権限付与は行っていない。

入力A: lat=35.1709、lng=136.8815、name=名古屋駅。
入力B: lat=-34.6037、lng=-58.3816、name=日本語 & #?。
座標の表示・中心周辺の地名・マーカーを目視比較した。メートル単位の精度は未測定。入力Aはデモの固定値であり、ユーザーの現在地ではない。

| サービス | 入力A | 入力B | 判定範囲 |
| --- | --- | --- | --- |
| Google | 座標35.170900,136.881500と名古屋駅付近のピン | -34.603700,-58.381600とPlaza de la República付近のピン | 2地点の表示を確認。nameはURLに含まれない |
| Apple | 名古屋駅の見出し、/place?coordinate=35.1709%2C136.8815&name=…への転送 | ブエノス・アイレスの地点、見出し「日本語 & #?」、負座標とnameを保持した/placeへ転送 | ll/qからのWeb転送と日本語・記号の表示を確認 |
| Yahoo | 名駅1丁目1周辺の住所と名古屋駅の地図 | Avenida 9 de Julio / Carlos Pellegrini周辺 | 2地点の中心周辺を確認。海外の住所欄は表示されない |
| NAVITIME | 名駅1丁目1、名古屋駅のマーカー | 東京駅の地図とルート検索画面へ戻る | Bは不合格。国内1地点の成功を海外保証に広げない |
| OSM | 名古屋駅と青いマーカー | Carlos Pellegrini / Obelisco付近と青いマーカー | 2地点確認。Bは最初にタイル欠けがあったが後続スクリーンショットで描画された |
| 地理院地図 | 名古屋駅と中心十字 | URLの負座標は保持するが「地図が表示できません」 | Bは不合格。固定ズーム17と海外の提供範囲が不一致 |

生成式はcurrent-spec.md、再現データはtests/links.test.jsを参照。Bの名称はAppleだけがURLに含める。ほかの5種は名称の違いでURLが変わらないことを自動テストで確認する。

手動再現は、`new MapLinkChooser({providers:['google','apple','yahoo','navitime','osm','gsi']}).getLinks({lat:-34.6037,lng:-58.3816,name:'日本語 & #?'})` の各リンクを開く。外部ページへの直接遷移を確認したもので、ローカルdialogでのクリック試験ではない。画面の証跡は本作業チャットのAX・スクリーンショット。リポジトリ内の画像ファイルは作成していない。

## 初回進捗時に実施できなかった確認（後続結果は下記）

- NAVITIMEの通常HTTP取得は403、Web検索ツールのページ取得も失敗。in-app browserでは国内ページを表示できた。アクセス失敗自体をURL不適合の根拠にはしていない。
- ローカルデモのfile: URLはブラウザーのセキュリティポリシーで拒否された。迂回せず、dialogの手動開閉・キーボード・フォーカス・CSS確認は未実施。
- シドニーとニューヨークはURL生成の自動確認のみで、外部ページ表示は未実施。名称なし・空文字の外部表示、OS別アプリの有無、対象端末全体、極域は未検証。

## 当初の判断・残作業（後続結果は下記）

NAVITIMEの負座標失敗と地理院地図の海外詳細地図制限を記録した。Issueは除外を許容するが、既存草案は6種の互換性維持を要求していた。ユーザーから「既定一覧からNAVITIME・地理院地図を外し、明示指定のみ残す」と回答を得た。既定をgoogle/apple/yahoo/osmの4種へ変更し、navitime/gsiの生成式と明示指定を維持する。

タスク1は6種を調査し、資料がない範囲を未確認として記録済み。これは全サービス適合の判定ではない。タスク4のNAVITIMEは現行シリアライズの回帰確認に留まり、正式仕様への適合を保証する期待値は未確定。Issue全体は未完了。

## 最終差分・自動検証

- map-link-chooser.jsの実装差分はコンストラクターの既定配列1行のみ。
- tests/links.test.jsは既存3件を残し、11件追加。Node v24.18.1 / npm 11.16.0でnpm testが14件成功。
- git diff --check成功。未追跡文書を含むMarkdownのローカルリンクと行末空白もPythonで確認し、問題なし。
- map-link-chooser.css、package.json、examples、LICENSEの差分なし。依存追加・lock生成・公開・コミット・pushは行っていない。
- lint/buildは未定義のため未実行。最終の実端末・dialog検証は上記の理由で残る。

## 追加調査と最終確認（2026-12-01）

### 完了条件の確定

ユーザーから、今回の検証はCodexブラウザーのみでよい旨の追加指示を受けた。実機試験は今回の完了条件から外し、未保証の範囲として残す。navitime/gsiを明示指定のみ残す判断は維持する。

### NAVITIMEの追加調査

公式トップ・サイトマップ、[公式ヘルプ](https://www.navitime.co.jp/static/pc/l/202611171700/html/drivetool/help.html)、地点登録マニュアルと、公式ドメインのmaps/poi・緯度・リンク・世界測地系の検索結果を確認したが、現行maps/poiの公開URL仕様書は確認できなかった。旧URLの資料や別製品API仕様から測地系・単位・範囲を推定しない。

調査の結論は「正式仕様未確認、国内1地点は表示、海外の負座標は失敗」。既定から除外済みのため、これを既定4種の適合試験の未完了条件にはしない。明示指定の回帰テストは実装契約の確認であって、NAVITIMEの公式仕様適合の保証ではない。問い合わせ送信や外部契約変更は行っていない。

### 外部表示の追加結果

| 入力 | Google | Apple | Yahoo | OSM |
| --- | --- | --- | --- | --- |
| -33.8688,151.2093 / シドニー | 座標表示とMartin Place周辺のピン | 19 Martin Plの地点とシドニーの見出し | Martin Pl / Theatre Royal Sydney周辺 | MLC Centre / Martin Place周辺とピン |
| 40.7128,-74.0060 / ニューヨーク | 座標表示とCity Hall Parkのピン | City Hall Parkの住所とニューヨークの見出し | New York City Hall周辺 | New York City Hall / City Hall Park周辺とピン |
| 35.1709,136.8815 / 名称なし・空 | 名称によらず既に確認したURLと同じ | qが座標へフォールバックしたURLで名駅1丁目1-5付近を表示 | 名称によらず既に確認したURLと同じ | 名称によらず既に確認したURLと同じ |

名称省略と空文字は同一のURLを返すことをNodeで確認したため、同一URLを重複して外部サイトへ送信してはいない。既定4種は合計4地点の表示を確認済み。表示位置は目視で、精度を測量したものではない。

### 最後のブラウザー確認

file:の直接アクセスを許可する設定変更はしていない。既存デモ、ライブラリJS/CSS、検証HTML/JSの計5ファイルだけを配信する読み取り専用HTTPサーバーを127.0.0.1:8765に一時起動した。ディレクトリ一覧や任意パスは配信せず、Codexブラウザーが許可する通常のHTTP経由で確認した。検証後に停止した。

環境: Windows、Codex in-app browser。表示されたUAはChrome/158.0.0.0。自動DOM結果の時刻は2026-12-01 22:34:40 JST（1280×720）と22:34:48 JST（375×667）。狭幅はレスポンシブ確認であり、実機の代替保証ではない。

| 検証 | 結果 |
| --- | --- |
| tests/browser.htmlの自動DOM/CSS検証 | 11件が両画面幅で全件成功 |
| 既定4リンク・名称・初期フォーカス | 成功 |
| キャンセル、リンク選択、枠外、ネイティブcloseのDOM除去とフォーカス復帰 | 成功。自動のリンク試験はネットワーク遷移を抑止 |
| 英語、日本語、空一覧、名称なし、独自タイトルと安全な文字列表示 | 成功 |
| 明示6種、連続open、close再実行、不正入力で既存画面保持 | 成功 |
| 44pxの操作サイズ、画面幅、水平はみ出しなし、CSS変数上書き | 成功 |
| 既存examples/index.htmlで実操作 | 開閉、キャンセル、枠外クリック、Esc、元ボタンへのフォーカス復帰を確認 |
| 検証ページでTab / Shift+Tab | リンクとキャンセルへの移動を確認。Escで閉じて元ボタンへ復帰 |
| 既存デモのGoogleリンク選択 | 元ダイアログが閉じ、新しいタブで35.170900,136.881500と名古屋駅付近のピンを確認 |
| デモのconsole error/warn | 取得時0件 |

検証ページのスタイルがdialogへ影響しないようスコープを限定してから最終実行した。ライブラリの追加変更はない。画面の証跡は本作業チャットのAX・スクリーンショット。アカウント名等のページ内情報は文書へ転記していない。既存ログイン状態は変更しておらず、未ログイン専用試験は行っていない。

### 最終判定

今回の合意範囲の開発タスク1～7は完了。npm testは14件、ブラウザーDOM/CSSは11件×2画面幅で成功。未確認の正式仕様や実機を「検証済み」とは扱わない。GitHub上のIssueクローズ、公開、コミット、pushは実施しない。今後の実機・アプリ起動・極域・精度・スクリーンリーダー検証は別の範囲として扱う。
