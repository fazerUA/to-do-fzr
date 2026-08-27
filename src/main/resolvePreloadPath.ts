import { existsSync } from 'fs'
import { join } from 'path'

export function resolvePreloadPath(baseDir: string): string {
  const candidates = ['index.js', 'index.mjs', 'index.cjs'].map((fileName) =>
    join(baseDir, fileName)
  )

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate
    }
  }

  return candidates[0]
}
