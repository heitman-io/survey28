export const categories = ['Minerals', 'Water', 'Energy', 'Secondary', 'Methods']
const findingKinds = ['Candidate', 'Reanalysis', 'Null result', 'Method']
const followupKinds = ['Audit', 'Replication', 'Correction', 'Extension', 'Withdrawal']
const fields = ['title', 'claim', 'author', 'category', 'resource', 'region', 'kind', 'sources', 'sensitive']
const reserved = new Set(['index', 'about', 'data', 'contributors', '404', 'assets', 'pr'])
const slug = /^(?=.{3,80}$)[a-z0-9]+(?:-[a-z0-9]+)*$/

function requireThat(ok, message) {
  if (!ok) throw new Error(message)
}

function sourceURL(value) {
  if (typeof value !== 'string' || !/^https:\/\/[^\s\\]+$/i.test(value) || !URL.canParse(value)) return false
  const url = new URL(value)
  return !url.username && !url.password && !!url.hostname
}

export function parseRecord(path, text) {
  const match = /^(?:findings|followups\/([^/]+))\/([^/]+)\.md$/.exec(path)
  const parent = match?.[1] ?? null
  const id = match?.[2]
  requireThat(id && slug.test(id) && !reserved.has(id) && (!parent || slug.test(parent)), 'Invalid or reserved research path.')
  requireThat(new TextEncoder().encode(text).length <= 48 * 1024, 'Maximum record size is 48 KiB.')
  const parts = /^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(text.replaceAll('\r\n', '\n'))
  requireThat(parts, 'Use JSON between two --- lines, followed by Markdown.')
  let data
  try { data = JSON.parse(parts[1]) } catch { throw new Error('Invalid JSON metadata.') }
  requireThat(data && fields.every(key => Object.hasOwn(data, key)) && Object.keys(data).length === fields.length,
    'Expected exactly these keys: ' + fields.join(', '))
  for (const [key, min, max] of [['title', 8, 140], ['claim', 20, 400], ['resource', 2, 80], ['region', 2, 100]]) {
    const value = data[key]
    requireThat(typeof value === 'string' && value.trim() === value && !/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value)
      && value.length >= min && value.length <= max, `${key}: use ${min}–${max} characters on one line.`)
  }
  requireThat(typeof data.author === 'string' && /^(?=.{1,39}$)[a-z\d]+(?:-[a-z\d]+)*$/i.test(data.author), 'Use a GitHub login without @.')
  requireThat(categories.includes(data.category), 'Unknown category.')
  requireThat((parent ? followupKinds : findingKinds).includes(data.kind), 'Wrong kind for this path.')
  requireThat(typeof data.sensitive === 'boolean', 'sensitive must be true or false.')
  requireThat(Array.isArray(data.sources) && data.sources.length >= 1 && data.sources.length <= 12
    && new Set(data.sources).size === data.sources.length && data.sources.every(sourceURL), 'Cite 1–12 distinct HTTPS URLs.')
  const body = parts[2].trim()
  const sections = ('\n' + body).split(/\n## +/).slice(1)
  for (const name of ['Evidence', 'Method', 'Prior work', 'Limitations']) {
    requireThat(sections.some(s => s.startsWith(name + '\n') && s.slice(name.length).trim()), 'Include a nonempty ## ' + name + ' section.')
  }
  return { ...data, body, path, parent, id }
}

const normalized = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

export function validateAddition(record, existing, login) {
  const author = record.author.toLowerCase()
  requireThat(author === login.toLowerCase(), 'The author must be the submitting GitHub account.')
  const parent = existing.find(r => !r.parent && r.id === record.parent)
  requireThat(!record.parent || parent, 'The parent finding does not exist.')
  requireThat(record.kind !== 'Withdrawal' || parent.author.toLowerCase() === author, 'Only the original author can withdraw a finding.')
  const claim = normalized(record.claim)
  const reasons = []
  for (const other of existing) {
    requireThat(other.path !== record.path, 'That ID is already used here.')
    if (other.parent !== record.parent) continue
    requireThat(normalized(other.claim) !== claim, 'This claim is already indexed. Cite it and add new evidence.')
    if (normalized(other.title) === normalized(record.title)) reasons.push('Possible duplicate title')
  }
  if (record.sensitive || parent?.sensitive || /uranium|uraninite|pitchblende|\bu3o8\b|sacred site|protected site|\d{1,3}\.\d{3,}\s*°?\s*[NSEW,]/i.test(JSON.stringify([record, parent]).normalize('NFKC'))) {
    reasons.push('Sensitive resource or location: maintainer review required')
  }
  return reasons
}
