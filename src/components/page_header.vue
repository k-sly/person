<template>
    <div class="header">
        <NavBar />
        <span class="header_title">记录，让成长有迹可循</span>
        <img src="../image/header.webp" alt="" srcset="">
    </div>
</template>

<script setup>
// 通用页面头部：导航栏 + 居中标题 + 头图，供需要顶部横幅的页面复用
import NavBar from './nav_bar.vue'
</script>

<style lang="scss" scoped>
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

// 手机端隐藏头图，保留抬头留白，避免标题压到导航栏
@media (max-width: 640px) {
    .header {
        min-height: 150px;

        img {
            display: none;
        }
    }
}
</style>
