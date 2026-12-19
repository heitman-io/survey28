import { execFileSync } from 'node:child_process'
import { parseBundle, parseRecord, validateAddition } from '../lib/records.mjs'
import { attachmentHolds, readSubmission } from '../lib/submission.mjs'
import { readRecords } from '../lib/tree.mjs'

const { PR_NUMBER: number, GITHUB_EVENT_NAME, GITHUB_REPOSITORY } = process.env
const dispatch = GITHUB_EVENT_NAME === 'workflow_dispatch' && process.env.GITHUB_REF === 'refs/heads/main'
if ((!dispatch && GITHUB_EVENT_NAME !== 'pull_request_target') || GITHUB_REPOSITORY !== 'survey28-org/survey28' || !/^[1-9]\d*$/.test(number)) {
  throw new Error('Expected a Survey 28 pull request or a manual review from main.')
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

async function review() {
  const pr = api(pull)
  if (pr.state !== 'open') return
  const isPublic = api('').visibility === 'public'
  const manual = reason => feedback(`Manual review required. ${reason}`, isPublic)
  if (held(pr)) return manual('Automatic posting is paused while this PR is a draft, has the hold label or targets a branch other than main.')
  const base = git('rev-parse', 'HEAD')
  const head = pr.head.sha
  if (base !== pr.base.sha) return manual('Main changed. Rerun against the latest revision.')
  const submission = await readSubmission(pr, api)
  if (!submission) return manual('Update your branch from main and submit one new record or a correction to one existing finding.')
  const existing = readRecords()
  let record, reasons
  try {
    record = parseBundle(submission.entries)
    const previous = submission.previous && parseRecord(record.path, submission.previous)
    reasons = validateAddition(record, existing, pr.user.login, previous)
  } catch (error) {
    feedback('Validation failed: ' + error.message, isPublic)
    process.exitCode = 1
    return
  }
  reasons.push(...attachmentHolds(submission.entries))
  if (!isPublic) reasons.push('Automatic merging is off while private')
  if (reasons.length) return manual(reasons.join('; ') + '.')
  if (!['OWNER', 'MEMBER', 'COLLABORATOR'].includes(pr.author_association)) {
    const created = Date.parse(api(`/users/${pr.user.login}`).created_at)
    if (!Number.isFinite(created) || Date.now() - created < 7 * 86400000) {
      return manual('GitHub accounts less than seven days old need a maintainer to merge.')
    }
  }
  const recent = new Set(git('log', '--first-parent', '--since=24 hours ago', '--diff-filter=A', '--format=', '--name-only', '--', 'findings', 'followups').split('\n'))
  if (existing.filter(r => recent.has(r.path) && r.author.toLowerCase() === record.author.toLowerCase()).length >= 5) {
    return manual('Five additions by this account in the past 24 hours.')
  }

  const latest = api(pull)
  if (held(latest) || latest.head.sha !== head || latest.base.sha !== base ||
      api('/git/ref/heads/main').object.sha !== base || api('').visibility !== 'public') {
    return manual('Review state changed. Rerun against the latest revision.')
  }
  const result = api(`${pull}/merge`, 'PUT', { sha: head, merge_method: 'squash', commit_title: `Add ${record.path} (#${number})` })
  if (!result.merged) return manual('GitHub declined the merge.')
  // Pushes made with GITHUB_TOKEN do not start push workflows.
  api('/actions/workflows/publish.yml/dispatches', 'POST', { ref: 'main' })
  const path = record.parent ? `${record.parent}#followup-${record.id}` : record.id
  feedback(`Automatic checks passed. Merged at ${result.sha}. [View on Survey 28](https://survey28.org/${path}) once deployment finishes. These checks do not verify the science.`, false)
}

await review()
