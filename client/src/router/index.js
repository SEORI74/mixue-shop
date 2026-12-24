import { createRouter, createWebHistory } from 'vue-router';
import PublicLayout from '../layouts/PublicLayout.vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import HomeView from '../views/HomeView.vue';
import ProductDetailView from '../views/ProductDetailView.vue';
import AdminProductsView from '../views/AdminProductsView.vue';
import AdminProductFormView from '../views/AdminProductFormView.vue';
import NotFoundView from '../views/NotFoundView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: PublicLayout,
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'products/:id(\\d+)', name: 'product-detail', component: ProductDetailView, props: true }
      ]
    },
    {
      path: '/admin',
      component: AdminLayout,
      children: [
        { path: '', redirect: { name: 'admin-products' } },
        { path: 'products', name: 'admin-products', component: AdminProductsView },
        { path: 'products/new', name: 'admin-product-new', component: AdminProductFormView },
        {
          path: 'products/:id(\\d+)/edit',
          name: 'admin-product-edit',
          component: AdminProductFormView,
          props: true
        }
      ]
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, behavior: 'smooth' };
    return { top: 0 };
  }
});

export default router;
