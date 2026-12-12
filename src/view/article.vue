<template>
    <div class="article_page">
        <div class="article_nav">
            <router-link to="/" class="back_link">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M15 5l-7 7 7 7" />
                </svg>
                返回首页
            </router-link>
        </div>
        <div class="article_container">
            <div class="article_card">
                <h1 class="detail_title">{{ title }}</h1>
                <div class="detail_meta">
                    <span class="detail_date">{{ date }}</span>
                    <span v-for="tag in tags" :key="tag" class="detail_tag">{{ tag }}</span>
                </div>
                <div ref="contentRef" class="detail_content" v-html="html"></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
// common 已内置常用语言，无需逐个引入和注册
import hljs from 'highlight.js/lib/common'
import 'highlight.js/styles/github-dark.css'
import { parseFrontMatter, parseTags } from '../utils/markdown'

// 与列表页一致：懒加载 src/md 下所有 Markdown
const mdMap = import.meta.glob('../md/*.md', { query: '?raw', import: 'default', eager: false })

const route = useRoute()
const router = useRouter()

const title = ref('')
const date = ref('')
const tags = ref([])
const html = ref('')
// 正文容器，用于渲染后查找代码块做高亮
const contentRef = ref(null)

onMounted(async () => {
    // 路由参数就是文件名（不含 .md）
    const name = route.params.name
    const path = `../md/${name}.md`
    const load = mdMap[path]

    // 文章不存在时回到首页
    if (!load) {
        router.replace('/')
        return
    }

    // 读取文件内容并解析 frontmatter
    const raw = await load()
    const { meta, content } = parseFrontMatter(raw)

    title.value = meta.title || name
    date.value = meta.date || ''
    tags.value = parseTags(meta.tags)
    // 正文 Markdown 转成 HTML，并用 DOMPurify 过滤，防止脚本注入
    html.value = DOMPurify.sanitize(marked.parse(content))

    // 等 DOM 渲染完成后，再对正文里的代码块做语法高亮
    await nextTick()
    if (!contentRef.value) {
        return
    }
    const blocks = contentRef.value.querySelectorAll('pre code')
    blocks.forEach((block) => {
        // 取 ```js 里的语言名，未注册的语言不处理，按纯文本展示
        const language = block.className.replace('language-', '')
        if (language && hljs.getLanguage(language)) {
            hljs.highlightElement(block)
        }
    })
})
</script>

<style lang="scss" scoped>
.article_page {
    min-height: 100vh;
    padding-bottom: 40px;
    background: #f7f8fa;
}

.article_nav {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    height: 56px;
    padding: 0 24px;
    background: #fff;
    border-bottom: 1px solid #ececec;
}

.back_link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #555;
    font-size: 14px;
    text-decoration: none;
    transition: color 0.2s;

    svg {
        width: 16px;
        height: 16px;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    &:hover {
        color: #3b82f6;
    }
}

.article_container {
    max-width: 1080px;
    margin: 24px auto 0;
    padding: 0 24px;
}

.article_card {
    padding: 40px 44px 48px;
    background: #fff;
    border: 1px solid #ececec;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
}

.detail_title {
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    color: #1f1f1f;
    line-height: 1.4;
}

.detail_meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
    padding-bottom: 20px;
    border-bottom: 1px solid #f0f0f0;
}

.detail_date {
    font-size: 13px;
    color: #aaa;
}

.detail_tag {
    padding: 2px 8px;
    font-size: 12px;
    color: #3b82f6;
    background: #eff6ff;
    border-radius: 999px;
}

.detail_content {
    margin-top: 24px;
    color: #333;
    font-size: 15px;
    line-height: 1.9;
    word-break: break-word;

    :deep(h1),
    :deep(h2),
    :deep(h3) {
        margin: 28px 0 12px;
        color: #1f1f1f;
        font-weight: 600;
        line-height: 1.5;

        &:first-child {
            margin-top: 0;
        }
    }

    :deep(h2) {
        font-size: 20px;
    }

    :deep(h3) {
        font-size: 17px;
    }

    :deep(p) {
        margin: 12px 0;
    }

    :deep(a) {
        color: #3b82f6;
        text-decoration: none;

        &:hover {
            text-decoration: underline;
        }
    }

    :deep(ul),
    :deep(ol) {
        margin: 12px 0;
        padding-left: 22px;
    }

    :deep(li) {
        margin: 6px 0;
    }

    :deep(blockquote) {
        margin: 16px 0;
        padding: 4px 16px;
        color: #666;
        background: #f7f9ff;
        border-left: 3px solid #d6e4ff;
    }

    :deep(code) {
        padding: 2px 6px;
        background: #f5f5f5;
        border-radius: 4px;
        font-family: ui-monospace, Consolas, monospace;
        font-size: 14px;
    }

    :deep(pre) {
        margin: 16px 0;
        padding: 18px 20px;
        overflow-x: auto;
        background: #1f2428;
        border-radius: 8px;

        code {
            padding: 0;
            background: transparent;
            color: #e6edf3;
            font-size: 15px;
            line-height: 1.8;
        }
    }

    :deep(img) {
        max-width: 100%;
        border-radius: 8px;
    }
}

@media (max-width: 640px) {
    .article_card {
        padding: 24px 20px 32px;
    }

    .detail_title {
        font-size: 22px;
    }
}
</style>
