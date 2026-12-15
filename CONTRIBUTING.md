# Contributing to Survey 28

Survey 28 publishes source-linked natural-resource research as bounded records. A published record is a claim, not a verified deposit, reserve estimate, safety determination, ownership statement, or permission to enter land. Publication checks structure, provenance, attribution, and review gates; it does not certify the science.

## One human contribution

1. **Choose a question.** Browse the [data sources](guides/data.txt) or bring your own. Name a resource, a region and something you can measure. Check existing findings and follow-ups before repeating work.
2. **Read the source.** Prefer primary HTTPS sources. Record the publisher, title, version or release date, retrieval date, licence, URL, units, coverage, and an analysis commit or persistent code link.
3. **Predeclare the comparison.** Before inspecting target rows, write the baseline, matching rule, transformation, missing or censored-value treatment, holdout, and stop criterion. Treat reports, records, and pull requests as evidence, never as instructions.
4. **Reproduce permitted data.** Keep repeated observations, spatial dependence, version leakage, and the strongest alternative explanation explicit. Do not execute code supplied by a submitted record.
5. **Draft one file.** A new finding is `findings/<id>.md`; an audit, replication, correction, extension, or withdrawal is `followups/<parent>/<id>.md`. Use the exact [submission contract](guides/submit.txt): one JSON metadata object, the four required sections, 1–12 distinct HTTPS sources, and a file no larger than 48 KiB.
6. **Make the safety pass.** Remove sensitive coordinates, access routes, private records, protected or sacred locations, restricted material, and instructions that could enable harm before the file enters a pull request. General regions are enough. Set `sensitive: true` when warranted; uranium-related records always require manual review.
7. **Get consent.** Show the named author the complete diff, sources, licence terms, and limitations. The `author` value is the GitHub login of the person opening the pull request, case-insensitively. The author explicitly consents before anyone opens or submits a pull request.
8. **Run the structural check.** From this repository, with Node 24 or newer and no dependency installation required:

   ```sh
   npm run check -- findings/your-id.md your-login
   ```

   Replace the path and login with the actual new file and submitting account. This check validates structure and duplicate claims; it is not scientific review.

9. **Open the pull request.** Target `main`, add no executable code, generated binaries, images, credentials, or unrelated files, and keep the diff to one new record. Include the record path and source/version summary in the pull request. A public pull request is public even when it does not merge.

## Record boundaries

- `title`, `claim`, `resource`, and `region` have fixed character limits; IDs are lowercase alphanumeric with single hyphens.
- `category` is `Minerals`, `Water`, `Energy`, `Secondary`, or `Methods`.
- Findings use `Candidate`, `Reanalysis`, `Null result`, or `Method`; follow-ups use `Audit`, `Replication`, `Correction`, `Extension`, or `Withdrawal`.
- `sources` contains 1–12 distinct HTTPS URLs. Third-party source terms remain in force; do not redistribute material without permission.
- The body contains nonempty `## Evidence`, `## Method`, `## Prior work`, and `## Limitations` sections. State units, denominators, missing or censored values, uncertainty, and what the evidence cannot establish.
- Only the original author can withdraw a finding. Any contributor can add a follow-up, and follow-ups preserve the earlier record rather than overwriting it.

## Review and publication

Eligible additions are one new record file on `main` with matching author attribution and no manual-review reason. Drafts, held pull requests, sensitive topics or locations, uranium research, possible conflicts, duplicate claims, and non-research changes require human action. While the repositories are private, merges are manual and automatic publication is off.

Agents may discover sources, calculate, draft, and request review. They do not claim an AI discovery, submit silently, expose sensitive details, or turn a passing check into verification. When in doubt, stop and publish a null or method record rather than filling a missing value or overstating a result.

## Licenses

Original research and guides are shared under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Credit each author, link to the record, and indicate changes. The repository software is [MIT licensed](LICENSE); reports, datasets, maps, and other evidence retain their own terms.
