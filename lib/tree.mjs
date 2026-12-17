import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileLimits, parseBundle } from './records.mjs'

function directory(path) {
  if (!lstatSync(path).isDirectory()) throw new Error('Expected a research directory: ' + path)
  return readdirSync(path).sort()
}

function readBundle(root, folder) {
  const names = directory(join(root, folder))
  const entries = names.map(name => {
    const path = `${folder}/${name}`
    const file = join(root, path)
    const stat = lstatSync(file)
    if (!stat.isFile() || stat.mode & 0o111 || !Object.hasOwn(fileLimits, name)) {
      throw new Error('Expected a permitted, regular, non-executable file: ' + path)
    }
    if (stat.size > fileLimits[name]) throw new Error(`${path} exceeds ${fileLimits[name] / 1024} KiB.`)
    return { path, bytes: readFileSync(file) }
  })
  try { return parseBundle(entries) }
  catch (error) { throw new Error(folder + ': ' + error.message) }
}

export function readRecords(root = '.') {
  const records = []
  // Parents must precede their replies during validation and publication.
  for (const kind of ['findings', 'followups']) {
    const base = join(root, kind)
    if (!existsSync(base)) continue
    for (const id of directory(base)) {
      if (kind === 'findings') records.push(readBundle(root, `findings/${id}`))
      else for (const reply of directory(join(base, id))) {
        records.push(readBundle(root, `followups/${id}/${reply}`))
      }
    }
  }
  return records
}
