<template>
    <div class="index">
        <PageHeader />
        <div class="container">
            <div class="left">
                <div class="info_card">
                    <div class="avatar">K</div>
                    <span class="name">K Sir</span>
                    <span class="desc">热爱学习，持续记录</span>
                    <div class="stats">
                        <div class="stat_main">
                            <span class="num">{{ mdList.length }}</span>
                            <span class="label">文章</span>
                        </div>
                        <div class="stat_times">
                            <div class="stat_time">
                                <span class="icon icon-date">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <rect x="3" y="5" width="18" height="16" rx="2" />
                                        <path d="M8 3v4M16 3v4M3 11h18" />
                                    </svg>
                                </span>
                                <span class="label">建站时间</span>
                                <span class="value">{{ buildDate }}</span>
                            </div>
                            <div class="stat_time">
                                <span class="icon icon-runtime">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M12 7v5l3 2" />
                                    </svg>
                                </span>
                                <span class="label">运营时间</span>
                                <span class="value">{{ runDays }} 天</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="tag_card">
                    <div class="tag_header">
                        <span class="tag_title">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
                                <circle cx="7.5" cy="7.5" r="1.5" />
                            </svg>
                            标签云
                        </span>
                        <span class="tag_count">共 {{ tagCloud.length }} 个</span>
                    </div>
                    <div class="tag_cloud">
                        <span
                            v-for="tag in tagCloud"
                            :key="tag.name"
                            class="tag_item"
                            :class="tag.cls"
                            :style="{ fontSize: tag.size + 'px' }"
                        >{{ tag.name }}</span>
                    </div>
                </div>
            </div>
            <div class="right">
                <div class="notice">
                    <div class="notice_header">
                        <span class="notice_title">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
                                <path d="M10.5 20a2 2 0 0 0 3 0" />
                            </svg>
                            通知
                        </span>
                        <span class="notice_date">2026-12-12</span>
                    </div>
                    <p class="notice_text">欢迎来到我的个人博客，这里会持续更新学习笔记与生活记录，欢迎常来看看。</p>
                </div>
                <div class="articles">
                    <div class="articles_header">
                        <h2 class="articles_title">最新文章</h2>
                        <span class="articles_count">共 {{ articles.length }} 篇</span>
                    </div>
                    <ul class="article_list">
                        <li v-for="item in articles" :key="item.path" class="article_item">
                            <router-link class="article_link" :to="`/article/${item.name}`">
                                <h3 class="article_title">{{ item.title }}</h3>
                                <p class="article_summary">{{ item.summary }}</p>
                                <div class="article_meta">
                                    <span class="article_date">{{ item.date }}</span>
                                    <span v-for="tag in item.tags" :key="tag" class="article_tag">{{ tag }}</span>
                                </div>
                            </router-link>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { onMounted, ref } from 'vue'
import PageHeader from '../components/page_header.vue'
import { parseFrontMatter, parseTags } from '../utils/markdown'

// 建站日期：运营时间从这里开始计算
const LAUNCH_DATE = '2026-12-12'

// 把 2026-12-12 显示成 2026.12.12，更紧凑
function formatBuildDate(dateStr) {
    return dateStr.split('-').join('.')
}

// 计算已经运营的天数，建站当天算第 1 天
function getRunDays(dateStr) {
    const start = new Date(dateStr + 'T00:00:00')
    const now = new Date()
    const oneDay = 1000 * 60 * 60 * 24
    const days = Math.floor((now.getTime() - start.getTime()) / oneDay) + 1
    if (days < 1) {
        return 1
    }
    return days
}

const buildDate = formatBuildDate(LAUNCH_DATE)
const runDays = getRunDays(LAUNCH_DATE)

