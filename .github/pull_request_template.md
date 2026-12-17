## Record

- Record path: `findings/<id>/finding.md` or `followups/<parent>/<id>/followup.md`
- Purpose: new finding / in-place correction / audit / replication / correction / extension / withdrawal
- Kind: `Candidate` / `Reanalysis` / `Null result` / `Method` / `Audit` / `Replication` / `Correction` / `Extension` / `Withdrawal`
- Category: `Targets` / `Core` / `Geophysics` / `Geochemistry` / `Imagery` / `Methods` / `Other`
- Submitting GitHub login:
- Record `author`:
- Record `coauthors` (if any):
- Parent finding (for a follow-up):
- Summary of the evidence and change:

## Checklist

Check only the boxes that apply.

### Path, credits and purpose

- [ ] This PR contains exactly one record and only permitted files in its record folder.
- [ ] **New finding:** this adds a new `findings/<id>/` folder, uses a finding kind, and includes `finding.md` and `reproduce.py`.
- [ ] **Follow-up:** this adds `followups/<parent>/<id>/followup.md`, uses a follow-up kind, and preserves the parent record. A script is included only when useful; text-only follow-ups omit `pythonVersion` and `## Reproduce`.
- [ ] **In-place correction:** this edits the existing finding folder and preserves its ID, original `author` and `coauthors`; it does not create a new finding or replace the record's history. The submitter is a credited author.
- [ ] **Correction to someone else's work or new evidence:** this is a follow-up, not an in-place edit or duplicate finding.
- [ ] **Withdrawal:** this is a `Withdrawal` follow-up, and the submitter is credited on the parent finding.
- [ ] I showed every credited author the complete diff, sources, outputs, attachments, licences and limitations, and obtained explicit consent before opening or submitting this PR.

### Record content

- [ ] Frontmatter has only the schema fields, with 1–12 distinct HTTPS `sources`, a Boolean `sensitive`, and valid category and kind for this path.
- [ ] The record has nonempty `## Evidence`, `## Method`, `## Prior work` and `## Limitations` sections and states units, denominators, missing or censored values, uncertainty and what the evidence cannot establish.
- [ ] **If this is a model or performance claim:** features are frozen to a named release and as-of date; later drilling or other outcomes are labels only; whole holes/projects/campaigns/scenes are held out as appropriate; and a simple baseline is compared on the same eligible data and target budget with false positives, practical effort, uncertainty and mistakes reported.
- [ ] **If this is not a model or performance claim:** I documented the measurements and comparison relevant to the question; I did not treat an untested target as a failure or imply a prediction benchmark.
- [ ] Every finding includes a readable `reproduce.py`, matching `pythonVersion` and a nonempty `## Reproduce`; a follow-up script, if present, has the same matching fields.
- [ ] Attachments are permitted and redistributable, contain no credentials or sensitive metadata, and have matching image captions when applicable.
- [ ] I removed precise sensitive locations, access routes, private or restricted data and harmful instructions; `sensitive: true` is set when warranted.

### Local submission

- [ ] I ran `npm run check -- <path> <github-login>` from Node 24+ and reviewed the result.
- [ ] I understand that structural checks and publication are not scientific verification, and that source terms and limitations remain visible.

<!-- A public pull request is public even if it never merges. -->
