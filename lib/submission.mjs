import { fileLimits, maxBundleFiles, sensitiveText } from './records.mjs'

// Only examine validated text. Never execute submissions, install packages or follow URLs.
export function attachmentHolds(entries) {
  const holds = new Set()
  for (const { path, bytes } of entries) {
    if (path.endsWith('.md') || path.endsWith('.webp')) continue
    const text = new TextDecoder().decode(bytes).normalize('NFKC')
    if (sensitiveText(text)) holds.add('Check potentially sensitive material in the attachments')
    if (path.endsWith('.py') &&
        /\b(?:subprocess\b|ctypes\b|__import__\b|os\s*\.\s*(?:system|popen|environ|getenv)\b|(?:exec|eval)\s*\(|shutil\s*\.\s*rmtree\b)/i.test(text)) {
      holds.add('Check the reproduction script for process execution, destructive operations or access to secrets')
    }
  }
  return [...holds]
}

// Review and preview the same immutable comparison. Never check out the proposed tree.
export async function readSubmission(pr, github) {
  const count = pr.changed_files
  if (!Number.isInteger(count) || count < 1 || count > maxBundleFiles) return null
  const head = pr.head.sha
  const base = pr.base.sha
  const comparison = await github(`/compare/${base}...${head}?per_page=1`)
  if (!comparison || comparison.truncated || comparison.files?.length !== count) return null
  const changes = comparison.files
  const folder = changes[0].filename.split('/').slice(0, -1).join('/')
  const finding = /^findings\/[a-z0-9-]+$/.test(folder)
  if (!finding && !/^followups\/[a-z0-9-]+\/[a-z0-9-]+$/.test(folder)) return null
  const path = `${folder}/${finding ? 'finding' : 'followup'}.md`
  const addition = changes.some(file => file.filename === path && file.status === 'added')
  if (!addition && (!finding || (!pr.merged && comparison.merge_base_commit?.sha !== base))) return null
  const tree = await github(`/git/trees/${head}?recursive=1`)
  if (!tree || tree.truncated) return null
  const nodes = tree.tree.filter(node => node.path.startsWith(folder + '/'))
  if (!nodes.length || nodes.length > maxBundleFiles || !nodes.some(node => node.path === path)) return null
  for (const file of changes) {
    if (!file.filename.startsWith(folder + '/') || !Object.hasOwn(fileLimits, file.filename.slice(folder.length + 1))) return null
    if (addition && file.status !== 'added') return null
    const node = nodes.find(entry => entry.path === file.filename)
    if (file.status === 'removed' && !node) continue
    if (!['added', 'modified'].includes(file.status) || !node || node.sha !== file.sha) return null
  }
  if (addition && nodes.length !== count) return null

  // Authorize corrections from main, never from a byline supplied by the PR.
  let previous
  if (!addition) {
    const old = await github(`/contents/${path}?ref=${base}`)
    if (old?.type !== 'file' || old.encoding !== 'base64' || !old.size || old.size > fileLimits['finding.md']) return null
    previous = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(old.content), c => c.charCodeAt(0)))
    if (!previous) return null
  }
  // A Markdown-only correction still needs the existing script and evidence checked.
  const entries = []
  for (const node of nodes) {
    const name = node.path.slice(folder.length + 1)
    if (!Object.hasOwn(fileLimits, name) || node.type !== 'blob' || node.mode !== '100644' ||
        !Number.isSafeInteger(node.size) || node.size < 1 || node.size > fileLimits[name]) return null
    const blob = await github(`/git/blobs/${node.sha}`)
    if (!blob || blob.encoding !== 'base64' || blob.sha !== node.sha) return null
    const binary = atob(blob.content)
    if (binary.length !== node.size) return null
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i)
    entries.push({ path: node.path, bytes })
  }
  return { entries, previous }
}
