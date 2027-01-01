---
name: somen-release
description: Somenのリリースノートを分類し、バージョン更新PRと公開タイミングを判断する。依存更新の掲載判断、リリース準備、公開失敗時の再実行で使う。
---

# Somen release

[リリース方針](../../../.github/releasing.md)を読み、現在のmain、公開済みバージョン、未公開の利用者向け変更を確認する。

- CI・開発用依存だけの変更は通常ノートに載せず、公開もしない。実行時依存・互換性・セキュリティ対応は利用者への影響で判断する。
- PRの差分を確認し、必要なら `release:include` / `release:security` / `release:breaking` を付ける。ラベル名だけで掲載・除外を決めない。
- 初期開発中は通常の `0.x` をnpmの `latest` とGitHubのLatestに公開する。プレリリースの再開や `1.0.0` への移行は別途判断する。
- 利用者向けの変更には[Changeset](../../../.changeset/README.md)を添える。自動生成されたバージョン更新PRで、前提PR、利用者に届く変更、次のバージョン、検証結果を確認する。`Auto Approval` にしない。
- 公開はバージョンPRのレビュー・mainへのマージ・そのコミットのCIとCodeQL成功後にRelease workflowで行う。先にローカルからタグを作成したりnpm publishしたりしない。
- 生成ノートを公開前にプレビューし、公開後はnpmのバージョンとチャンネル、GitHub Releaseを確認する。公開予定、CI成功、実際の公開完了を区別して報告する。
- 失敗時は既存タグ・npm・Releaseの状態を確認してから既存workflowを再実行する。タグや公開済みパッケージを上書きしない。
