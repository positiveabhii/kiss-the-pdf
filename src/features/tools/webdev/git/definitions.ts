import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Tool definitions (full SEO copy) for webdev/git, category "Developer". */
export const gitDefinitions: ToolDefinition[] = [
  {
    id: "semver-calculator",
    name: "Semver Calculator",
    description: "Check npm version ranges, compare and sort versions, and bump major, minor, patch or prerelease.",
    category: "Developer",
    href: "/semver-calculator",
    icon: "Tags",
    status: "implemented",
    seoTitle: "Semver Calculator & npm Range Checker",
    seoDescription:
      "Free semver calculator: test npm ranges like ^1.2.3 or ~1.4, see what they expand to, compare and sort versions, and preview every bump. Runs in your browser.",
    keywords: [
      "semver calculator",
      "npm semver checker",
      "semver range checker",
      "caret vs tilde npm",
      "what does ^ mean in package.json",
      "compare version numbers",
      "semantic versioning calculator",
      "npm version bump",
    ],
    seoH1: "Semver Calculator and npm Range Checker",
    seoH2s: ["How to Check a Semver Range", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Find out exactly which versions a package.json range accepts before you publish or upgrade. Type a range such as ^1.2.3, ~0.4, 1.x, >=2.1 <3 or 1.2.3 - 2.0.0 and the calculator shows the comparators it expands to, a plain-English reading, and a pass or fail for every version in your list, along with the highest match. The rules follow npm's own semver package, including the details that trip people up: caret ranges on 0.x versions, the -0 upper bounds, and the rule that a prerelease such as 2.0.0-beta.1 only matches when the range names a prerelease of the same version. Switch to Compare & sort to order versions by Semantic Versioning 2.0.0 precedence and see which part decided it, to Bump for the result of npm version major, minor, patch or any prerelease bump with your identifier, or to Parse to split a version into its parts. Everything is computed locally in your browser.",
    howTo: {
      name: "How to Check Which Versions an npm Range Allows",
      description: "Test a semver range against real version numbers.",
      steps: [
        { name: "Enter a range", text: "In Range check, type an npm range such as ^1.2.3 or pick one of the example chips." },
        { name: "List versions", text: "Paste the versions to test, one per line, in Versions to test. Tick Include prereleases to mimic npm's --include-prerelease." },
        { name: "Read the result", text: "See the highest matching version, the expanded comparators under Means, and Satisfies or Does not satisfy beside each version." },
        { name: "Compare or bump", text: "Use Compare & sort, Bump or Parse for precedence, the next version numbers and the parts of a version." },
      ],
    },
    faqs: [
      {
        question: "What is the difference between ^ and ~ in package.json?",
        answer:
          "A caret allows changes that do not modify the left-most non-zero number: ^1.2.3 means >=1.2.3 <2.0.0, ^0.2.3 means >=0.2.3 <0.3.0 and ^0.0.3 means only 0.0.3. A tilde allows patch updates only when a minor version is given: ~1.2.3 means >=1.2.3 <1.3.0.",
      },
      {
        question: "Why doesn't ^1.2.3 match 1.3.0-beta.1?",
        answer:
          "npm excludes prereleases unless a comparator in the same range is a prerelease of the same major.minor.patch. ^1.2.3-beta.1 would match 1.2.3-beta.2, but 1.3.0-beta.1 needs --include-prerelease. This stops unstable versions from installing by surprise.",
      },
      {
        question: "How are prerelease versions ordered?",
        answer:
          "By Semantic Versioning 2.0.0 section 11: a prerelease is lower than its release (1.0.0-rc.1 < 1.0.0), identifiers are compared left to right, numbers numerically, text in ASCII order, numbers below text, and more identifiers win when the rest are equal. So 1.0.0-alpha < 1.0.0-alpha.1 < 1.0.0-beta < 1.0.0-beta.2 < 1.0.0-beta.11 < 1.0.0-rc.1 < 1.0.0.",
      },
      {
        question: "What does the -0 in <2.0.0-0 mean?",
        answer:
          "It is the lowest possible prerelease of 2.0.0, so <2.0.0-0 excludes 2.0.0 and every 2.0.0 prerelease. npm writes upper bounds this way so that ranges like ^1.2.3 never reach into the next major version's prereleases.",
      },
      {
        question: "Does build metadata affect version comparison?",
        answer: "No. Anything after + (for example 1.4.0+build.7) is ignored for precedence and range matching, so 1.4.0+a and 1.4.0+b compare as equal.",
      },
    ],
    relatedTools: ["conventional-commit-generator", "git-cheat-sheet", "json-formatter", "github-url-parser"],
  },
  {
    id: "cron-expression-generator",
    name: "Cron Expression Generator",
    description: "Build cron schedules with a form, read them in plain English and see the next 10 run times in any time zone.",
    category: "Developer",
    href: "/cron-expression-generator",
    icon: "CalendarClock",
    status: "implemented",
    seoTitle: "Cron Expression Generator & Next Run Times",
    seoDescription:
      "Build a cron expression with a simple form, read it in plain English, and see its next 10 run times in any time zone. Presets, seconds field, free and private.",
    keywords: [
      "cron expression generator",
      "crontab generator",
      "cron job generator",
      "cron schedule builder",
      "cron every 5 minutes",
      "cron next run time",
      "crontab guru alternative",
      "cron time zone",
    ],
    seoH1: "Cron Expression Generator",
    seoH2s: ["How to Build a Cron Expression", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Write cron schedules without memorising the five fields. Open Schedule templates for 28 ready-made jobs, each drawn as a mini map of the hours, weekdays and months it runs: health checks every 5 minutes, a nightly database backup at 02:00, cache warm-ups every 15 minutes in office hours, a Monday digest, month-end close on the last day, quarterly reports and more. Or set each field in the builder: every value, every N, a list of specific values, or a range. The expression updates as you click, and typing an expression updates the builder, so you can paste a line from a crontab and adjust it. Every schedule is described in plain English and checked as you go. The next 10 run times are listed in the time zone you choose, which matters because servers, Kubernetes CronJobs and CI runners often run in UTC. Turn on the seconds field for Quartz, Spring and node-cron style expressions. Parsing happens in your browser. With your own AI key you can also describe a schedule in plain English and get an expression, checked by the same parser.",
    howTo: {
      name: "How to Build a Cron Expression",
      description: "Create and check a cron schedule in four steps.",
      steps: [
        { name: "Start from a template", text: "Open Schedule templates and pick a job such as Health check or Nightly database backup, or type an expression into Cron expression." },
        { name: "Adjust each field", text: "In Builder, choose Every, Every N, Specific values or Range for minute, hour, day of month, month and day of week." },
        { name: "Check the schedule", text: "Read the plain-English description and the Next 10 runs, and pick the Time zone your server uses." },
        { name: "Copy it", text: "Click Copy next to the expression and paste it into crontab, a CI workflow or your scheduler." },
      ],
    },
    faqs: [
      {
        question: "What are the five fields of a cron expression?",
        answer:
          "In order: minute (0–59), hour (0–23), day of month (1–31), month (1–12 or JAN–DEC) and day of week (0–7 or SUN–SAT, where 0 and 7 are both Sunday). For example 30 2 * * 1 runs at 02:30 every Monday. Some schedulers add a seconds field at the start.",
      },
      {
        question: "How do I run a cron job every 5 minutes?",
        answer: "Use */5 * * * *. The */5 in the minute field means every fifth minute starting at 0, so it runs at :00, :05, :10 and so on. Every 15 minutes is */15 * * * *, and every hour on the hour is 0 * * * *.",
      },
      {
        question: "Which time zone does cron use?",
        answer:
          "Classic cron uses the server's local time zone, which on cloud servers and containers is usually UTC. GitHub Actions schedules use UTC by default. Kubernetes CronJobs use the controller's zone unless you set spec.timeZone. Choose that zone in the tool to see when the job will really run.",
      },
      {
        question: "What happens if I set both day of month and day of week?",
        answer:
          "Standard (Vixie) cron runs the job when either one matches, not both. 0 0 1 * 1 runs on the 1st of each month and on every Monday. The next-runs list follows this rule so you can see the effect.",
      },
      {
        question: "Which cron schedule templates are there?",
        answer:
          "28 templates grouped by job: monitoring (every minute, every 2 or 5 minutes, a 10-second six-field probe, a daily certificate check), backups (nightly, hourly incremental, weekly full, weekend batch), data and sync, reports (weekday 09:00, Monday digest, Friday timesheets, last Friday of the month), billing (1st, 7th and 15th of the month, month-end, quarterly, 1 April) and housekeeping such as log rotation. Templates using L or # need a scheduler that supports them, such as Quartz or cron-parser; classic crontab does not.",
      },
      { question: "Can AI help me write a cron expression?", answer: "Yes, optionally. Click AI next to the expression, describe the schedule in plain words (\"every weekday at 9:30 and 17:30\"), and the suggested expression is checked by the tool's own cron parser and described in English before you apply it. Only your description, the current expression and your time zone name are sent. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
    ],
    relatedTools: ["timestamp-converter", "chmod-calculator", "git-cheat-sheet", "semver-calculator"],
  },
  {
    id: "gitignore-generator",
    name: ".gitignore Generator",
    description: "Combine .gitignore templates for languages, frameworks, editors and operating systems, with duplicates removed.",
    category: "Developer",
    href: "/gitignore-generator",
    icon: "EyeOff",
    status: "implemented",
    seoTitle: ".gitignore Generator: Node, Python, More",
    seoDescription:
      "Create a .gitignore file by combining templates for Node, Python, Java, Go, Next.js, Android, macOS, VS Code and more. Duplicates removed. Free and private.",
    keywords: [
      "gitignore generator",
      ".gitignore generator",
      "gitignore template",
      "node gitignore",
      "python gitignore",
      "gitignore for react",
      "create gitignore file",
      "gitignore macos ds_store",
    ],
    seoH1: ".gitignore Generator",
    seoH2s: ["How to Create a .gitignore File", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Start a repository with a .gitignore that already covers your stack. The 31 templates are shown as cards with a peek at their first rules: languages, frameworks, platforms, editors and tooling such as Node, Python, Go, Rust, .NET, Next.js, Django, Flutter, Android, iOS, Unity, Terraform, Docker, macOS, Windows, JetBrains IDEs and VS Code. Tap as many as you need and the generator merges them into one file with a header per template. Patterns that appear in more than one template, like node_modules/, *.log or .env, are written only once, and a comment is dropped when every pattern under it was already covered, so the file stays short and readable. Filter the cards by group, search by alias (intellij finds JetBrains, golang finds Go), start from a stack preset, add your own lines at the end, and switch headers or comments off for a compact file. Everything is bundled with the page, so the file is built instantly and offline. With your own AI key, you can also describe your stack and AI picks the matching templates plus a few extra patterns.",
    howTo: {
      name: "How to Generate a .gitignore File",
      description: "Combine templates into one clean .gitignore.",
      steps: [
        { name: "Choose templates", text: "Tap the template cards for the languages, frameworks, platforms and editors you use, filter or search them, or pick a stack under Stacks." },
        { name: "Add your own lines", text: "Type project-specific patterns in Custom patterns; they are added last." },
        { name: "Tidy the output", text: "Turn Section headers and Keep comments on or off. The counter shows how many duplicates were removed." },
        { name: "Save it", text: "Click Download or Copy and save the file as .gitignore in the root of your repository." },
      ],
    },
    faqs: [
      {
        question: "Why is git still tracking a file I added to .gitignore?",
        answer:
          ".gitignore only affects untracked files. If the file was committed before, run git rm --cached <file> (add -r for a folder), then commit. The file stays on disk but git stops tracking it.",
      },
      {
        question: "Should I commit the .env file?",
        answer:
          "No. .env files usually hold passwords and API keys. The Env files & secrets template and most language and framework templates ignore .env and .env.* but keep .env.example, so you can commit a sample with placeholder values that shows which variables are needed.",
      },
      {
        question: "Should package-lock.json or Cargo.lock be ignored?",
        answer:
          "Commit lock files for applications so every install gets the same dependency versions. For Rust libraries, Cargo.lock has traditionally been left out; the Rust template mentions this as a commented line you can enable.",
      },
      {
        question: "Which .gitignore templates are included?",
        answer:
          "31 templates written for this tool: 11 languages (Node, Python, Java, Kotlin, Go, Rust, C/C++, .NET, Ruby, PHP, Swift), 5 frameworks (Flutter/Dart, Next.js, React/Vite, Angular, Django), 6 platforms (Android, iOS, Unity, macOS, Windows, Linux), 6 editors (JetBrains, VS Code, Vim, Emacs, Eclipse, Sublime) and 3 tooling sets (Terraform, Docker, env files and secrets). Pick several and they are merged without duplicates; a ! line in Custom patterns re-includes a file a template ignores.",
      },
      {
        question: "How do I ignore files only on my machine?",
        answer: "Add them to .git/info/exclude in the repository, or set a global ignore file with git config --global core.excludesFile ~/.gitignore_global. Neither is shared with others.",
      },
      { question: "Can AI help me pick .gitignore templates?", answer: "Yes, optionally. Click AI and describe your stack; it picks only from the templates bundled here and may add a few extra patterns, which you review before applying. Only your description and the list of template names are sent. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
    ],
    relatedTools: ["git-cheat-sheet", "git-branch-name-generator", "conventional-commit-generator", "github-url-parser"],
  },
  {
    id: "git-cheat-sheet",
    name: "Git Cheat Sheet",
    description: "Searchable git commands by task, with undo recipes for the mistakes everyone makes.",
    category: "Developer",
    href: "/git-cheat-sheet",
    icon: "ScrollText",
    status: "implemented",
    seoTitle: "Git Cheat Sheet: Commands & Undo Recipes",
    seoDescription:
      "Searchable git cheat sheet with the commands you use every day, plus step-by-step recipes to undo a commit, unstage files, recover a branch and more. Free.",
    keywords: [
      "git cheat sheet",
      "git commands",
      "git commands list",
      "how to undo last commit git",
      "git undo",
      "git reset vs revert",
      "git commands with examples",
      "git reference",
    ],
    seoH1: "Git Cheat Sheet",
    seoH2s: ["How to Use the Git Cheat Sheet", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Find the git command you need without scrolling through a manual. Commands are grouped by task: setup and config, cloning, staging and committing, branches, merging and rebasing, remotes, history, stash, tags, submodules, worktrees, bisect and clean-up. Each one has a one-line explanation and a copy button, and commands that discard work or rewrite shared history carry a clear warning. The Undo recipes section answers the questions people search for most: how to undo the last commit but keep the changes, fix a commit message, unstage a file, throw away local edits, revert a commit that is already pushed, reset a branch to match the remote, move commits made on the wrong branch, and recover a deleted branch with the reflog. Search matches every word you type across commands and descriptions, so “stash untracked” or “delete remote branch” goes straight to the answer. It works offline once loaded. If the reference doesn't cover your case, ask AI with your own key: you get the commands in order, with warnings on anything destructive.",
    howTo: {
      name: "How to Find a Git Command",
      description: "Search or browse the cheat sheet.",
      steps: [
        { name: "Search", text: "Type what you want to do, for example undo commit or rename branch, in the search box." },
        { name: "Or browse", text: "Pick a section on the left, such as Undo recipes, Branches or Stash." },
        { name: "Copy the command", text: "Click the copy icon beside a command and replace placeholders like <branch> before running it." },
      ],
    },
    faqs: [
      {
        question: "How do I undo the last commit but keep my changes?",
        answer: "Run git reset --soft HEAD~1. The commit disappears and its changes stay staged. If the commit is already pushed to a shared branch, use git revert <commit> instead so you don't rewrite history others have.",
      },
      {
        question: "What is the difference between git reset and git revert?",
        answer:
          "git reset moves your branch pointer back, removing commits from the branch (rewriting history). git revert adds a new commit that undoes an earlier one, leaving history intact. Use revert on pushed, shared branches and reset only on local work.",
      },
      {
        question: "What is the difference between git fetch and git pull?",
        answer: "git fetch downloads new commits from the remote without changing your files. git pull runs a fetch and then merges or rebases those commits into your current branch.",
      },
      {
        question: "How do I recover a branch I deleted?",
        answer: "Run git reflog, find the last commit the branch pointed to, then git switch -c <branch> <hash>. By default git expires reflog entries for commits no longer on any branch after 30 days, so recover it soon.",
      },
      {
        question: "Is git push --force safe?",
        answer:
          "It overwrites the remote branch and can delete teammates' commits. Prefer git push --force-with-lease, which refuses if the remote changed since your last fetch, and never force-push to main or other shared branches.",
      },
      { question: "Can AI help me find a git command?", answer: "Yes, optionally. Click Ask AI and describe what you want to do; you get the commands in order with a one-line explanation each, and steps that discard work or rewrite history are flagged using the cheat sheet's own warnings and checks, plus any warning the AI adds. Only your question is sent. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
    ],
    relatedTools: ["gitignore-generator", "conventional-commit-generator", "git-branch-name-generator", "semver-calculator"],
  },
  {
    id: "conventional-commit-generator",
    name: "Conventional Commit Generator",
    description: "Write Conventional Commits messages with type, scope, breaking changes and footers, checked as you type.",
    category: "Developer",
    href: "/conventional-commit-generator",
    icon: "GitCommitHorizontal",
    status: "implemented",
    seoTitle: "Conventional Commit Message Generator",
    seoDescription:
      "Write Conventional Commits messages with type, scope, body, breaking change and issue footers. Lint hints and a ready git commit command. Free, in your browser.",
    keywords: [
      "conventional commit generator",
      "conventional commits",
      "commit message generator",
      "git commit message format",
      "feat fix chore commit types",
      "breaking change commit",
      "commitlint message",
      "semantic commit messages",
    ],
    seoH1: "Conventional Commit Message Generator",
    seoH2s: ["How to Write a Conventional Commit", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Produce commit messages that follow the Conventional Commits 1.0.0 format, which tools like semantic-release, release-please and commitlint use to work out version numbers and changelogs. Start from one of 24 commit templates for real situations, such as a scoped feature, a bug fix that closes an issue, a breaking API change with its migration note, a dependency bump, a CI change, a revert or a release commit, then replace the specifics. Or choose a type yourself, add an optional scope and a subject, and write a body that is wrapped at 72 characters for you while keeping paragraphs and bullet lists. Mark a breaking change to add the ! marker and a BREAKING CHANGE footer, link issues with Closes, Fixes or Refs, and credit pair partners with Co-authored-by lines that GitHub recognises. Lint hints flag a long header, a trailing full stop or a past-tense subject. You also get the release impact and a git commit command quoted safely for bash and zsh. Nothing leaves your browser unless you use the optional AI button.",
    howTo: {
      name: "How to Write a Conventional Commit Message",
      description: "Build a valid commit message in four steps.",
      steps: [
        { name: "Pick a template or type", text: "Choose a scenario in Commit templates, or click a Type such as feat or fix and add an optional Scope like api." },
        { name: "Describe the change", text: "Write the Subject in the imperative mood and, if needed, a Body explaining what and why." },
        { name: "Add footers", text: "Tick Breaking change and describe the migration, add Issues and Co-authors." },
        { name: "Copy", text: "Fix any hints shown, then copy the Commit message or the Terminal command." },
      ],
    },
    faqs: [
      {
        question: "What is the Conventional Commits format?",
        answer:
          "A header of the form type(scope): description, an optional body after a blank line, and optional footers such as BREAKING CHANGE: or Refs:. For example: feat(auth): add password reset by email. The scope is optional.",
      },
      {
        question: "Which commit types bump the version?",
        answer: "With semantic-release defaults, feat produces a minor release, fix and perf a patch release, and any commit with ! or a BREAKING CHANGE footer a major release. docs, style, refactor, test, build, ci and chore do not trigger a release.",
      },
      {
        question: "How do I mark a breaking change?",
        answer: "Add ! before the colon, as in feat(api)!: remove v1 endpoints, and/or add a footer starting with BREAKING CHANGE: followed by what changed and how to migrate. Either one marks the commit as breaking.",
      },
      {
        question: "How long should a commit subject be?",
        answer: "Aim for 50–72 characters for the whole header so it isn't cut off in git log --oneline and on GitHub. commitlint's conventional config rejects headers longer than 100 characters.",
      },
      {
        question: "What do the commit templates fill in?",
        answer:
          "Each of the 24 templates sets the type, scope, subject, body, breaking-change note and issue footer with a worked example, so you see what a good message for that situation looks like and only swap in your details. Your co-authors and wrap width stay as they are. Every template passes the built-in lint, and the release impact updates with it: a breaking template shows a major bump, a feat a minor one.",
      },
      { question: "Can AI write the commit message from my diff?", answer: "Yes, optionally. Click AI, paste the output of git diff --staged or describe the change, and the type, scope, subject, body and breaking flag are filled in for you to review; the lint hints still apply. Only what you paste is sent, so leave out secrets. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
    ],
    relatedTools: ["git-branch-name-generator", "semver-calculator", "git-cheat-sheet", "gitignore-generator"],
  },
  {
    id: "git-branch-name-generator",
    name: "Git Branch Name Generator",
    description: "Turn a ticket and title into a clean, valid git branch name, and check any name against git's rules.",
    category: "Developer",
    href: "/git-branch-name-generator",
    icon: "GitBranchPlus",
    status: "implemented",
    seoTitle: "Git Branch Name Generator & Validator",
    seoDescription:
      "Create clean git branch names from a ticket ID and title, like feature/proj-142-add-login, and check any branch name against git's rules. Free and private.",
    keywords: [
      "git branch name generator",
      "branch naming convention",
      "git branch name rules",
      "valid git branch name",
      "jira branch name",
      "feature branch naming",
      "git check-ref-format",
    ],
    seoH1: "Git Branch Name Generator",
    seoH2s: ["How to Name a Git Branch", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Paste an issue title and its ticket key and get a branch name your team can read at a glance, such as feature/proj-142-add-password-reset. Choose the type prefix (feature, bugfix, hotfix, release, chore and others), kebab-case or snake_case, a slash or hyphen after the type, an optional owner prefix, lower case or an upper-case ticket key, and a maximum length that cuts at a word boundary. Accented letters are transliterated (café becomes cafe), punctuation and emoji are dropped, and filler words can be removed to keep names short. Several alternative styles are listed for teams with other conventions, each with a copy button, along with ready git switch -c and git push -u commands. The checker below tells you whether any branch name is valid under the rules of git check-ref-format, with a reason for each problem (double dots, spaces, a trailing .lock, characters like ~ ^ : ? * [ and more) and warnings about case clashes on macOS and Windows. Optionally, paste an issue and AI suggests the type, ticket and summary using your own key.",
    howTo: {
      name: "How to Generate a Git Branch Name",
      description: "Build and check a branch name in three steps.",
      steps: [
        { name: "Enter the details", text: "Choose the Type, enter the Ticket / issue and paste the Title or summary." },
        { name: "Pick a style", text: "Set the Word separator, After type, Max length and Lower case options, or copy one of the Other styles." },
        { name: "Copy and check", text: "Copy the name or the git switch -c command. Paste any existing name into Check a branch name to validate it." },
      ],
    },
    faqs: [
      {
        question: "What characters are not allowed in a git branch name?",
        answer:
          "git rejects spaces, control characters and ~ ^ : ? * [ \\, two dots in a row (..), the sequence @{, a name starting with - or ending with . or /, consecutive slashes, any path segment starting with a dot or ending with .lock, and the name @ on its own.",
      },
      {
        question: "What is a good branch naming convention?",
        answer:
          "A common pattern is type/ticket-short-description in lower case, for example feature/proj-142-add-login or bugfix/321-fix-null-avatar. The type groups branches in tools, the ticket links to the issue tracker, and lower case avoids clashes on case-insensitive file systems.",
      },
      {
        question: "Can a branch name contain a slash?",
        answer: "Yes. Slashes create a hierarchy such as feature/login. However, you cannot have both a branch called feature and one called feature/login, because git stores branches as files and folders.",
      },
      {
        question: "How long can a git branch name be?",
        answer: "git itself has no small limit, but file systems cap a path component at about 255 bytes and many tools truncate long names in their UI. Keeping names under 60 characters makes them easy to read and type.",
      },
      {
        question: "How do I rename a branch?",
        answer: "Run git branch -m new-name on the branch. If it was pushed, push the new name with git push -u origin new-name and delete the old one with git push origin --delete old-name.",
      },
      { question: "Can AI suggest a branch name from an issue?", answer: "Yes, optionally. Click AI and paste the issue or describe the task; it suggests the type, ticket and a short English summary, and the name is built with your current options and checked against git's rules. Only what you paste is sent. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
    ],
    relatedTools: ["conventional-commit-generator", "git-cheat-sheet", "gitignore-generator", "github-url-parser"],
  },
  {
    id: "github-url-parser",
    name: "GitHub URL Parser",
    description: "Split GitHub URLs into owner, repo, branch and path, and get raw, clone, ZIP and CDN links.",
    category: "Developer",
    href: "/github-url-parser",
    icon: "GitFork",
    status: "implemented",
    seoTitle: "GitHub URL Parser: Raw, Clone & ZIP Links",
    seoDescription:
      "Paste any GitHub URL to get its owner, repo, branch and path, plus raw file, clone, ZIP download and jsDelivr links. Works with SSH and raw URLs. Free.",
    keywords: [
      "github url parser",
      "github raw url",
      "convert github url to raw",
      "github download zip link",
      "github clone url",
      "github ssh url",
      "jsdelivr github",
      "raw.githubusercontent.com",
    ],
    seoH1: "GitHub URL Parser",
    seoH2s: ["How to Convert a GitHub URL", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Turn any GitHub link into the one you actually need. Paste a repository, folder or file URL, a raw.githubusercontent.com link, an SSH address like git@github.com:owner/repo.git, a jsDelivr URL, a pull request, issue, commit, release or gist, or just owner/repo, and the parser splits it into owner, repository, branch, tag or commit, path and line range. From that it builds every related link: the blob and raw file, the folder, blame and file history, HTTPS and SSH clone commands, a shallow clone of just that branch, gh repo clone, ZIP and tar.gz archive downloads, an npm install from GitHub, and a jsDelivr CDN URL for serving a file. Pull requests also get .diff and .patch links and a gh pr checkout command. GitHub URLs don't mark where a branch name ends, so when a branch contains a slash you can tell the tool how many segments it has. Parsing is pure text work in your browser; no request is sent to GitHub.",
    howTo: {
      name: "How to Get Raw, Clone and ZIP Links from a GitHub URL",
      description: "Parse a GitHub link in three steps.",
      steps: [
        { name: "Paste the URL", text: "Paste any GitHub link into GitHub URL, or click one of the examples." },
        { name: "Fix the branch if needed", text: "If the branch name contains a slash, raise Segments in branch name. Set Default branch for URLs without one." },
        { name: "Copy a link", text: "Copy the raw file, clone command, ZIP download or any other link under Links & commands, or open it in a new tab." },
      ],
    },
    faqs: [
      {
        question: "How do I get the raw URL of a file on GitHub?",
        answer:
          "Replace github.com with raw.githubusercontent.com and remove /blob from the path: github.com/owner/repo/blob/main/file.txt becomes raw.githubusercontent.com/owner/repo/main/file.txt. Paste the file URL here and copy the Raw file link.",
      },
      {
        question: "How do I download a GitHub repository as a ZIP?",
        answer: "Use https://github.com/owner/repo/archive/<branch-or-tag>.zip, for example /archive/main.zip or /archive/v1.2.0.zip. The archive contains the files at that ref without git history.",
      },
      {
        question: "What is the difference between HTTPS and SSH clone URLs?",
        answer:
          "HTTPS (https://github.com/owner/repo.git) works everywhere and authenticates with a personal access token or credential manager. SSH (git@github.com:owner/repo.git) uses an SSH key you add to your GitHub account and doesn't prompt for a password.",
      },
      {
        question: "Can I use jsDelivr to serve files from GitHub?",
        answer:
          "Yes, for public repositories: https://cdn.jsdelivr.net/gh/owner/repo@ref/path serves the file with proper content types and caching. Pin a tag or commit rather than a branch in production, because branch URLs are cached and can change.",
      },
      {
        question: "Why is the branch name wrong for some URLs?",
        answer:
          "In github.com/owner/repo/tree/feature/login/src, GitHub doesn't mark whether the branch is feature or feature/login. Without asking GitHub, the tool assumes one segment; set Segments in branch name to 2 to read it as feature/login.",
      },
    ],
    relatedTools: ["git-cheat-sheet", "url-parser", "gitignore-generator", "semver-calculator"],
  },
  {
    id: "ascii-table",
    name: "ASCII Table",
    description: "All 128 ASCII characters (plus 128–255) with decimal, hex, octal, binary, HTML entities and control codes.",
    category: "Developer",
    href: "/ascii-table",
    icon: "Binary",
    status: "implemented",
    seoTitle: "ASCII Table: Dec, Hex, Binary & HTML Codes",
    seoDescription:
      "Searchable ASCII table with decimal, hex, octal and binary codes, HTML entities and control names, plus extended 128–255 and a text to ASCII converter.",
    keywords: [
      "ascii table",
      "ascii code chart",
      "ascii to hex",
      "ascii to binary",
      "ascii codes list",
      "extended ascii table",
      "html character codes",
      "text to ascii converter",
    ],
    seoH1: "ASCII Table and Character Codes",
    seoH2s: ["How to Use the ASCII Table", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Look up any of the 128 ASCII characters with every notation side by side: decimal, hexadecimal, octal, 8-bit binary, the character itself, and its HTML entity. Control characters 0–31 and 127 show their abbreviation and full name (NUL, LF, CR, ESC, DEL…), caret notation such as ^C and the C escape sequence such as \\n, so the table is just as useful for reading hex dumps and serial protocols as for web work. Search by character, number, 0x41 or 41h style hex, an entity like &amp;amp;, or a name such as tab or escape. Click a row to see its Unicode code point, JSON string escape, URL encoding and all HTML forms, each with a copy button. Turn on Extended 128–255 and choose Windows-1252 or ISO-8859-1, which differ in bytes 128–159. A converter turns text into decimal, hex, octal or binary codes and back. Everything runs in the page.",
    howTo: {
      name: "How to Look Up an ASCII Code",
      description: "Find a character and its codes.",
      steps: [
        { name: "Search or scroll", text: "Type a character, number, hex code or name into the search box, or scroll the table." },
        { name: "Open the details", text: "Click a row to see every notation for that character, each with a copy button." },
        { name: "Convert text", text: "Use Text ⇄ codes to turn a string into Dec, Hex, Oct or Bin codes, or switch to Codes → text to decode them." },
      ],
    },
    faqs: [
      {
        question: "What is the ASCII code for A?",
        answer: "Uppercase A is 65 in decimal, 0x41 in hex, 101 in octal and 01000001 in binary. Lowercase a is 97 (0x61): each lowercase letter is exactly 32 more than its uppercase form.",
      },
      {
        question: "How many characters are in ASCII?",
        answer: "128, numbered 0–127: 33 control characters (0–31 and 127) and 95 printable characters including the space. Codes 128–255 are not ASCII; they belong to 8-bit extensions such as ISO-8859-1 and Windows-1252.",
      },
      {
        question: "What is extended ASCII?",
        answer:
          "A loose name for 8-bit character sets that keep ASCII in 0–127 and add 128 more characters. ISO-8859-1 (Latin-1) and Windows-1252 are the most common on the web; they agree on 160–255 but Windows-1252 puts printable characters such as €, curly quotes and dashes in 128–159.",
      },
      {
        question: "What is the difference between CR and LF?",
        answer: "LF (line feed, 10, \\n) ends lines on Linux and macOS. Windows uses CR followed by LF (13 then 10, \\r\\n). Old Mac OS used CR alone. Mixed line endings are a common cause of noisy diffs.",
      },
      {
        question: "Is ASCII the same as UTF-8?",
        answer: "UTF-8 encodes the first 128 Unicode code points with the same single bytes as ASCII, so any ASCII text is already valid UTF-8. Characters beyond 127 take two to four bytes in UTF-8.",
      },
    ],
    relatedTools: ["text-to-ascii-codes", "hex-viewer", "number-base-converter", "keyboard-event-tester"],
  },
];

/** Preset pages of the tools above. */
export const gitVariants: ToolVariant[] = [
  {
    slug: "cron-expression-explainer",
    baseToolId: "cron-expression-generator",
    label: "Explain",
    toolProps: { mode: "explain" },
    definition: {
      name: "Cron Expression Explainer",
      description: "Paste a cron expression and read what it means, field by field, with its next run times.",
      seoTitle: "Cron Expression Explainer: Cron to English",
      seoDescription:
        "Paste any cron expression to read it in plain English, see what each field means and list the next 10 run times in your time zone. Free, nothing uploaded.",
      keywords: [
        "cron expression explainer",
        "cron to english",
        "what does this cron mean",
        "cron expression parser",
        "crontab explained",
        "cron syntax checker",
        "validate cron expression",
      ],
      seoH1: "Cron Expression Explainer",
      introParagraph:
        "Found a schedule like 30 4 1,15 * 5 in a crontab, a GitHub Actions workflow or a Kubernetes CronJob and not sure when it fires? Paste it here and get a plain-English sentence, a field-by-field table that explains each of the five or six parts, and the next 10 times it will run in the time zone you pick. The explainer understands lists, ranges, steps, month and weekday names, the optional seconds field, shortcuts such as @daily and @weekly, and extensions like L for the last day of the month and 1#2 for the second Monday. If the expression is wrong, the message names the field and the values it accepts, so typos such as an hour of 24 or a minute of 60 are caught before they reach production. It also reminds you that when both day fields are set, cron runs on either. Open the builder to change the schedule; parsing stays in your browser.",
      howTo: {
        name: "How to Read a Cron Expression",
        description: "Explain a cron schedule in three steps.",
        steps: [
          { name: "Paste the expression", text: "Paste it into Cron expression; the plain-English meaning appears under it." },
          { name: "Read each field", text: "Check Field by field to see what the minute, hour, day, month and weekday parts mean." },
          { name: "Check the timing", text: "Choose the server's Time zone and read the Next 10 runs. Click Edit with the builder to change it." },
        ],
      },
      faqs: [
        {
          question: "What does * * * * * mean in cron?",
          answer: "Every minute of every hour of every day. Each * means any value for its field: minute, hour, day of month, month and day of week.",
        },
        {
          question: "What does 0 0 * * 0 mean?",
          answer: "At 00:00 (midnight) every Sunday. The fields are minute 0, hour 0, any day of month, any month, and day of week 0, which is Sunday. It is the same as @weekly.",
        },
        {
          question: "What does the slash mean in */10?",
          answer: "A step: */10 in the minute field means every 10th minute starting from 0 (0, 10, 20…). 5/10 starts at 5 instead (5, 15, 25…), and 9-17/2 steps through a range.",
        },
        {
          question: "Why do cron jobs run at the wrong hour?",
          answer: "Usually a time zone mismatch: the server or service runs cron in UTC while the schedule was written in local time. Pick UTC in the time zone list to see when it really fires, and adjust the hour field.",
        },
      ],
    },
  },
  {
    slug: "semver-parser",
    baseToolId: "semver-calculator",
    label: "Parse",
    toolProps: { mode: "parse" },
    definition: {
      name: "Semver Parser & Validator",
      description: "Check whether a version string is valid SemVer and split it into major, minor, patch, prerelease and build.",
      seoTitle: "Semver Parser & Version Validator",
      seoDescription:
        "Validate a semantic version and split it into major, minor, patch, prerelease and build metadata, with clear reasons when a version string is not valid SemVer.",
      keywords: [
        "semver parser",
        "semver validator",
        "is this a valid semver",
        "semantic version regex",
        "parse version string",
        "semver prerelease build metadata",
      ],
      seoH1: "Semver Parser and Validator",
      introParagraph:
        "Check a version string against the Semantic Versioning 2.0.0 specification and see its parts laid out: major, minor and patch numbers, prerelease identifiers and build metadata. A leading v or = is accepted and removed, as npm does, and the normalized version is shown ready to copy. When a string isn't valid, you get the specific reason, such as a missing patch number, a leading zero in 01 or beta.01, an empty identifier from a doubled dot, or a character SemVer doesn't allow, instead of a bare error. The parser also tells you whether the version counts as a stable release (0.y.z and prereleases do not), gives the next patch, minor and major versions, and the caret range that would accept it. Switch to Range check, Compare & sort or Bump for the rest of the calculator. Nothing is sent to a server.",
      howTo: {
        name: "How to Validate a Semantic Version",
        description: "Parse a version string in three steps.",
        steps: [
          { name: "Enter the version", text: "Type or paste it into Version, for example v2.0.0-rc.1+build.5." },
          { name: "Read the parts", text: "See Major, Minor, Patch, Prerelease and Build metadata, or the reason the version is invalid, and copy any value." },
          { name: "Compare or bump next", text: "Switch to the Compare & sort, Bump or Range check tab to see how this version orders against others, what comes next, or whether it satisfies an npm range." },
        ],
      },
      faqs: [
        {
          question: "What is a valid semantic version?",
          answer: "MAJOR.MINOR.PATCH made of non-negative integers without leading zeros, optionally followed by -prerelease (dot-separated letters, digits and hyphens) and +build metadata. 1.0.0, 2.1.3-beta.2 and 1.0.0+20261202 are valid; 1.0, 01.2.3 and 1.2.3-beta..1 are not.",
        },
        {
          question: "Is v1.2.3 valid SemVer?",
          answer: "Strictly, no: the specification does not include the v. It is a common tag naming convention, and npm and most tools strip it, so this parser accepts it and shows the version without it.",
        },
        {
          question: "What is build metadata used for?",
          answer: "Information such as a build number or commit hash, written after a plus sign (1.4.0+sha.5114f85). It is ignored when versions are compared, so it must not be used to tell releases apart.",
        },
        {
          question: "When is a version considered stable?",
          answer: "From 1.0.0 onward, for versions without a prerelease part. Versions 0.y.z are for initial development, where anything may change at any time, and prereleases like 1.0.0-rc.1 indicate the release is not yet final.",
        },
      ],
    },
  },
];
