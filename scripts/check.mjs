import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { parseRecord, validateAddition } from '../lib/records.mjs'
import { readRecords } from '../lib/tree.mjs'

function committedRecord(path) {
  if (!existsSync('.git')) return
  const head = spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD'])
  if (head.status === 1) return // New repository with no commits.
  if (head.status !== 0) throw new Error('Cannot resolve the current Git revision.')
  if (!execFileSync('git', ['ls-tree', 'HEAD', '--', path]).length) return
  return parseRecord(path, execFileSync('git', ['show', `HEAD:${path}`], { encoding: 'utf8' }))
}

try {
  const [path, login] = process.argv.slice(2)
  if (path && !login) throw new Error('Include the submitting GitHub login after the path.')
  const records = readRecords()
  if (path && !records.some(r => r.path === path)) throw new Error('No matching record: ' + path)
  const submitted = []
  for (const record of records) {
    const checking = record.path === path
    const previous = checking && !record.parent ? committedRecord(path) : undefined
    const reasons = validateAddition(record, submitted, checking ? login : record.author, previous)
    if (reasons.length) console.log(record.path + ': manual review — ' + reasons.join('; '))
    submitted.push(record)
  }
  console.log('Valid research records: ' + submitted.length)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
