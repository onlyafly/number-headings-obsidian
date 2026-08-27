import { App, CachedMetadata, Editor, MarkdownView } from 'obsidian'
import { getFrontMatterSettingsOrAlternative } from './frontMatter'
import { isPathInExcludedFolder, NumberHeadingsPluginSettings } from './settingsTypes'

function getActiveView(app: App): MarkdownView | undefined {
  const activeView = app.workspace.getActiveViewOfType(MarkdownView)
  return activeView ?? undefined
}

export function isViewActive(app: App): boolean {
  const activeView = getActiveView(app)
  if (activeView && activeView.file) return true
  return false
}

function getViewMetadata(app: App): CachedMetadata | undefined {
  const activeView = getActiveView(app)
  if (activeView && activeView.file) {
    const data = app.metadataCache.getFileCache(activeView.file) || {}
    return data
  }
  return undefined
}

export interface ViewInfo {
  activeView: MarkdownView
  data: CachedMetadata
  editor: Editor
}

export function getViewInfo(app: App): ViewInfo | undefined {
  const activeView = getActiveView(app)
  const data = getViewMetadata(app)
  const editor = activeView ? activeView.editor : undefined

  if (activeView && data && editor) {
    return {
      activeView, data, editor
    }
  }

  return undefined
}

/**
 * Resolves the settings that apply to the active view, combining the plugin
 * settings with any per-file front matter overrides. Files inside an excluded
 * folder are treated as if they had 'number headings: off' in front matter.
 */
export function getEffectiveSettings (
  viewInfo: ViewInfo,
  pluginSettings: NumberHeadingsPluginSettings
): NumberHeadingsPluginSettings {
  const settings = getFrontMatterSettingsOrAlternative(viewInfo.data, pluginSettings)
  const path = viewInfo.activeView.file?.path

  if (path !== undefined && isPathInExcludedFolder(path, pluginSettings.excludedFolders)) {
    return { ...settings, off: true, auto: false }
  }

  return settings
}
