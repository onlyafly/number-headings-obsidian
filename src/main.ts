import { App, Plugin, PluginSettingTab, Setting } from 'obsidian'
import { getViewInfo, isViewActive } from './activeViewHelpers'
import { getFrontMatterSettingsOrAlternative, saveSettingsToFrontMatter } from './frontMatter'
import { showNumberingDoneMessage } from './messages'
import { removeHeadingNumbering, updateHeadingNumbering, updateTableOfContents } from './numbering'
import { NumberingStyle } from './numberingTokens'
import { DEFAULT_SETTINGS, NumberHeadingsPluginSettings } from './settingsTypes'

class NumberHeadingsPluginSettingTab extends PluginSettingTab {
  plugin: NumberHeadingsPlugin

  constructor(app: App, plugin: NumberHeadingsPlugin) {
    super(app, plugin)
    this.plugin = plugin
  }

  display(): void {
    const { containerEl } = this

    containerEl.empty()

    const userLangSetting = this.plugin.settings.language ?? 'auto'
    const lang = userLangSetting === 'auto' ? ((navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en') : userLangSetting
    const tr = (en: string, zh: string) => (lang === 'zh-CN' ? zh : en)

    containerEl.createEl('h2', { text: tr('Number Headings - Settings', '标题编号 - 设置') })

    new Setting(containerEl)
      .setName(tr('Language', '语言'))
      .setDesc(tr('Choose plugin language; Auto uses system language.', '选择插件语言；自动根据系统语言。'))
      .addDropdown(drop => drop
        .addOption('auto', tr('Auto', '自动'))
        .addOption('en', 'English')
        .addOption('zh-CN', '简体中文')
        .setValue(this.plugin.settings.language ?? 'auto')
        .onChange(async (value) => {
          this.plugin.settings.language = value as any
          await this.plugin.saveSettings()
          this.display()
        }))

    containerEl.createEl('div', { text: tr('To add numbering to your document, bring up the command window (on Mac, type CMD+P), and then type "Number Headings" to see a list of available commands.', '要为文档添加编号，打开命令面板（Mac 按 CMD+P），输入 “Number Headings” 查看可用命令。') })

    containerEl.createEl('br', {})

    containerEl.createEl('div', { text: tr('If the document has front matter defined with the below settings, the project-wide settings defined on this screen will be ignored. You can define front matter like this:', '如果文档在 Front Matter 中定义了下列设置，本页的全局设置将被忽略。你可以这样写：') })

    containerEl.createEl('pre', {
      text: `    ---
    alias:
    - Example Alias
    tags:
    - example-tag
    number headings: first-level 1, start-at 2, max 6, 一、1.1, auto, contents ^toc
    ---`
    })

    containerEl.createEl('div', {
      text: tr(
        "The 'number headings' front matter key is used to store numbering settings specific to the file. There are four possible options in the value to the right of the colon, separated by commas.",
        "通过 front matter 的 'number headings' 键来为单个文件保存编号设置。冒号右侧的值有四类选项，用逗号分隔。"
      )
    })

    const ul = containerEl.createEl('ul', {})

    const li0 = ul.createEl('li', {})
    li0.createEl('b', { text: tr('Automatic numbering', '自动编号') })
    li0.createEl('span', { text: tr(': If \'auto\' appears, the document will be automatically numbered.', '：出现 \'auto\' 时，文档会自动编号。') })

    const li1 = ul.createEl('li', {})
    li1.createEl('b', { text: tr('First level to number', '开始编号的级别') })
    li1.createEl('span', { text: tr(': If \'first-level 2\' appears, the numbering will start at the second level', '：出现 \'first-level 2\' 时，将从二级标题开始编号。') })

    const li2 = ul.createEl('li', {})
    li2.createEl('b', { text: tr('Start numbering first heading at', '标题开始计数值') })
    li2.createEl('span', { text: tr(': If \'start-at C\' appears, the numbering of the first level will start at C, instead of A', '：出现 \'start-at 三\' 时，这个标题就会从 三 开始编号，而非 一。') })

    const li3 = ul.createEl('li', {})
    li3.createEl('b', { text: tr('Maximum level to number', '最大编号级别') })
    li3.createEl('span', { text: tr(': If \'max 6\' appears, the headings above level 6 will be skipped.', '：出现 \'max 6\' 时，超过 6 级的标题将被跳过。') })

    const li4 = ul.createEl('li', {})
    li4.createEl('b', { text: tr('Table of contents anchor', '目录锚点') })
    li4.createEl('span', { text: tr(': If \'contents ^toc\' appears, the heading that ends with the anchor ^toc will have a table of contents inserted beneath it.', '：出现 \'contents ^toc\' 时，以 ^toc 结尾的标题下方会插入目录。') })

    const li41 = ul.createEl('li', {})
    li41.createEl('b', { text: tr('Skip headings anchor', '跳过编号的锚点') })
    li41.createEl('span', { text: tr(': If \'skip ^skipped\' appears, the heading that ends with the anchor ^skipped will not be numbered.', '：出现 \'skip ^skipped\' 时，以 ^skipped 结尾的标题不会编号。') })

    const li5 = ul.createEl('li', {})
    li5.createEl('b', { text: tr('Numbering style', '编号样式') })
    li5.createEl('span', {
      text: tr(`:
          A style text like '1.1', 'A.1', or '_.1.1' tells the plugin how to format the headings.
          If a style string ends with '.' (a dot), ':' (a colon), '-' (a dash), '—' (an emdash), or ')' (a right parenthesis), the heading numbers will be separated from the heading title
          with that symbol.`,
        `：
          类似 '1.1'、'A.1' 或 '_.1.1' 的样式字符串用于定义编号格式。
          若样式以 '.'（点）、':'（冒号）、'-'（短横）、'—'（长横）、')'（右括号）结尾，则编号与标题将用该符号分隔。`)
    })

    const ul3 = li5.createEl('ul', {})
    ul3.createEl('li', {
      text: tr(`      
          For example, '1.1' means both top level and other headings will be numbered starting from '1'.
        `, `      
          例如，'1.1' 表示顶层及其他级别都从 '1' 开始编号。
        `) })
    ul3.createEl('li', {
      text: tr(`      
          For example, 'A.1' means top level headings will be numbered starting from 'A'.
        `, `      
          例如，'A.1' 表示一级标题从 'A' 开始编号。
        `) })
    ul3.createEl('li', {
      text: tr(`      
          For example, '_.A.1' means top level headings will NOT be numbered, but the next levels will be numbered with letters and numbers.
        `, `      
          例如，'_.A.1' 表示顶层不编号，后续级别用字母与数字编号。
        `) })
    ul3.createEl('li', {
      text: tr(`      
          For example, '1.1:' means headings will look like '## 2.4: Example Heading'
        `, `      
          例如，'1.1:' 表示标题会像 '## 2.4: 示例标题' 这样显示。
        `) })
    ul3.createEl('li', {
      text: tr(`      
          For example, 'A.1-' means headings will look like '## B.5- Example Heading'
        `, `      
          例如，'A.1-' 表示标题会像 '## B.5- 示例标题' 这样显示。
        `) })
    ul3.createEl('li', {
      text: tr(`      
          For example, 'I.A —' means headings will look like '## IV.A — Example Heading' (with Roman numerals)
        `, `      
          例如，'I.A —' 表示使用罗马数字，标题会像 '## IV.A — 示例标题'。
        `) })
    ul3.createEl('li', {
      text: tr(`      
          For example, '一.1' means top level headings will be numbered starting from '一' (Chinese numerals).
        `, `      
          例如，'一.1' 表示一级标题从中文数字 '一' 开始编号。
        `) })

    const li100 = ul.createEl('li', {})
    li100.createEl('b', { text: tr('Numbering off', '关闭编号') })
    li100.createEl('span', { text: tr(': If \'off\' appears, the document will not be numbered.', '：出现 \'off\' 时，文档将不进行编号。') })

    new Setting(containerEl)
      .setName(tr('Skip top heading level', '跳过最顶层标题'))
      .setDesc(tr('If selected, numbering will not be applied to the top heading level.', '启用后，不为最顶层标题编号。'))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.skipTopLevel)
        .setTooltip(tr('Skip top heading level', '跳过最顶层标题'))
        .onChange(async (value) => {
          this.plugin.settings.skipTopLevel = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName(tr('First heading level', '开始编号的最小标题级别'))
      .setDesc(tr('First heading level to number.', '开始编号的标题级别。'))
      .addSlider(slider => slider
        .setLimits(1, 6, 1)
        .setValue(this.plugin.settings.firstLevel)
        .setDynamicTooltip()
        .onChange(async (value) => {
          this.plugin.settings.firstLevel = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName(tr('Start numbering at', '起始编号值'))
      .setDesc(tr('Start numbering the first heading level from this value.', '一级标题的起始编号值。'))
      .addText(text => text
        .setValue(this.plugin.settings.startAt)
        .onChange(async (value) => {
          this.plugin.settings.startAt = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName(tr('Maximum heading level', '最大编号级别'))
      .setDesc(tr('Maximum heading level to number.', '最大进行编号的标题级别。'))
      .addSlider(slider => slider
        .setLimits(1, 6, 1)
        .setValue(this.plugin.settings.maxLevel)
        .setDynamicTooltip()
        .onChange(async (value) => {
          this.plugin.settings.maxLevel = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName(tr('Automatic numbering', '自动编号'))
      .setDesc(tr('Turns on automatic numbering of documents.', '打开文档自动编号。'))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.auto)
        .setTooltip(tr('Turn on automatic numbering', '开启自动编号'))
        .onChange(async (value) => {
          this.plugin.settings.auto = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName(tr('Separator style', '分隔符样式'))
      .setDesc(tr('Defines the separator style between the heading number and the heading text. Valid values are : (colon) or . (dot) or - (dash) or — (emdash) or ) (a right parenthesis). You can also leave it blank for no separator, or have a space before the separator.', '定义标题编号与标题文本之间的分隔符。支持 : . - — )，也可留空或在分隔符前加空格。'))
      .addText(text => text
        .setValue(this.plugin.settings.separator)
        .onChange(async (value) => {
          this.plugin.settings.separator = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName(tr('Table of Contents Anchor', '目录锚点'))
      .setDesc(tr('Anchor which labels the header where a table of contents should be inserted. The anchor should be added at the end of a header. For example, ^toc.', '为应插入目录的标题添加锚点。锚点应在标题末尾，例如 ^toc。'))
      .addText(text => text
        .setValue(this.plugin.settings.contents)
        .onChange(async (value) => {
          this.plugin.settings.contents = value
          await this.plugin.saveSettings()
        }))

    new Setting(containerEl)
      .setName(tr('Skip Headings Anchor', '跳过编号的锚点'))
      .setDesc(tr('Anchor which labels the headers that should not be numbered. The anchor should be added at the end of a header. For example, ^skipped.', '为不编号的标题添加锚点。锚点应在标题末尾，例如 ^skipped。'))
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