// 左侧标签云：静态数据，size 控制字号形成大小错落的云效果
const tagCloud = [
    { name: '前端', cls: 'tag-blue', size: 16 },
    { name: 'Vue', cls: 'tag-green', size: 15 },
    { name: 'JavaScript', cls: 'tag-yellow', size: 14 },
    { name: '学习笔记', cls: 'tag-blue', size: 15 },
    { name: 'CSS', cls: 'tag-pink', size: 13 },
    { name: '工程化', cls: 'tag-purple', size: 14 },
    { name: '踩坑记录', cls: 'tag-yellow', size: 13 },
    { name: '生活随笔', cls: 'tag-green', size: 14 },
    { name: '读书', cls: 'tag-pink', size: 13 },
    { name: '效率工具', cls: 'tag-purple', size: 13 },
    { name: 'Node', cls: 'tag-green', size: 14 },
    { name: '调试', cls: 'tag-blue', size: 13 },
]

// Vite 的批量导入语法：匹配 src/md 下所有 .md 文件
// query: '?raw' 以纯文本导入；import: 'default' 取默认导出，即文件内容
// eager: false 懒加载，返回 { 路径: () => Promise<内容> }，首屏不会加载全部文章
const mdMap = import.meta.glob('../md/*.md', { query: '?raw', import: 'default', eager: false })
// 所有文章的路径列表，用于左侧信息卡的文章数统计
const mdList = Object.keys(mdMap)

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

    // 文件名（不含 .md），用于文章详情页的路由
    const name = path.split('/').pop().replace(/\.md$/, '')

    // 标题：优先用 frontmatter 里的 title，没有就用文件名
    let title = meta.title
    if (!title) {
        title = name
    }

    // 日期：没有就留空
    let date = meta.date
    if (!date) {
        date = ''
    }

    return {
        path,
        name,
        title,
        date,
        tags: parseTags(meta.tags),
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
    console.log(articles.value)
})
</script>
<style lang="scss" scoped>
.index {
    width: 100%;
    min-height: 100vh;
}

div {
    // border: 1px solid pink;
    box-sizing: border-box;
}

.container {
    width: 1200px;
    max-width: 100%;
    margin: 20px auto;
    display: flex;
    align-items: flex-start;
    gap: 24px;

    .left {
        width: 300px;
        flex-shrink: 0;
    }

    .right {
        flex: 1;
        min-width: 0;
    }
}

.notice {
    padding: 20px 24px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);

    .notice_header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .notice_title {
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

    .notice_date {
        font-size: 12px;
        color: #8b949e;
    }

    .notice_text {
        margin: 12px 0 0;
        font-size: 14px;
        line-height: 1.8;
        color: #b0b8c4;
    }
}

.articles {
    margin-top: 24px;
    padding: 20px 24px 24px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
    min-height: 800px;

    .articles_header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
    }

    .articles_title {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: #e6e8eb;
    }

    .articles_count {
        font-size: 12px;
        color: #8b949e;
    }

    .article_list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin: 16px 0 0;
        padding: 0;
        list-style: none;
    }

    .article_item {
        padding: 16px 18px;
        border: 1px solid #2a2f3a;
        border-radius: 10px;
        cursor: pointer;
        transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;

        &:hover {
            border-color: rgba(59, 130, 246, 0.45);
            box-shadow: 0 6px 16px rgba(59, 130, 246, 0.08);
            transform: translateY(-2px);
        }
    }

    .article_link {
        display: block;
        color: inherit;
        text-decoration: none;
    }

    .article_title {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #e6e8eb;
        line-height: 1.5;
    }

    .article_summary {
        display: -webkit-box;
        margin: 6px 0 0;
        overflow: hidden;
        font-size: 13px;
        color: #9aa4b2;
        line-height: 1.7;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
    }

    .article_meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
    }

    .article_date {
        font-size: 12px;
        color: #8b949e;
    }

    .article_tag {
        padding: 2px 8px;
        font-size: 12px;
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.16);
        border-radius: 999px;
    }
}

