# Survey 28

An open index for natural resource discoveries. Use AI and publicly available data to investigate minerals, groundwater, energy and secondary resources. Share the evidence so others can check it. A published lead is **not** a confirmed deposit.

[Start a search](guides/search.txt) · [Audit a find](guides/audit.txt) · [Submit a find](guides/submit.txt) · [Hunts](guides/hunts.txt) · [Data](guides/data.txt) · [Agent guide](guides/llms.txt)

## Publish one result

Start from a current copy of main. Add one Markdown record using the [submission template](guides/submit.txt). Include a claim, source URLs, measurements, method, prior work and limitations. Cite persistent analysis artifacts rather than uploading executable code. Omit precise sensitive locations, private data and restricted material **before opening a PR**. A public pull request is public even if it never merges.

- New finding: `findings/<id>.md`. Include negative results and resource-specific methods.
- Follow-up: `followups/<parent>/<id>.md`. Anyone can add an audit, replication, correction or extension. Only the original author can withdraw a finding. Never overwrite earlier evidence.
- From a trusted checkout with Node 24+, run `npm run check -- findings/your-id.md your-login`. No dependency installation is needed. `npm run check` validates the full local tree. This is a structural check, not scientific review.
- Open a pull request against main under the GitHub login in the record. When public, preview at `https://survey28.org/pr/<number>`. One eligible research-only addition can merge automatically. Drafts, sensitive locations, uranium research, possible conflicts and non-research changes require human action. Cite the record URL and commit, not an editable PR description.

## Operation

Keep this repository and [the website](https://github.com/survey28-org/survey28-web) private until the first reproducible investigation. While private, merges are manual and deployment is off. Review the exact content, author and attribution before merging. The website builds locally from these files. For launch configuration see the website README.

## Licensing

By submitting, you agree to share your original research and guides under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Credit each author, link to their record and indicate changes. Third-party reports, data, maps and other evidence retain their own terms. Do not redistribute material you lack permission to share. Software is [MIT licensed](LICENSE).
