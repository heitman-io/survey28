import test from 'node:test'
import assert from 'node:assert/strict'
import { parseBundle, validateAddition } from '../lib/records.mjs'
import { attachmentHolds } from '../lib/submission.mjs'

const finding = {
  author: 'reader', title: 'A second drainage channel', resource: 'Water', sensitive: false,
  claim: 'Two channels appear on the later sheet, but only one appears on the first.'
}
function submission(fields = {}, attachments = {}) {
  const files = {
    'finding.md': `---\n${JSON.stringify({ ...finding, ...fields })}\n---\n## Evidence\nTwo map sheets.\n## Method\nAlign the banks.\n## Reproduce\nCompare the two counts.`,
    ...attachments
  }
  return Object.entries(files).map(([name, text]) => ({path: `findings/river/${name}`, bytes: Buffer.from(text)}))
}

const counts = 'year,channels\n1952,1\n1958,2\n'

test('a new record can publish with static measurements and an unexecuted reproduction script', () => {
  const entries = submission({ pythonVersion: '3.13' }, {
    'measurements.csv': counts, 'reproduce.py': 'from pathlib import Path\nprint(Path("measurements.csv").read_text())',
    'requirements.txt': 'pillow==13.0.0\n'
  })
  const record = parseBundle(entries)
  assert.deepEqual(validateAddition(record, [], 'Reader'), [])
  assert.deepEqual(attachmentHolds(entries), [])
  assert.throws(() => validateAddition(record, [], 'other'), /submitting GitHub/)
  assert.throws(() => parseBundle(submission({}, {'measurements.csv': 'year,channels\n1952,=A1\n'})), /formulas/)
})

test('sensitive evidence and risky scripts cannot silently use the ordinary posting path', () => {
  for (const extra of ['uranium', 'U3O8', '40.12345° N', '40.12345,-110.12345']) {
    const entries = submission({}, { 'measurements.csv': `description\n"${extra}"\n` })
    assert.match(attachmentHolds(entries).join(' '), /sensitive/i)
  }
  const code = submission({ pythonVersion: '3.13' }, { 'reproduce.py': 'import subprocess\n' })
  assert.match(attachmentHolds(code).join(' '), /script/i)
})

test('a repeated title, disputed consent or a correction still needs a person', () => {
  const original = parseBundle(submission())
  const changed = { ...original, claim: 'The second edition also shows an older channel.' }
  assert.ok(validateAddition(changed, [original], 'reader', original).length)
  assert.ok(validateAddition({ ...changed, path: 'findings/banks/finding.md' }, [original], 'reader').length)
  assert.ok(validateAddition({ ...original, coauthors: ['friend'] }, [], 'reader').length)
  assert.ok(validateAddition({ ...original, sensitive: true }, [], 'reader').length)
})
