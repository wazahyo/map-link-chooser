# Issue #7 初回公開手順

## 実施済みの状態

2026-12-02にv1.0.0 / 578fe46から公開完了。npm・実CDN取得とAPI/DOM、Release添付物の一致を確認。公開後結果はtest-plan.mdと[Release](https://github.com/wazahyo/map-link-chooser/releases/tag/v1.0.0)を参照。以下は実行手順の記録で、同じ版を再公開する指示ではない。候補時点の未認証記述は履歴。

更新日: 2026-12-02。公開担当・判断者はユーザー本人。後続の「進めて」により推奨1.0.0で準備する。npm認証は未完了。以下は手順であり公開実績ではない。対象はpublic npmと、候補jsDelivr。

## 現在の確認結果

- PR #13はマージ済み。mainの0e1cf5fbcf323735de37e3c61243169f57ca20feに対するCI run 46834587819はsuccess。PRのNode18/24・browserも成功。
- GitHub接続はrepo admin/pushあり。読取時のmainはprotected:false、repo rulesets一覧は空。公開直前にも対象タグの規則と重複を再確認する。
- npm whoamiはENEEDAUTH。GitHub権限はnpm権限の証明ではない。npm viewのE404は名前取得できる保証ではない。
- 版は1.0.0へ更新。名前/権限・公開の成功は未確認。

## 1. 認証と版の確定

ユーザー本人が端末で `npm login --registry=https://registry.npmjs.org` を行う。パスワード・トークン・OTPをチャットや文書へ転記しない。認証後に次を読取確認する。whoamiは認証済みの利用者を示すだけで、対象名への公開権限そのものを保証しない。

```powershell
npm whoami --registry=https://registry.npmjs.org
npm view map-link-chooser name versions maintainers --json --registry=https://registry.npmjs.org
git ls-remote --tags origin
gh release list --repo wazahyo/map-link-chooser
gh api repos/wazahyo/map-link-chooser/rulesets
```

名前競合・権限不足は停止して対応を判断。仮publishで試さない。名前を変える場合はpackage.json/lock、両READMEのrequire例、検証と公開手順を合わせて変更する。正式版決定後、`npm version`のno-git-tag-version指定でメタデータを更新し、通常のPRレビュー・CIを通す。版を推測して更新しない。

## 2. 公開内容を固定

公開前に日英の固定版npm/CDN導入例を準備する。例は公開待ちと明記し、公開後に実取得で検証する。こうして公開tarballのREADMEへ導入方法を同梱し、公開後に説明を変更してtarballと混同することを避ける。公開後の実績はIssue Specへ記録する。

全変更をレビュー・マージし、作業ツリーのcleanと対象コミットを確認する。次はPowerShellでリポジトリルートから実行する。

```powershell
git status --short
git rev-parse HEAD
npm test
npm run test:browser:runner
npm run test:browser
npm run test:demo
npm run test:package
git diff --check
```

各コマンドの非0終了で停止する。Node18/24の対象コミットCI結果、製品JS/CSS不変による#2受入の適用根拠も記録する。変更があれば影響範囲を再確認する。

合格した同じ版をOS一時ディレクトリに梱包し、以降はこの実ファイルを公開する。以下は同じPowerShellセッションで保持する変数。版番号は確定済みのmanifestから取得する。

```powershell
$releaseManifest = Get-Content -LiteralPath package.json -Raw | ConvertFrom-Json
$releaseName = $releaseManifest.name
$releaseVersion = $releaseManifest.version
$releaseTag = 'v' + $releaseVersion
$releaseCommit = (git rev-parse HEAD).Trim()
$releaseDirectory = Join-Path ([IO.Path]::GetTempPath()) ('mlc-release-' + [guid]::NewGuid())
npm run test:package -- --output $releaseDirectory
if ($LASTEXITCODE -ne 0) { throw 'Package verification failed' }
$releasePack = Get-Content -LiteralPath (Join-Path $releaseDirectory 'pack.json') -Raw | ConvertFrom-Json
$releaseTarball = Join-Path $releaseDirectory $releasePack.filename
$releaseSha = [Security.Cryptography.SHA512]::Create()
try {
    $releaseIntegrity = 'sha512-' + [Convert]::ToBase64String($releaseSha.ComputeHash([IO.File]::ReadAllBytes($releaseTarball)))
} finally { $releaseSha.Dispose() }
if ($releaseIntegrity -ne $releasePack.integrity) { throw 'Integrity mismatch' }
$releaseRecord = Get-Content -LiteralPath (Join-Path $releaseDirectory 'release.json') -Raw | ConvertFrom-Json
if ($releaseRecord.dirty -or $releaseRecord.commit -ne $releaseCommit) { throw 'Candidate is not from the clean target commit' }
```

保存するtarballは隔離導入/API/DOM/日英例が成功した実ファイル。内容一覧と6ファイルを照合し、pack.json/release.jsonを証跡として保持する。出力先は未存在の新しいディレクトリのみ許可し既存候補を上書きしない。公開前の候補は未公開であり、作業ツリーがdirtyなら正式候補と扱わない。

## 3. タグとnpm公開

対象コミット・版・権限・成果物の合格が揃った場合のみ実行する。既存タグがある場合は中止して対象を照合し、強制更新しない。

```powershell
git tag -a $releaseTag $releaseCommit -m "Release $releaseTag"
if ($LASTEXITCODE -ne 0) { throw 'Tag creation failed' }
git push origin $releaseTag
if ($LASTEXITCODE -ne 0) { throw 'Tag push failed' }
npm publish $releaseTarball --access public --registry=https://registry.npmjs.org
if ($LASTEXITCODE -ne 0) { throw 'Publishing failed; inspect registry state before retrying' }
npm view ($releaseName + '@' + $releaseVersion) name version dist --json --registry=https://registry.npmjs.org
```

公開後のdist.integrityと候補integrityを照合する。別の一時利用側で固定版を取得し、API・JS/CSS・梱包内容を照合する。ローカルtarballの成功で代用しない。

## 4. CDNとGitHub Release

jsDelivr候補URLは `https://cdn.jsdelivr.net/npm/` に公開名、`@`、固定版、`/map-link-chooser.js` または `/map-link-chooser.css` を続ける形。これは公式資料に基づく構成で、現パッケージの取得成功は未確認。minify自動生成URLやlatestは使わない。

```powershell
$releaseCdnBase = 'https://cdn.jsdelivr.net/npm/' + $releaseName + '@' + $releaseVersion + '/'
$releaseJsUrl = $releaseCdnBase + 'map-link-chooser.js'
$releaseCssUrl = $releaseCdnBase + 'map-link-chooser.css'
```

実取得のHTTP結果・内容とtarball内JS/CSSを照合し、両言語のCDN例でAPI・dialog/CSS・開閉を検証。200だけで内容一致と判定しない。未反映/通信失敗時は時点と状態を記録しRelease公開を待つ。待ち時間・再確認回数はユーザーと判断し、成功するまで無期限に繰り返さない。

全取得確認の合格後、版・互換性・#2限定受入/未検証範囲を記したReleaseノートを作成して実在パスを変数へ設定する。実行コマンドは以下。Releaseの存在確認は事前に行い、既存Releaseを無断で置換しない。

```powershell
# $releaseNotesPath はレビュー済みReleaseノートの実在パスへ設定してから実行する。
if (-not $releaseNotesPath -or -not (Test-Path -LiteralPath $releaseNotesPath)) { throw 'Release notes required' }
gh release create $releaseTag $releaseTarball (Join-Path $releaseDirectory 'pack.json') (Join-Path $releaseDirectory 'release.json') --repo wazahyo/map-link-chooser --verify-tag --title $releaseTag --notes-file $releaseNotesPath
```

公開後、タグの指すコミット・Release添付物・npm固定版・CDN取得内容を再照合し、test-plan/tasksとIssue本文へ実URL・成否・対象版を記録する。完了条件を満たしてからIssueをcloseする。

## 失敗・部分成功時の再開

| 状態 | 対応 |
| --- | --- |
| 認証失敗・権限不足・名前競合 | 公開を停止。担当はユーザー本人のまま、認証/対象名を修正・確認。認証値は記録しない |
| タグだけ成功 | 公開先の状態とタグ/コミットを確認し、検証済み同一tarballでnpm段階から再開。タグは付け替えない |
| npmの結果が不明 | 同じ固定版のview/取得で状態と内容を確認するまで再publishしない |
| npm成功・CDN未反映 | npmを再公開せずCDN確認だけを追跡。ReleaseとIssue完了は待機 |
| CDN成功・Release作成失敗 | npm/CDNを再公開せず、既存Releaseと添付物を確認して未完了部分のみ再開 |
| 公開物に不具合 | 同名同版を上書きしない。修正版の新しい版を準備・検証。deprecate/削除/タグ変更はユーザー判断後に別途実行 |

ソース差し戻しだけでnpm/CDNの配信物は戻らない。jsDelivrにはキャッシュ保持とフォールバックの説明があるため、配信停止や404を復旧手段として前提にしない。

## 公式資料（2026-12-02確認）

- [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/)
- [npm whoami](https://docs.npmjs.com/cli/v11/commands/npm-whoami/)
- [jsDelivr公式README](https://github.com/jsdelivr/jsdelivr/blob/master/README.md)

手順の公開操作は未実施。版確定・npm認証前に実行可能な正式リリースと扱わない。
