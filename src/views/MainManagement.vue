<template>
  <div class="main-management">
    <el-container class="container">
      <!-- 头部 -->
      <el-header class="header">
        <div class="header-left">
          <div class="logo">
            <img class="header-bjut-logo" src="/bjut.png" alt="北京工业大学校徽" />
          </div>
          <h1 class="title">学校管理系统</h1>
        </div>
        <div class="header-right">
          <div class="user-info">
            <el-button class="ai-btn" type="text" @click="aiOpen = true">
              <el-icon><ChatDotRound /></el-icon>
              <span class="ai-btn-text">AI</span>
            </el-button>
            <el-avatar :size="40" :src="userAvatar" />
            <span class="username">{{ user.username || '未登录' }}</span>
            <el-dropdown>
              <el-button type="text" class="dropdown-btn">
                <el-icon><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>
      
      <el-container class="main-container">
        <!-- 侧边栏 -->
        <el-aside class="sidebar">
          <el-menu
            :default-active="activeMenu"
            class="sidebar-menu"
            router
            @select="handleMenuSelect"
          >
            <!-- 学生管理菜单 -->
            <el-sub-menu index="student">
              <template #title>
                <el-icon><User /></el-icon>
                <span>学生管理</span>
              </template>
              <el-menu-item index="/main/student/list">
                <el-icon><List /></el-icon>
                <span>学生列表</span>
              </el-menu-item>
              <el-menu-item index="/main/student/add">
                <el-icon><Plus /></el-icon>
                <span>修改学生</span>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 教师管理菜单 -->
            <el-sub-menu index="teacher">
              <template #title>
                <el-icon><Avatar /></el-icon>
                <span>教师管理</span>
              </template>
              <el-menu-item index="/main/teacher/list">
                <el-icon><List /></el-icon>
                <span>教师列表</span>
              </el-menu-item>
              <el-menu-item index="/main/teacher/add">
                <el-icon><Plus /></el-icon>
                <span>修改教师</span>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 统计分析菜单 -->
            <el-sub-menu index="statistics">
              <template #title>
                <el-icon><DataAnalysis /></el-icon>
                <span>统计分析</span>
              </template>
              <el-menu-item index="/main/statistics/student">
                <el-icon><User /></el-icon>
                <span>学生统计</span>
              </el-menu-item>
              <el-menu-item index="/main/statistics/teacher">
                <el-icon><Avatar /></el-icon>
                <span>教师统计</span>
              </el-menu-item>
            </el-sub-menu>
            
            <!-- 系统日志菜单 -->
            <el-menu-item index="/main/logs">
              <el-icon><Document /></el-icon>
              <span>系统日志</span>
            </el-menu-item>
            
            <!-- 校友圈菜单 -->
            <el-menu-item index="/main/alumni">
              <el-icon><ChatLineSquare /></el-icon>
              <span>校友圈</span>
            </el-menu-item>
            
            <!-- 信息菜单 -->
            <el-menu-item index="/main/info">
              <el-icon><InfoFilled /></el-icon>
              <span>信息</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
        
        <!-- 主内容区 -->
        <el-main class="content">
          <AIAssistant v-model="aiOpen" :students="students" :teachers="teachers" />
          <!-- 学生管理 -->
          <StudentManagement
            v-if="activeMenu.startsWith('/main/student')"
            :students="students"
            :user="user"
            :active-menu="activeMenu"
            @update:students="handleUpdateStudents"
            @log="handleLog"
            ref="studentManagementRef"
          />
          
          <!-- 教师管理 -->
          <TeacherManagement
            v-if="activeMenu.startsWith('/main/teacher')"
            :teachers="teachers"
            :user="user"
            :active-menu="activeMenu"
            @update:teachers="handleUpdateTeachers"
            @log="handleLog"
            ref="teacherManagementRef"
          />
          
          <!-- 统计分析 -->
          <Statistics
            v-if="activeMenu.startsWith('/main/statistics')"
            :type="statisticsType"
            :students="students"
            :teachers="teachers"
          />
          
          <!-- 系统日志 -->
          <SystemLogs
            v-if="activeMenu === '/main/logs'"
            :logs="logs"
            :user="user"
            @update:logs="handleUpdateLogs"
          />
          
          <!-- 校友圈 -->
          <AlumniCircle
            v-if="activeMenu === '/main/alumni'"
            :posts="posts"
            :user="user"
            :user-avatar="userAvatar"
            @update:posts="handleUpdatePosts"
            @log="handleLog"
          />
          
          <!-- 信息菜单 -->
          <div v-if="activeMenu === '/main/info'" class="info-page">
            <div class="page-header">
              <h2 class="page-title">学校信息</h2>
            </div>
            
            <!-- 学校基本信息 -->
            <el-card class="info-card">
              <div class="school-details">
                <h3>北京工业大学</h3>
                <p><strong>英文名称：</strong>Beijing University of Technology</p>
                <p><strong>地址：</strong>北京市朝阳区平乐园100号</p>
                <p><strong>邮编：</strong>100124</p>
                <p><strong>电话：</strong>010-67391666</p>
                <p><strong>传真：</strong>010-67392326</p>
                <p><strong>网址：</strong><a href="https://www.bjut.edu.cn" target="_blank">https://www.bjut.edu.cn</a></p>
              </div>
            </el-card>
            
            <!-- 校长信箱 -->
            <el-card class="info-card" style="margin-top: 20px;">
              <template #header>
                <div class="card-header">
                  <span>校长信箱</span>
                </div>
              </template>
              <div class="principal-email">
                <p>校长信箱：<a href="mailto:president@bjut.edu.cn">president@bjut.edu.cn</a></p>
                <p>用于接收师生员工和社会各界对学校发展的建议和意见</p>
              </div>
            </el-card>
            
            <!-- 学校通知 -->
            <el-card class="info-card" style="margin-top: 20px;">
              <template #header>
                <div class="card-header">
                  <span>学校通知</span>
                </div>
              </template>
              <div class="school-notices">
                <el-timeline>
                  <el-timeline-item timestamp="2026-04-15" placement="top">
                    <el-card>
                      <h4>关于2026年暑期放假安排的通知</h4>
                      <p>根据学校工作安排，2026年暑期放假时间为7月15日至8月31日，9月1日正式开学。</p>
                    </el-card>
                  </el-timeline-item>
                  <el-timeline-item timestamp="2026-04-10" placement="top">
                    <el-card>
                      <h4>2026年春季学期课程调整通知</h4>
                      <p>因教师培训安排，部分课程时间进行调整，请同学们关注教务系统通知。</p>
                    </el-card>
                  </el-timeline-item>
                  <el-timeline-item timestamp="2026-04-05" placement="top">
                    <el-card>
                      <h4>校园安全隐患排查通知</h4>
                      <p>为确保校园安全，学校将于近期开展安全隐患排查工作，请各单位配合。</p>
                    </el-card>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </el-card>
            
            <!-- 学校简介 -->
            <el-card class="info-card" style="margin-top: 20px;">
              <template #header>
                <div class="card-header">
                  <span>学校简介</span>
                </div>
              </template>
              <div class="school-intro">
                <p>北京工业大学创建于1960年，是一所以工为主，工、理、经、管、文、法、艺术相结合的多科性市属重点大学。学校是国家“211工程”重点建设大学，也是北京市重点建设的高水平研究型大学。</p>
                <p>学校设有17个学院，拥有多个国家级重点学科和北京市重点学科，在人才培养、科学研究、社会服务等方面取得了显著成就。</p>
                <p>学校秉承“不息为体，日新为道”的校训，坚持“立足北京、服务首都、面向全国、走向世界”的办学定位，致力于培养具有创新精神和实践能力的高素质人才。</p>
              </div>
            </el-card>
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  School, ArrowDown, List, Plus, DataAnalysis, 
  Setting, User, Avatar, Document, ChatLineSquare, InfoFilled, ChatDotRound
} from '@element-plus/icons-vue';

