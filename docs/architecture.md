# アーキテクチャ

調査日: 2026-12-01。根拠: map-link-chooser.js、map-link-chooser.css、package.json、examples/index.html。

## 構成・責務

| 実在要素 | 責務 |
| --- | --- |
| map-link-chooser.js / MapLinkChooser | オプション保持、リンク生成、dialogの生成・破棄 |
| providers | 組み込み6サービスのラベルとURL生成関数 |
| device() | userAgent、platform、maxTouchPointsから端末分類 |
| location(p) | 座標検証と名称の文字列化 |
| map-link-chooser.css | dialog、リンク、キャンセル、フォーカス表示 |
| examples/index.html | 名古屋駅を渡す静的な組み込み例 |
| tests/links.test.js | Node標準テストによるリンク生成の確認 |

Controller / Service / Repository / Entity / DTOの独立した層やファイルは存在しない。View相当はopen()で生成するDOM。pointとリンク配列は通常のJavaScriptオブジェクトであり、DTOクラスはない。srcディレクトリ、DB、サーバー、認証、CI、Docker、Wrangler設定、lockファイル、外部依存は確認されない。

## データの流れ・外部連携

呼び出し側のpoint → location() → providersの選択と端末フィルター → URL生成・検証 → getLinks()の配列 → open()でdialog表示 → 利用者のクリックで別タブへ遷移。

通信クライアントや外部API呼び出しはない。外部サービス連携はURLをアンカーに設定する方式。name、label、titleはtextContentで表示。リンクはtarget=_blank、rel="noopener noreferrer"。座標と一部の名称は選択先のURLに渡る。永続化・テレメトリーはない。

## エラー・ログ

不正座標はRangeError、不正プロバイダーと禁止スキームはTypeError。URL解析、独自関数、DOM操作の例外も呼び出し元に伝播し、ライブラリ内で捕捉しない。エラー画面・ログ出力・監視は実装されていない。外部サイトのエラーは検知しない。

## 設計上の注意・変更指針

- optionsは浅いマージで、providersやdevicesの構造検証は限定的。既定配列を上書きする入力は呼び出し側で管理する。
- open()はリンク生成後に既存dialogを閉じる。生成失敗時には既存dialogが残り得る。showModal()失敗時のクリーンアップは未実装。
- 各インスタンスがdialogを一つ保持し、全インスタンス共通の排他制御はない。
- closeイベントで元の要素が接続中ならフォーカスを戻す。DOM操作はCodexブラウザーで検証済み。詳細はdocs/specs/1/url-verification.md。実端末試験は今回対象外。
- 公開メソッド、組み込みID、順序、CSSクラス・変数、HTTP(S)許可の変更は互換性への影響を確認する。
- 外部URLの変更は公式仕様と表示確認の根拠を分ける。推測でURLを修正しない。
- 依存ゼロ・ビルド不要の構成を前提に最小差分で変更し、[現行仕様](features/map-link-chooser/current-spec.md)と変更記録を更新する。

## 配布・運用

package.jsonのmain/styleはルートのJS/CSS、filesはその2ファイルを列挙する。npmの標準同梱ファイルもあるため、これを配布物全体の一覧とは断定しない。公開・ホスティング・承認・バージョン付与の手順は未確認。

DBのバックアップ・マイグレーション・ロールバックは対象外。ファイル差し戻しによる復旧の可否は組み込み先の配布方式・キャッシュに依存し、具体的な本番手順は未確定。復旧時は使用版・変更差分・JS/CSSの組み合わせ・キャッシュ・外部URLの有効性を担当者が確認する。既に外部へ送られた情報や開いたタブをファイル差し戻しで取り消すことはできない。
