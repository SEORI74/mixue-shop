<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { createProduct, getProduct, updateProduct } from '../api/products';
import AdminProductForm from '../components/AdminProductForm.vue';

const props = defineProps({
  id: {
    type: String,
    default: ''
  }
});

const router = useRouter();
const EMPTY_PRODUCT = Object.freeze({
  name: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  imageUrl: ''
});

const isEdit = computed(() => Boolean(props.id));
const loading = ref(false);
const loadError = ref('');
const product = ref(null);
const saving = ref(false);
const saveError = ref('');

async function loadProduct() {
  loading.value = true;
  loadError.value = '';
  product.value = null;
  try {
    product.value = await getProduct(props.id);
  } catch (err) {
    loadError.value =
      err.status === 404 ? '这款饮品不存在，可能已经被删除。' : err.message || '饮品信息加载失败。';
  } finally {
    loading.value = false;
  }
}

watch(
  () => props.id,
  (id) => {
    saveError.value = '';
    if (id) loadProduct();
    else {
      loading.value = false;
      loadError.value = '';
      product.value = null;
    }
  },
  { immediate: true }
);

async function saveProduct(payload) {
  if (saving.value) return;
  saving.value = true;
  saveError.value = '';
  try {
    if (isEdit.value) {
      await updateProduct(props.id, payload);
      await router.push({ name: 'admin-products', query: { saved: 'updated' } });
    } else {
      await createProduct(payload);
      await router.push({ name: 'admin-products', query: { saved: 'created' } });
    }
  } catch (err) {
    const details = err.errors ? Object.values(err.errors).join('；') : '';
    saveError.value = details || err.message || '保存失败，请稍后重试。';
  } finally {
    saving.value = false;
  }
}

function goBack() {
  if (!saving.value) router.push({ name: 'admin-products' });
}
</script>

<template>
  <div class="admin-page">
    <div class="page-heading">
      <div>
        <RouterLink :to="{ name: 'admin-products' }" class="back-link">← 返回饮品管理</RouterLink>
        <h1>{{ isEdit ? '编辑饮品' : '新增饮品' }}</h1>
        <p class="page-desc">
          {{ isEdit ? '修改下面的信息，保存后官网会同步更新。' : '填写饮品信息，保存后会立即出现在官网菜单中。' }}
        </p>
      </div>
    </div>

    <div v-if="isEdit && loading" class="state-card">
      <span class="loading-dot" aria-hidden="true"></span>
      正在加载饮品信息…
    </div>

    <div v-else-if="isEdit && loadError" class="state-card error-state">
      <h2>无法编辑这款饮品</h2>
      <p>{{ loadError }}</p>
      <RouterLink :to="{ name: 'admin-products' }" class="btn btn-primary">返回饮品管理</RouterLink>
    </div>

    <AdminProductForm
      v-else
      :initial-value="product || EMPTY_PRODUCT"
      :is-edit="isEdit"
      :saving="saving"
      :save-error="saveError"
      @submit="saveProduct"
      @cancel="goBack"
    />
  </div>
</template>
