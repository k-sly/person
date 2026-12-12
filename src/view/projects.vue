<template>
    <div class="projects_page">
        <div class="header">
            <NavBar />
            <span class="header_title">记录，让成长有迹可循</span>
            <img src="../image/header.webp" alt="" srcset="">
        </div>

        <div class="projects_container">
            <div class="page_header">
                <h1 class="page_title">全部项目</h1>
                <span class="page_count">共 {{ projects.length }} 个</span>
            </div>

            <ul class="project_list">
                <li v-for="project in projects" :key="project.name" class="project_card">
                    <div class="card_header">
                        <span class="project_icon" :class="project.accent">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path v-for="d in project.paths" :key="d" :d="d" />
                            </svg>
                        </span>
                        <div class="card_title_box">
                            <h2 class="project_name">{{ project.name }}</h2>
                            <span class="project_status">{{ project.status }}</span>
                        </div>
                    </div>

                    <p class="project_desc">{{ project.desc }}</p>

                    <div class="tech_list">
                        <span v-for="tech in project.techs" :key="tech" class="tech_tag">{{ tech }}</span>
                    </div>

                    <div class="card_footer">
                        <a v-if="project.github" class="link_item" :href="project.github" target="_blank"
                            rel="noopener">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                    d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.8a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.6a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.2-.4-3.9 1.4a13.4 13.4 0 0 0-7 0C6.1 1.4 4.9 1.8 4.9 1.8a4.8 4.8 0 0 0-.1 3.6A5.2 5.2 0 0 0 3.4 9c0 5 3.1 6.3 6.1 6.6a3.4 3.4 0 0 0-.9 2.6V22" />
                            </svg>
                            源码
                        </a>
                        <a v-if="project.demo" class="link_item" :href="project.demo" target="_blank" rel="noopener">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M14 4h6v6" />
                                <path d="M20 4l-8 8" />
                                <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                            </svg>
                            <span>在线预览</span>
                        </a>
                        <span v-if="!project.github && !project.demo" class="link_disabled">暂未开源</span>
                    </div>
                </li>
            </ul>

            <p class="page_tip">更多项目正在整理中，欢迎交流。</p>
        </div>
    </div>
</template>

<script setup>
import NavBar from '../components/nav_bar.vue'

// 项目数据，新增项目时在数组里追加一项即可
// accent 对应下面的配色类，paths 是图标里每个 path 的 d 属性
const projects = [
    {
        name: '静态个人博客',
        status: '已上线',
        desc: '基于 Vue3 + Vite 构建的静态个人博客，文章由 Markdown 文件自动生成，无需后端即可部署，支持代码高亮与暗色主题阅读。',
        techs: ['Vue3', 'Vite', 'Markdown', 'Cloudflare Pages'],
        github: 'https://github.com/k-sly/person',
        demo: '',
        accent: 'accent-blue',
        paths: [
            'M6 3h8l4 4v14H6z',
            'M14 3v4h4',
            'M9 12h6M9 16h6',
        ],
    },
    {
        name: 'Spring AI 智能体',
        status: '正在开发',
        desc: '基于 Spring AI 构建的智能体服务，支持接入 MCP Tools 调用外部能力，让模型能够读写文件、查询数据并完成多步任务。',
        techs: ['Spring AI', 'Spring Boot', 'MCP Tools'],
        github: '',
        demo: '',
        accent: 'accent-purple',
        paths: [
            'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
            'M18 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
        ],
    },
]
</script>

<style lang="scss" scoped>
.projects_page {
    min-height: 100vh;
    padding-bottom: 48px;
    background: #0f1115;
}

.header {
    width: 100%;
    position: relative;

    .header_title {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 1;
        color: #fff;
        font-size: 16px;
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
        -webkit-mask-image: linear-gradient(to bottom, #000 95%, transparent 100%);
        mask-image: linear-gradient(to bottom, #000 95%, transparent 100%);
    }
}

.projects_container {
    width: 1200px;
    max-width: 100%;
    margin: 20px auto 0;
}

.page_header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-bottom: 16px;
    border-bottom: 1px solid #2a2f3a;
}

.page_title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #e6e8eb;
    line-height: 1.4;
}

.page_count {
    font-size: 12px;
    color: #8b949e;
}

.page_desc {
    margin: 8px 0 0;
    font-size: 14px;
    color: #9aa4b2;
    line-height: 1.7;
}

.project_list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
    margin: 24px 0 0;
    padding: 0;
    list-style: none;
}

.project_card {
    display: flex;
    flex-direction: column;
    padding: 20px;
    background: #171a21;
    border: 1px solid #2a2f3a;
    border-radius: 12px;
    transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;

    &:hover {
        border-color: rgba(59, 130, 246, 0.45);
        box-shadow: 0 6px 16px rgba(59, 130, 246, 0.08);
        transform: translateY(-2px);
    }
}

.card_header {
    display: flex;
    align-items: center;
    gap: 12px;
}

.project_icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 10px;

    svg {
        width: 20px;
        height: 20px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
}

.accent-blue {
    color: #60a5fa;
    background: rgba(59, 130, 246, 0.16);
}

.accent-purple {
    color: #a78bfa;
    background: rgba(139, 92, 246, 0.16);
}

.card_title_box {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
}

.project_name {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #e6e8eb;
    line-height: 1.4;
}

.project_status {
    padding: 1px 8px;
    font-size: 12px;
    color: #9aa4b2;
    background: #232833;
    border: 1px solid #2a2f3a;
    border-radius: 6px;
    white-space: nowrap;
}

.project_desc {
    margin: 14px 0 0;
    font-size: 13px;
    color: #9aa4b2;
    line-height: 1.8;
}

.tech_list {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
}

.tech_tag {
    padding: 2px 8px;
    font-size: 12px;
    color: #60a5fa;
    background: rgba(59, 130, 246, 0.16);
    border-radius: 999px;
}

.card_footer {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 18px;
    padding-top: 14px;
    border-top: 1px solid #2a2f3a;
}

.link_item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #9aa4b2;
    font-size: 13px;
    text-decoration: none;
    transition: color 0.2s;

    svg {
        width: 15px;
        height: 15px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    &:hover {
        color: #60a5fa;
    }
}

.link_disabled {
    font-size: 13px;
    color: #6b7280;
}

.page_tip {
    margin: 28px 0 0;
    font-size: 13px;
    color: #6b7280;
    text-align: center;
}

// 视口不足 1200px 时，内容区改为自适应并留出左右边距
@media (max-width: 1240px) {
    .projects_container {
        width: 100%;
        padding: 0 24px;
    }
}

@media (max-width: 640px) {
    .projects_container {
        width: 100%;
        padding: 0 16px;
    }

    .page_title {
        font-size: 18px;
    }

    .project_list {
        grid-template-columns: 1fr;
    }
}
</style>
