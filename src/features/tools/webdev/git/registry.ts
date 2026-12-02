import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import for webdev/git. */
export const gitLoaders: ToolLoaders = {
  "cron-expression-generator": () => import("./CronGenerator"),
  "git-cheat-sheet": () => import("./GitCheatSheet"),
  "ascii-table": () => import("./AsciiTable"),
  "gitignore-generator": () => import("./GitignoreGenerator"),
  "conventional-commit-generator": () => import("./ConventionalCommitGenerator"),
  "git-branch-name-generator": () => import("./GitBranchNameGenerator"),
  "semver-calculator": () => import("./SemverCalculator"),
  "github-url-parser": () => import("./GithubUrlParser"),
};
