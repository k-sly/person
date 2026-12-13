---
title: Git 常用操作笔记
no: 3
date: 2026-12-12 15:20
tags: [Git, 工具]
---

## Git 常用操作笔记

记录把本地项目上传到 GitHub、以及日常更新代码的完整流程，包含第一次配置、推送、常见报错的处理方式。

### 一、第一次配置

安装 Git 后先设置提交身份，`user.name` 和 `user.email` 会记录在每次提交里：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

查看是否配置成功：

```bash
git config --global --list
```

### 二、把本地项目上传到 GitHub

在项目根目录执行：

```bash
git init
git add .
git commit -m "init project"
git branch -M main
git remote add origin https://github.com/用户名/仓库名.git
git push -u origin main
```

各命令的作用：

- `git init`：初始化本地仓库，生成 `.git` 目录
- `git add .`：把所有文件加入暂存区
- `git commit`：生成本地提交记录
- `git branch -M main`：把分支改名为 `main`
- `git remote add`：关联远程仓库
- `git push -u`：推送并绑定上游分支，之后直接 `git push` 即可

推送时会弹出 GitHub 登录授权，完成一次后本机会记住凭据。

### 三、日常更新流程

```bash
git status
git add .
git commit -m "描述这次改了什么"
git push
```

查看具体改动内容：

```bash
git diff
```

只提交部分文件：

```bash
git add src/view/index.vue
git commit -m "调整首页样式"
git push
```

### 四、仓库已有文件怎么办

如果远程仓库已经创建了 README 等文件，直接推送会因历史无关被拒绝，需要先合并：

```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

如果远程内容不需要保留，可以强制覆盖：

```bash
git push -f origin main
```

注意 `-f` 会删除远程原有提交，不可恢复，操作前要确认清楚。

### 五、常见报错

**1. Author identity unknown**

没有配置提交身份，执行：

```bash
git config --global user.name "k-sly"
git config --global user.email "你的邮箱"
```

**2. The current branch main has no upstream branch**

分支还没绑定远程，执行一次：

```bash
git push -u origin main
```

**3. Everything up-to-date**

本地和远程一致，没有新提交可推，属于正常提示。

**4. remote origin already exists**

重复添加远程仓库，改用：

```bash
git remote set-url origin https://github.com/用户名/仓库名.git
```

### 六、哪些文件不应该上传

`.gitignore` 用来排除不需要提交的内容，常见的有：

```text
node_modules
dist
```

- `node_modules` 体积巨大，且和操作系统相关
- `dist` 是构建产物，云端会重新生成

如果文件已被跟踪后才加入忽略规则，需要先从索引移除：

```bash
git rm -r --cached node_modules dist
```

### 七、与部署的关系

把源码推送到 GitHub 后，Cloudflare Pages 会自动拉取代码并执行构建：

1. `npm ci` 安装依赖
2. `npm run build` 生成 `dist`
3. 发布到 CDN

因此仓库只需要保存源码，每次 push 都会触发自动部署。

### 小结

- 第一次：init → add → commit → remote → push -u
- 日常：add → commit → push
- 出问题先看 `git status` 和报错提示
- `dist`、`node_modules` 永远不进仓库
