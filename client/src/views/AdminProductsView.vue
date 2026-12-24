<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { deleteProduct, listProducts } from '../api/products';
import { formatPrice } from '../utils/format';

const route = useRoute();

const products = ref([]);
const loading = ref(true);
const error = ref('');
const notice = ref('');
const deletingId = ref(null);

const totalCount = computed(() => products.value.length);

// 新增或编辑成功后会跳回列表并带上 ?saved=...，在这里显示一次提示。
watch(
  () => route.query.saved,
  (saved) => {
    if (saved === 'created') notice.value = '饮品已新增，官网菜单会同步显示。';
    else if (saved === 'updated') notice.value = '饮品信息已保存。';
  },
  { immediate: true }
);

async function loadProducts() {
  loading.value = true;
  error.value = '';
  try {
    products.value = await listProducts();
  } catch (err) {
    products.value = [];
    error.value = err.message || '饮品列表加载失败，请稍后重试。';
  } finally {
    loading.value = false;
  }
}

async function removeProduct(product) {
  if (deletingId.value !== null) return;
  const confirmed = window.confirm(`确定删除「${product.name}」吗？删除后无法恢复。`);
  if (!confirmed) return;

  deletingId.value = product.id;
  error.value = '';
  notice.value = '';
  try {
    await deleteProduct(product.id);
    await loadProducts();
    notice.value = `已删除「${product.name}」。`;
  } catch (err) {
    error.value = err.message || '删除失败，请稍后重试。';
  } finally {
    deletingId.value = null;
  }
}

function handleImageError(event) {
  const image = event.currentTarget;
  if (!image.dataset.fallback) {
    image.dataset.fallback = 'true';
    image.src = '/images/default.svg';
  }
}

onMounted(loadProducts);
</script>

<template>
  <div class="admin-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">PRODUCTS</p>
        <h1>饮品管理</h1>
        <p class="page-desc">在这里新增、编辑或删除官网展示的饮品。</p>
      </div>
      <RouterLink :to="{ name: 'admin-product-new' }" class="btn btn-primary">
        ＋ 新增饮品
      </RouterLink>
    </div>

    <div v-if="notice" class="alert alert-success" role="status">
      <span>{{ notice }}</span>
      <button type="button" class="alert-close" aria-label="关闭提示" @click="notice = ''">×</button>
    </div>

    <div v-if="error" class="alert alert-error" role="alert">
      <span>{{ error }}</span>
      <button type="button" class="btn btn-sm btn-outline" @click="loadProducts">重试</button>
    </div>

    <section class="table-panel">
      <div class="table-panel-head">
        <h2>饮品列表</h2>
        <span v-if="!loading && !error" class="table-count">共 {{ totalCount }} 条</span>
      </div>

      <div v-if="loading" class="state-card">
        <span class="loading-dot" aria-hidden="true"></span>
        正在加载饮品列表…
      </div>

      <div v-else-if="!error && products.length === 0" class="state-card empty-state">
        <div class="empty-icon" aria-hidden="true">＋</div>
        <h3>还没有饮品</h3>
        <p>先新增第一款饮品，保存后官网首页就会显示它。</p>
        <RouterLink :to="{ name: 'admin-product-new' }" class="btn btn-primary">
          新增第一款饮品
        </RouterLink>
      </div>

      <div v-else-if="products.length > 0" class="table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th scope="col">图片</th>
              <th scope="col">名称</th>
              <th scope="col">分类</th>
              <th scope="col">价格</th>
              <th scope="col">库存</th>
              <th scope="col">简介</th>
              <th scope="col" class="actions-col">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in products" :key="product.id">
              <td>
                <img
                  class="table-thumb"
                  :src="product.imageUrl || '/images/default.svg'"
                  :alt="product.name"
                  @error="handleImageError"
                />
              </td>
              <td class="name-cell">
                <strong>{{ product.name }}</strong>
                <small>#{{ product.id }}</small>
              </td>
              <td><span class="category-tag">{{ product.category }}</span></td>
              <td class="price-cell">¥{{ formatPrice(product.price) }}</td>
              <td>
                <span :class="['stock-number', { zero: Number(product.stock) === 0 }]">
                  {{ product.stock }} 杯
                </span>
              </td>
              <td class="desc-cell" :title="product.description">
                {{ product.description || '—' }}
              </td>
              <td>
                <div class="row-actions">
                  <RouterLink
                    :to="{ name: 'admin-product-edit', params: { id: product.id } }"
                    class="btn btn-sm btn-outline"
                  >
                    编辑
                  </RouterLink>
                  <button
                    type="button"
                    class="btn btn-sm btn-danger"
                    :disabled="deletingId === product.id"
                    @click="removeProduct(product)"
                  >
                    {{ deletingId === product.id ? '删除中…' : '删除' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
