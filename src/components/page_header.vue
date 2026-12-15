<template>
    <div class="header">
        <NavBar />
        <span class="header_title">记录，让成长有迹可循</span>
        <img class="bg_img" src="../image/header.webp" alt="" srcset="">
        
        <div class="starfield">
            <div class="s1"></div>
            <div class="s2"></div>
            <div class="s3"></div>
        </div>
        <img class="overlay_img" src="../image/绿幕1.webp" alt="" srcset="">
    </div>
</template>

<script setup>
// 通用页面头部：导航栏 + 居中标题 + 双层头图，所有页面统一使用同一套效果
import NavBar from './nav_bar.vue'
</script>

<style lang="scss" scoped>
@use "../style/background.scss";

.header {
    width: 100%;
    position: relative;

    // 星空只铺在头图区域，超出的星星由这里裁掉
    .starfield {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 90%;
        overflow: hidden;
        pointer-events: none;
        z-index: 0; // 盖在头图之上、标题和导航之下，同时把负层级星星包在这个层里
    }

    .header_title {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 1;
        font-size: clamp(24px, 4vw, 44px);
        font-weight: 600;
        letter-spacing: 0.2em;
        line-height: 1.2;
        white-space: nowrap;
        pointer-events: none;
        // 白到浅蓝的渐变文字，配合缓慢流光，保持简约大气
        background: linear-gradient(100deg, #ffffff 0%, #e8f1ff 30%, #93c5fd 50%, #e8f1ff 70%, #ffffff 100%);
        background-size: 200% 100%;
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        -webkit-text-fill-color: transparent;
        // 深色投影保证可读性，浅蓝光晕让标题更通透
        filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 16px rgba(147, 197, 253, 0.3));
        animation: titleShine 8s linear infinite;
    }

    img {
        width: 100%;
        display: block;
        // 底部渐变透明：上部保持可见，向下逐渐淡出
        -webkit-mask-image: linear-gradient(to bottom, #000 90%,#0000002d 95%, transparent 100%);
        mask-image: linear-gradient(to bottom, #000 90%,#0000002d 95%, transparent 100%);
    }

    // 底层图片稍微压暗，让上层图片更突出
    .bg_img {
        opacity: 0.5;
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

// 标题流光：渐变背景缓慢横向扫过
@keyframes titleShine {
    from {
        background-position: 200% 0;
    }

    to {
        background-position: -200% 0;
    }
}

// 平板：收窄标题字距
@media (max-width: 900px) {
    .header .header_title {
        letter-spacing: 0.12em;
    }
}

// 用户系统偏好减少动效时，关闭流光
@media (prefers-reduced-motion: reduce) {
    .header .header_title {
        animation: none;
    }
}

// 手机：隐藏头图，保留抬头留白，避免标题压到导航栏
@media (max-width: 640px) {
    .header {
        min-height: 150px;

        img {
            display: none;
        }

        // 手机端头图隐藏后，星空也一并隐藏
        .starfield {
            display: none;
        }

        .header_title {
            font-size: 20px;
            letter-spacing: 0.08em;
        }
    }
}
</style>
