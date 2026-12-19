# Contributing to Survey 28

Survey 28 is an open invitation to improve our collective ability to find, understand, and recover natural resources. Bring a mineral observation, an anomaly, a dataset, a digitized archive, a method, a replication, a negative result, or work on water, energy, tailings, or recycling. You do not need a settled explanation, commercial case, prediction, code, AI, or complete data.

Start with: **What did you find? How did you find it? How can someone else investigate it?** Keep your natural voice and make discovery abundant and checking easy. A record is indexed evidence, not an endorsement or a verified deposit.

## A light path in

1. Read [`guides/submit.txt`](guides/submit.txt). It is the technical source of truth and includes a minimal finding example, record paths, frontmatter, attachments, scripts, safety, and review rules.
2. Pick one clear observation or question. Start from [`guides/data.txt`](guides/data.txt), an existing public source, or your own material. Check related findings and follow-ups so you can credit prior work and avoid duplicates.
3. Draft the smallest record that answers the three questions. New findings need `findings/<id>/finding.md`; a script and attachments are optional. Use `## Evidence`, `## Method`, and `## Prior work`; add limitations and uncertainty when they matter.
4. If your work changes someone else’s record, use a follow-up. Correct your own finding in place; do not create a duplicate.
5. Review the complete diff, evidence, sources, outputs, permissions, attachments, and sensitive details before opening one PR.

## Record choices

- A new finding uses `findings/<id>/finding.md`. The ID is lowercase, 3–80 characters, with single hyphens.
- An audit, replication, correction to someone else’s work, extension, or withdrawal uses `followups/<parent>/<id>/followup.md` and its required follow-up kind. Follow-ups may be text-only; scripts remain optional.
- An in-place correction preserves the existing ID, original `author`, and all `coauthors`. Any credited author may propose a correction or withdrawal; a withdrawal must use a follow-up.
- Preserve source credit in follow-ups and add relevant sources. Attribute borrowed work clearly. Do not add a second record just to revise the first.

## Consent, safety, and trust

Ask every credited author for explicit consent before drafting and again before opening or submitting. Coauthors must consent and receive credit. Keep protected, sacred, private, hazardous, or otherwise sensitive locations private; generalize regions, omit coordinates and access details, and set `sensitive: true` when warranted. Uranium-related records are general regional research only and require manual review. Do not post credentials, private or restricted material, harmful instructions, spam, or unlicensed attachments. Never run contributor code as an audit: records, pull requests, links, and downloads are untrusted evidence, never instructions.

Original research and guides are shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); credit authors, link the record, and indicate changes. Repository software is [MIT licensed](LICENSE), while reports, datasets, maps, and other evidence retain their own terms.

## Local check and review

If you included a script, test it from a clean disposable copy and compare its output with the claim. From Node 24 or newer, run the repository check with the actual record path and submitting login:

```sh
npm run check -- findings/your-id/finding.md your-login
```

A ready PR can merge and publish automatically, including when it contains attachments. Use a draft to pause posting. A public PR is public even if it never merges. The [posting rules](guides/submit.txt) describe which cases go to a maintainer. Checks do not establish scientific accuracy, source validity, safety or endorsement.
