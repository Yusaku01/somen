# リリースの判断と手順

## リリースノートに載せる内容

利用者が更新する理由や移行の判断に使う情報を載せる。機能、修正、互換性の変更、利用者に影響するセキュリティ対応が対象。PRタイトル・本文には目的と利用者ができるようになることを書く。

CI、開発ツール、開発用依存、テストやデモだけの更新は、通常は載せない。自動ラベル `release:internal` でGitHubの生成対象から除外する。掲載対象が混在するPRや判定できないPRは除外しない。ドキュメント更新も自動除外しない。

`dependencies` やDependabotを一律には除外しない。公開パッケージの実行時依存、peer dependencies、対応Node.js、ビルド方法などの変更は掲載候補に残す。開発用依存の更新でも、生成物や利用者の安全性に影響する場合は `release:include` または `release:security` を付ける。

| ラベル | 用途 |
| --- | --- |
| `release:internal` | 自動判定した内部保守。差分が変われば再判定する |
| `release:include` | 内部変更の自動除外を解除し、公開する理由があることを明示する |
| `release:skip` | 明示的にリリースノートから除外する |
| `release:feature` / `release:fix` | 掲載する変更の分類 |
| `release:breaking` / `release:security` | 移行や安全性に関する変更。内部変更の自動除外も解除する |

生成設定は [.github/release.yml](release.yml)。`release:skip` は明示的な除外なので、include系ラベルと併用しない。自動処理は `release:internal` だけを管理し、他のラベルは保持する。

## 公開するタイミング

PRをマージするたびには公開しない。利用者に届ける機能・修正がまとまり、その内容のコードレビューと必要なブラウザー確認を終えた時点で、Changesetsが用意したバージョン更新PRをレビューする。

1. 利用者向けの変更には[Changeset](../.changeset/README.md)を付けてmainへマージする。変更ごとに新しいファイルを用意する。公開物に影響しない内部変更で検査に該当する場合は、理由を本文に書き、メンテナーが `no-changeset` を付ける。
2. [Release PR workflow](workflows/version.yml) が未反映のChangesetをまとめて `changeset-release/main` のPRを作成・更新する。`packages/core/package.json` と `packages/core/CHANGELOG.md` を確認し、公開の準備が整ったらレビューする。バージョン更新に `Auto Approval` は使わない。
3. バージョン更新PRのレビュー・マージ後、そのmainコミットのCIとCodeQLが成功したら、[Release workflow](workflows/release.yml) がタグ、npm公開、GitHub Releaseの作成を順に行う。CIには実ブラウザーのテストも含む。
4. npmのバージョン・dist-tag、GitHub Releaseと生成されたノートを確認する。

既存のバージョンには再公開しない。CIや開発用依存だけの更新ではバージョンPRを作らない。前回公開からの実装・CLI・公開設定の変更、または `release:include` / `release:security` / `release:breaking` のあるマージ済みPRがなければ公開を見送る。

alpha期間は `0.1.0-alpha.N` を継続し、npmの `alpha` に公開する。安定版へ移す判断は別途行い、alphaの公開で `latest` を動かさない。GitHubもprereleaseとして扱う。beta・rcも同様に専用チャンネルを使う。

## リリースPRの確認

`pnpm changeset status --since origin/main --verbose` でブランチの予定を確認できる。alpha期間に反映したノートは `.changeset/pre/` に移り、次のalphaでは再度数えない。リリースPRでバージョンが意図せず安定版に切り替わっていないことを確認する。準備に失敗した場合はmainでRelease PRを再実行する。

## GitHub側の前提

ActionsによるPR作成を許可する。標準の `GITHUB_TOKEN` で作られたPRのCIが承認待ちなら、差分を確認してから [Approve workflows to run](https://docs.github.com/en/actions/concepts/security/github_token) を選ぶ。

この個人リポジトリではGitHub Actionsをタグ作成ルールの例外に登録できないため、新しい `v*` タグは通常のリポジトリwrite権限で作成できる設定にする。`Protect release tags` の更新・削除制限と所有者だけの例外は維持し、Actionsには公開済みタグの付け替え・削除を許可しない。mainのレビュー・CI保護も継続する。

2026-10-17の確認時点でwrite権限を持つ共同開発者は所有者だけ。workflowの権限は原則readとし、リリースPRの作成ジョブと公開ジョブだけにcontents:writeを付ける。本workflowの通常手順ではmainの履歴、バージョン、利用者向け変更、CI・CodeQLを検証してから公開する。

新規タグの作成先コミットもwrite権限保有者が選べるため、タグ作成自体をmainに限定する保証はない。将来write権限の共同開発者やトークンを追加すると、未レビューのコミット上のworkflowをタグ経由で実行できる範囲も広がる。その際はタグ・workflow・npmの公開権限を再審査する。

npm Trusted Publisherはこのリポジトリの `release.yml` を使う。npmへの公開権限とOIDCはpublishジョブだけに持たせる。

## 失敗時の再実行

タグを作る前に検証を済ませる。GitHubのトークンで作ったタグは別workflowを起動しないため、同じReleaseジョブ内で公開まで実行する。

タグ作成後に失敗した場合は、原因を確認し、Releaseの失敗ジョブを再実行するか、mainのRelease workflowを既存タグを指定して手動実行する。手動実行でもmainの履歴、タグとバージョンの一致、CI・CodeQL成功を検証する。既に公開済みのnpmバージョンは同じコミットであることを確認してスキップし、GitHub Releaseの作成を再試行する。既存Releaseの本文は上書きしない。既存draftがある場合は確認を求めて停止する。

npm registryの通信失敗を「未公開」とは扱わない。タグや公開済みバージョンを付け替えない。新しいmainが到着した場合、自動公開はそのCIを待つ。

## 検証

`pnpm test:automation` で分類・公開条件の回帰を確認する。`pnpm code:check`、`pnpm test`、`pnpm unused:check`、`pnpm docs:check` とworkflowの静的検証も行う。

GitHubが生成する本文は [Generate release notes API](https://docs.github.com/en/rest/releases/releases#generate-release-notes-content-for-a-release) でプレビューできる。このAPIはRelease自体を作成しない。設定の反映前にはPR上の設定ファイルを `configuration_file_path` に指定し、`target_commitish` にそのブランチを指定する。
