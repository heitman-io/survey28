export const categories = Object.freeze(['Targets', 'Core', 'Geophysics', 'Geochemistry', 'Imagery', 'Water', 'Energy', 'Recovery', 'Methods', 'Other'])
export const dataCategories = Object.freeze(categories.filter(category => category !== 'Methods'))
export const findingTopicLabels = Object.freeze([...categories, 'Follow-ups'])
export const topicSlug = label => label === 'Follow-ups'
  ? 'followups'
  : label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const followupKinds = ['Audit', 'Replication', 'Correction', 'Extension', 'Withdrawal']
const threadLabels = new Set([...followupKinds, 'Follow-up', 'Withdrawn'].map(label => label.toLowerCase()))
const metadataFields = ['title', 'claim', 'author', 'resource', 'sensitive']
const optionalFields = ['category', 'region', 'kind', 'sources', 'imageCaption', 'figureCaption', 'pythonVersion', 'coauthors']
const allowedFields = new Set([...metadataFields, ...optionalFields])
const reserved = new Set([
  'index', 'about', 'faq', 'data', 'contributors', '404', 'assets', 'pr',
  'social', 'studio', 'identity', 'sharing', 'organization', 'research', 'web',
  'files', 'plates', 'fonts',
  ...findingTopicLabels.map(topicSlug),
  ...dataCategories.map(topicSlug),
])
const slug = /^(?=.{3,80}$)[a-z0-9]+(?:-[a-z0-9]+)*$/
const noControls = /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u
const unsafeText = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u
export const fileLimits = Object.freeze({
  'finding.md': 48 * 1024,
  'followup.md': 48 * 1024,
  'image.webp': 1024 * 1024,
  'figure.webp': 1024 * 1024,
  'measurements.csv': 1024 * 1024,
  'reproduce.py': 64 * 1024,
  'requirements.txt': 4 * 1024,
})
// Either finding.md or followup.md, never both.
export const maxBundleFiles = Object.keys(fileLimits).length - 1

function requireThat(ok, message) {
  if (!ok) throw new Error(message)
}

function sourceURL(value) {
  if (typeof value !== 'string' || !/^https:\/\/[^\s\\]+$/i.test(value) || !URL.canParse(value)) return false
  const url = new URL(value)
  return !url.username && !url.password && !!url.hostname
}

function recordInfo(path) {
  requireThat(typeof path === 'string' && !/[\u0000-\u001f\u007f\\]/.test(path), 'Invalid research path.')
  let match = /^findings\/([a-z0-9-]+)\/finding\.md$/.exec(path)
  if (match) return { parent: null, id: match[1], directory: `findings/${match[1]}` }
  match = /^followups\/([a-z0-9-]+)\/([a-z0-9-]+)\/followup\.md$/.exec(path)
  if (match) return { parent: match[1], id: match[2], directory: `followups/${match[1]}/${match[2]}` }
  throw new Error('Use findings/<id>/finding.md or followups/<parent>/<id>/followup.md.')
}

function decode(bytes, message) {
  requireThat(bytes instanceof Uint8Array, message)
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  catch { throw new Error('Files must contain valid UTF-8 text.') }
}

const validLogin = login => typeof login === 'string' && /^(?=.{1,39}$)[a-z\d]+(?:-[a-z\d]+)*$/i.test(login)
export const authorsOf = record => [record.author, ...(record.coauthors ?? [])]
const credited = (record, login) => authorsOf(record).some(name => name.toLowerCase() === login.toLowerCase())

export function checkCredits(record, login, previous) {
  requireThat(validLogin(login), 'Use the submitting GitHub login.')
  if (!previous) {
    requireThat(record.author.toLowerCase() === login.toLowerCase(), 'The initial author must be the submitting GitHub account.')
    return
  }
  requireThat(!record.parent && record.path === previous.path, 'Corrections must keep the existing finding path.')
  requireThat(credited(previous, login), 'Only a credited author can edit this finding. Submit a follow-up instead.')
  requireThat(record.author === previous.author && JSON.stringify(record.coauthors) === JSON.stringify(previous.coauthors),
    'An in-place correction must preserve the original credits.')
}

