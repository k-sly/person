<template>
    <div class="index">
        <div>
            <div class="s1"></div>
            <div class="s2"></div>
            <div class="s3"></div>
        </div>
        <div class="header">
            <NavBar />
            <span class="title">记录，让成长有迹可循</span>
            <img class="bg_img" src="../image/header.webp" alt="" srcset="">
            <img class="overlay_img" src="../image/绿幕.webp" alt="" srcset="">
        </div>
        <div class="container">
            <div class="left">
                <div class="info_card">
                    <div class="avatar">K</div>
                    <span class="name">K Sir</span>
                    <span class="desc">热爱学习，持续记录</span>
                    <div class="stats">
                        <div class="stat">
                            <span class="icon icon-article">
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M6 3h8l4 4v14H6z" />
                                    <path d="M14 3v4h4" />
                                    <path d="M9 12h6M9 16h6" />
                                </svg>
                            </span>
                            <span class="num">{{ mdList.length }}</span>
                            <span class="label">文章</span>
                        </div>
                        <div class="stat">
                            <span class="icon icon-category">
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
                                </svg>
                            </span>
                            <span class="num">0</span>
                            <span class="label">分类</span>
                        </div>
                        <div class="stat">
                            <span class="icon icon-visitor">
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            </span>
                            <span class="num">0</span>
                            <span class="label">访客</span>
                        </div>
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
import NavBar from '../components/nav_bar.vue'
import { parseFrontMatter, parseTags } from '../utils/markdown'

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
@use "../style/background.scss";
.index {
    width: 100%;
    min-height: 100vh;
}

div {
    // border: 1px solid pink;
    box-sizing: border-box;
}

.header {
    width: 100%;
    position: relative;

    .title {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 1;
        color: #fff;
        font-size: clamp(24px, 4vw, 44px);
        font-weight: 600;
        letter-spacing: 0.2em;
        line-height: 1.2;
        white-space: nowrap;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
        pointer-events: none;
    }

    img {
        width: 100%;
        display: block;
        // 底部渐变透明：上部保持可见，向下逐渐淡出
        -webkit-mask-image: linear-gradient(to bottom, #000 90%, transparent 100%);
        mask-image: linear-gradient(to bottom, #000 90%, transparent 100%);
    }

    .bg_img{
        opacity: 0.8;
    }

    // 上层图片：绝对定位盖在 header.webp 上，尺寸跟随底层图片
    .overlay_img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
  
    }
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
        max-height: 600px;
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
        margin-top: 20px;
        padding-top: 16px;
        border-top: 1px solid #2a2f3a;
    }

    .stat {
        flex: 1;
        min-width: 0;

        &+.stat {
            border-left: 1px solid #2a2f3a;
        }

        .icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 36px;
            height: 36px;
            margin: 0 auto 8px;
            border-radius: 10px;

            svg {
                width: 18px;
                height: 18px;
                fill: none;
                stroke: currentColor;
                stroke-width: 1.8;
                stroke-linecap: round;
                stroke-linejoin: round;
            }
        }

        .icon-article {
            color: #60a5fa;
            background: rgba(59, 130, 246, 0.16);
        }

        .icon-category {
            color: #fbbf24;
            background: rgba(245, 158, 11, 0.16);
        }

        .icon-visitor {
            color: #34d399;
            background: rgba(16, 185, 129, 0.16);
        }

        .num {
            display: block;
            font-size: 20px;
            font-weight: 600;
            color: #e6e8eb;
            line-height: 1.3;
        }

        .label {
            display: block;
            margin-top: 2px;
            font-size: 12px;
            color: #9aa4b2;
            line-height: 1.4;
            white-space: nowrap;
        }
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
            max-height: none;
        }
    }

    .articles {
        min-height: auto;
    }

    .header .title {
        letter-spacing: 0.12em;
    }
}

// 手机：收紧间距和字号
@media (max-width: 640px) {
    // 手机端隐藏两张头部图片，只保留导航和标题
    .header {
        min-height: 150px;

        .bg_img,
        .overlay_img {
            display: none;
        }
    }

    .container {
        margin: 12px auto;
        padding: 0 16px;
    }

    .header .title {
        font-size: 20px;
        letter-spacing: 0.08em;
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
}
</style>