# Number Headings Plugin for Obsidian

Add numbering to headings in an outline style. Examples include `1.1.2`, `A.I.1`, or `A.|I.|1.|a)|aa)|(1)|(a)|(aa)` depending on your preferred format.

## How to install

There are two ways to get the plugin:

1. Install the latest release from Obsidian directly. Go to Settings -> Community Plugins -> Browse.
2. Unzip the most recent release into your `<vault>/.obsidian/plugins/` folder. You can find the latest release at <https://github.com/onlyafly/number-headings-obsidian/releases/latest>.

After you have installed the plugin, make sure that the switch for "Number Headings" is turned on.

## How to use the plugin

To use this plugin:

1. Open the command palette (type `CMD + P` on Mac or its equivalent on other platforms).
2. Start typing the name of one of the actions. See below:

| Action                                             | Hotkey          |
| -------------------------------------------------- | --------------- |
| Number all headings in document (and show options) | None by default |
| Number all headings in document                    | None by default |
| Remove numbering from all headings in document     | None by default |
| Save settings to front matter                      | None by default |

You can also assign the commands to hotkeys for easy usage.

## Global settings

Open **Settings → Number Headings** to configure the plugin for all documents.

| Setting | Description |
| --- | --- |
| **Per-level numbering style** | Style and separator for each heading level, pipe-separated (e.g. `A.\|I.\|1.\|a)\|aa)`). Recommended — when set, this overrides all three legacy style/separator fields below. |
| **First heading level** | Heading level at which numbering starts (1–8). |
| **Maximum heading level** | Deepest heading level that is numbered (1–8). |
| **Start numbering at** | Initial value for the top-level counter (e.g. `1`, `A`, `i`). |
| **Skip top heading level** | When enabled, level 1 headings are not numbered. |
| **Automatic numbering** | When enabled, headings are re-numbered automatically on every document change. |
| **Table of Contents Anchor** | Block-ID of the heading under which a table of contents should be inserted (e.g. `^toc`). |
| **Skip Headings Anchor** | Block-ID of headings that should not be numbered (e.g. `^skipped`). |

**Legacy settings** (only used when *Per-level numbering style* is empty):

| Setting | Description |
| --- | --- |
| **Style for the first heading level** | Compatibility mode: the first heading level uses this style, and the same style is reused for every deeper heading level. This is simpler but less flexible than per-level numbering. Valid values are `1`, `A`, `a`, `aa`, `I`, or the same styles wrapped as `(1)`, `(a)`, `(aa)`. |
| **Style for deeper headings** | Same style reused for every heading below the first one. |
| **Separator style** | Trailing punctuation after the number or letter: *(none)*, `.`, `:`, `-`, `—`, `)`. In the per-level format, the separator is part of each token and this setting is ignored. The closing bracket in wrapped styles like `(1)` and `(a)` is part of the style itself, not a separate separator. |

The global settings apply to every document that does not have its own front matter configuration (see below).

## Per-document configuration via front matter

> **Power users:** You can override the global settings for a specific document using YAML front matter. The easiest way to generate the correct syntax is to configure the plugin via the settings panel and then run the **"Save settings to front matter"** command — it will write the current configuration into the front matter for you.

Add a `number headings` key to the document's YAML front matter. The value is a comma-separated string; the order of parts does not matter:

```yaml
---
number headings: first-level 1, max 8, A.|I.|1.|a)|aa)|(1)|(a)|(aa)
---
```

### Available parts

| Part | Example | Description |
| --- | --- | --- |
| `off` | `off` | Disable numbering entirely for this document |
| `auto` | `auto` | Re-number automatically whenever the document is modified |
| `first-level N` | `first-level 2` | Start numbering at heading level N (1–8) |
| `max N` | `max 4` | Stop numbering below heading level N (1–8) |
| `start-at VALUE` | `start-at 3` | Start the top-level counter at a specific value (e.g. `1`, `A`, `i`) |
| `contents ^id` | `contents ^toc` | Block-ID of the heading that contains the table of contents |
| `skip ^id` | `skip ^nosection` | Block-ID of a heading that should not be numbered |
| *style string* | `1.1` or `A.\|I.\|1.\|a)` | Numbering style — see below |

### Style string formats

#### Simple format (two styles, same separator on all levels)

```
<style1>.<styleN><separator>
```

`style1` applies to the first heading level; `styleN` applies to all deeper levels. Example:

| Style string | Result |
| --- | --- |
| `1.1` | `1.`, `1.1.`, `1.1.1.` |
| `A.1` | `A.`, `A.1.`, `A.1.1.` |
| `_.1.1` | Level 1 skipped, then `1.`, `1.1.` |

#### Per-level format (individual style and separator per level) — recommended

```
<style1><sep1>|<style2><sep2>|<style3><sep3>|…
```

Each segment consists of a numbering style immediately followed by its separator. Levels are separated by `|`. This format allows every heading level to have its own numbering style **and** its own separator.

| Numbering style | Meaning |
| --- | --- |
| `1` | Arabic numerals (1, 2, 3 …) |
| `(1)` | Parenthesized Arabic numerals for legal-outline styles (e.g. `(1)`, `(2)`) |
| `A` | Uppercase letters (A, B, C …) |
| `a` | Lowercase letters (a, b, c …) |
| `aa` | Double lowercase letters (aa, bb, cc …) |
| `I` | Roman numerals (I, II, III …) |
| `(a)` | Parenthesized lowercase letters for legal-outline styles |
| `(aa)` | Parenthesized double lowercase letters for legal-outline styles |

