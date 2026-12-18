import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router';
import { componentIds } from './data/catalog';

const componentPages = import.meta.glob('./pages/components/*.vue');

const foundationRoutes: RouteRecordRaw[] = [
  { path: '/foundations/color', component: () => import('./pages/foundations/ColorPage.vue') },
  { path: '/foundations/typography', component: () => import('./pages/foundations/TypographyPage.vue') },
  { path: '/foundations/shapes', component: () => import('./pages/foundations/ShapesPage.vue') },
  { path: '/foundations/motion', component: () => import('./pages/foundations/MotionPage.vue') },
  { path: '/foundations/elevation', component: () => import('./pages/foundations/ElevationPage.vue') },
  { path: '/foundations/states', component: () => import('./pages/foundations/StatesPage.vue') },
  { path: '/foundations/accessibility', component: () => import('./pages/foundations/AccessibilityPage.vue') },
  { path: '/foundations/adaptive', component: () => import('./pages/foundations/AdaptivePage.vue') },
  { path: '/foundations/icons', component: () => import('./pages/foundations/IconsPage.vue') },
];

const componentRoutes: RouteRecordRaw[] = componentIds.map((id) => {
  const loader = componentPages[`./pages/components/${id}.vue`];
  return {
    path: `/components/${id}`,
    component: loader ?? (() => import('./pages/NotFoundPage.vue')),
  } as RouteRecordRaw;
});

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [
    { path: '/', component: () => import('./pages/HomePage.vue') },
    ...foundationRoutes,
    ...componentRoutes,
    { path: '/migrations', component: () => import('./pages/MigrationsPage.vue') },
    { path: '/traceability', component: () => import('./pages/TraceabilityPage.vue') },
    { path: '/:pathMatch(.*)*', component: () => import('./pages/NotFoundPage.vue') },
  ],
});
