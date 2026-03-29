import { createRouter, createWebHistory } from 'vue-router';
import auth from '../components/auth.vue';
import home from '../components/home.vue';
import salespoint from '../components/salespoint.vue';
import warehouse from '../components/warehouse.vue';

const routes = [
  {
    path: '/auth',
    name: 'auth',
    component: auth
  },
  {
    path: '/home',
    name: 'home',
    component: home
  },
  {
    path: '/salespoint',
    name: 'salespoint',
    component: salespoint
  },
  {
    path: '/warehouse',
    name: 'warehouse',
    component: warehouse
  }

];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;