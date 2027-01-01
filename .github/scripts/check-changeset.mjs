import { execFileSync } from 'node:child_process';
import { parseChangesetFile } from '@changesets/parse';
import { manifestAffectsUsers } from './release-policy.mjs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const manifest = 'packages/core/package.json';

function affectsUsers(base, head) {
  // Report moves as a deletion and an addition so either side counts.
  const changes = git(
    'diff',
    '--no-renames',
    '--name-status',
    base,
    head,
    '--',
    'packages/core/src',
    'packages/core/cli',
    manifest,
  ).trimEnd();
  if (!changes) return false;
  if (changes !== `M\t${manifest}`) return true;

  const read = (ref) => JSON.parse(git('show', `${ref}:${manifest}`));
  return manifestAffectsUsers(read(base), read(head));
}

function pendingNotes(merged) {
  const files = git('ls-tree', '-rz', '--name-only', merged, '--', '.changeset').split('\0');
  const paths = new Set(files);
  const pending = files.filter(
    (path) =>
      /^\.changeset\/[^./][^/]*\.md$/.test(path) &&
      !/^\.changeset\/readme\.md$/i.test(path) &&
      !/^\.changeset\/(?:AGENTS|CLAUDE|GEMINI)\.md$/.test(path),
  );
  for (const path of pending) {
    if (paths.has(path.replace('.changeset/', '.changeset/pre/'))) {
      throw new Error(`${path} is already archived. Choose a new changeset name.`);
    }
    const { summary, releases } = parseChangesetFile(git('show', `${merged}:${path}`));
    if (
      !summary.trim() ||
      releases.length !== 1 ||
      releases[0].name !== 'somenflow' ||
      !['patch', 'minor'].includes(releases[0].type)
    ) {
      throw new Error(`${path} must have a somenflow patch or minor bump and a summary.`);
    }
  }
  return pending;
}

const [base, merged] = process.argv.slice(2);
if (!base || !merged) throw new Error('Usage: node check-changeset.mjs <base-sha> <merge-sha>');
const notes = pendingNotes(merged);
if (process.env.SKIP_NOTE !== 'true' && affectsUsers(base, merged)) {
  const added = git('diff', '--find-renames', '--diff-filter=A', '--name-only', '-z', base, merged);
  const additions = new Set(added.split('\0'));
  if (!notes.some((path) => additions.has(path))) {
    console.error(
      'Add a new .changeset/<id>.md with a somenflow patch or minor bump and a summary.',
    );
    process.exitCode = 1;
  }
}
