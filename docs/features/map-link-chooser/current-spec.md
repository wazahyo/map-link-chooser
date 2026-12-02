# Map Link Chooser 現行仕様

## Issue #7: 要件整理・設計案・確認計画・タスク案（2026-12-02）

1.0.0を正式公開。[npm](https://www.npmjs.com/package/map-link-chooser/v/1.0.0)・[Release](https://github.com/wazahyo/map-link-chooser/releases/tag/v1.0.0)。対象v1.0.0/578fe46と配布物の整合性、npm API21件・DOM21項目×2幅、実jsDelivrの内容一致・DOM21項目×2幅を確認。日英READMEへ公開実績を反映。API・CSS・依存は維持。#2限定実機受入を適用し全環境保証へ拡張しない。以下の公開待ちは履歴。

1.0.0の公開準備へ進み、package.json/lockの版と日英の固定版npm/CDN例を更新。配布試験へ検証済み候補保存を追加。例のCDNパスは公開待ちで、ローカル再現を実CDN検証と扱わない。製品JS/CSS・API・依存は不変。npm認証待ちで正式公開は未実施。

PR #13をマージし、main対象のCI成功を確認。公開担当はユーザー本人と確定し、Issue #7のrelease.mdへ段階公開・取得確認・部分成功時の再開を具体化。版番号・npm認証/権限確認待ちで正式公開は未実施。製品仕様・コード・設定変更なし。

READMEを日英へ分割し、package.jsonへ英語文書同梱とnpm run test:packageを追加。実tarball隔離導入で製品API21件・DOM21項目×2幅、両言語の例が成功。製品JS/CSS・公開API・実行時依存・CIは不変。npmはE404/未認証、remoteタグ/Releaseなし。版・担当・権限確認と公開/実CDN確認は未完了。詳細はIssue #7 test-plan/tasksの進捗節を参照。

ユーザーが推奨案を採用。日英を分割し既存形式の直接/npm/CDN配布を検証、ES Modules/minifyは今回は省略。製品JS/CSS不変なら#2の限定受入を引継ぐ。公開順はタグ→npm/再取得→CDN確認→Release。具体的な名前・版・担当・権限等は調査待ち。以下の未採用表記は初稿の履歴。製品・設定・公開は変更していない。

[要件案・要確認事項](../../specs/7/requirements.md)を作成。日英文書、直接読込/npm/CDN配布、条件付きES Modules/minify、初回リリースの範囲と未決事項を分離した。実装・設定・公開変更は未実施。現行製品・配布契約の変更ではない。

[設計案](../../specs/7/design.md)を追加。既存IIFE/CommonJS・配布パスを維持し、日英説明・実梱包物の検証・権限確認後の公開を分ける案を推奨するが未採用。追加形式・版・公開条件は未決。

[実装前確認計画](../../specs/7/test-plan.md)を追加。AC-1〜6/C-1へ文書・配布・追加形式・権限・リリース・回帰の確認を対応付け、現行と暫定の期待結果を区別した。コード・設定・公開変更や配布/実機検証の実績ではない。

[タスク案](../../specs/7/tasks.md)を追加。調査・仕様確定、日英文書、配布設定、条件付き追加形式、検証、公開・取得確認を16タスクへ分解した。未決事項の採用や実装・公開の実績ではなく、製品・設定変更なし。

## Issue #2: 要件整理・設計案・確認計画・タスク案（2026-12-02）

ユーザーのiPhone/Android実機「問題なし」、PC Safari/Firefox未検証許容、最低限クリアとの判断に基づき受入完了。Windows Chromeで既定4種の名古屋駅付近Web表示・復帰を確認。Edgeは初期設定案内により未完了。端末版・アプリ有無等の未提示詳細は保証へ拡張せず、READMEとIssue #2のtest-plan末尾へ記録した。製品コード・設定変更なし。以下の未採用/未完了記述は履歴。

[要件案・要確認事項](../../specs/2/requirements.md)を作成。実機検証・端末別対応・WebフォールバックとIssue #6からのスマートフォン確認の引継ぎを整理した。実機条件・受入基準・変更要否は未確定。実装・設定変更・実機確認は未実施で、現行製品仕様に変更なし。

[設計案](../../specs/2/design.md)を追加。既存HTTPS・端末設定を維持して実機結果を整理する案を推奨するが未採用。要件合意・実機確認の実績ではなく、製品コード・設定に変更なし。

[実装前確認計画](../../specs/2/test-plan.md)を追加。完了条件と実機・アプリ有無、API・画面・権限・DB・回帰・自動/手動確認を対応付けた。探索中の期待結果は暫定。実機確認の実績や現在の製品仕様変更ではない。

[タスク案](../../specs/2/tasks.md)を追加。調査・実機検証・条件付き実装・回帰・文書を依存順に分解した。未決事項の採用や実機操作の実績ではなく、コード・設定変更なし。

タスク実行を開始。既存Node24件・ランナー4件・製品DOM21項目×2幅・デモ3幅は成功。PCのChrome/Edge/Firefox実行ファイルは確認したが、実機の担当・版・アプリ状態と受入基準は回答待ち。スマートフォン実機確認は未実施で、既定ルール・公開APIに変更なし。

## Issue #6: 要件整理・設計案・確認計画・タスク案（2026-12-02）

ユーザー指示によりIssue #6は完了・クローズ。スマートフォン実機確認はIssue #2へ引継ぎ、未実施のまま追跡する。以下のIssue未完了表記は履歴であり、この判断で更新する。

公開済み: [デモ](https://wazahyo.github.io/map-link-chooser/examples/index.html)。実装6befb94をmainへpushし、通常CIと手動Pages公開（run 46818026923）の成功を確認。Codexブラウザーで公開版の設定・暗色・海外座標・エラー・resetを確認しREADMEへ掲載。実機受入・外部地図実表示・停止/復旧演習は未実施。以下の公開前記述は各時点の履歴。

後続の「推奨案で進めて」によりデモを実装。examples/index.htmlは座標・任意名称、6サービスの選択/順序変更、既定/暗色テーマ、resetに対応する。初期値は名古屋駅、既定4種。空欄・非有限・範囲外は入力エラー表示し、訂正後に再送信できる。入力・設定は保存しない。本体JS/CSS・公開API・依存は維持。

追加のnpm run test:demoは3幅のデモ試験、npm run prepare:pagesは3静的ファイルの一時準備・検証。npm testは24件。Pages用手動ワークフローを追加したが、設定有効化・push・公開・実機受入・実URL掲載は未実施。以下の未採用・未着手記述は初稿時点の履歴。

[要件案・要確認事項](../../specs/6/requirements.md)を作成。デモ拡充とGitHub Pages公開は未着手で、現行の製品・デモ・公開仕様に変更なし。入力形式、テーマ、公開先、対象環境、受入条件は未確定。

[設計案](../../specs/6/design.md)を追加。既存APIとCSS変数を使うデモ拡充・限定した静的ファイルのPages公開を提案しているが、未採用。現行仕様の変更ではない。

[実装前確認計画](../../specs/6/test-plan.md)を追加。完了条件に対応する正常・異常・境界・権限・DB・画面・API・回帰と公開受入を整理。未合意の期待結果は暫定であり、実装・公開の確認実績ではない。

[実装タスク案](../../specs/6/tasks.md)を追加。調査・実装・テスト・公開作業・文書を依存順に分解した。未決事項の採用や実装着手を意味せず、製品・設定の変更なし。

K1/K2の読取調査を開始。2026-12-02のリポジトリ情報はhas_pages:false、公開環境0件。デモ範囲・受入環境の回答待ちで、実装・公開は未実施。調査実績はタスク案末尾を参照。

## Issue #5: 開発用検証基盤（2026-12-02）

製品JS/CSS・公開APIの変更なし。npm testはNode標準23件（製品21＋検証基盤2）。開発用依存としてPlaywrightを固定し、Node 24で `npm run test:browser:runner` と `npm run test:browser` を実行する。ブラウザー検証は既存ページ21項目をChromium通常幅・狭幅で再利用する。CI条件・失敗時の扱いはREADME.mdとdocs/testing-policy.mdに記録。実行時依存ゼロを維持し、CI成功を全実機・外部地図の保証へ拡張しない。

更新日: 2026-12-01。Issue #1で既定を4種へ変更。元の実装基準: c5d0fd33cad34b3a7332b07bb2d98f27c080f0a1。根拠: map-link-chooser.js、map-link-chooser.css、examples/index.html。この文書は実装の記録であり、外部サービスへの適合保証ではない。

## 公開JavaScript API

ブラウザーはglobalThis.MapLinkChooser、CommonJSはmodule.exportsでクラスを公開する。HTTPサーバーAPI、Method/Path、HTTPステータス、Request body、認証・権限、Controller/Serviceは存在しない。

| 呼び出し | 入力・動作 | 戻り値 |
| --- | --- | --- |
| new MapLinkChooser(options={}) | 下表のオプションを浅くマージ | インスタンス |
| getLinks(point) | 座標検証、指定順にリンク生成、端末フィルター | {label: string, url: string}[] |
| open(point) | リンク生成後に既存dialogを閉じ、新規dialogを表示 | undefined |
| close() | 当該インスタンスのdialogを閉じて除去。未表示なら何もしない | undefined |

| オプション | 既定値・扱い |
| --- | --- |
| providers | ['google','apple','yahoo','osm']。IDまたは独自オブジェクトの配列。navitime/gsiも明示指定可能 |
| autoDetectDevice | true。truthyならdevicesでフィルター |
| locale | 'ja'。'ja'と完全一致なら日本語、それ以外は英語 |
| title | 未指定。truthyな値があれば既定見出しより優先 |

point.lat / point.lngは有限のnumberが必須。緯度[-90,90]、経度[-180,180]を端点含めて受理し、READMEではWGS84と記載。実装に座標系変換はない。nameは任意でString(point.name ?? '')に変換する。入力オブジェクト全体のコピーや保存はしない。

独自プロバイダーはlabel、url(point)を持ち、devicesは任意。端末値はios / android / desktop。iPhone/iPad/iPod、またはMacIntelかつmaxTouchPoints>1をios、Androidをandroid、それ以外をdesktopと判定する。組み込みにはdevices制限なし。urlはnew URL()で解析できる絶対HTTP(S) URLを返す必要がある。labelはString()変換され、必須文字列としての検証はない。独自関数に渡すpointは同一呼び出し内で共有されるため、変更を避ける。

## エラー仕様

| 条件 | 結果 |
| --- | --- |
| 座標欠落、非number、非有限、範囲外 | RangeError('Invalid coordinates') |
| 不明な組み込みID、urlが関数でないプロバイダー | TypeError('Invalid provider') |
| HTTP(S)以外 | TypeError('Only HTTP(S) URLs are supported') |
| 不正URL、独自関数・オプション構造・DOMの失敗 | 元の例外が伝播。包括的な検証やエラー表示なし |

コンストラクター時点で全オプションを検証するものではない。

## 組み込みURL（実装の生成式）

以下のlat/lngは入力数値。encodeURIComponentをencと表記する。名称をURLに渡すのはAppleのみ。

| ID / ラベル | 生成式 |
| --- | --- |
| google / Google Maps | https://www.google.com/maps/search/?api=1&query= + enc(lat+','+lng) |
| apple / Apple Maps | https://maps.apple.com/?ll= + lat+','+lng + '&q=' + enc(nameまたはlat+','+lng) |
| yahoo / Yahoo!マップ | https://map.yahoo.co.jp/?lat= + lat + '&lon=' + lng + '&zoom=17' |
| navitime / NAVITIME | https://www.navitime.co.jp/maps/poi?lat= + lat + '&lon=' + lng |
| osm / OpenStreetMap | https://www.openstreetmap.org/?mlat= + lat + '&mlon=' + lng + '#map=17/' + lat + '/' + lng |
| gsi / 地理院地図 | https://maps.gsi.go.jp/#17/ + lat + '/' + lng + '/' |

返却URLはnew URL(...).hrefで正規化される。URL生成式は変更なし。既定4種はCodex in-app browserで国内1地点・海外3地点を表示確認した。Appleの旧ll/qは現行Webで/placeのcoordinate/nameへ転送される。NAVITIMEは負座標で東京駅へ戻り、地理院地図はズーム17で海外地図が表示されないため、ユーザー指定で両者を既定から除外し、明示指定のみ残した。詳細は [検証記録](../../specs/1/url-verification.md)。全端末・認証・アプリ起動は未確認。

## 画面仕様

| 画面 | URL / route | 目的・関連実装 |
| --- | --- | --- |
| デモ | examples/index.html（静的ファイル、ルーターなし） | 名古屋駅の固定地点を開く。入力フォームなし |
| 選択ダイアログ | 固有URLなし | open()がdialogを生成。map-link-chooser.cssで装飾 |

デモは見出し、名古屋駅の表示、「地図アプリで開く」ボタンを持ち、座標35.1709,136.8815と名称をopen()に渡す。HTTP APIは使用しない。

ダイアログの表示は見出し（既定: 地図アプリで開く / Open in maps）、空でない場合の名称、指定順のリンク、キャンセル（Cancel）。リンク選択は新しいタブを開く動作とダイアログの終了。キャンセル、枠外クリック、ネイティブdialogの閉じる操作で終了する。Escはネイティブdialogの動作に依存し、Codexブラウザーで閉じることを確認済み。実機は未確認。最初のリンク、リンクがなければキャンセルにフォーカスし、closeイベント時に元の接続中要素へ戻す。

| 状態 | 表示 |
| --- | --- |
| 通常 | 地図リンク一覧 |
| データなし | 利用可能な地図がありません / No maps available、キャンセル |
| ローディング | 非同期処理・専用表示なし |
| エラー | 専用表示なし。例外が呼び出し元へ伝播 |
| 権限なし | 独自の認証・権限状態なし |

## CSS契約

ルート.map-link-chooser、子.mlc-title / .mlc-name / .mlc-list / .mlc-link / .mlc-cancel。変数は--mlc-background、--mlc-color、--mlc-border-color、--mlc-border-radius、--mlc-max-width、--mlc-font-size、--mlc-accent-color、--mlc-hover、--mlc-backdrop。既定最大幅400px、最大高さ85vh、操作要素の最小高さ44px。

## 未確認事項

外部表示は国内1・海外3地点の限定確認。CodexブラウザーでDOM/CSS 11件が通常幅・375px幅で成功し、既存デモの開閉・Esc・キャンセル・枠外・フォーカス復帰・別タブ表示も確認した。file:の直接アクセスは拒否されたため、検証対象5ファイルに限定した読み取り専用ループバックHTTP配信で確認した。

ユーザー指定により今回の検証はCodexブラウザーに限定し、Issue #1のローカル開発タスクは完了。実端末の判定精度、OS別アプリ起動、スクリーンリーダー、複数インスタンス同時表示、極域・位置精度は未保証。NAVITIMEの正式仕様と明示navitime/gsiの海外制約も残る。

## Issue #3: 長文表示と追加の操作確認（2026-12-01）

map-link-chooser.cssのルートでoverflow-wrap:anywhereを指定し、空白のない長いタイトル・ラベルも折り返す。名称・タイトル・ラベルの上限や省略は新設しない。JavaScript本体・公開API・クラス・9変数・URL生成・既定一覧は変更なし。

Codexブラウザーで18項目を1280×720・375×667・320×480・640×360で確認。20回の再open、2インスタンスの前面/背面終了、復帰元削除/無効化、長文1～10000文字と100リンクのスクロール、全CSS変数・代表クラス上書きを確認した。インスタンスを自動排他にせず、復帰元が利用できない場合に独自の代替先を追加しない。

既定4リンクのクリックとGoogleのEnterで実タブ生成を確認。実タッチ・全OS・スクリーンリーダー・規格準拠は未保証。詳しくは [Issue #3確認結果](../../specs/3/test-plan.md)。上記Issue #1時点で未確認だった項目のうち、今回確認した範囲を更新する記録である。

## Issue #4: 組み込み端末条件の上書き（2026-12-02）

providersの要素に`{id:'apple', devices:['ios']}`を追加。既存文字列と独自オブジェクトは維持。idは自身のプロパティで既存6IDの文字列、devices省略/undefinedは組み込み条件を継承する。新形式ではdevicesだけを上書きし、組み込みURL・表示名は維持する。条件の解決時に共有定義を変更しない。

devicesはios/android/desktopの配列で重複可。空配列はフィルター有効時に非表示。null・非配列・未知値・欠落要素はTypeError('Invalid provider devices')。不明/非文字列id、id/devices以外の列挙可能キーはTypeError('Invalid built-in provider configuration')。検証はgetLinks()/open()のリンク生成時で、autoDetectDevice=falseでも新形式の不正設定を拒否する。

urlが関数ならid付きでも既存独自プロバイダーとして扱う。既存形式のlabel変換・devices処理・HTTP(S)・URL関数の例外は維持。順序・重複・既定4種・全IDも変更なし。更新API・キャッシュ・凍結・表示中の自動反映・非同期・新しいURL制限は追加しない。

Node21件、Codexブラウザー21項目が通常幅・375px幅で成功。API/設定エラーが既存dialogを破壊しないことも確認。実機・外部サイトの保証とは区別する。詳細は [Issue #4要件](../../specs/4/requirements.md) と [確認結果](../../specs/4/test-plan.md)。
