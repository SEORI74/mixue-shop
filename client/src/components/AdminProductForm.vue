<script setup>
import { computed, reactive, ref, watch } from 'vue';

const props = defineProps({
  initialValue: {
    type: Object,
    required: true
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  saving: {
    type: Boolean,
    default: false
  },
  saveError: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['submit', 'cancel']);

// reactive：集中管理表单字段与各字段的校验提示。
const form = reactive({
  name: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  imageUrl: ''
});

const errors = reactive({
  name: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  imageUrl: ''
});

const previewFailed = ref(false);

const previewSrc = computed(() => {
  if (previewFailed.value || !form.imageUrl.trim()) return '/images/default.svg';
  return form.imageUrl.trim();
});

const submitText = computed(() => {
  if (props.saving) return '保存中…';
  return props.isEdit ? '保存修改' : '新增饮品';
});

function resetForm(value = {}) {
  form.name = value.name ?? '';
  form.category = value.category ?? '';
  form.price = value.price === undefined || value.price === null ? '' : String(value.price);
  form.stock = value.stock === undefined || value.stock === null ? '' : String(value.stock);
  form.description = value.description ?? '';
  form.imageUrl = value.imageUrl ?? '';
  for (const key of Object.keys(errors)) errors[key] = '';
  previewFailed.value = false;
}

// 父组件传入的饮品信息变化时（例如加载完成），同步到可编辑的表单里。
watch(
  () => props.initialValue,
  (value) => resetForm(value),
  { immediate: true, deep: true }
);

watch(
  () => form.imageUrl,
  () => {
    previewFailed.value = false;
  }
);

// watch 监听输入值变化，输入后及时清除这一项的错误提示。
watch(
  () => [form.name, form.category, form.price, form.stock, form.description, form.imageUrl],
  () => {
    for (const key of Object.keys(errors)) errors[key] = '';
  }
);

function validate() {
  for (const key of Object.keys(errors)) errors[key] = '';
  const name = form.name.trim();
  const category = form.category.trim();
  const priceText = form.price.trim();
  const stockText = form.stock.trim();
  const description = form.description.trim();
  const imageUrl = form.imageUrl.trim();

  if (!name) errors.name = '请输入饮品名称';
  else if (name.length > 60) errors.name = '饮品名称不能超过 60 个字符';

  if (!category) errors.category = '请输入饮品分类';
  else if (category.length > 30) errors.category = '饮品分类不能超过 30 个字符';

  if (!priceText) errors.price = '请输入价格';
  else if (!/^\d+(\.\d{1,2})?$/.test(priceText)) errors.price = '价格应为非负数字，最多保留两位小数';
  else if (Number(priceText) > 999999.99) errors.price = '价格不能超过 999999.99';

  if (!stockText) errors.stock = '请输入库存数量';
  else if (!/^\d+$/.test(stockText)) errors.stock = '库存应为非负整数';
  else if (Number(stockText) > 999999) errors.stock = '库存不能超过 999999';

  if (description.length > 500) errors.description = '饮品简介不能超过 500 个字符';

  if (imageUrl.length > 500) errors.imageUrl = '图片地址不能超过 500 个字符';
  else if (imageUrl && !/^(\/(?!\/)|https?:\/\/)\S+$/i.test(imageUrl)) {
    errors.imageUrl = '请填写以 / 开头的站内路径，或 http(s) 图片地址';
  }

  return !Object.values(errors).some(Boolean);
}

function handleSubmit() {
  if (props.saving || !validate()) return;
  emit('submit', {
    name: form.name.trim(),
    category: form.category.trim(),
    price: Number(form.price.trim()),
    stock: Number(form.stock.trim()),
    description: form.description.trim(),
    imageUrl: form.imageUrl.trim()
  });
}
</script>

<template>
  <form class="product-form" novalidate autocomplete="off" @submit.prevent="handleSubmit">
    <div v-if="saveError" class="alert alert-error" role="alert">
      <span>{{ saveError }}</span>
    </div>

    <section class="form-card">
      <div class="form-card-heading">
        <h2>基本信息</h2>
        <p>带 <span class="required">*</span> 的为必填项。</p>
      </div>

      <div class="form-grid">
        <div class="field">
          <label for="product-name">饮品名称 <span class="required">*</span></label>
          <input
            id="product-name"
            v-model="form.name"
            type="text"
            maxlength="60"
            placeholder="例如：珍珠奶茶"
            :aria-invalid="Boolean(errors.name)"
            :aria-describedby="errors.name ? 'product-name-error' : undefined"
          />
          <p v-if="errors.name" id="product-name-error" class="field-error">{{ errors.name }}</p>
        </div>

        <div class="field">
          <label for="product-category">饮品分类 <span class="required">*</span></label>
          <input
            id="product-category"
            v-model="form.category"
            type="text"
            maxlength="30"
            placeholder="例如：奶茶、果茶、冰淇淋"
            :aria-invalid="Boolean(errors.category)"
            :aria-describedby="errors.category ? 'product-category-error' : undefined"
          />
          <p v-if="errors.category" id="product-category-error" class="field-error">
            {{ errors.category }}
          </p>
        </div>

        <div class="field">
          <label for="product-price">价格（元） <span class="required">*</span></label>
          <input
            id="product-price"
            v-model="form.price"
            type="text"
            inputmode="decimal"
            maxlength="9"
            placeholder="例如：8.00"
            :aria-invalid="Boolean(errors.price)"
            :aria-describedby="errors.price ? 'product-price-error' : undefined"
          />
          <p v-if="errors.price" id="product-price-error" class="field-error">{{ errors.price }}</p>
        </div>

        <div class="field">
          <label for="product-stock">库存（杯） <span class="required">*</span></label>
          <input
            id="product-stock"
            v-model="form.stock"
            type="text"
            inputmode="numeric"
            maxlength="6"
            placeholder="例如：100"
            :aria-invalid="Boolean(errors.stock)"
            :aria-describedby="errors.stock ? 'product-stock-error' : undefined"
          />
          <p v-if="errors.stock" id="product-stock-error" class="field-error">{{ errors.stock }}</p>
        </div>

        <div class="field field-full">
          <div class="label-row">
            <label for="product-description">饮品简介（选填）</label>
            <span class="char-count">{{ form.description.length }} / 500</span>
          </div>
          <textarea
            id="product-description"
            v-model="form.description"
            rows="4"
            maxlength="500"
            placeholder="简单介绍一下口味、原料或特色"
            :aria-invalid="Boolean(errors.description)"
            :aria-describedby="errors.description ? 'product-description-error' : undefined"
          ></textarea>
          <p v-if="errors.description" id="product-description-error" class="field-error">
            {{ errors.description }}
          </p>
        </div>
      </div>
    </section>

    <section class="form-card form-card-image">
      <div class="image-fields">
        <div class="form-card-heading">
          <h2>饮品图片</h2>
          <p>选填。没有图片时会使用默认占位图。</p>
        </div>

        <div class="field">
          <label for="product-image">图片地址</label>
          <input
            id="product-image"
            v-model="form.imageUrl"
            type="text"
            maxlength="500"
            list="image-options"
            placeholder="/images/milk-tea.svg 或 https://..."
            :aria-invalid="Boolean(errors.imageUrl)"
            :aria-describedby="errors.imageUrl ? 'product-image-error' : 'product-image-hint'"
          />
          <datalist id="image-options">
            <option value="/images/milk-tea.svg"></option>
            <option value="/images/fruit-tea.svg"></option>
            <option value="/images/lemonade.svg"></option>
            <option value="/images/ice-cream.svg"></option>
            <option value="/images/coffee.svg"></option>
          </datalist>
          <p v-if="errors.imageUrl" id="product-image-error" class="field-error">
            {{ errors.imageUrl }}
          </p>
          <p v-else id="product-image-hint" class="field-hint">
            可填写项目自带的示例图片路径，或任意可访问的 http(s) 图片链接。
          </p>
        </div>
      </div>

      <div class="image-preview">
        <img :src="previewSrc" alt="饮品图片预览" @error="previewFailed = true" />
        <span>图片预览</span>
      </div>
    </section>

    <div class="form-actions">
      <button type="button" class="btn btn-outline" :disabled="saving" @click="emit('cancel')">
        取消
      </button>
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ submitText }}
      </button>
    </div>
  </form>
</template>
