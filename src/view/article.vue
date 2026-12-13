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
            <div class="article_left">
                <InfoCard />
                <div v-if="tocItems.length" class="toc_card">
                    <div class="toc_header">
                        <span class="toc_title">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M8 6h13M8 12h13M8 18h13" />
                                <path d="M3 6h.01M3 12h.01M3 18h.01" />
                            </svg>
                            目录
                        </span>
                        <span class="toc_count">{{ tocItems.length }} 节</span>
                    </div>
                    <ul class="toc_list">
                        <li v-for="item in tocItems" :key="item.id">
                            <a
                                class="toc_link"
                                :class="{ toc_sub: item.level === 3, toc_active: item.id === activeId }"
                                :href="'#' + item.id"
                                @click.prevent="scrollToHeading(item.id)"
                            >{{ item.text }}</a>
                        </li>
                    </ul>
                    <button class="toc_top" type="button" @click="backToTop">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 19V5M5 12l7-7 7 7" />
                        </svg>
                        回到顶部
                    </button>
                </div>
            </div>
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
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
// common 已内置常用语言，无需逐个引入和注册
import hljs from 'highlight.js/lib/common'
import 'highlight.js/styles/github-dark.css'
import { parseFrontMatter, parseTags } from '../utils/markdown'
import InfoCard from '../components/info_card.vue'

// 与列表页一致：懒加载 src/md 下所有 Markdown
const mdMap = import.meta.glob('../md/*.md', { query: '?raw', import: 'default', eager: false })

const route = useRoute()
const router = useRouter()

const title = ref('')
const date = ref('')
const tags = ref([])
const html = ref('')
// 目录数据：正文里的 h 标签
const tocItems = ref([])
// 当前阅读位置对应的目录项
const activeId = ref('')
// 正文容器，用于渲染后查找代码块做高亮
const contentRef = ref(null)
// 站点实际的滚动容器
let appEl = null

// 收集正文里的 h1/h2/h3，生成目录
function buildToc() {
    if (!contentRef.value) {
        return
    }
    const headings = contentRef.value.querySelectorAll('h1, h2, h3')
    const items = []
    for (let i = 0; i < headings.length; i++) {
        const heading = headings[i]
        const text = heading.textContent.trim()
        if (!text) {
            continue
        }
        const id = 'heading-' + i
        heading.id = id
        items.push({
            id: id,
            text: text,
            level: Number(heading.tagName.slice(1)),
        })
    }
    tocItems.value = items
}

// 点击目录跳转：交给浏览器处理实际滚动的容器，顶部留出导航栏高度
function scrollToHeading(id) {
    const el = document.getElementById(id)
    if (!el) {
        return
    }
    activeId.value = id
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// 滚动时计算当前读到的章节：越过参考线（导航栏下方）的最后一个标题
function onContentScroll() {
    if (!contentRef.value) {
        return
    }
    const headings = contentRef.value.querySelectorAll('h1, h2, h3')
    if (headings.length === 0) {
        return
    }
    // 滚动到页面底部时，直接高亮最后一个章节
    if (appEl && appEl.scrollHeight - appEl.scrollTop - appEl.clientHeight < 4) {
        activeId.value = headings[headings.length - 1].id
        return
    }
    let current = ''
    for (let i = 0; i < headings.length; i++) {
        const top = headings[i].getBoundingClientRect().top
        if (top <= 90) {
            current = headings[i].id
        } else {
            break
        }
    }
    // 还没滚动到第一个标题时，默认高亮第一个
    if (!current) {
        current = headings[0].id
    }
    activeId.value = current
}

// 回到顶部：站点实际的滚动容器是 #App
function backToTop() {
    if (!appEl) {
        return
    }
    appEl.scrollTo({ top: 0, behavior: 'smooth' })
}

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
    // 正文渲染完成后再收集标题，生成目录
    buildToc()

    // 监听页面滚动，实时高亮当前章节
    appEl = document.getElementById('App')
    if (!appEl) {
        return
    }
    appEl.addEventListener('scroll', onContentScroll)
    onContentScroll()
})

onUnmounted(() => {
    if (!appEl) {
        return
    }
    appEl.removeEventListener('scroll', onContentScroll)
})
</script>

<style lang="scss" scoped>
.article_page {
    min-height: 100vh;
    padding-bottom: 40px;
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
    display: flex;
    align-items: flex-start;
    gap: 24px;
    max-width: 1200px;
    margin: 24px auto 0;
    padding: 0 24px;
}

.article_left {
    width: 300px;
    flex-shrink: 0;
    // 让左栏高度与正文一致，目录才能在其范围内 sticky 跟随
    align-self: stretch;
}

.toc_card {
    position: sticky;
    top: 72px;
    margin-top: 24px;
    padding: 20px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
}

.toc_header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.toc_title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 600;
    color: #e6e8eb;

    svg {
        width: 18px;
        height: 18px;
        fill: none;
        stroke: #60a5fa;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
}

.toc_count {
    font-size: 12px;
    color: #8b949e;
}

.toc_list {
    margin: 14px 0 0;
    padding: 0;
    list-style: none;
    max-height: 360px;
    overflow-y: auto;

    // 滚动条也统一成暗色
    &::-webkit-scrollbar {
        width: 6px;
    }

    &::-webkit-scrollbar-thumb {
        background: #3b4250;
        border-radius: 3px;
    }

    &::-webkit-scrollbar-track {
        background: transparent;
    }
}

.toc_link {
    position: relative;
    display: block;
    padding: 6px 8px 6px 14px;
    overflow: hidden;
    font-size: 13px;
    line-height: 1.5;
    color: #9aa4b2;
    text-decoration: none;
    white-space: nowrap;
    text-overflow: ellipsis;
    border-radius: 6px;
    transition: color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease;

    // 左侧指示条：激活时从中间展开，切换章节有过渡感
    &::before {
        content: '';
        position: absolute;
        left: 3px;
        top: 50%;
        width: 3px;
        height: 16px;
        border-radius: 2px;
        background: #60a5fa;
        transform: translateY(-50%) scaleY(0);
        transition: transform 0.25s ease;
    }

    // 当前阅读章节：蓝色文字 + 浅蓝底 + 左侧指示条
    &.toc_active {
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.14);
        box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.22);

        &::before {
            transform: translateY(-50%) scaleY(1);
        }
    }

    &:hover {
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.08);
    }

    // 三级标题缩进，层级更直观
    &.toc_sub {
        padding-left: 26px;
    }
}

// 目录底部的回到顶部
.toc_top {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    margin-top: 12px;
    padding: 10px 0 2px;
    font-size: 13px;
    color: #9aa4b2;
    background: transparent;
    border: none;
    border-top: 1px solid #2a2f3a;
    cursor: pointer;
    transition: color 0.2s;

    svg {
        width: 14px;
        height: 14px;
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

.article_card {
    flex: 1;
    min-width: 0;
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
        // 跳转后标题不被吸顶返回栏遮住
        scroll-margin-top: 76px;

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

// 平板及以下：信息卡与文章内容改为上下排列
@media (max-width: 900px) {
    .article_container {
        flex-direction: column;
        gap: 16px;
    }

    .article_left {
        width: 100%;
    }

    // 上下排列时目录不需要跟随
    .toc_card {
        position: static;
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
