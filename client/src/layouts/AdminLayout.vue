<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <div class="admin-app">
    <header class="admin-header">
      <div class="container admin-header-inner">
        <RouterLink :to="{ name: 'admin-products' }" class="brand" aria-label="管理后台首页">
          <span class="brand-mark" aria-hidden="true">雪</span>
          <span class="brand-text">
            <strong>蜜雪冰城</strong>
            <small>管理后台</small>
          </span>
        </RouterLink>

        <nav class="admin-nav" aria-label="后台导航">
          <RouterLink :to="{ name: 'admin-products' }" class="nav-link">饮品管理</RouterLink>
          <RouterLink to="/" class="nav-link">返回官网</RouterLink>
        </nav>
      </div>
    </header>

    <main class="admin-main">
      <div class="container">
        <RouterView />
      </div>
    </main>
  </div>
</template>
