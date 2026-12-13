<script setup></script>

<template>
  <div id="App">
    <RouterView />
  </div>
</template>

<style lang="scss" scoped>
#App {
  height: 100vh;
  width: 100%;
  overflow-x: hidden;
}

</style>

<style>
/* 全站暗色基础样式 */
body {
  margin: 0;
  background: #0f1115;
  color: #e6e8eb;
}

/* 统一盒模型：宽度包含内边距，避免设了 100% 宽度再加 padding 时溢出屏幕 */
*,
*::before,
*::after {
  box-sizing: border-box;
}
</style>
