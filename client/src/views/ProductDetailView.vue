<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { getProduct } from '../api/products';
import { formatPrice } from '../utils/format';

const props = defineProps({
  id: {
    type: String,
    required: true
  }
});

const product = ref(null);
const loading = ref(true);
const error = ref('');
const imageFailed = ref(false);

const imageSrc = computed(() => {
  if (imageFailed.value || !product.value?.imageUrl) return '/images/default.svg';
  return product.value.imageUrl;
});
const soldOut = computed(() => Number(product.value?.stock) <= 0);

async function loadProduct() {
  loading.value = true;
  error.value = '';
  imageFailed.value = false;
  try {
    product.value = await getProduct(props.id);
  } catch (err) {
    product.value = null;
    error.value =
      err.status === 404 ? '这款饮品不存在，可能已经被删除。' : err.message || '饮品加载失败，请稍后重试。';
  } finally {
    loading.value = false;
  }
}

// 路由参数 id 改变时重新请求详情，例如从一款饮品直接跳到另一款。
watch(() => props.id, loadProduct, { immediate: true });
</script>

<template>
  <section class="detail-page">
    <div class="container">
      <RouterLink :to="{ path: '/', hash: '#menu' }" class="back-link">← 返回饮品菜单</RouterLink>

      <div v-if="loading" class="state-card">
        <span class="loading-dot" aria-hidden="true"></span>
        正在加载饮品信息…
      </div>

      <div v-else-if="error" class="state-card error-state">
        <h2>没有找到这款饮品</h2>
        <p>{{ error }}</p>
        <RouterLink :to="{ name: 'home' }" class="btn btn-primary">返回首页</RouterLink>
      </div>

      <article v-else-if="product" class="detail-card">
        <div class="detail-media">
          <img :src="imageSrc" :alt="product.name" @error="imageFailed = true" />
        </div>

        <div class="detail-info">
          <span class="category-tag">{{ product.category }}</span>
          <h1>{{ product.name }}</h1>
          <p class="detail-price"><small>¥</small>{{ formatPrice(product.price) }}</p>
          <p class="detail-desc">{{ product.description || '暂无简介' }}</p>

          <div class="detail-meta">
            <span class="stock-pill" :class="{ out: soldOut }">
              {{ soldOut ? '暂时售罄' : '现货供应' }}
            </span>
            <span>饮品编号 #{{ product.id }}</span>
          </div>

          <div class="detail-note">
            <strong>购买提示</strong>
            <p>本页面用于课程项目展示，不提供线上下单服务。</p>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
