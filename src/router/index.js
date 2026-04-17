import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MainManagement from '../views/MainManagement.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    redirect: '/login'
  },
  {
    path: '/about',
    name: 'about',
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import(/* webpackChunkName: "about" */ '../views/AboutView.vue')
  },
  {
    path: '/login',
    name: 'login',
    component: () => import(/* webpackChunkName: "login" */ '../views/login.vue')
  },
  {
    path: '/register',
    name: 'register',
    component: () => import(/* webpackChunkName: "register" */ '../views/Register.vue')
  },
  {
    path: '/main',
    name: 'main',
    component: MainManagement,
    children: [
      {
        path: '',
        redirect: '/main/student/list'
      },
      // 学生管理子路由
      {
        path: 'student/list',
        name: 'mainStudentList',
        component: MainManagement
      },
      {
        path: 'student/add',
        name: 'mainAddStudent',
        component: MainManagement
      },
      // 教师管理子路由
      {
        path: 'teacher/list',
        name: 'mainTeacherList',
        component: MainManagement
      },
      {
        path: 'teacher/add',
        name: 'mainAddTeacher',
        component: MainManagement
      },
      // 统计分析子路由
      {
        path: 'statistics/student',
        name: 'mainStudentStatistics',
        component: MainManagement
      },
      {
        path: 'statistics/teacher',
        name: 'mainTeacherStatistics',
        component: MainManagement
      },
      // 系统日志
      {
        path: 'logs',
        name: 'mainLogs',
        component: MainManagement
      },
      // 校友圈
      {
        path: 'alumni',
        name: 'mainAlumni',
        component: MainManagement
      },
      // 系统设置
      {
        path: 'settings',
        name: 'mainSettings',
        component: MainManagement
      },
      // 信息菜单
      {
        path: 'info',
        name: 'mainInfo',
        component: MainManagement
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
