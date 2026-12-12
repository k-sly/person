<template>
    <div class="nav_bar">
        <router-link class="nav_item" to="/">首页</router-link>
        <router-link class="nav_item" to="/projects">个人项目</router-link>
    </div>
</template>

<script setup>
// 顶部导航栏组件：浮在页面头部图片上方，供各页面复用
</script>

<style lang="scss" scoped>
.nav_bar {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 50px;
    display: flex;
    align-items: center;
    gap: 20px;
    padding-left: 100px;
    background-color: rgba(0, 0, 0, 0.28);
    box-sizing: border-box;
    z-index: 1;
}

.nav_item {
    color: white;
    font-weight: bold;
    font-size: 15px;
    text-decoration: none;
    transition: color 0.2s;

    &:hover {
        color: #93c5fd;
    }
}

// 窄屏收窄左侧留白，与内容区边距对齐
@media (max-width: 1240px) {
    .nav_bar {
        padding-left: 24px;
    }
}

@media (max-width: 640px) {
    .nav_bar {
        height: 44px;
        gap: 16px;
        padding-left: 16px;
    }

    .nav_item {
        font-size: 14px;
    }
}
</style>