Supported separators: *(none)*, `.`, `:`, `-`, `—`, `)`.

For compatibility, the parser still accepts some legacy inputs with a leading space such as ` )` or ` :`, but those are not separate separator types — the separator is still `)` or `:`. Wrapped forms like `(1)`, `(a)`, and `(aa)` are treated as alternative display forms of the same style, not as a separate separator concept.

Prefix a `_|` to skip the first heading level (same effect as `_` in the simple format).

> Future extension: the current grammar is intentionally simple: a style token plus an optional trailing separator. More complex patterns such as `Section 1 -` or `Abschnitt A` would require a separate syntax and are not part of the current model.

### Example: German legal outline (Deutsche juristische Gliederung)

German legal writing uses a specific outline scheme: capital letters → Roman numerals → Arabic numerals → lowercase letters → double lowercase letters → parenthesized numbers/letters. The correct configuration is:

```yaml
---
number headings: first-level 1, max 8, A.|I.|1.|a)|aa)|(1)|(a)|(aa)
---
```

This produces the following heading numbering:

```
# A.          ← Heading level 1
## I.         ← Heading level 2
### 1.        ← Heading level 3
#### a)       ← Heading level 4
##### aa)     ← Heading level 5
###### (1)    ← Heading level 6
###### (a)    ← Heading level 7
###### (aa)   ← Heading level 8
```

### Legacy front matter keys (backwards-compatible)

Older versions of this plugin used individual front matter keys. These are still supported but deprecated. Use the compact `number headings` key described above instead.

| Legacy key | Replaced by |
| --- | --- |
| `number-headings-auto` | `auto` part in the value string |
| `number-headings-max-level` | `max N` part |
| `number-headings-skip-top-level` | `_` prefix in the style string |
| `number-headings-style-level-1` | first segment of the style string |
| `number-headings-style-level-other` | last segment of the style string |

Very old documents may also use a `header-numbering-*` prefix (e.g. `header-numbering-auto`). These are equivalent and equally supported.

## Version History

### 1.17.0 (Unreleased)

* Added per-level numbering style format with per-level separators in compact front matter values (for example: `A.|I.|1.|a)|aa)`).
* Improved README documentation for global settings vs per-document front matter, including legacy compatibility notes and German legal outline examples.

### 1.16.0 (Oct 3, 2023)

* Added support for skipping headings using the `skip` front matter setting. See <https://github.com/onlyafly/number-headings-obsidian/issues/25>.

### 1.15.0 (Sep 23, 2023)

* Added option to turn off automatic numbering for specific files. See <https://github.com/onlyafly/number-headings-obsidian/issues/43>.

### 1.14.0 (Sep 21, 2023)

* Fixed bug where you could no longer automatically insert settings on a per document basis. See <https://github.com/onlyafly/number-headings-obsidian/issues/54>.

### 1.13.0 (Jan 6, 2023)

* Added support for a right parenthesis as a separator.

### 1.12.0 (Jan 1, 2023)

* Added support for Roman numerals as numbers. See <https://github.com/onlyafly/number-headings-obsidian/issues/34>.

### 1.11.0 (Jan 1, 2023)

* Added the 'start-at' setting to allow numbering to start at a number other than 1. See <https://github.com/onlyafly/number-headings-obsidian/issues/33>.
* Fixed bug where table of contents would cause Obsidian to freeze if there is no other headings. See <https://github.com/onlyafly/number-headings-obsidian/issues/37>.

### 1.10.1 (Dec 31, 2022)

* Fixed bug where a separator like " -" (space before a dash) would cause a loop during header updates. See <https://github.com/onlyafly/number-headings-obsidian/issues/36>.

### 1.10.0 (June 29, 2022)

* Added new command "Number all headings in document (and show options)" which shows the options dialog after numbering. Changed the old command "Number all headings in document" to number without showing the dialog. See <https://github.com/onlyafly/number-headings-obsidian/issues/15>.

### 1.9.0 (June 19, 2022)

* Fixed several bugs. See <https://github.com/onlyafly/number-headings-obsidian/issues/29>, <https://github.com/onlyafly/number-headings-obsidian/issues/23>, and <https://github.com/onlyafly/number-headings-obsidian/issues/13>.

### 1.8.1 (December 15, 2021)

* Fixed bug where in some situations settings were not transferred to the front matter. See <https://github.com/onlyafly/number-headings-obsidian/issues/19>

### 1.8.0 (October 26, 2021)

* Add automatic table of contents rendering
* Add first-level setting to allow skipping several heading levels
* Fixed bug where skipped headings that started with numbers would be erased

### 1.7.3 (August 24, 2021)

* Cleaned up explanations of front matter in settings screen.

### 1.7.2 (August 19, 2021)

* Improved how numbering is inserted behind the scenes, so that undo history is preserved better and works faster.

### 1.7.1 (August 18, 2021)

* Fixed bug where skipped headings might have separators incorrectly inserted.

### 1.7.0 (August 18, 2021)

* Added support for custom separators between the heading numbering and the heading text.

### 1.6.1 (August 15, 2021)

* Improved how headings are inserted, so that the undo history is not polluted with too many irrelevant changes.

### 1.6.0 (August 14, 2021)

* Simplified the front matter settings to use a single key

### 1.5.1 (August 14, 2021)

* Fixed some bugs where "undefined" sometimes got printed at the start of lines after user removed a heading

## Credits

I was inspired partially by the Obsidian plugin <https://github.com/hipstersmoothie/obsidian-plugin-toc> and some of the code logic is descended from that plugin. Thanks!
