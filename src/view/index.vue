<template>
    <div class="index">
        <PageHeader />
        <div class="container">
            <div class="left">
                <InfoCard />
                <div class="time_card">
                    <div class="time_header">
                        <span class="time_title">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 7v5l3 2" />
                            </svg>
                            当前时间
                        </span>
                        <span class="time_zone">本地时间</span>
                    </div>
                    <div class="time_clock">{{ currentTime }}</div>
                    <div class="time_date">{{ currentDate }}</div>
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
                                <div class="article_head">
                                    <span v-if="item.no" class="article_no">{{ item.no }}</span>
                                    <h3 class="article_title">{{ item.title }}</h3>
                                </div>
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
import { onMounted, onUnmounted, ref } from 'vue'
import PageHeader from '../components/page_header.vue'
import InfoCard from '../components/info_card.vue'
import { parseFrontMatter, parseTags } from '../utils/markdown'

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

// 当前时间卡片：时间与日期每秒刷新
const WEEK_TEXT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const currentTime = ref('')
const currentDate = ref('')
let clockTimer = null

// 数字补零：9 显示成 09
function pad(num) {
    if (num < 10) {
        return '0' + num
    }
    return String(num)
}

function updateNow() {
    const now = new Date()
    const hour = pad(now.getHours())
    const minute = pad(now.getMinutes())
    const second = pad(now.getSeconds())
    currentTime.value = hour + ':' + minute + ':' + second

    const year = now.getFullYear()
    const month = pad(now.getMonth() + 1)
    const day = pad(now.getDate())
    const week = WEEK_TEXT[now.getDay()]
    currentDate.value = year + '.' + month + '.' + day + ' ' + week
}

onMounted(() => {
    updateNow()
    clockTimer = setInterval(updateNow, 1000)
})

onUnmounted(() => {
    clearInterval(clockTimer)
})

// Vite 的批量导入语法：匹配 src/md 下所有 .md 文件
// query: '?raw' 以纯文本导入；import: 'default' 取默认导出，即文件内容
// eager: false 懒加载，返回 { 路径: () => Promise<内容> }，首屏不会加载全部文章
const mdMap = import.meta.glob('../md/*.md', { query: '?raw', import: 'default', eager: false })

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

// 文章序号：来自 md 的 frontmatter，1 显示成 01，两位对齐更整齐
function formatNo(no) {
    if (no < 10) {
        return '0' + no
    }
    return String(no)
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

    // 文章序号：写在 md 的 frontmatter 里，没有就不显示
    let no = ''
    if (meta.no) {
        no = formatNo(Number(meta.no))
    }

    return {
        path,
        name,
        title,
        date,
        no,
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

    // 展示顺序仍按日期倒序：日期大的（更新的）排在前面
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

    .article_head {
        display: flex;
        align-items: flex-start;
        gap: 10px;
    }

    // 文章序号：亮蓝底白字，保证在列表里足够醒目
    .article_no {
        flex-shrink: 0;
        padding: 0 8px;
        font-size: 12px;
        font-weight: 700;
        line-height: 1.8;
        color: #ffffff;
        background: linear-gradient(135deg, #3b82f6, #60a5fa);
        border-radius: 6px;
        font-variant-numeric: tabular-nums;
    }

    .article_title {
        flex: 1;
        min-width: 0;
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

.time_card {
    margin-top: 24px;
    padding: 20px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);

    .time_header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .time_title {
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

    .time_zone {
        font-size: 12px;
        color: #8b949e;
    }

    .time_clock {
        margin-top: 14px;
        font-size: 28px;
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: 0.06em;
        color: #e6e8eb;
        font-variant-numeric: tabular-nums;
    }

    .time_date {
        margin-top: 6px;
        font-size: 12px;
        color: #9aa4b2;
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

    .time_card {
        margin-top: 16px;
        padding: 16px 18px;
    }
}
</style>