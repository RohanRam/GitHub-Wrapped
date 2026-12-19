# Metric definitions

| Metric | Definition | Caveat |
|---|---|---|
| Total contributions | GitHub `contributionCalendar.totalContributions` | GitHub's contribution definition, not raw commit count |
| Commit contributions | `totalCommitContributions` | Contribution records, not all commits in every repository |
| Active days | Number of dates with contributionCount > 0 | Based on returned contribution calendar |
| Longest streak | Longest consecutive run of active calendar days | Bounded to selected period |
| Average per active day | Total contributions / active days | Rounded to one decimal |
| Top language | Highest aggregated language bytes in up to 50 accessible public repositories | Proxy for code footprint, not coding time |
| PRs opened | Search count for authored PRs created in period | Search API availability and indexing apply |
| PRs merged | Search count for authored PRs merged in period | PR may have been created in another year |
| Issues opened | Search count for authored issues created in period | Search API availability and indexing apply |
| Issues closed | Search count for authored issues closed in period | Includes issues authored by user, not all issues they closed |
| Repositories created | Accessible public repositories created in period | Repositories outside access scope are omitted |

A missing value is represented as `null` and must render as unavailable, never as zero unless the API returned a confirmed zero.
