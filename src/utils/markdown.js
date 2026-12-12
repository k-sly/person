// 解析 Markdown 头部的 frontmatter（--- 之间的键值对）
export function parseFrontMatter(raw) {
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

// 解析标签：tags 形如 [前端, Vite]，去掉方括号后按逗号拆成数组
export function parseTags(raw) {
    const tags = []
    if (!raw) {
        return tags
    }
    const text = raw.replace(/[[\]]/g, '')
    const parts = text.split(',')
    for (const part of parts) {
        const tag = part.trim()
        if (tag) {
            tags.push(tag)
        }
    }
    return tags
}