export function parseRecord(path, text) {
  const { parent, id } = recordInfo(path)
  requireThat(slug.test(id) && (!parent
    ? !reserved.has(id)
    : slug.test(parent) && !reserved.has(parent)), 'Invalid or reserved research path.')
  requireThat(typeof text === 'string', 'Record content must be text.')
  requireThat(new TextEncoder().encode(text).length <= 48 * 1024, 'Maximum record size is 48 KiB.')
  const parts = /^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(text.replaceAll('\r\n', '\n'))
  requireThat(parts, 'Use JSON between two --- lines, followed by Markdown.')
  let data
  try { data = JSON.parse(parts[1]) } catch { throw new Error('Invalid JSON metadata.') }
  requireThat(data && typeof data === 'object' && !Array.isArray(data), 'Metadata must be a JSON object.')
  const keys = Object.keys(data)
  requireThat(metadataFields.every(key => Object.hasOwn(data, key)) && keys.every(key => allowedFields.has(key)),
    `Required fields: ${metadataFields.join(', ')}. Optional fields: ${optionalFields.join(', ')}.`)
  if (!Object.hasOwn(data, 'category')) data.category = 'Other'
  if (!parent && !Object.hasOwn(data, 'kind')) data.kind = 'Observation'
  for (const [key, min, max] of [['title', 8, 140], ['claim', 20, 400], ['resource', 2, 80], ['region', 2, 100]]) {
    if (key === 'region' && !Object.hasOwn(data, key)) continue
    const value = data[key]
    requireThat(typeof value === 'string' && value.trim() === value && !noControls.test(value)
      && value.length >= min && value.length <= max, `${key}: use ${min}–${max} characters on one line.`)
  }
  requireThat(validLogin(data.author), 'Use a GitHub login without @.')
  if (Object.hasOwn(data, 'coauthors')) {
    requireThat(Array.isArray(data.coauthors) && data.coauthors.length && data.coauthors.every(validLogin),
      'List coauthors as an array of GitHub logins without @.')
    const credits = authorsOf(data)
    requireThat(new Set(credits.map(name => name.toLowerCase())).size === credits.length, 'List each author only once.')
  }
  requireThat(categories.includes(data.category), 'Unknown category.')
  if (parent) {
    requireThat(followupKinds.includes(data.kind), `Choose a follow-up kind: ${followupKinds.join(', ')}.`)
  } else {
    requireThat(typeof data.kind === 'string' && data.kind.length <= 40 && /^\p{L}[\p{L}\p{M}\p{N} -]*$/u.test(data.kind)
      && data.kind.trim() === data.kind && !threadLabels.has(data.kind.toLowerCase()),
      'Use a short finding label, such as Observation, Dataset or Hypothesis, not a follow-up type.')
  }
  requireThat(typeof data.sensitive === 'boolean', 'sensitive must be true or false.')
  if (!parent && !Object.hasOwn(data, 'sources')) data.sources = []
  else requireThat(Array.isArray(data.sources) && data.sources.length >= 1 && data.sources.length <= 12
    && new Set(data.sources).size === data.sources.length && data.sources.every(sourceURL), 'Cite 1–12 distinct HTTPS URLs.')
  for (const key of ['imageCaption', 'figureCaption']) {
    if (!Object.hasOwn(data, key)) continue
    const value = data[key]
    requireThat(typeof value === 'string' && value.trim() === value && value.length >= 1
      && value.length <= 240 && !noControls.test(value), `${key} must be 1–240 characters on one line.`)
  }
  if (Object.hasOwn(data, 'pythonVersion')) {
    requireThat(typeof data.pythonVersion === 'string' && /^3\.(?:\d|[1-9]\d)$/.test(data.pythonVersion),
      'pythonVersion must be a Python 3 version such as 3.12.')
  }
  const body = parts[2].trim()
  const sections = ('\n' + body).split(/\n## +/).slice(1)
  for (const name of ['Evidence', 'Method']) {
    requireThat(sections.some(s => s.startsWith(name + '\n') && s.slice(name.length).trim()), 'Include a nonempty ## ' + name + ' section.')
  }
  return { ...data, body, path, parent, id }
}

function validateText(bytes, limit, label) {
  requireThat(bytes.byteLength <= limit, `${label} must be no larger than ${limit / 1024} KiB.`)
  const text = decode(bytes, `${label} must be UTF-8 text.`)
  requireThat(!unsafeText.test(text), `${label} contains unsafe control characters.`)
  return text
}

function validateCsv(text) {
  requireThat(text.length > 0 && text.charCodeAt(0) !== 0xfeff, 'measurements.csv must be a nonempty UTF-8 CSV.')
  let columns = 0, width = 0, rows = 0
  let field = ''
  let quoted = false
  let afterQuote = false
  function pushField() {
    const value = field.trim()
    requireThat(rows || value, 'measurements.csv requires a header for each column.')
    requireThat(!/^[=+@-]/.test(value) || /^[+-](?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?$/.test(value),
      'Use values, not formulas, in measurements.csv.')
    width++
    field = ''
  }
  function pushRow() {
    pushField()
    if (!rows) columns = width
    requireThat(width === columns, 'measurements.csv must have consistent columns.')
    rows++
    width = 0
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ }
        else { quoted = false; afterQuote = true }
      } else if (char === '\r') {
        requireThat(text[i + 1] === '\n', 'measurements.csv must use LF line endings.')
        field += '\n'; i++
      } else field += char
      continue
    }
    if (afterQuote) {
      if (char === ',') { pushField(); afterQuote = false }
      else if (char === '\n') { pushRow(); afterQuote = false }
      else if (char === '\r') {
        requireThat(text[i + 1] === '\n', 'measurements.csv must use LF line endings.')
        pushRow(); afterQuote = false; i++
      } else requireThat(false, 'Unexpected content after a quoted CSV field.')
      continue
    }
    if (char === '"') {
      requireThat(field.length === 0, 'Quotes must start a CSV field.')
      quoted = true
    } else if (char === ',') pushField()
    else if (char === '\n') pushRow()
    else if (char === '\r') {
      requireThat(text[i + 1] === '\n', 'measurements.csv must use LF line endings.')
      pushRow(); i++
    } else field += char
  }
  requireThat(!quoted, 'Unclosed quoted CSV field.')
  if (width || field.length || afterQuote) pushRow()
  requireThat(rows > 1, 'measurements.csv requires a header and at least one data row.')
}

