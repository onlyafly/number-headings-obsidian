import { App, Plugin, PluginSettingTab, Setting } from 'obsidian'
import { getViewInfo, isViewActive } from './activeViewHelpers'
import { getFrontMatterSettingsOrAlternative, saveSettingsToFrontMatter } from './frontMatter'
import { showNumberingDoneMessage } from './messages'
import { removeHeadingNumbering, updateHeadingNumbering, updateTableOfContents } from './numbering'
import { NumberingStyle } from './numberingTokens'
import { DEFAULT_SETTINGS, NumberHeadingsPluginSettings, isValidNumberingStyleString } from './settingsTypes'

class NumberHeadingsPluginSettingTab extends PluginSettingTab {
  plugin: NumberHeadingsPlugin

  constructor(app: App, plugin: NumberHeadingsPlugin) {
    super(app, plugin)
    this.plugin = plugin
  }

  display(): void {
    const { containerEl } = this

    containerEl.empty()

    containerEl.createEl('h2', { text: 'Number Headings - Settings' })

    containerEl.createEl('div', { text: 'To add numbering to your document, bring up the command window (on Mac, type CMD+P), and then type "Number Headings" to see a list of available commands.' })

    containerEl.createEl('br', {})

    containerEl.createEl('div', { text: 'If the document has front matter defined with the below settings, the project-wide settings defined on this screen will be ignored. You can define front matter like this:' })

    containerEl.createEl('pre', {
      text: `    ---
    alias:
    - Example Alias
    tags:
    - example-tag
    number headings: first-level 1, start-at 2, max 6, A.|I.|1.|a)|aa), auto, contents ^toc
    ---`
    })

    containerEl.createEl('div', {
      text: `
      The 'number headings' front matter key is used to store numbering settings specific to the file. The value to the right of the
      colon is a comma-separated list of settings and a numbering style format.
    `
    })

    const ul = containerEl.createEl('ul', {})

    const li0 = ul.createEl('li', {})
    li0.createEl('b', { text: 'Automatic numbering' })
    li0.createEl('span', { text: ': If \'auto\' appears, the document will be automatically numbered.' })

    const li1 = ul.createEl('li', {})
    li1.createEl('b', { text: 'First level to number' })
    li1.createEl('span', { text: ': If \'first-level 2\' appears, the numbering will start at the second level' })

    const li2 = ul.createEl('li', {})
    li2.createEl('b', { text: 'Start numbering first heading at' })
    li2.createEl('span', { text: ': If \'start-at C\' appears, the numbering of the first level will start at C, instead of A' })

    const li3 = ul.createEl('li', {})
    li3.createEl('b', { text: 'Maximum level to number' })
    li3.createEl('span', { text: ': If \'max 6\' appears, the headings above level 6 will be skipped.' })

    const li4 = ul.createEl('li', {})
    li4.createEl('b', { text: 'Table of contents anchor' })
    li4.createEl('span', { text: ': If \'contents ^toc\' appears, the heading that ends with the anchor ^toc will have a table of contents inserted beneath it.' })

    const li41 = ul.createEl('li', {})
    li41.createEl('b', { text: 'Skip headings anchor' })
    li41.createEl('span', { text: ': If \'skip ^skipped\' appears, the heading that ends with the anchor ^skipped will not be numbered.' })

    const li5 = ul.createEl('li', {})
    li5.createEl('b', { text: 'Numbering style' })
    li5.createEl('span', {
      text: `:
      You can use either the recommended per-level format (pipe-separated), such as 'A.|I.|1.|a)|aa)', or the legacy dot-separated
      format, such as '1.1', 'A.1', '_.1.1', or 'A.I.1.a'. In per-level format, each level token can include its own separator.
      In legacy format, the last token repeats for deeper levels and an optional trailing separator applies globally.`
    })

    const ul3 = li5.createEl('ul', {})
    ul3.createEl('li', {
      text: `      
      For example, 'A.|I.|1.|a)|aa)' means level 1: A., level 2: I., level 3: 1., level 4: a), level 5+: aa) — German legal style.
    `
    })
    ul3.createEl('li', {
      text: `      
      For example, '1.1' means both top level and other headings will be numbered starting from '1'.
    `
    })
    ul3.createEl('li', {
      text: `      
      For example, 'A.1' means top level headings will be numbered starting from 'A'.
    `
    })
    ul3.createEl('li', {
      text: `      
      For example, '_.A.1' means top level headings will NOT be numbered, but the next levels will be numbered with letters and numbers.
    `
    })
    ul3.createEl('li', {
      text: `      
      For example, 'A.I.1.a' means level 1: A, level 2: I (Roman), level 3: 1, level 4+: a (lowercase) — German legal style.
    `
    })
    ul3.createEl('li', {
      text: `      
      For example, '1.1:' means headings will look like '## 2.4: Example Heading'
    `
    })
    ul3.createEl('li', {
      text: `      
      For example, 'A.1-' means headings will look like '## B.5- Example Heading'
    `
    })
    ul3.createEl('li', {
      text: `      
      For example, 'I.A —' means headings will look like '## IV.A — Example Heading' (with Roman numerals)
    `
    })

    const li100 = ul.createEl('li', {})
    li100.createEl('b', { text: 'Numbering off' })
    li100.createEl('span', { text: ': If \'off\' appears, the document will not be numbered.' })

    new Setting(containerEl)
      .setName('Skip top heading level')
      .setDesc('If selected, numbering will not be applied to the top heading level.')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.skipTopLevel)
        .setTooltip('Skip top heading level')
        .onChange(async (value) => {
          this.plugin.settings.skipTopLevel = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('First heading level')
      .setDesc('First heading level to number.')
      .addSlider(slider => slider
        .setLimits(1, 8, 1)
        .setValue(this.plugin.settings.firstLevel)
        .setDynamicTooltip()
        .onChange(async (value) => {
          this.plugin.settings.firstLevel = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Start numbering at')
      .setDesc('Start numbering the first heading level from this value.')
      .addText(text => text
        .setValue(this.plugin.settings.startAt)
        .onChange(async (value) => {
          this.plugin.settings.startAt = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Maximum heading level')
      .setDesc('Maximum heading level to number.')
      .addSlider(slider => slider
        .setLimits(1, 8, 1)
        .setValue(this.plugin.settings.maxLevel)
        .setDynamicTooltip()
        .onChange(async (value) => {
          this.plugin.settings.maxLevel = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Per-level numbering style')
      .setDesc('Defines the style and trailing separator for each heading level, separated by | (pipe). For example: "A.|I.|1.|a)|aa)|(1)" for legal outline or "1.|1." for standard numbering. The closing bracket in styles like (1), (a), and (aa) is part of the style itself, not a second separator. Leave empty to use legacy mode.')
      .addText(text => text
        .setPlaceholder('e.g. A.|I.|1.|a)|aa)|(1)')
        .setValue((() => {
          const { styleLevels, separatorLevels } = this.plugin.settings
          if (!styleLevels || styleLevels.length === 0) return ''
          return styleLevels.map((s, i) => s + (separatorLevels[i] ?? '')).join('|')
        })())
        .onChange(async (value) => {
          const trimmed = value.trim()
          if (trimmed === '') {
            this.plugin.settings.styleLevels = []
            this.plugin.settings.separatorLevels = []
          } else if (trimmed.includes('|')) {
            const levelConfigs = trimmed.split('|').filter(s => s.length > 0)
            const styles: NumberingStyle[] = []
            const seps: string[] = []
            for (const config of levelConfigs) {
              const parenthesizedStyle = config.startsWith('(') && config.endsWith(')') && config.length > 2
              if (parenthesizedStyle && isValidNumberingStyleString(config)) {
                styles.push(config as NumberingStyle)
                seps.push('')
                continue
              }

              const lastChar = config.slice(-1)
              const sep = (lastChar === '.' || lastChar === ')' || lastChar === ':' || lastChar === '-' || lastChar === '—') ? lastChar : ''
              const style = sep ? config.slice(0, -1) : config
              if (isValidNumberingStyleString(style)) {
                styles.push(style as NumberingStyle)
                seps.push(sep)
              }
            }
            if (styles.length >= 1) {
              this.plugin.settings.styleLevels = styles
              this.plugin.settings.separatorLevels = seps
              this.plugin.settings.styleLevel1 = styles[0]
              this.plugin.settings.styleLevelOther = styles[styles.length - 1]
              this.plugin.settings.separator = seps[0] ?? ''
            }
          } else {
            // Legacy dot-separated format fallback (e.g. "A.I.1.a")
            const parts = trimmed.replace(/[.):\-—]+$/, '').split('.').filter(p => isValidNumberingStyleString(p))
            if (parts.length >= 2) {
              this.plugin.settings.styleLevels = parts as NumberingStyle[]
              this.plugin.settings.separatorLevels = []
              this.plugin.settings.styleLevel1 = parts[0] as NumberingStyle
              this.plugin.settings.styleLevelOther = parts[parts.length - 1] as NumberingStyle
            }
          }
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Style for the first heading level (legacy mode)')
      .setDesc('Legacy mode is kept for compatibility: it uses one style for the first heading level and reuses the same style for all deeper levels. This is simpler but less flexible than per-level numbering. Valid values are 1, A, a, aa, I, or the same styles wrapped as (1), (a), (aa).')
      .addText(text => text
        .setValue(this.plugin.settings.styleLevel1)
        .onChange(async (value) => {
          this.plugin.settings.styleLevel1 = value as NumberingStyle
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Style for deeper headings (legacy mode)')
      .setDesc('Legacy mode reuses this style for every deeper heading level. The closing bracket in (1), (a), and (aa) is part of the style, not a separate separator.')
      .addText(text => text
        .setValue(this.plugin.settings.styleLevelOther)
        .onChange(async (value) => {
          this.plugin.settings.styleLevelOther = value as NumberingStyle
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Automatic numbering')
      .setDesc('Turns on automatic numbering of documents.')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.auto)
        .setTooltip('Turn on automatic numbering')
        .onChange(async (value) => {
          this.plugin.settings.auto = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Separator style')
      .setDesc('Defines the separator style between the heading number and the heading text. Valid values are : (colon) or . (dot) or - (dash) or — (emdash) or ) (a right parenthesis). You can also leave it blank for no separator, or have a space before the separator.')
      .addText(text => text
        .setValue(this.plugin.settings.separator)
        .onChange(async (value) => {
          this.plugin.settings.separator = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Table of Contents Anchor')
      .setDesc('Anchor which labels the header where a table of contents should be inserted. The anchor should be added at the end of a header. For example, ^toc.')
      .addText(text => text
        .setValue(this.plugin.settings.contents)
        .onChange(async (value) => {
          this.plugin.settings.contents = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName('Skip Headings Anchor')
      .setDesc('Anchor which labels the headers that should not be numbered. The anchor should be added at the end of a header. For example, ^skipped.')
      .addText(text => text
        .setValue(this.plugin.settings.skipHeadings)
        .onChange(async (value) => {
          this.plugin.settings.skipHeadings = value
          await this.plugin.saveSettings()
        }))
  }
}

export default class NumberHeadingsPlugin extends Plugin {
  settings!: NumberHeadingsPluginSettings

  async onload(): Promise<void> {
    // eslint-disable-next-line no-console
    console.info('Loading Number Headings Plugin, version ' + this.manifest.version)

    await this.loadSettings()

    this.addCommand({
      id: 'number-headings-with-options',
      name: 'Number all headings in document (and show options)',
      checkCallback: (checking: boolean) => {
        if (checking) return isViewActive(this.app)

        const viewInfo = getViewInfo(this.app)
        if (viewInfo) {
          const settings = getFrontMatterSettingsOrAlternative(viewInfo.data, this.settings)
          if (settings.off) return false

          updateHeadingNumbering(viewInfo, settings)
          setTimeout(() => {
            // HACK: This must happen after a timeout so that there is time for the editor transaction to complete
            const postNumberingViewInfo = getViewInfo(this.app)
            updateTableOfContents(postNumberingViewInfo, settings)
          }, 3000)

          showNumberingDoneMessage(this.app, settings)
        }

        return false
      }
    })

    this.addCommand({
      id: 'number-headings',
      name: 'Number all headings in document',
      checkCallback: (checking: boolean) => {
        if (checking) return isViewActive(this.app)

        const viewInfo = getViewInfo(this.app)
        if (viewInfo) {
          const settings = getFrontMatterSettingsOrAlternative(viewInfo.data, this.settings)
          if (settings.off) return false

          updateHeadingNumbering(viewInfo, settings)
          setTimeout(() => {
            // HACK: This must happen after a timeout so that there is time for the editor transaction to complete
            const postNumberingViewInfo = getViewInfo(this.app)
            updateTableOfContents(postNumberingViewInfo, settings)
          }, 3000)

          // NOTE: The line below is intentionally commented out, since this command is the same as
          //       the above command, except for this line
          // showNumberingDoneMessage(this.app, settings, viewInfo)
        }

        return false
      }
    })

    this.addCommand({
      id: 'remove-number-headings',
      name: 'Remove numbering from all headings in document',
      checkCallback: (checking: boolean) => {
        if (checking) return isViewActive(this.app)

        const viewInfo = getViewInfo(this.app)
        removeHeadingNumbering(viewInfo)

        return true
      }
    })

    this.addCommand({
      id: 'save-settings-to-front-matter',
      name: 'Save settings to front matter',
      checkCallback: (checking: boolean) => {
        if (checking) return isViewActive(this.app)

        const viewInfo = getViewInfo(this.app)
        const file = this.app.workspace.getActiveFile()
        if (viewInfo && file) {
          const settings = getFrontMatterSettingsOrAlternative(viewInfo.data, this.settings)
          saveSettingsToFrontMatter(this.app.fileManager, file, settings)
        }

        return false
      }
    })

    this.addSettingTab(new NumberHeadingsPluginSettingTab(this.app, this))

    this.registerInterval(window.setInterval(() => {
      const viewInfo = getViewInfo(this.app)
      if (viewInfo) {
        const settings = getFrontMatterSettingsOrAlternative(viewInfo.data, this.settings)

        if (settings.off) return

        if (settings.auto) {
          updateHeadingNumbering(viewInfo, settings)
          setTimeout(() => {
            // HACK: This must happen after a timeout so that there is time for the editor transaction to complete
            const postNumberingViewInfo = getViewInfo(this.app)
            updateTableOfContents(postNumberingViewInfo, settings)
          }, 3000)
          // eslint-disable-next-line no-console
          console.log('Number Headings Plugin: Automatically numbered document')
        }
      }
    }, 10 * 1000))
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData())
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings)
  }
}
