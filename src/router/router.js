import { createRouter, createWebHistory } from "vue-router"
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: "/",
    name: "login",
    component: () => import("../views/login.vue")
  },
  {
    path: "/dashboard",
    component: () => import("../layout/dashboard.vue"),
    meta: { requiresAuth: true },
    children: [
      {
        path: "overview",
        name: "overview",
        component: () => import("../views/overview.vue")
      },
      {
        path: "branch-details",
        name: "branch-details",
        component: () => import("../views/branch-details.vue"),
        meta: { requiresDirector: true }
      },
      {
        path: "stock",
        name: "stock",
        component: () => import("../views/stock.vue")
      },
      {
        path: "procurement",
        name: "procurement",
        component: () => import("../views/procurement.vue")
      },
      {
        path: "sales",
        name: "sales",
        component: () => import("../views/sales.vue")
      },
      {
        path: "credit-sales",
        name: "credit-sales",
        component: () => import("../views/credit-sales.vue")
      },
      {
        path: "report",
        name: "report",
        component: () => import("../views/report.vue")
      },
      {
        path: "profile",
        name: "profile",
        component: () => import("../views/profile.vue")
      },
      {
        path: "manager-dashboard",
        name: "manager-dashboard",
        component: () => import("../views/manager-dashboard.vue"),
        meta: { requiresManager: true }
      },
      {
        path: "director-dashboard",
        name: "director-dashboard",
        component: () => import("../views/director-dashboard.vue"),
        meta: { requiresDirector: true }
      },
      {
        path: "admin",
        name: "admin-dashboard",
        component: () => import("../views/admin/dashboard.vue"),
        meta: { requiresAdmin: true }
      },
      {
        path: "admin/users",
        name: "admin-users",
        component: () => import("../views/admin/users.vue"),
        meta: { requiresAdmin: true }
      },
      {
        path: "admin/branches",
        name: "admin-branches",
        component: () => import("../views/admin/branches.vue"),
        meta: { requiresAdmin: true }
      },
      {
        path: "admin/logs",
        name: "admin-logs",
        component: () => import("../views/admin/logs.vue"),
        meta: { requiresAdmin: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore();
  
  // Try to restore user session from token on refresh
  if (!auth.user && auth.token) {
    await auth.hydrateUser();
  }

  auth.checkTokenAndLogout();

  // Handle default dashboard entry points
  if (to.path === '/dashboard' || to.path === '/dashboard/overview') {
    if (auth.isDirector) return next('/dashboard/director-dashboard');
    if (auth.isBranchManager) return next('/dashboard/manager-dashboard');
    if (auth.isSalesAgent) return next('/dashboard/sales');
    if (auth.user?.role === 'admin') return next('/dashboard/admin');
    return next('/'); // Fallback if no role matched
  }

  // Authentication check
  if (to.matched.some(record => record.meta.requiresAuth) && !auth.isAuthenticated) {
    return next({ path: '/' });
  }

  // Role-based access control
  const userRole = auth.user?.role;

  if (to.meta.requiresAdmin && userRole !== 'admin') {
    return next('/dashboard');
  }
  if (to.meta.requiresManager && userRole !== 'manager') {
    return next('/dashboard');
  }
  if (to.meta.requiresDirector && userRole !== 'director') {
    return next('/dashboard');
  }

  next();
});

export default router
