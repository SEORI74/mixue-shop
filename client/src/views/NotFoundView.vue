<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <main class="not-found">
    <div class="not-found-card">
      <p class="not-found-code">404</p>
      <h1>页面走丢了</h1>
      <p>你访问的页面不存在，可能是地址输入有误。</p>
      <div class="not-found-actions">
        <RouterLink :to="{ name: 'home' }" class="btn btn-primary">返回官网首页</RouterLink>
        <RouterLink :to="{ name: 'admin-products' }" class="btn btn-outline">进入管理后台</RouterLink>
      </div>
    </div>
  </main>
</template>