import StudentManagement from '@/components/StudentManagement.vue';
import TeacherManagement from '@/components/TeacherManagement.vue';
import Statistics from '@/components/Statistics.vue';
import SystemLogs from '@/components/SystemLogs.vue';
import AlumniCircle from '@/components/AlumniCircle.vue';
import AIAssistant from '@/components/AIAssistant.vue';

import { useLocalStorage } from '@/composables/useLocalStorage';
import { useLogs } from '@/composables/useLogs';

const router = useRouter();
const route = useRoute();

const user = ref(JSON.parse(localStorage.getItem('user') || '{}'));
const userAvatar = ref('/avatar.png');

const activeMenu = ref('/main/student/list');
const aiOpen = ref(false);

const profileForm = ref({
  username: user.value.username || '',
  userType: user.value.userType || '',
  email: user.value.email || ''
});

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const students = ref([]);
const teachers = ref([]);
const posts = ref([]);

const { logs, loadLogs, addLog, saveLogs } = useLogs();
const studentManagementRef = ref(null);
const teacherManagementRef = ref(null);

const statisticsType = computed(() => {
  if (activeMenu.value === '/main/statistics/student') return 'student';
  if (activeMenu.value === '/main/statistics/teacher') return 'teacher';
  return 'student';
});

const handleMenuSelect = (index) => {
  activeMenu.value = index;
  
  if (index === '/main/student/list' && studentManagementRef.value) {
    studentManagementRef.value.setView('list');
  } else if (index === '/main/student/add' && studentManagementRef.value) {
    studentManagementRef.value.setView('add');
  } else if (index === '/main/teacher/list' && teacherManagementRef.value) {
    teacherManagementRef.value.setView('list');
  } else if (index === '/main/teacher/add' && teacherManagementRef.value) {
    teacherManagementRef.value.setView('add');
  }
};

