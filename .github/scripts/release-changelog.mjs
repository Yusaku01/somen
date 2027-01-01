import gitChangelog from '@changesets/cli/changelog';
import { getCommitInfo } from '@changesets/get-github-info';

export default {
  getDependencyReleaseLine: gitChangelog.getDependencyReleaseLine,
  async getReleaseLine(changeset, type, { repo }) {
    if (!changeset.commit || !process.env.GITHUB_TOKEN) {
      return gitChangelog.getReleaseLine(changeset, type);
    }

    const info = await getCommitInfo({ commit: changeset.commit, repo });
    if (!info) return gitChangelog.getReleaseLine(changeset, type);

    const releaseLine = await gitChangelog.getReleaseLine(
      { ...changeset, commit: undefined },
      type,
    );
    const reference = info.pull?.markdownLink ?? info.commit.markdownLink;
    const thanks = info.author ? ` Thanks ${info.author.markdownLink}!` : '';
    const separator = releaseLine.includes('\n') ? '\n\n  ' : ' ';
    return `${releaseLine}${separator}(${reference})${thanks}`;
  },
};