.info_card {
    width: 100%;
    padding: 24px 20px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
    text-align: center;

    .avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 80px;
        height: 80px;
        margin: 0 auto 12px;
        border-radius: 50%;
        object-fit: cover;
        background: #232833;
        border: 2px solid #2a2f3a;
        color: #9aa4b2;
        font-size: 28px;
        font-weight: 600;
        overflow: hidden;
    }

    .name {
        display: block;
        font-size: 16px;
        font-weight: 600;
        color: #e6e8eb;
        line-height: 1.4;
    }

    .desc {
        display: block;
        margin-top: 4px;
        font-size: 13px;
        color: #9aa4b2;
        line-height: 1.4;
    }

    .stats {
        display: flex;
        align-items: center;
        margin-top: 20px;
        padding-top: 16px;
        border-top: 1px solid #2a2f3a;
    }

    // 左侧文章数：数字、标签竖排
    .stat_main {
        flex: 0 0 76px;
        min-width: 0;

        .num {
            display: block;
            font-size: 20px;
            font-weight: 600;
            color: #e6e8eb;
            line-height: 1.3;
            text-align: center;
        }

        .label {
            display: block;
            margin-top: 2px;
            font-size: 12px;
            color: #9aa4b2;
            line-height: 1.4;
            text-align: center;
            white-space: nowrap;
        }
    }

    // 右侧时间为上下两行排列
    .stat_times {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-left: 14px;
        border-left: 1px solid #2a2f3a;
    }

    .stat_time {
        display: flex;
        align-items: center;
        gap: 6px;

        .icon {
            width: 24px;
            height: 24px;
            flex-shrink: 0;
            border-radius: 7px;

            svg {
                width: 13px;
                height: 13px;
            }
        }

        .label {
            font-size: 12px;
            color: #9aa4b2;
            white-space: nowrap;
        }

        .value {
            margin-left: auto;
            font-size: 12px;
            font-weight: 600;
            color: #e6e8eb;
            white-space: nowrap;
        }
    }

    .icon {
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 10px;

        svg {
            fill: none;
            stroke: currentColor;
            stroke-width: 1.8;
            stroke-linecap: round;
            stroke-linejoin: round;
        }
    }

    .icon-date {
        color: #fbbf24;
        background: rgba(245, 158, 11, 0.16);
    }

    .icon-runtime {
        color: #34d399;
        background: rgba(16, 185, 129, 0.16);
    }
}

.tag_card {
    margin-top: 24px;
    padding: 20px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);

    .tag_header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .tag_title {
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

    .tag_count {
        font-size: 12px;
        color: #8b949e;
    }

    .tag_cloud {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 10px;
        margin-top: 16px;
    }

    .tag_item {
        padding: 3px 10px;
        line-height: 1.4;
        border-radius: 999px;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;

        &:hover {
            transform: translateY(-2px);
        }
    }

    // 多色标签，与站点深色底保持协调
    .tag-blue {
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.16);
    }

    .tag-green {
        color: #34d399;
        background: rgba(16, 185, 129, 0.16);
    }

    .tag-yellow {
        color: #fbbf24;
        background: rgba(245, 158, 11, 0.16);
    }

    .tag-pink {
        color: #f472b6;
        background: rgba(236, 72, 153, 0.16);
    }

    .tag-purple {
        color: #a78bfa;
        background: rgba(139, 92, 246, 0.16);
    }
}

// 视口不足 1200px 时，内容区改为自适应并留出左右边距
@media (max-width: 1240px) {
    .container {
        width: 100%;
        padding: 0 24px;
    }
}

// 平板及以下：信息卡与文章列表改为上下排列
@media (max-width: 900px) {
    .container {
        flex-direction: column;
        gap: 16px;

        .left {
            width: 100%;
        }
    }

    .articles {
        min-height: auto;
    }
}

// 手机：收紧间距和字号
@media (max-width: 640px) {
    .container {
        margin: 12px auto;
        padding: 0 16px;
    }

    .info_card {
        padding: 18px 16px;
    }

    .notice {
        padding: 16px 18px;
    }

    .articles {
        margin-top: 16px;
        padding: 16px 18px 20px;
    }

    .tag_card {
        margin-top: 16px;
        padding: 16px 18px;
    }
}
</style>