const goToSettings = () => {
  activeMenu.value = '/main/info';
};

const handleLogout = () => {
  addLog('退出', '系统', `${user.value.username} 退出登录`);
  localStorage.removeItem('user');
  ElMessage({
    message: '已退出登录',
    type: 'info',
    duration: 1500
  });
  router.push('/login');
};

const handleUpdateStudents = (newStudents) => {
  students.value = newStudents;
  localStorage.setItem('students', JSON.stringify(newStudents));
};

const handleUpdateTeachers = (newTeachers) => {
  teachers.value = newTeachers;
  localStorage.setItem('teachers', JSON.stringify(newTeachers));
};

const handleUpdateLogs = (newLogs) => {
  logs.value = newLogs;
  saveLogs();
};

const handleUpdatePosts = (newPosts) => {
  posts.value = newPosts;
  localStorage.setItem('alumniPosts', JSON.stringify(newPosts));
};

const handleLog = (action, module, description) => {
  addLog(action, module, description, user.value);
};

const loadSampleData = () => {
    // 强制更新教师数据，确保有10条记录
    teachers.value = [
      { id: 'T001', name: '张教授', gender: '男', age: 45, department: '软件工程', title: '教授', email: 'zhang@school.edu', phone: '13800138000' },
      { id: 'T002', name: '李副教授', gender: '女', age: 38, department: '计算机科学', title: '副教授', email: 'li@school.edu', phone: '13900139000' },
      { id: 'T003', name: '王讲师', gender: '男', age: 32, department: '信息安全', title: '讲师', email: 'wang@school.edu', phone: '13700137000' },
      { id: 'T004', name: '刘教授', gender: '男', age: 50, department: '数学', title: '教授', email: 'liu@school.edu', phone: '13800138001' },
      { id: 'T005', name: '陈副教授', gender: '女', age: 42, department: '物理', title: '副教授', email: 'chen@school.edu', phone: '13900139001' },
      { id: 'T006', name: '杨讲师', gender: '女', age: 28, department: '软件工程', title: '讲师', email: 'yang@school.edu', phone: '13700137001' },
      { id: 'T007', name: '马助教', gender: '男', age: 26, department: '计算机科学', title: '助教', email: 'ma@school.edu', phone: '13600136001' },
      { id: 'T008', name: '周教授', gender: '女', age: 48, department: '信息安全', title: '教授', email: 'zhou@school.edu', phone: '13500135001' },
      { id: 'T009', name: '吴讲师', gender: '男', age: 35, department: '数学', title: '讲师', email: 'wu@school.edu', phone: '13400134001' },
      { id: 'T010', name: '郑副教授', gender: '女', age: 40, department: '物理', title: '副教授', email: 'zheng@school.edu', phone: '13300133001' },
      { id: 'T011', name: '孙教授', gender: '男', age: 52, department: '软件工程', title: '教授', email: 'sun@school.edu', phone: '13200132001' },
      { id: 'T012', name: '林讲师', gender: '女', age: 30, department: '计算机科学', title: '讲师', email: 'lin@school.edu', phone: '13100131001' }
    ];
    localStorage.setItem('teachers', JSON.stringify(teachers.value));
    
    // 强制更新学生数据，确保有10条记录
    students.value = [
      { id: '2024001', name: '张三', gender: '男', age: 18, class: '软件工程', email: 'zhangsan@example.com', phone: '13800138001' },
      { id: '2024002', name: '李四', gender: '女', age: 19, class: '计算机科学', email: 'lisi@example.com', phone: '13900139002' },
      { id: '2024003', name: '王五', gender: '男', age: 18, class: '信息安全', email: 'wangwu@example.com', phone: '13700137003' },
      { id: '2024004', name: '赵六', gender: '女', age: 20, class: '软件工程', email: 'zhaoliu@example.com', phone: '13600136004' },
      { id: '2024005', name: '钱七', gender: '男', age: 19, class: '计算机科学', email: 'qianqi@example.com', phone: '13500135005' },
      { id: '2024006', name: '孙八', gender: '女', age: 18, class: '信息安全', email: 'sunba@example.com', phone: '13400134006' },
      { id: '2024007', name: '周九', gender: '男', age: 19, class: '软件工程', email: 'zhoujiu@example.com', phone: '13300133007' },
      { id: '2024008', name: '吴十', gender: '女', age: 20, class: '计算机科学', email: 'wushi@example.com', phone: '13200132008' },
      { id: '2024009', name: '郑十一', gender: '男', age: 18, class: '信息安全', email: 'zhengshiyi@example.com', phone: '13100131009' },
      { id: '2024010', name: '王十二', gender: '女', age: 19, class: '软件工程', email: 'wangshier@example.com', phone: '13000130010' }
    ];
    localStorage.setItem('students', JSON.stringify(students.value));
  
  const savedPosts = localStorage.getItem('alumniPosts');
  if (savedPosts) {
    posts.value = JSON.parse(savedPosts);
  } else {
    posts.value = [
      {
        id: '1',
        author: '张三',
        avatar: '/avatar.png',
        content: '毕业五年了，很怀念大学时光，大家最近都怎么样？',
        images: [],
        tags: ['校友', '回忆'],
        likes: 15,
        liked: false,
        comments: [
          {
            id: 'c1',
            author: '李四',
            avatar: '/avatar.png',
            text: '我也很怀念，有时间大家聚聚！',
            timestamp: '2026-04-16 15:30:00'
          }
        ],
        showComments: false,
        timestamp: '2026-04-16 10:00:00'
      }
    ];
    localStorage.setItem('alumniPosts', JSON.stringify(posts.value));
  }
  
  loadLogs();
  
  const savedLogs = localStorage.getItem('systemLogs');
  if (!savedLogs || JSON.parse(savedLogs).length === 0) {
    const sampleLogs = [
      {
        id: '1',
        timestamp: '2026-04-17 10:00:00',
        user: 'Qs0_',
        userType: 'admin',
        action: '登录',
        module: '系统',
        description: '管理员 Qs0_ 登录系统',
        ip: '127.0.0.1'
      },
      {
        id: '2',
        timestamp: '2026-04-17 10:05:30',
        user: 'Qs0_',
        userType: 'admin',
        action: '添加',
        module: '学生',
        description: '管理员 Qs0_ 添加了学生 张三（学号：2024001）',
        ip: '127.0.0.1'
      }
    ];
    localStorage.setItem('systemLogs', JSON.stringify(sampleLogs));
    loadLogs();
  }
};