function validateRequirements(text) {
  let count = 0
  for (const raw of text.split('\n')) {
    const line = raw.endsWith('\r') ? raw.slice(0, -1) : raw
    const value = line.trim()
    if (!value || value.startsWith('#')) continue
    requireThat(/^[A-Za-z0-9][A-Za-z0-9._-]*==[A-Za-z0-9][A-Za-z0-9.!+_-]*$/.test(value),
      'requirements.txt must pin each dependency with == and a version.')
    count++
  }
  requireThat(count > 0, 'requirements.txt must contain at least one pinned dependency.')
}

function validateWebP(name, bytes) {
  const ascii = (offset, length) => String.fromCharCode(...bytes.slice(offset, offset + length))
  requireThat(bytes.byteLength >= 20 && ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP', `${name} must be a WebP image.`)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const riffSize = view.getUint32(4, true)
  requireThat(riffSize + 8 === bytes.byteLength, `${name} has an invalid RIFF length.`)
  let offset = 12
  let hasImage = false
  while (offset < bytes.byteLength) {
    requireThat(offset + 8 <= bytes.byteLength, `${name} has a truncated chunk.`)
    const chunk = ascii(offset, 4)
    const size = view.getUint32(offset + 4, true)
    const end = offset + 8 + size
    requireThat(end <= bytes.byteLength, `${name} has a truncated chunk.`)
    requireThat(['VP8 ', 'VP8L', 'VP8X', 'ALPH'].includes(chunk),
      'Use a still WebP without metadata or animation.')
    const start = offset + 8
    if (chunk === 'VP8X') {
      requireThat(size === 10 && offset === 12 && (bytes[start] & ~0x10) === 0, 'Invalid extended WebP header.')
      for (const pos of [start + 4, start + 7]) {
        requireThat(bytes[pos + 2] === 0 && view.getUint16(pos, true) < 4096, 'Maximum figure size: 4096 × 4096.')
      }
    } else if (chunk === 'VP8 ' || chunk === 'VP8L') {
      requireThat(!hasImage, 'Only one image per file is allowed.')
      const lossless = chunk === 'VP8L'
      requireThat(lossless ? size > 5 && bytes[start] === 0x2f
        : size > 10 && ascii(start + 3, 3) === '\x9d\x01\x2a', 'Invalid WebP frame.')
      const bits = view.getUint32(start + (lossless ? 1 : 6), true)
      const width = (bits & 0x3fff) + Number(lossless)
      const height = ((bits >>> (lossless ? 14 : 16)) & 0x3fff) + Number(lossless)
      requireThat(width && height && width <= 4096 && height <= 4096, 'Maximum figure size: 4096 × 4096.')
      hasImage = true
    }
    offset = end + (size & 1)
  }
  requireThat(offset === bytes.byteLength && hasImage, `${name} must contain a static WebP image.`)
}

function validateAttachment(name, bytes) {
  const limit = fileLimits[name]
  requireThat(limit && bytes.byteLength <= limit, `${name} must be no larger than ${limit / 1024} KiB.`)
  if (name.endsWith('.webp')) validateWebP(name, bytes)
  else if (name === 'measurements.csv') validateCsv(validateText(bytes, limit, name))
  else if (name === 'reproduce.py') requireThat(validateText(bytes, limit, name).trim(), 'reproduce.py cannot be empty.')
  else if (name === 'requirements.txt') validateRequirements(validateText(bytes, limit, name))
}

export function parseBundle(entries) {
  requireThat(Array.isArray(entries) && entries.length >= 1 && entries.length <= maxBundleFiles,
    'Submit one Markdown record and at most five attachments.')
  const markdown = entries.filter(entry => /\/(?:finding|followup)\.md$/.test(entry.path))
  requireThat(markdown.length === 1, 'A bundle must contain exactly one finding.md or followup.md.')
  const recordPath = markdown[0].path
  const { directory } = recordInfo(recordPath)
  const attachments = []
  for (const entry of entries) {
    if (entry === markdown[0]) continue
    requireThat(entry.path.startsWith(directory + '/') && !entry.path.slice(directory.length + 1).includes('/'),
      'All bundle files must be in the research folder.')
    const name = entry.path.slice(directory.length + 1)
    requireThat(Object.hasOwn(fileLimits, name), 'Unexpected attachment name.')
    attachments.push({ name, bytes: entry.bytes })
  }
  requireThat(new Set(attachments.map(file => file.name)).size === attachments.length, 'Duplicate bundle files are not allowed.')
  const record = parseRecord(recordPath, decode(markdown[0].bytes, 'Markdown must be UTF-8 text.'))
  const names = attachments.map(file => file.name).sort()
  for (const type of ['image', 'figure']) {
    requireThat(names.includes(`${type}.webp`) === Object.hasOwn(record, `${type}Caption`),
      `${type}Caption is required exactly when ${type}.webp is present.`)
  }
  const hasScript = names.includes('reproduce.py')
  requireThat(hasScript === Object.hasOwn(record, 'pythonVersion'), 'pythonVersion is required exactly when reproduce.py is present.')
  requireThat(!names.includes('requirements.txt') || hasScript, 'requirements.txt requires reproduce.py.')
  if (hasScript) {
    const sections = ('\n' + record.body).split(/\n## +/).slice(1)
    requireThat(sections.some(s => s.startsWith('Reproduce\n') && s.slice('Reproduce'.length).trim()),
      'Include a nonempty ## Reproduce section when reproduce.py is present.')
  }
  for (const file of attachments) validateAttachment(file.name, file.bytes)
  return { ...record, files: names }
}

const normalized = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

// Review signals, not proof that the material is safe to publish.
export function sensitiveText(text) {
  return /uranium|uraninite|pitchblende|\bu3o8\b|sacred site|protected site|\d{1,3}\.\d{3,}\s*°?\s*[NSEW]\b/i.test(text) ||
    /(?:^|[^\d.])[+-]?\d{1,2}\.\d{3,}\s*[,;]\s*[+-]?\d{1,3}\.\d{3,}\b/.test(text)
}

export function validateAddition(record, existing, login, previous) {
  checkCredits(record, login, previous)
  const parent = existing.find(r => !r.parent && r.id === record.parent)
  requireThat(!record.parent || parent, 'The parent finding does not exist.')
  requireThat(record.kind !== 'Withdrawal' || credited(parent, login), 'Only a credited author can withdraw a finding.')
  const claim = normalized(record.claim)
  const reasons = []
  if (previous || record.kind === 'Correction' || record.kind === 'Withdrawal') reasons.push('Review the requested change')
  if (record.coauthors) reasons.push('Confirm consent from all credited authors')
  for (const other of existing) {
    if (other.path === previous?.path) continue
    requireThat(other.path !== record.path, 'That ID is already used here.')
    if (other.parent !== record.parent) continue
    requireThat(normalized(other.claim) !== claim, 'This claim is already indexed. Cite it and add new evidence.')
    if (normalized(other.title) === normalized(record.title)) reasons.push('Possible duplicate title')
  }
  if (record.sensitive || parent?.sensitive || sensitiveText(JSON.stringify([record, parent]).normalize('NFKC'))) {
    reasons.push('Sensitive resource or location: maintainer review required')
  }
  return reasons
}
