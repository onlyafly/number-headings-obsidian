import { Extension, RangeSetBuilder } from '@codemirror/state'
import { Decoration, DecorationSet, EditorView, PluginValue, ViewPlugin, ViewUpdate } from '@codemirror/view'
import { findNumberingRangeInHeadingLine, findNumberingRangeInRenderedHeading } from './textProcessing'

const NUMBER_CLASS = 'number-headings-number'
const ALL_NUMBERING_STYLES = { alphabet: true, roman: true }

class HeadingNumberDecorationPlugin implements PluginValue {
  decorations: DecorationSet

  constructor(view: EditorView) {
    this.decorations = this.buildDecorations(view)
  }

  update(update: ViewUpdate): void {
    if (update.docChanged || update.viewportChanged) {
      this.decorations = this.buildDecorations(update.view)
    }
  }

  buildDecorations(view: EditorView): DecorationSet {
    const builder = new RangeSetBuilder<Decoration>()

    for (const visibleRange of view.visibleRanges) {
      let line = view.state.doc.lineAt(visibleRange.from)
      while (line.from <= visibleRange.to) {
        const numberRange = findNumberingRangeInHeadingLine(line.text, ALL_NUMBERING_STYLES)
        if (numberRange) {
          builder.add(
            line.from + numberRange.from,
            line.from + numberRange.to,
            Decoration.mark({ class: NUMBER_CLASS })
          )
        }

        if (line.to >= visibleRange.to || line.number >= view.state.doc.lines) break
        line = view.state.doc.line(line.number + 1)
      }
    }

    return builder.finish()
  }
}

export function createHeadingNumberDecorationExtension(): Extension {
  return ViewPlugin.fromClass(HeadingNumberDecorationPlugin, {
    decorations: plugin => plugin.decorations
  })
}

export function decorateRenderedHeadingNumbers(element: HTMLElement): void {
  const headings = element.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6')

  headings.forEach(heading => {
    if (heading.querySelector(`.${NUMBER_CLASS}`)) return

    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
    let textNode = walker.nextNode()
    while (textNode && !(textNode.nodeValue ?? '').trim()) {
      textNode = walker.nextNode()
    }
    if (!textNode?.nodeValue || textNode.nodeType !== Node.TEXT_NODE) return

    const numberRange = findNumberingRangeInRenderedHeading(textNode.nodeValue, ALL_NUMBERING_STYLES)
    if (!numberRange) return

    const numberNode = (textNode as Text).splitText(numberRange.from)
    numberNode.splitText(numberRange.to - numberRange.from)
    const numberElement = document.createElement('span')
    numberElement.className = NUMBER_CLASS
    numberNode.parentNode?.replaceChild(numberElement, numberNode)
    numberElement.appendChild(numberNode)
  })
}
