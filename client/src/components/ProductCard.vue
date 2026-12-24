<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { formatPrice } from '../utils/format';

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const imageFailed = ref(false);

// 列表刷新后如果换了图片地址，允许重新尝试加载。
watch(
  () => props.product.imageUrl,
  () => {
    imageFailed.value = false;
  }
);

const imageSrc = computed(() => {
  if (imageFailed.value || !props.product.imageUrl) return '/images/default.svg';
  return props.product.imageUrl;
});

const soldOut = computed(() => Number(props.product.stock) <= 0);
</script>

<template>
  <article class="product-card">
    <div class="product-media">
      <img
        :src="imageSrc"
        :alt="product.name"
        loading="lazy"
        @error="imageFailed = true"
      />
      <span v-if="soldOut" class="sold-out-tag">暂时售罄</span>
    </div>

    <div class="product-body">
      <span class="category-tag">{{ product.category }}</span>
      <h3>{{ product.name }}</h3>
      <p class="product-desc">{{ product.description || '暂无简介' }}</p>
      <div class="product-footer">
        <span class="price"><small>¥</small>{{ formatPrice(product.price) }}</span>
        <RouterLink
          :to="{ name: 'product-detail', params: { id: product.id } }"
          class="detail-link"
          :aria-label="`查看${product.name}详情`"
        >
          查看详情 <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </div>
  </article>
</template>
