import { readFileSync } from 'node:fs'
import { parseRecord, validateAddition } from '../lib/records.mjs'
import { readRecords } from '../lib/tree.mjs'

try {
  const [path, login] = process.argv.slice(2)
  const submitted = []
  function check(record, user) {
    const reasons = validateAddition(record, submitted, user)
    if (reasons.length) console.log(record.path + ': manual review — ' + reasons.join('; '))
    submitted.push(record)
  }
  for (const record of readRecords('.', path)) check(record, record.author)
  if (path) {
    if (!login) throw new Error('Include the submitting GitHub login after the path.')
    check(parseRecord(path, readFileSync(path, 'utf8')), login)
  }
  console.log('Valid research records: ' + submitted.length)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
