import { msg } from "@/i18n/msg";
/**
 * Git reference: everyday commands by task, and undo recipes. `danger` marks
 * commands that discard work or rewrite shared history.
 */

export type GitCommand = { cmd: string; desc: string; danger?: string };
export type GitSection = { id: string; title: string; commands: GitCommand[] };
export type UndoRecipe = { id: string; problem: string; steps: GitCommand[]; note?: string };

export const GIT_SECTIONS: GitSection[] = [
  {
    id: "setup",
    title: msg("Setup & config"),
    commands: [
      { cmd: 'git config --global user.name "Your Name"', desc: "Set the name recorded in your commits." },
      { cmd: 'git config --global user.email "you@example.com"', desc: "Set the email recorded in your commits." },
      { cmd: "git config --global init.defaultBranch main", desc: "Make new repositories start on main instead of master." },
      { cmd: "git config --global pull.rebase true", desc: "Rebase local commits on pull instead of creating merge commits." },
      { cmd: "git config --global core.autocrlf input", desc: "Convert CRLF to LF on commit (macOS/Linux). Use true on Windows." },
      { cmd: "git config --global alias.lg \"log --oneline --graph --decorate --all\"", desc: "Create a shortcut: git lg shows a compact history graph." },
      { cmd: "git config --list --show-origin", desc: "List every setting and the file it comes from." },
      { cmd: "git config --global --edit", desc: "Open your global config in the editor." },
    ],
  },
  {
    id: "create",
    title: msg("Create & clone"),
    commands: [
      { cmd: "git init", desc: "Start a repository in the current folder." },
      { cmd: "git clone <url>", desc: "Copy a remote repository, including its full history." },
      { cmd: "git clone --depth 1 <url>", desc: "Shallow clone: only the latest commit, much faster for big repos." },
      { cmd: "git clone --branch <branch> --single-branch <url>", desc: "Clone just one branch." },
      { cmd: "git clone --recurse-submodules <url>", desc: "Clone and check out all submodules too." },
    ],
  },
  {
    id: "stage",
    title: msg("Stage & commit"),
    commands: [
      { cmd: "git status -sb", desc: "Short status with the branch and its ahead/behind count." },
      { cmd: "git add <file>", desc: "Stage a file for the next commit." },
      { cmd: "git add -A", desc: "Stage all changes, including deletions and new files." },
      { cmd: "git add -p", desc: "Stage changes hunk by hunk, reviewing each one." },
      { cmd: 'git commit -m "feat: add login form"', desc: "Commit staged changes with a message." },
      { cmd: "git commit -am \"fix: typo\"", desc: "Stage tracked files and commit in one step (new files are not included)." },
      { cmd: "git commit --amend --no-edit", desc: "Add staged changes to the last commit, keeping its message.", danger: "Rewrites the last commit. Only amend commits you have not pushed." },
      { cmd: "git rm --cached <file>", desc: "Stop tracking a file but keep it on disk (then add it to .gitignore)." },
      { cmd: "git mv <old> <new>", desc: "Rename or move a file and stage the change." },
    ],
  },
  {
    id: "branch",
    title: msg("Branches"),
    commands: [
      { cmd: "git branch", desc: "List local branches; the current one is starred." },
      { cmd: "git branch -a", desc: "List local and remote-tracking branches." },
      { cmd: "git switch -c <branch>", desc: "Create a branch and switch to it." },
      { cmd: "git switch <branch>", desc: "Switch to an existing branch." },
      { cmd: "git switch -", desc: "Go back to the previous branch." },
      { cmd: "git branch -m <new-name>", desc: "Rename the current branch." },
      { cmd: "git branch -d <branch>", desc: "Delete a branch that has been merged." },
      { cmd: "git branch -D <branch>", desc: "Force-delete a branch, merged or not.", danger: "Unmerged commits are only recoverable through git reflog." },
      { cmd: "git push origin --delete <branch>", desc: "Delete a branch on the remote." },
      { cmd: "git branch --merged main", desc: "List branches already merged into main (safe to delete)." },
    ],
  },
  {
    id: "merge",
    title: msg("Merge & rebase"),
    commands: [
      { cmd: "git merge <branch>", desc: "Merge a branch into the current one." },
      { cmd: "git merge --no-ff <branch>", desc: "Always create a merge commit, keeping the branch visible in history." },
      { cmd: "git merge --squash <branch>", desc: "Stage all of a branch's changes as one commit (you then commit)." },
      { cmd: "git rebase main", desc: "Replay your branch's commits on top of main.", danger: "Rewrites your branch's commits. Avoid on branches others have pulled." },
      { cmd: "git rebase -i HEAD~3", desc: "Interactively reword, squash, reorder or drop the last 3 commits.", danger: "Rewrites history." },
      { cmd: "git rebase --continue", desc: "Continue after resolving a conflict during a rebase." },
      { cmd: "git cherry-pick <commit>", desc: "Apply one commit from another branch onto the current one." },
      { cmd: "git mergetool", desc: "Open the configured tool to resolve conflicts." },
      { cmd: "git checkout --theirs <file>", desc: "During a conflict, take the incoming version of a file." },
      { cmd: "git checkout --ours <file>", desc: "During a conflict, keep the current branch's version of a file." },
    ],
  },
  {
    id: "remote",
    title: msg("Remotes, push & pull"),
    commands: [
      { cmd: "git remote -v", desc: "List remotes and their URLs." },
      { cmd: "git remote add origin <url>", desc: "Connect a local repository to a remote." },
      { cmd: "git remote set-url origin <url>", desc: "Change a remote's URL, e.g. from HTTPS to SSH." },
      { cmd: "git fetch --prune", desc: "Download new commits and remove deleted remote branches." },
      { cmd: "git pull", desc: "Fetch and integrate the upstream branch." },
      { cmd: "git push -u origin <branch>", desc: "Push a new branch and set its upstream." },
      { cmd: "git push --force-with-lease", desc: "Force-push only if the remote has not changed since you last fetched.", danger: "Overwrites remote history. Prefer this over --force." },
      { cmd: "git push --tags", desc: "Push all local tags." },
    ],
  },
  {
    id: "inspect",
    title: msg("Inspect & history"),
    commands: [
      { cmd: "git log --oneline --graph --decorate", desc: "Compact history with branch lines." },
      { cmd: "git log -p <file>", desc: "Every change made to a file, with diffs." },
      { cmd: "git log --author=\"Name\" --since=\"2 weeks ago\"", desc: "Filter history by author and date." },
      { cmd: "git log -S \"functionName\"", desc: "Find commits that added or removed a string (pickaxe)." },
      { cmd: "git diff", desc: "Unstaged changes." },
      { cmd: "git diff --staged", desc: "Staged changes that will go into the next commit." },
      { cmd: "git diff main...feature", desc: "What a branch changed since it split from main." },
      { cmd: "git show <commit>", desc: "A commit's message and diff." },
      { cmd: "git blame -w <file>", desc: "Who last changed each line, ignoring whitespace." },
      { cmd: "git shortlog -sn", desc: "Commit counts per author." },
      { cmd: "git reflog", desc: "Everywhere HEAD has been, including reset and deleted work." },
    ],
  },
  {
    id: "stash",
    title: msg("Stash"),
    commands: [
      { cmd: 'git stash push -m "wip: header"', desc: "Shelve uncommitted changes with a label." },
      { cmd: "git stash -u", desc: "Stash including untracked files." },
      { cmd: "git stash list", desc: "List stashes." },
      { cmd: "git stash pop", desc: "Re-apply the latest stash and remove it." },
      { cmd: "git stash apply stash@{2}", desc: "Re-apply a specific stash and keep it." },
      { cmd: "git stash show -p stash@{0}", desc: "See what a stash contains." },
      { cmd: "git stash drop stash@{0}", desc: "Delete one stash.", danger: "A dropped stash can only be found again via git fsck." },
    ],
  },
  {
    id: "tags",
    title: msg("Tags & releases"),
    commands: [
      { cmd: 'git tag -a v1.4.0 -m "Release 1.4.0"', desc: "Create an annotated tag on the current commit." },
      { cmd: "git tag", desc: "List tags." },
      { cmd: "git push origin v1.4.0", desc: "Push one tag." },
      { cmd: "git tag -d v1.4.0", desc: "Delete a local tag." },
      { cmd: "git push origin --delete v1.4.0", desc: "Delete a tag on the remote." },
      { cmd: "git describe --tags", desc: "Name the current commit relative to the latest tag." },
    ],
  },
  {
    id: "submodules",
    title: msg("Submodules"),
    commands: [
      { cmd: "git submodule add <url> <path>", desc: "Add another repository as a submodule." },
      { cmd: "git submodule update --init --recursive", desc: "Check out submodules after cloning." },
      { cmd: "git submodule update --remote", desc: "Move submodules to the latest commit of their tracked branch." },
      { cmd: "git submodule foreach git pull", desc: "Run a command in every submodule." },
    ],
  },
  {
    id: "worktree",
    title: msg("Worktrees"),
    commands: [
      { cmd: "git worktree add ../hotfix hotfix-branch", desc: "Check out another branch in a second folder, sharing one repository." },
      { cmd: "git worktree list", desc: "List worktrees." },
      { cmd: "git worktree remove ../hotfix", desc: "Remove a worktree folder." },
    ],
  },
  {
    id: "bisect",
    title: msg("Find a bad commit (bisect)"),
    commands: [
      { cmd: "git bisect start", desc: "Begin a binary search for the commit that introduced a bug." },
      { cmd: "git bisect bad", desc: "Mark the current commit as broken." },
      { cmd: "git bisect good <commit>", desc: "Mark a known working commit." },
      { cmd: "git bisect run npm test", desc: "Let a script decide good or bad automatically." },
      { cmd: "git bisect reset", desc: "Finish and return to where you started." },
    ],
  },
  {
    id: "cleanup",
    title: msg("Clean up & maintenance"),
    commands: [
      { cmd: "git clean -n", desc: "Preview which untracked files would be deleted." },
      { cmd: "git clean -fd", desc: "Delete untracked files and folders.", danger: "Untracked files are not in git, so they cannot be recovered." },
      { cmd: "git clean -fdX", desc: "Delete only ignored files (build output, caches).", danger: "Cannot be undone." },
      { cmd: "git gc", desc: "Compress the repository and remove unreachable objects." },
      { cmd: "git remote prune origin", desc: "Remove references to deleted remote branches." },
      { cmd: "git count-objects -vH", desc: "How much space the repository uses." },
    ],
  },
];

