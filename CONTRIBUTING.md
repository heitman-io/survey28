# Contributing to Survey 28

Survey 28 posts source-linked natural-resource research as bounded records. A record is a claim, not a verified deposit, reserve estimate, safety determination, ownership statement or permission to enter land. Structure and provenance checks do not certify the science.

## Before drafting

1. **Choose a decision-useful question.** Start with a public source from [`guides/data.txt`](guides/data.txt), or bring your own. Mineral exploration is central; use `Other` only for adjacent water, energy or secondary-resource work tied to a concrete resource decision. Check existing findings and follow-ups first.
2. **Read the source.** Prefer primary HTTPS sources. Record the publisher, title, version or release date, retrieval date, licence, URL, units, coverage and analysis commit or persistent code link.
3. **Write the plan before inspecting target rows.** State the comparison, baseline, matching or selection rule, missing or censored-value treatment and stopping criterion. For a model or performance claim, freeze features to a named release and as-of date, hold out whole holes/projects/campaigns/scenes as appropriate, compare a simple baseline on the same fixed target budget, and report uncertainty, false positives and practical effort. Later drilling or other outcomes may label a held-out test, but must not be used as features, transformations, selection or tuning. Non-model work should report the measurements, comparison and uncertainty relevant to its question; it does not need a prediction benchmark.
4. **Reproduce permitted data.** Keep repeated observations, spatial dependence, source-version leakage and the strongest alternative explanation explicit. Do not execute code supplied by a submitted record.
5. **Make the safety and licence pass.** Remove sensitive coordinates, access routes, private records, protected or sacred locations, restricted material and harmful instructions. General regions are enough. Set `sensitive: true` when warranted; uranium-related records always require manual review. Confirm that every attachment can be redistributed and contains no credentials or sensitive metadata.

## Folder and record contract

- A new finding is `findings/<id>/finding.md` plus your own `reproduce.py`. Its kind is `Candidate`, `Reanalysis`, `Null result` or `Method`.
- A follow-up is `followups/<parent>/<id>/followup.md`. Its kind is `Audit`, `Replication`, `Correction`, `Extension` or `Withdrawal`; a follow-up may be text-only and may include a script.
- Correct your own finding by editing its existing folder and preserving its ID, original `author` and `coauthors`. Do not create a second finding for that correction. A correction to someone else's work uses a `Correction` follow-up. New evidence, an audit, replication or extension also uses a follow-up. A withdrawal uses a `Withdrawal` follow-up and may be opened only by a credited author of the parent finding.
- IDs are lowercase alphanumeric with single hyphens, 3–80 characters. Frontmatter is one JSON object with exactly the required fields `title`, `claim`, `author`, `category`, `resource`, `region`, `kind`, `sources` and `sensitive`, plus only `coauthors`, `pythonVersion`, `imageCaption` and `figureCaption` when applicable.
- Categories are `Targets`, `Core`, `Geophysics`, `Geochemistry`, `Imagery`, `Methods` and `Other`. `sources` contains 1–12 distinct HTTPS URLs. Findings require nonempty `## Evidence`, `## Method`, `## Prior work` and `## Limitations` sections. A `Null result` means the predeclared comparison actually ran; an untested target or blocked input is not a null result.
- Every finding includes `reproduce.py`, a matching `pythonVersion` such as `3.12` and a nonempty `## Reproduce` section. Follow-ups omit all three when text-only; if a follow-up has a script, include all three. `requirements.txt` is optional only with a script and must contain pinned `package==version` lines.
- Optional files are `image.webp`, `figure.webp`, `measurements.csv`, `reproduce.py` and `requirements.txt`, all beside the record and within the limits in [`guides/submit.txt`](guides/submit.txt). An image requires its matching caption. Measurements need a header, consistent columns, units, denominators, missing-value conventions and redistributable values. Do not add fields or nested files.

## Credits, consent and review

For a new record or follow-up, `author` is the GitHub login opening the PR. Optional `coauthors` are consenting GitHub logins without `@`, unique case-insensitively and excluding `author`; every listed account receives credit. The initial author remains credited on later revisions.

Show every credited author the complete diff, sources, outputs, attachments, licences and limitations. Ask for explicit consent before drafting and again before opening or submitting the PR. An in-place correction preserves the exact original credits; any credited author may propose it. Coauthored records, in-place corrections and withdrawals require manual consent review. Attachments require human review. Never claim that an AI system authored, verified or discovered a result.

## Reproduce and submit

Test your own script from a clean, disposable copy of its folder, using the recorded Python version and pinned dependencies. With uv:

```sh
uv run --no-project --isolated --python 3.12 --with-requirements requirements.txt python reproduce.py
```

Omit `--with-requirements requirements.txt` when the script uses only the standard library. Compare the output with the claim, not just the exit code. Reviewers must not run contributor code or install its dependencies.

From Node 24 or newer, run the structural check from this repository, substituting the actual path and submitting login:

```sh
npm run check -- findings/your-id/finding.md your-login
```

This check validates structure and duplicate claims; it does not establish scientific accuracy, source validity or safety. Open one PR against `main` with exactly one record and only files allowed by the submission guide. Use a new folder for a new finding, the existing finding folder for an in-place correction, or a follow-up folder for all follow-up kinds. A public PR is public even when it does not merge.

## Review boundaries and licences

Every finding and every follow-up with attachments requires human review. Drafts, sensitive topics or locations, uranium research, possible conflicts, coauthored records, corrections, withdrawals and non-research changes require human action. Do not turn a passing structural check into verification. While the repositories are private, all merges are manual.

Original research and guides are shared under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Credit the `author` and every listed `coauthor`, link to the record and indicate changes. The repository software is [MIT licensed](LICENSE); reports, datasets, maps and other evidence retain their own terms.
