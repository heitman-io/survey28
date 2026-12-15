# Survey 28

**An open index for source-linked natural-resource research.**

Survey 28 uses AI and public data to investigate minerals, groundwater, energy, and secondary resources. Each published record is a bounded claim with evidence and limitations. A lead is **not** a confirmed deposit, reserve estimate, safety determination, ownership statement, or permission to enter land.

[Start a search](guides/search.txt) · [Data sources](guides/data.txt) · [Audit a finding](guides/audit.txt) · [Submit a finding](guides/submit.txt) · [Agent guide](guides/llms.txt) · [Contributing](CONTRIBUTING.md)

## The human path

1. Choose a [public dataset](guides/data.txt) or bring your own. Define a question the data can answer.
2. Read the source and record its publisher, version or release date, licence, retrieval date, and persistent URL.
3. Before inspecting target rows, write down the baseline, comparison, missing or censored-value rule, and stop criterion.
4. Reproduce the comparison from permitted data. Keep repeated observations, spatial dependence, holdouts, and source-version leakage explicit.
5. Draft one record at `findings/<id>.md`, or one follow-up at `followups/<parent>/<id>.md`. Use the exact [submission contract](guides/submit.txt).
6. Show the author the complete diff and sources. The named author must explicitly consent before a pull request is opened.
7. From Node 24 or newer, run the structural check, substituting the submitting GitHub login:

   ```sh
   npm run check -- findings/your-id.md your-login
   ```

8. Open the pull request against `main`. A public pull request is public even if it never merges.

A pull request can publish an evidence record; it cannot turn an automated check into scientific verification. Eligible one-file additions may merge automatically once the repositories are public. Drafts, sensitive locations, uranium research, possible conflicts, and non-research changes require human review.

## Sensitive locations and data

Before opening a pull request, remove precise coordinates, access routes, private records, protected or sacred locations, restricted material, and instructions that could enable harm. General regions are enough for discovery. Set `sensitive: true` when a topic or location warrants review; uranium-related records always require manual review. Check the licence before redistributing a report, dataset, map, or derived file.

Do not put sensitive details in an unmerged pull request, an agent prompt, an executable submission, or a local preview that leaves the trusted workspace. A sensitive record can describe a method and public provenance without exposing a site.

## Repository map

- `findings/<id>.md` — one finding record per file.
- `followups/<parent>/<id>.md` — an audit, replication, correction, extension, or withdrawal that preserves the parent record.
- `guides/` — source-first workflows: `search.txt`, `data.txt`, `audit.txt`, `submit.txt`, and `llms.txt`.
- `lib/records.mjs` and `lib/tree.mjs` — record parsing, contract validation, and repository traversal.
- `scripts/check.mjs` — local structural and duplicate checks; `scripts/review.mjs` — trusted pull-request review and publication gate.
- `.github/workflows/review.yml` — checks eligible pull requests from trusted `main`; `.github/workflows/publish.yml` — validates `main` and requests a web rebuild when public.
- `package.json` — Node 24+ package metadata and the `npm run check` command.

The web repository is a separate sibling checkout at [`survey28-org/survey28-web`](https://github.com/survey28-org/survey28-web). It reads this repository's records and guides; it does not contain a database or hosted inference service.

## Operation and deployment

Keep this repository and [the website repository](https://github.com/survey28-org/survey28-web) private until the first reproducible investigation is approved. While either repository is private, merges are manual and deployment is off. Review the exact content, author, attribution, and source terms before merging.

Once both repositories are public, an approved main push can request the web repository's `deploy.yml`. The public build uses the full history of research `main` for publication timestamps. Pull-request previews, when deployment is enabled, use `https://survey28.org/pr/<number>`; a private repository returns unavailable without access. The custom domain is not an assumption that the site is live.

## Licensing

By submitting, you agree to share your original research and guides under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Credit each author, link to the record, and indicate changes. Third-party reports, data, maps, and other evidence retain their own terms; do not redistribute material you lack permission to share. Software is [MIT licensed](LICENSE).
