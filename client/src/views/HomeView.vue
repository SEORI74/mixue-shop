<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { listProducts } from '../api/products';
import ProductCard from '../components/ProductCard.vue';

const products = ref([]);
const loading = ref(true);
const error = ref('');

const productCount = computed(() => products.value.length);

async function loadProducts() {
  loading.value = true;
  error.value = '';
  try {
    products.value = await listProducts();
  } catch (err) {
    products.value = [];
    error.value = err.message || '饮品加载失败，请稍后重试。';
  } finally {
    loading.value = false;
  }
}

onMounted(loadProducts);
</script>

<template>
  <div>
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-copy">
          <p class="hero-eyebrow">MIXUE · 高质平价</p>
          <h1>一口甜蜜，<br />清凉整个夏天。</h1>
          <p class="hero-text">
            新鲜现做的茶饮与冰淇淋，陪伴每一个简单的快乐时刻。
          </p>
          <a href="#menu" class="btn hero-btn">看看饮品菜单</a>
        </div>

        <div class="hero-art">
          <span class="hero-halo" aria-hidden="true"></span>
          <img src="/images/hero-cup.svg" alt="" class="hero-cup" />
          <span class="hero-sticker">新鲜现做</span>
        </div>
      </div>
    </section>

    <section id="menu" class="menu-section">
      <div class="container">
        <div class="section-heading">
          <div>
            <p class="eyebrow">OUR MENU</p>
            <h2>饮品菜单</h2>
            <p class="section-desc">每一款都来自后台数据库，管理员修改后会实时同步。</p>
          </div>
          <p v-if="!loading && !error" class="menu-count">共 {{ productCount }} 款饮品</p>
        </div>

        <div v-if="loading" class="state-card">
          <span class="loading-dot" aria-hidden="true"></span>
          正在加载饮品…
        </div>

        <div v-else-if="error" class="state-card error-state">
          <h3>饮品加载失败</h3>
          <p>{{ error }}</p>
          <button type="button" class="btn btn-primary" @click="loadProducts">重新加载</button>
        </div>

        <div v-else-if="products.length === 0" class="state-card empty-state">
          <div class="empty-icon" aria-hidden="true">茶</div>
          <h3>菜单还是空的</h3>
          <p>数据库中还没有饮品。请先到管理后台新增第一款饮品。</p>
          <RouterLink :to="{ name: 'admin-product-new' }" class="btn btn-primary">
            去新增饮品
          </RouterLink>
        </div>

        <div v-else class="product-grid">
          <ProductCard v-for="product in products" :key="product.id" :product="product" />
        </div>
      </div>
    </section>
  </div>
</template>
