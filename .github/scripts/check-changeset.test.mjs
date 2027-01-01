import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check-changeset.mjs', import.meta.url));
const manifest = 'packages/core/package.json';
const note = (entry, summary = 'Fix playback.') => `---\n${entry}\n---\n\n${summary}\n`;

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'somen-changeset-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  git('init', '--quiet');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.com');
  const write = (path, content) => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), content);
  };
  const commit = () => {
    git('add', '-A');
    git('commit', '--quiet', '--no-gpg-sign', '-m', 'fixture');
    return git('rev-parse', 'HEAD');
  };
  const check = (base, head, skip = false) => {
    // GitHub's pull_request event supplies the merged tree, not the source branch.
    const merged = git('merge-tree', '--write-tree', base, head);
    execFileSync(process.execPath, [script, base, merged], {
      cwd,
      stdio: 'pipe',
      env: { ...process.env, SKIP_NOTE: String(skip) },
    });
  };
  const requiresNote = (base, head) =>
    assert.throws(() => check(base, head), /Add a new \.changeset/);
  write(manifest, JSON.stringify({ name: 'somenflow', version: '1.0.0' }));
  return { git, write, commit, check, requiresNote };
}

test('only the feature side of a diverged history needs a changeset', (t) => {
  const { git, write, commit, check, requiresNote } = fixture(t);
  const ancestor = commit();
  write('packages/core/src/main.ts', 'main');
  write('.changeset/main.md', note('somenflow: patch'));
  const base = commit();
  git('checkout', '--quiet', '--detach', ancestor);
  write('packages/core/README.md', 'Docs');
  check(base, commit());
  write('packages/core/src/topic.ts', 'topic');
  const head = commit();
  write('.changeset/local.md', note('somenflow: minor'));
  requiresNote(base, head);
});

test('deletions and moves into or out of published paths require a changeset', (t) => {
  const { git, write, commit, requiresNote } = fixture(t);
  write('packages/core/src/old.ts', 'source');
  write('packages/core/cli/old.mjs', 'cli');
  const base = commit();
  git('rm', 'packages/core/src/old.ts');
  const deleted = commit();
  requiresNote(base, deleted);
  git('mv', 'packages/core/cli/old.mjs', 'tool.mjs');
  const movedOut = commit();
  requiresNote(deleted, movedOut);
  write('packages/core/cli/new.mjs', 'cli');
  git('rm', 'tool.mjs');
  requiresNote(movedOut, commit());
});

test('release metadata and devDependencies pass; published manifest changes need a note', (t) => {
  const { write, commit, check, requiresNote } = fixture(t);
  const base = commit();
  const next = { version: '1.0.1', name: 'somenflow', devDependencies: { tool: '2' } };
  write(manifest, JSON.stringify(next));
  write('packages/core/CHANGELOG.md', 'Changes');
  write('.changeset/pre.json', '{}');
  const release = commit();
  check(base, release);
  write(manifest, JSON.stringify({ ...next, dependencies: { runtime: '1' } }));
  const head = commit();
  requiresNote(release, head);
  write('.changeset/runtime.md', note('"somenflow": patch'));
  check(release, commit());
});

test('only a new changeset with a somenflow bump and summary counts', (t) => {
  const { git, write, commit, check, requiresNote } = fixture(t);
  const patch = note('somenflow: patch');
  write('.changeset/old.md', patch);
  write('.changeset/move.md', note('somenflow: minor', 'Older change.'));
  const base = commit();
  write('packages/core/cli/new.mjs', 'cli');
  write('.changeset/old.md', note('somenflow: patch', 'Edited.'));
  git('mv', '.changeset/move.md', '.changeset/renamed.md');
  write('.changeset/README.md', patch);
  write('.changeset/AGENTS.md', patch);
  write('.changeset/pre.json', patch);
  write('.changeset/nested/note.md', patch);
  const head = commit();
  requiresNote(base, head);
  check(base, head, true);
  write('.changeset/feature.md', note("{'somenflow': minor}").replaceAll('\n', '\r\n'));
  check(base, commit());
});

test('a valid note or no-changeset label cannot hide invalid pending notes', (t) => {
  const { write, commit, check } = fixture(t);
  write('.changeset/old.md', note('somenflow: patch'));
  const base = commit();
  write('packages/core/cli/new.mjs', 'cli');
  write('.changeset/fix.md', note('somenflow: patch', 'New fix.'));
  for (const invalid of [
    note('somenflow: major'),
    note('somenflow: patch', '  '),
    note('other: patch', 'somenflow: minor'),
    '---\n---\nsomenflow: patch\n---\nText',
  ]) {
    write('.changeset/old.md', invalid);
    const head = commit();
    assert.throws(() => check(base, head), /must have a somenflow/);
    assert.throws(() => check(base, head, true), /must have a somenflow/);
  }
  for (const invalid of ['', note('other: |\n  somenflow: patch'), note('[invalid YAML')]) {
    write('.changeset/old.md', invalid);
    assert.throws(() => check(base, commit()), /Could not parse changeset/);
  }
});

test('new notes cannot overwrite an archived note, even when main advanced', (t) => {
  const { git, write, commit, check } = fixture(t);
  const ancestor = commit();
  write('.changeset/pre/fix.md', note('somenflow: patch'));
  const base = commit();
  git('checkout', '--quiet', '--detach', ancestor);
  write('.changeset/fix.md', note('somenflow: minor', 'New change.'));
  assert.throws(() => check(base, commit()), /already archived/);
  write('.changeset/pre/fix.md', note('somenflow: patch'));
  assert.throws(() => check(ancestor, commit(), true), /already archived/);
});

test('unchanged notes archived on main do not block a branch in progress', (t) => {
  const { git, write, commit, check } = fixture(t);
  write('.changeset/fix.md', note('somenflow: patch'));
  const ancestor = commit();
  write('.changeset/pre/fix.md', note('somenflow: patch'));
  git('rm', '.changeset/fix.md');
  const base = commit();
  git('checkout', '--quiet', '--detach', ancestor);
  write('packages/core/README.md', 'Docs');
  check(base, commit());
});

test('an archive addition must not collide with an unchanged pending note', (t) => {
  const { write, commit, check } = fixture(t);
  write('.changeset/fix.md', note('somenflow: patch'));
  const base = commit();
  write('.changeset/pre/fix.md', note('somenflow: minor', 'Older change.'));
  const head = commit();
  assert.throws(() => check(base, head), /already archived/);
  assert.throws(() => check(base, head, true), /already archived/);
});
