# Obsidian 标题编号插件（Number Headings）

[English](README.md)

为文档标题自动添加分级编号，例如“1.1.2”。现已支持中文数字样式（如“一.二.三”）。

## 安装方式

有两种方式安装插件：

1. 在 Obsidian 内直接安装最新版本：设置 -> 社区插件 -> 浏览，搜索并安装。
2. 下载最新版本并解压到你的 `<vault>/.obsidian/plugins/` 文件夹。最新版本见：<https://github.com/onlyafly/number-headings-obsidian/releases/latest>。

安装后，请在“社区插件”列表中启用“Number Headings”。

## 使用方法

1. 打开命令面板（Mac 上按 `CMD + P`，其他平台使用对应快捷键）。
2. 输入并执行下列任一命令：

- `Number all headings in document (and show options)`：给当前文档全部标题添加编号，并在完成后显示选项对话框。
- `Number all headings in document`：给当前文档全部标题添加编号（不显示选项）。
- `Remove numbering from all headings in document`：移除当前文档全部标题编号。
- `Save settings to front matter`：将当前设置写入文档的 Front Matter。

你也可以为这些命令绑定快捷键，便于使用。

## 基本设置

插件的设置页提供详细说明，这里列出常用选项：

- `Skip top heading level`：跳过一级标题（不为一级标题编号）。
- `First heading level`：开始编号的最小标题级别（例如 2 即从二级标题开始）。
- `Start numbering at`：起始编号值，例如 `3`，或在中文样式下使用 `三`。
- `Maximum heading level`：最大编号标题级别（超过该级别不编号）。
- `Separator style`：编号与标题文本之间的分隔符（支持 `: . - — )` 以及带空格的变体）。
- `Table of Contents Anchor`：为带有指定锚点（如 `^toc`）的标题自动插入目录（TOC）。
- `Skip Headings Anchor`：对结尾带指定锚点（如 `^skipped`）的标题跳过编号。

### 编号样式（Style）

通过样式字符串控制不同层级的编号方式，例如：

- `1.1`：各级使用阿拉伯数字：`1.2.3`。
- `A.1`：一级标题用大写字母，其他级别用数字：`A.2.3`。
- `I.A —`：使用罗马数字与字母混合，并以 `—` 作为分隔符。
- `_.A.1`：第一段下划线 `_` 表示跳过顶层，后续层级使用字母与数字。
- `一.1`：新增中文数字样式，一一级别用中文数字，其他级别用阿拉伯数字，例如：`一.2.3`。

当样式字符串以 `.` `:` `-` `—` `)` 结尾时，插件会使用该符号作为编号与标题之间的分隔符；也支持在符号前加空格，如 ` :`、` —` 等。

### Front Matter（简写配置）

你也可以在文档的 Front Matter 中用一行写出全部配置（插件设置页有示例）。例如：

```
---
number headings: first-level 1, start-at 2, max 6, A.1 —, auto, contents ^toc, skip ^skipped
---
```

说明：

- `auto`：文档打开后自动编号。
- `first-level <n>`：从 `<n>` 级标题开始编号。
- `max <n>`：最大编号级别。
- `start-at <v>`：起始值，支持数字（如 `3`）或中文数字（如 `三`）。
- `contents ^<id>`：为以 `^<id>` 结尾的标题插入目录。
- `skip ^<id>`：跳过以 `^<id>` 结尾的标题编号。
- 最后的样式段例如 `一.1`、`A.1`、`_.1.1` 等，用来定义编号方式与分隔符。

## 版本历史（摘录）

原项目的详细版本历史见 README（英文）。本分支新增：

- 新增中文数字编号样式（`一`）。
- 支持 `start-at` 使用中文数字。
- 正则匹配增强，识别中文编号前缀。

## 致谢

本插件修改自 <https://github.com/hipstersmoothie/obsidian-plugin-toc>，感谢原作者与社区贡献，还请前往原作者的库下载！