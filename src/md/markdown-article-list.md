---
title: 用 Vite 做一个 Markdown 文章列表
no: 2
date: 2026-12-12 10:40
tags: [前端, Vite]
---

## 用 Vite 做一个 Markdown 文章列表

把 Markdown 文件当作文章源，用 Vite 的 `import.meta.glob` 批量读取，再解析 frontmatter 生成列表，整个过程不需要后端。

### 目录结构

```text
src/
├── md/
│   ├── hello-world.md
│   └── markdown-article-list.md
└── view/
    └── index.vue
```

### 完整代码

```js
import { onMounted, ref } from 'vue'

// Vite 的批量导入语法：匹配 src/md 下所有 .md 文件
// query: '?raw' 以纯文本导入；import: 'default' 取默认导出，即文件内容
// eager: false 懒加载，返回 { 路径: () => Promise<内容> }，首屏不会加载全部文章
const mdMap = import.meta.glob('../md/*.md', { query: '?raw', import: 'default', eager: false })
// 所有文章的路径列表，用于左侧信息卡的文章数统计
const mdList = Object.keys(mdMap)

// 解析 Markdown 头部的 frontmatter（--- 之间的键值对）
function parseFrontMatter(raw) {
    // 匹配开头由 --- 包裹的区域，并捕获其中的键值对文本
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
    const meta = {}
    if (match) {
        // 逐行按第一个冒号拆成 key / value
        match[1].split(/\r?\n/).forEach((line) => {
            const index = line.indexOf(':')
            if (index === -1) return
            const key = line.slice(0, index).trim()
            const value = line.slice(index + 1).trim()
            if (key) meta[key] = value
        })
    }
    // content 为去掉 frontmatter 后的正文
    let content = raw
    if (match) {
        content = raw.slice(match[0].length)
    }
    return { meta, content }
}

// 取正文第一段普通文本作为摘要（跳过标题、引用、代码块、列表）
function getSummary(content) {
    // 按行拆分正文
    const lines = content.split(/\r?\n/)
    let paragraph = ''
    // 从上往下找第一行普通文本
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()
        // 跳过空行
        if (!line) {
            continue
        }
        // 跳过标题、引用、代码块、列表
        if (line.startsWith('#') || line.startsWith('>') || line.startsWith('```') || line.startsWith('-')) {
            continue
        }
        // 找到普通段落，记录下来并结束循环
        paragraph = line
        break
    }
    // 一行普通文本都没有时返回空字符串
    if (!paragraph) {
        return ''
    }
    // 超过 60 字截断，避免摘要过长
    if (paragraph.length > 60) {
        return paragraph.slice(0, 60) + '...'
    }
    return paragraph
}

// 文章列表数据，初始为空，挂载后异步填充
const articles = ref([])

// 读取单篇文章，返回列表需要的信息
async function loadArticle(path) {
    // mdMap 里存的是加载函数，调用后才拿到文件内容
    const load = mdMap[path]
    const raw = await load()
    const { meta, content } = parseFrontMatter(raw)

    // 标题：优先用 frontmatter 里的 title，没有就用文件名
    let title = meta.title
    if (!title) {
        title = path.split('/').pop().replace(/\.md$/, '')
    }

    // 日期：没有就留空
    let date = meta.date
    if (!date) {
        date = ''
    }

    // 标签：tags 形如 [随笔]，先去掉方括号，再按逗号拆开
    const tags = []
    if (meta.tags) {
        const text = meta.tags.replace(/[[\]]/g, '')
        const parts = text.split(',')
        for (const part of parts) {
            const tag = part.trim()
            if (tag) {
                tags.push(tag)
            }
        }
    }

    return {
        path,
        title,
        date,
        tags,
        summary: getSummary(content),
    }
}

// 组件挂载后开始加载文章元信息
onMounted(async () => {
    const paths = Object.keys(mdMap)

    // 先收集所有加载任务，再用 Promise.all 等待它们并行完成
    const tasks = []
    for (const path of paths) {
        tasks.push(loadArticle(path))
    }
    const list = await Promise.all(tasks)

    // 按日期倒序：日期大的（更新的）排在前面
    list.sort((a, b) => {
        if (a.date > b.date) {
            return -1
        }
        if (a.date < b.date) {
            return 1
        }
        return 0
    })

    articles.value = list
})
```

### 关键点说明

- `import.meta.glob` 是 Vite 提供的批量导入语法，匹配 `src/md` 下所有 `.md`
- `query: '?raw'` 以纯文本读取，`import: 'default'` 取文件内容本身
- `eager: false` 懒加载，返回 `{ 路径: () => Promise<内容> }`，首屏不加载全部正文
- frontmatter 用 `---` 包裹，解析后得到 `title`、`date`、`tags`
- `Promise.all` 并行读取所有文章，读取完成后按日期倒序排列
- 新增文章只需在 `src/md` 下新建 Markdown 文件，列表会自动更新