export const UNDO_RECIPES: UndoRecipe[] = [
  {
    id: "undo-commit-keep",
    problem: "Undo the last commit but keep the changes",
    steps: [{ cmd: "git reset --soft HEAD~1", desc: "The commit is removed; its changes stay staged." }],
    note: "Use --mixed (the default) instead to keep the changes unstaged. If the commit was already pushed, revert it instead.",
  },
  {
    id: "amend-message",
    problem: "Fix the last commit message",
    steps: [{ cmd: 'git commit --amend -m "fix: correct message"', desc: "Replaces the last commit with a new message." }],
    note: "Rewrites the commit. If it was pushed, you would need git push --force-with-lease, which affects anyone who pulled it.",
  },
  {
    id: "forgot-file",
    problem: "Add a forgotten file to the last commit",
    steps: [
      { cmd: "git add <file>", desc: "Stage the missing file." },
      { cmd: "git commit --amend --no-edit", desc: "Fold it into the last commit, keeping the message." },
    ],
  },
  {
    id: "unstage",
    problem: "Unstage a file (keep the edits)",
    steps: [{ cmd: "git restore --staged <file>", desc: "Moves the file out of the staging area. Older Git: git reset HEAD <file>." }],
  },
  {
    id: "discard-file",
    problem: "Discard local changes to one file",
    steps: [{ cmd: "git restore <file>", desc: "Puts the file back to the last commit.", danger: "Uncommitted edits to that file are lost for good." }],
  },
  {
    id: "discard-all",
    problem: "Throw away all uncommitted changes",
    steps: [
      { cmd: "git stash -u", desc: "Safer: shelve everything so you can still get it back." },
      { cmd: "git reset --hard && git clean -fd", desc: "Or permanently discard tracked changes and untracked files.", danger: "Cannot be undone. Preview with git clean -n first." },
    ],
  },
  {
    id: "revert-pushed",
    problem: "Undo a commit that is already pushed",
    steps: [{ cmd: "git revert <commit>", desc: "Creates a new commit that reverses it. History stays intact, so it is safe on shared branches." }],
    note: "For a merge commit, add -m 1 to keep the main line's side.",
  },
  {
    id: "reset-remote",
    problem: "Make my branch exactly match the remote",
    steps: [
      { cmd: "git fetch origin", desc: "Get the latest remote state." },
      { cmd: "git reset --hard origin/main", desc: "Point your branch at the remote's commit.", danger: "Local commits and uncommitted changes are discarded (local commits stay in git reflog for a while)." },
    ],
  },
  {
    id: "recover-branch",
    problem: "Recover a deleted branch or lost commit",
    steps: [
      { cmd: "git reflog", desc: "Find the commit hash the branch pointed to." },
      { cmd: "git switch -c <branch> <hash>", desc: "Recreate the branch at that commit." },
    ],
    note: "Reflog entries expire (90 days by default), so recover soon.",
  },
  {
    id: "undo-reset",
    problem: "Undo a git reset --hard",
    steps: [
      { cmd: "git reflog", desc: "Find the entry just before the reset, e.g. HEAD@{1}." },
      { cmd: "git reset --hard HEAD@{1}", desc: "Move back to it.", danger: "Uncommitted changes lost by the first reset cannot be recovered this way." },
    ],
  },
  {
    id: "abort",
    problem: "Abort a merge, rebase or cherry-pick in progress",
    steps: [
      { cmd: "git merge --abort", desc: "Return to the state before the merge started." },
      { cmd: "git rebase --abort", desc: "Return to the state before the rebase started." },
      { cmd: "git cherry-pick --abort", desc: "Cancel a cherry-pick with conflicts." },
    ],
  },
  {
    id: "wrong-branch",
    problem: "Move commits I made on the wrong branch",
    steps: [
      { cmd: "git branch feature", desc: "Create a branch at the current commit to keep the work." },
      { cmd: "git reset --hard HEAD~2", desc: "Move the current branch back by the number of commits (here 2).", danger: "Make sure the new branch exists first." },
      { cmd: "git switch feature", desc: "Continue on the right branch." },
    ],
  },
  {
    id: "untrack",
    problem: "Stop tracking a file that should be ignored",
    steps: [
      { cmd: "git rm --cached <file>", desc: "Removes it from the index but keeps it on disk. Use -r for folders." },
      { cmd: 'echo "<file>" >> .gitignore && git commit -am "chore: stop tracking <file>"', desc: "Ignore it and commit." },
    ],
  },
  {
    id: "secret",
    problem: "Remove a secret or big file from all history",
    steps: [{ cmd: "git filter-repo --path <file> --invert-paths", desc: "Rewrites every commit without the file (git filter-repo is a separate install).", danger: "Rewrites all history; every collaborator must re-clone." }],
    note: "Rotate any leaked password or key first: once pushed, assume it was copied.",
  },
];

/** True when every word of the query appears somewhere in the haystack. */
export function matches(haystack: string, query: string): boolean {
  const h = haystack.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => h.includes(w));
}

export function searchSections(query: string): GitSection[] {
  if (!query.trim()) return GIT_SECTIONS;
  return GIT_SECTIONS.map((s) => ({ ...s, commands: s.commands.filter((c) => matches(`${s.title} ${c.cmd} ${c.desc}`, query)) })).filter((s) => s.commands.length);
}

export function searchRecipes(query: string): UndoRecipe[] {
  if (!query.trim()) return UNDO_RECIPES;
  return UNDO_RECIPES.filter((r) => matches(`undo ${r.problem} ${r.note ?? ""} ${r.steps.map((s) => `${s.cmd} ${s.desc}`).join(" ")}`, query));
}
