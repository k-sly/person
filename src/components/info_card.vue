<template>
    <div class="info_card">
        <div class="avatar">K</div>
        <span class="name">K Sir</span>
        <span class="desc">热爱学习，持续记录</span>
        <div class="stats">
            <div class="stat_main">
                <span class="num">{{ mdCount }}</span>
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
</template>

<script setup>
// 个人信息卡：文章数、建站时间、运营时间，首页和文章详情页共用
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

// Vite 的批量导入语法：匹配 src/md 下所有 .md 文件，用于文章数统计
const mdMap = import.meta.glob('../md/*.md', { query: '?raw', import: 'default', eager: false })
const mdCount = Object.keys(mdMap).length
</script>

<style lang="scss" scoped>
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

// 手机：收紧内边距
@media (max-width: 640px) {
    .info_card {
        padding: 18px 16px;
    }
}
</style>
