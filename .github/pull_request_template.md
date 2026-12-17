## Record

- Record path: `findings/<id>/finding.md` or `followups/<parent>/<id>/followup.md`
- Purpose: new finding / in-place correction / audit / replication / correction / extension / withdrawal
- Submitting GitHub login:
- Record author and coauthors:
- Parent finding (for a follow-up):
- What did you find, and what changed?

Read [`guides/submit.txt`](../guides/submit.txt) for the complete technical contract and its minimal example.

## Checklist

Check only what applies.

### Record and credits

- [ ] This PR contains exactly one record and only permitted files beside it.
- [ ] The path and purpose are correct: new findings are new folders; follow-ups use a required follow-up kind; my in-place correction preserves the existing ID and credited authors.
- [ ] Follow-ups preserve the parent’s source credit. Any correction or withdrawal is proposed through the appropriate path and by a credited author where required.
- [ ] Every credited author saw the complete diff, evidence, sources, outputs, limitations, licences, and attachments, and gave explicit consent before this PR.

### Evidence and safety

- [ ] Frontmatter follows the current contract; the claim is a plain summary, and the record has nonempty `## Evidence`, `## Method`, and `## Prior work` sections.
- [ ] I stated relevant measurements, uncertainty, limitations, and what the evidence cannot establish. Predictive or performance claims use the stricter evaluation described in the submission guide; I did not imply one where none was run.
- [ ] Scripts and attachments are optional and, if supplied, follow the size, format, caption, permission, provenance, and review rules in the submission guide. Script metadata and `## Reproduce` are present when a script is included.
- [ ] I removed sensitive locations, private or restricted material, credentials, harmful instructions, and unsafe metadata; `sensitive: true` is set when warranted.

### Local review

- [ ] I ran `npm run check -- <path> <github-login>` from Node 24+ and reviewed the result.
- [ ] I understand that structural checks and publication are not scientific verification, and that source terms and limitations remain visible.

<!-- A public pull request is public even if it never merges. -->
