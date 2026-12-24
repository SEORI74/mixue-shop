<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <div class="site">
    <header class="site-header">
      <div class="container header-inner">
        <RouterLink to="/" class="brand" aria-label="蜜雪冰城首页">
          <span class="brand-mark" aria-hidden="true">雪</span>
          <span class="brand-text">
            <strong>蜜雪冰城</strong>
            <small>MIXUE · 官网</small>
          </span>
        </RouterLink>

        <nav class="site-nav" aria-label="主导航">
          <RouterLink to="/" class="nav-link">首页</RouterLink>
          <RouterLink :to="{ path: '/', hash: '#menu' }" class="nav-link">饮品菜单</RouterLink>
          <RouterLink :to="{ name: 'admin-products' }" class="nav-link nav-admin">管理后台</RouterLink>
        </nav>
      </div>
    </header>

    <main>
      <RouterView />
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <div>
          <strong>蜜雪冰城</strong>
          <p>高质平价的美味</p>
        </div>
        <p class="footer-note">课程设计演示项目 · 饮品数据来自 MySQL 数据库</p>
      </div>
    </footer>
  </div>
</template>
