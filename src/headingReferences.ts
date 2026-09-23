import { App, CachedMetadata, Editor, EditorChange, ReferenceCache, TFile } from 'obsidian'

export type HeadingRename = { oldHeading: string, newHeading: string }

export type ReferenceEdit = {
  start: number
  end: number
  original: string
  replacement: string
  line: number
  col: number
  endLine: number
  endCol: number
}

// Heading links are ambiguous when two headings have the same old name. Do not
// guess which of them an existing link was intended to address.
export function uniqueHeadingRenames(renames: HeadingRename[]): Map<string, string> {
  const result = new Map<string, string>()
  const ambiguous = new Set<string>()
  const finalNames = new Map<string, number>()
  for (const { oldHeading, newHeading } of renames) {
    finalNames.set(newHeading, (finalNames.get(newHeading) ?? 0) + 1)
    if (result.has(oldHeading)) ambiguous.add(oldHeading)
    else result.set(oldHeading, newHeading)
  }
  for (const heading of ambiguous) result.delete(heading)
  for (const [oldHeading, newHeading] of result) {
    if ((finalNames.get(newHeading) ?? 0) > 1) result.delete(oldHeading)
  }
  return result
}

export function referenceEdits(
  cache: CachedMetadata,
  sourcePath: string,
  targetPath: string,
  renames: Map<string, string>,
  resolve: (linkpath: string, sourcePath: string) => string | null
): ReferenceEdit[] {
  const references: ReferenceCache[] = [...(cache.links ?? []), ...(cache.embeds ?? [])]
  const edits: ReferenceEdit[] = []
  for (const reference of references) {
    const hash = reference.link.indexOf('#')
    if (hash < 0 || reference.link.indexOf('#', hash + 1) >= 0) continue

    const linkpath = reference.link.slice(0, hash)
    if ((linkpath ? resolve(linkpath, sourcePath) : sourcePath) !== targetPath) continue

    const oldHeading = reference.link.slice(hash + 1)
    const newHeading = renames.get(oldHeading)
    if (!newHeading || newHeading === oldHeading) continue

    // Cache positions refer to the complete Markdown link, including an alias
    // or embed marker. Replace the destination only, leaving display text alone.
    const original = reference.original
    let replacement: string
    if (original.startsWith('[[', original.startsWith('!') ? 1 : 0)) {
      const linkOffset = original.indexOf(reference.link, original.startsWith('!') ? 3 : 2)
      if (linkOffset < 0) continue
      replacement = original.slice(0, linkOffset) +
        reference.link.slice(0, hash + 1) + newHeading +
        original.slice(linkOffset + reference.link.length)
    } else {
      // MetadataCache decodes Markdown link URLs. Match the complete destination
      // before editing so encoded paths, aliases, and unrelated text are safe.
      const marker = original.lastIndexOf('](')
      const close = original.lastIndexOf(')')
      if (marker < 0 || close < marker + 2) continue
      let start = marker + 2
      let end = close
      const angle = original[start] === '<' && original[end - 1] === '>'
      if (angle) { start++; end-- }
      const rawDestination = original.slice(start, end)
      let decoded: string
      try { decoded = decodeURIComponent(rawDestination) } catch { continue }
      if (decoded !== reference.link) continue
      const rawHash = rawDestination.indexOf('#')
      if (rawHash < 0) continue
      replacement = original.slice(0, start + rawHash + 1) +
        (angle ? newHeading : encodeURIComponent(newHeading)) + original.slice(end)
    }
    const { start, end } = reference.position
    edits.push({
      start: start.offset,
      end: end.offset,
      original,
      replacement,
      line: start.line,
      col: start.col,
      endLine: end.line,
      endCol: end.col
    })
  }
  return edits
}

export function applyReferenceEdits(text: string, edits: ReferenceEdit[]): string {
  let result = text
  for (const edit of [...edits].sort((a, b) => b.start - a.start)) {
    if (result.slice(edit.start, edit.end) !== edit.original) continue
    result = result.slice(0, edit.start) + edit.replacement + result.slice(edit.end)
  }
  return result
}

export function addEditorReferenceChanges(editor: Editor, changes: EditorChange[], edits: ReferenceEdit[]): void {
  for (const edit of edits) {
    const from = { line: edit.line, ch: edit.col }
    const to = { line: edit.endLine, ch: edit.endCol }
    if (editor.getRange(from, to) === edit.original) {
      changes.push({ from, to, text: edit.replacement })
    }
  }
}

export function prepareReferenceUpdates(app: App, file: TFile, renames: HeadingRename[]): {
  localEdits: ReferenceEdit[]
  updateOtherFiles: () => Promise<void>
} {
  const unique = uniqueHeadingRenames(renames)
  const resolve = (linkpath: string, sourcePath: string): string | null =>
    app.metadataCache.getFirstLinkpathDest(linkpath, sourcePath)?.path ?? null
  const localEdits = referenceEdits(app.metadataCache.getFileCache(file) ?? {}, file.path, file.path, unique, resolve)
  const plans: Array<{ file: TFile, edits: ReferenceEdit[] }> = []

  for (const [sourcePath, destinations] of Object.entries(app.metadataCache.resolvedLinks)) {
    if (sourcePath === file.path || !destinations[file.path]) continue
    const source = app.vault.getAbstractFileByPath(sourcePath)
    if (!(source instanceof TFile)) continue
    const cache = app.metadataCache.getFileCache(source)
    if (!cache) continue
    const edits = referenceEdits(cache, sourcePath, file.path, unique, resolve)
    if (edits.length > 0) plans.push({ file: source, edits })
  }

  return {
    localEdits,
    updateOtherFiles: async (): Promise<void> => {
      for (const { file: source, edits } of plans) {
        await app.vault.process(source, text => applyReferenceEdits(text, edits))
      }
    }
  }
}