onMounted(() => {
  loadSampleData();
  activeMenu.value = route.path;
});

watch(() => route.path, (newPath) => {
  activeMenu.value = newPath;
});
</script>

<style scoped>
.main-management {
  min-height: 100vh;
  background-color: #f0f2f5;
}

.container {
  min-height: 100vh;
}

.header {
  background-color: #005792;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo {
  font-size: 24px;
  display: inline-flex;
  align-items: center;
}

.header-bjut-logo {
  height: 34px;
  width: auto;
  display: block;
  object-fit: contain;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.18));
}

.title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ai-btn {
  color: white;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ai-btn-text {
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.5px;
}

.username {
  font-size: 14px;
  font-weight: 500;
}

.dropdown-btn {
  color: white;
}

.main-container {
  min-height: calc(100vh - 60px);
}

.sidebar {
  width: 200px;
  background-color: white;
  box-shadow: 2px 0 6px rgba(0, 21, 41, 0.35);
}

.sidebar-menu {
  height: 100%;
  border-right: none;
}

.content {
  padding: 20px;
  background-color: #f0f2f5;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.settings-page {
  padding: 0;
}

.settings-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  max-width: 800px;
  margin: 0 auto;
}

.school-details {
  text-align: center;
  max-width: 720px;
  margin: 0 auto;
}
</style>
