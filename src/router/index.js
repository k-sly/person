import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      name: 'index',
      path: '/',
      component: () => import('../view/index.vue'),
    },
    {
      name: 'projects',
      path: '/projects',
      component: () => import('../view/projects.vue'),
    },
    {
      name: 'article',
      path: '/article/:name',
      component: () => import('../view/article.vue'),
    },
  ],
})

export default router
