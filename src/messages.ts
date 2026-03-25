import { App, Modal } from 'obsidian'
import { saveSettingsToFrontMatter } from './frontMatter'
import { NumberHeadingsPluginSettings } from './settingsTypes'

export interface NumberingDoneConfig {
  message: string
  preformattedMessage: string
  saveSettingsCallback: (shouldAddAutoFlag: boolean) => void
}

class NumberingDoneModal extends Modal {
  config: NumberingDoneConfig

  constructor(app: App, config: NumberingDoneConfig) {
    super(app)
    this.config = config
  }

  onOpen(): void {
    const { contentEl, titleEl } = this
    titleEl.setText('Number Headings - Successfully Completed')

    contentEl.createEl('div', { text: this.config.message })
    contentEl.createEl('pre', { text: this.config.preformattedMessage })

    contentEl.createEl('div', { text: "Do you want to save these settings in the document's front matter?", cls: 'number-headings-question' })

    const containerForButtons = contentEl.createEl('div', { cls: 'number-headings-button-container' })

    const noButton = containerForButtons.createEl('button', {})
    noButton.setText('No')
    noButton.onClickEvent((ev: MouseEvent) => {
      this.close()
      return ev
    })

    const yesButton = containerForButtons.createEl('button', {})
    yesButton.setText('Yes, save settings in document')
    yesButton.onClickEvent((ev: MouseEvent) => {
      this.config.saveSettingsCallback(false)
      this.close()
      return ev
    })

    const yesAndAutoButton = containerForButtons.createEl('button', {})
    yesAndAutoButton.setText('Yes, save settings in document, and automatically number')
    yesAndAutoButton.onClickEvent((ev: MouseEvent) => {
      this.config.saveSettingsCallback(true)
      this.close()
      return ev
    })
  }

  onClose(): void {
    const { contentEl, titleEl } = this
    contentEl.empty()
    titleEl.empty()
  }
}

export function showNumberingDoneMessage(app: App, settings: NumberHeadingsPluginSettings): void {
  const saveSettingsCallback = (shouldAddAutoFlag: boolean): void => {
    const tweakedSettings = { ...settings }
    if (shouldAddAutoFlag) tweakedSettings.auto = true
    const file = app.workspace.getActiveFile()
    if (file) {
      saveSettingsToFrontMatter(app.fileManager, file, tweakedSettings)
    }
  }
  const config: NumberingDoneConfig = {
    message: `Successfully updated all heading numbers in the document, using the settings below. 
      See settings panel to change how headings are numbered, or use front matter
      (see settings panel).`,
    preformattedMessage: `Skip top heading level: ${settings.skipTopLevel}
First heading level: ${settings.firstLevel}
Start numbering first heading at: ${settings.startAt}
Maximum heading level: ${settings.maxLevel}
${settings.styleLevels && settings.styleLevels.length > 0
  ? `Numbering style (per level): ${settings.styleLevels.join('.')}`
  : `Style for level 1 headings: ${settings.styleLevel1}\nStyle for lower level headings (below level 1): ${settings.styleLevelOther}`}
Separator: ${settings.separator}
Table of Contents Anchor: ${settings.contents}
Skip Headings Anchor: ${settings.skipHeadings}`,
    saveSettingsCallback
  }

  const leaf = app.workspace.activeLeaf
  if (leaf) {
    new NumberingDoneModal(app, config).open()
  }
}
