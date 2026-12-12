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
    background: #0f1115;
}

.article_nav {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    height: 56px;
    padding: 0 24px;
    background: #171a21;
    border-bottom: 1px solid #2a2f3a;
}

.back_link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #9aa4b2;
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
        color: #60a5fa;
    }
}

.article_container {
    max-width: 1080px;
    margin: 24px auto 0;
    padding: 0 24px;
}

.article_card {
    padding: 40px 44px 48px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
}

.detail_title {
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    color: #e6e8eb;
    line-height: 1.4;
}

.detail_meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
    padding-bottom: 20px;
    border-bottom: 1px solid #2a2f3a;
}

.detail_date {
    font-size: 13px;
    color: #8b949e;
}

.detail_tag {
    padding: 2px 8px;
    font-size: 12px;
    color: #60a5fa;
    background: rgba(59, 130, 246, 0.16);
    border-radius: 999px;
}

.detail_content {
    margin-top: 24px;
    color: #c9d1d9;
    font-size: 15px;
    line-height: 1.9;
    word-break: break-word;

    :deep(h1),
    :deep(h2),
    :deep(h3) {
        margin: 28px 0 12px;
        color: #e6e8eb;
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
        color: #60a5fa;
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
        color: #9aa4b2;
        background: rgba(59, 130, 246, 0.08);
        border-left: 3px solid rgba(59, 130, 246, 0.45);
    }

    :deep(code) {
        padding: 2px 6px;
        color: #e6edf3;
        background: #232833;
        border: 1px solid #2a2f3a;
        border-radius: 4px;
        font-family: ui-monospace, Consolas, monospace;
        font-size: 14px;
    }

    :deep(pre) {
        margin: 16px 0;
        padding: 18px 20px;
        overflow-x: auto;
        background: #161b22;
        border: 1px solid #2a2f3a;
        border-radius: 10px;

        code {
            padding: 0;
            background: transparent;
            border: none;
            color: #e6edf3;
            font-size: 15px;
            line-height: 1.8;
        }

        // 滚动条也统一成暗色，避免亮色滚动条破坏观感
        &::-webkit-scrollbar {
            height: 8px;
        }

        &::-webkit-scrollbar-thumb {
            background: #3b4250;
            border-radius: 4px;
        }

        &::-webkit-scrollbar-track {
            background: transparent;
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
