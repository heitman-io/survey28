import { existsSync, readdirSync, readFileSync, lstatSync } from 'node:fs'
import { join } from 'node:path'
import { parseRecord } from './records.mjs'

export function readRecords(root = '.', skip) {
  const records = []
  for (const dir of ['findings', 'followups']) {
    const base = join(root, dir)
    if (!existsSync(base)) continue
    if (!lstatSync(base).isDirectory()) throw new Error('Expected directory: ' + dir)
    for (const entry of readdirSync(base, { recursive: true, withFileTypes: true })) {
      if (entry.isDirectory()) continue
      const path = [dir, entry.parentPath.slice(base.length + 1), entry.name].filter(Boolean).join('/')
      if (path === skip) continue
      if (!entry.isFile()) throw new Error('Expected regular file: ' + path)
      try { records.push(parseRecord(path, readFileSync(join(root, path), 'utf8'))) }
      catch (err) { throw new Error(path + ': ' + err.message) }
    }
  }
  return records
}
