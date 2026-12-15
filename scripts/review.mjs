import { execFileSync } from 'node:child_process'
import { parseRecord, validateAddition } from '../lib/records.mjs'
import { readRecords } from '../lib/tree.mjs'

const { PR_NUMBER: number, GITHUB_EVENT_NAME, GITHUB_REPOSITORY } = process.env
if (GITHUB_EVENT_NAME !== 'pull_request_target' || GITHUB_REPOSITORY !== 'survey28-org/survey28' || !/^[1-9]\d*$/.test(number)) {
  throw new Error('Expected a Survey 28 pull_request_target event.')
}
const marker = '<!-- survey28-review -->'
const pull = `/pulls/${number}`
const comments = `/issues/${number}/comments`
const run = (program, args, input) => execFileSync(program, args, { encoding: 'utf8', input, maxBuffer: 32 * 1024 * 1024 })
const git = (...args) => run('git', args).trim()
function api(path, method = 'GET', body) {
  const args = ['api', '--method', method, `/repos/${GITHUB_REPOSITORY}${path}`]
  if (body) args.push('--input', '-')
  const response = run('gh', args, JSON.stringify(body))
  return response && JSON.parse(response)
}

function feedback(message, isPublic) {
  const preview = isPublic ? `\n\n[Preview submission](https://survey28.org/pr/${number})` : ''
  const body = `${marker}\n**Survey 28** · ${message}${preview}`
  for (let page = 1; page <= 5; page++) {
    const batch = api(`${comments}?per_page=100&page=${page}`)
    const old = batch.find(c => c.user.login === 'github-actions[bot]' && c.body.startsWith(marker))
    if (old) return api(`/issues/comments/${old.id}`, 'PATCH', { body })
    if (batch.length < 100) return api(comments, 'POST', { body })
  }
  throw new Error('Too many comments to identify the review safely.')
}

function held(pr) {
  return pr.state !== 'open' || pr.draft || pr.base.ref !== 'main' || pr.labels.some(l => l.name.toLowerCase() === 'hold')
}

function review() {
  const pr = api(pull)
  if (pr.state !== 'open') return
  const isPublic = api('').visibility === 'public'
  const manual = reason => feedback('Manual review required. ' + reason, isPublic)
  if (held(pr)) return manual('The PR is on hold, a draft, or not targeting main.')
  const base = git('rev-parse', 'HEAD')
  const head = pr.head.sha
  if (base !== pr.base.sha) return manual('Main changed. Rerun against the latest revision.')
  if (pr.changed_files !== 1) return manual('Only a single new research file is eligible.')

  // Compare immutable revisions, not a mutable PR file list. Reject symlinks,
  // executable files and large blobs before loading the proposed text.
  const { files } = api(`/compare/${base}...${head}?per_page=1`)
  const [file] = files
  if (files.length !== 1 || file.status !== 'added' || !/^(findings|followups)\/.+\.md$/.test(file.filename)) {
    return manual('Add one finding or follow-up without changing existing files.')
  }
  const tree = api(`/git/trees/${head}?recursive=1`)
  const entry = tree.tree.find(e => e.path === file.filename)
  if (tree.truncated || entry?.mode !== '100644' || entry.sha !== file.sha || entry.size > 49152) {
    return manual('Expected a regular Markdown file no larger than 48 KiB in a fully readable tree.')
  }
  const blob = api(`/git/blobs/${entry.sha}`)
  const existing = readRecords()
  let record, reasons
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(blob.content, 'base64'))
    record = parseRecord(file.filename, text)
    reasons = validateAddition(record, existing, pr.user.login)
  } catch (error) {
    feedback('Validation failed: ' + error.message, isPublic)
    process.exitCode = 1
    return
  }
  if (!isPublic) reasons.push('Automatic publication is off while private.')
  if (reasons.length) return manual(reasons.join('; '))
  const recent = new Set(git('log', '--first-parent', '--since=24 hours ago', '--diff-filter=A', '--format=', '--name-only', '--', 'findings', 'followups').split('\n'))
  if (existing.filter(r => recent.has(r.path) && r.author.toLowerCase() === record.author.toLowerCase()).length >= 5) {
    return manual('Five additions by this account in the past 24 hours.')
  }

  const latest = api(pull)
  if (held(latest) || latest.head.sha !== head || api('/git/ref/heads/main').object.sha !== base || api('').visibility !== 'public') {
    return manual('Review state changed. Rerun against the latest revision.')
  }
  const result = api(`${pull}/merge`, 'PUT', { sha: head, merge_method: 'squash', commit_title: `Add ${record.path} (#${number})` })
  if (!result.merged) return manual('GitHub declined the merge.')
  // Pushes made with GITHUB_TOKEN do not start push workflows.
  api('/actions/workflows/publish.yml/dispatches', 'POST', { ref: 'main' })
  feedback(`Merged at ${result.sha}. Publication is not scientific verification.`, true)
}

review()
