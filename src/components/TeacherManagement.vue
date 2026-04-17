<template>
  <div class="teacher-management">
    <!-- 教师列表页面 -->
    <div v-if="currentView === 'list'" class="teacher-list-page">
      <div class="page-header">
        <h2 class="page-title">教师列表</h2>
      </div>
      
      <!-- 搜索区域 -->
      <div class="search-form">
        <el-form :inline="true" :model="searchForm" class="form-inline">
          <el-form-item label="关键词">
            <el-input 
              v-model="searchForm.keyword" 
              placeholder="请输入姓名/工号/邮箱"
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="性别">
            <el-select v-model="searchForm.gender" placeholder="请选择性别" style="width: 120px">
              <el-option label="全部" value="" />
              <el-option label="男" value="男" />
              <el-option label="女" value="女" />
            </el-select>
          </el-form-item>
          <el-form-item label="部门">
            <el-select v-model="searchForm.department" placeholder="请选择部门" style="width: 150px">
              <el-option label="全部" value="" />
              <el-option label="软件工程" value="软件工程" />
              <el-option label="计算机科学" value="计算机科学" />
              <el-option label="信息安全" value="信息安全" />
              <el-option label="数学" value="数学" />
              <el-option label="物理" value="物理" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 教师表格 -->
      <el-card class="table-card">
        <el-table :data="paginatedTeachers" style="width: 100%" max-height="500">
          <el-table-column prop="id" label="工号" width="120" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="gender" label="性别" width="80" />
          <el-table-column prop="age" label="年龄" width="80" />
          <el-table-column prop="department" label="部门" width="120" />
          <el-table-column prop="email" label="邮箱" min-width="180" />
          <el-table-column prop="title" label="职称" width="100" />
          <el-table-column prop="phone" label="电话" width="120" />
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>
    
    <!-- 添加/修改教师页面 -->
    <div v-else class="add-teacher-page">
      <div class="page-header">
        <h2 class="page-title">{{ isEditing ? '修改教师' : '添加教师' }}</h2>
      </div>
      
      <div class="add-teacher-container">
        <el-card class="form-card">
          <el-form :model="teacherForm" :rules="rules" ref="formRef" label-width="100px">
            <el-form-item label="工号" prop="id">
              <el-input v-model="teacherForm.id" placeholder="请输入工号" :disabled="isEditing" />
            </el-form-item>
            <el-form-item label="姓名" prop="name">
              <el-input v-model="teacherForm.name" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item label="性别" prop="gender">
              <el-select v-model="teacherForm.gender" placeholder="请选择性别">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
            <el-form-item label="年龄" prop="age">
              <el-input-number v-model="teacherForm.age" :min="1" :max="100" />
            </el-form-item>
            <el-form-item label="部门" prop="department">
              <el-select v-model="teacherForm.department" placeholder="请选择部门">
                <el-option label="软件工程" value="软件工程" />
                <el-option label="计算机科学" value="计算机科学" />
                <el-option label="信息安全" value="信息安全" />
                <el-option label="数学" value="数学" />
                <el-option label="物理" value="物理" />
              </el-select>
            </el-form-item>
            <el-form-item label="职称" prop="title">
              <el-select v-model="teacherForm.title" placeholder="请选择职称">
                <el-option label="教授" value="教授" />
                <el-option label="副教授" value="副教授" />
                <el-option label="讲师" value="讲师" />
                <el-option label="助教" value="助教" />
              </el-select>
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="teacherForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="电话" prop="phone">
              <el-input v-model="teacherForm.phone" placeholder="请输入电话" />
            </el-form-item>
          </el-form>
          
          <div class="form-actions">
            <el-button 
              type="primary" 
              @click="handleAdd" 
              v-if="!isEditing && props.user.userType === 'admin'"
            >
              <el-icon><Plus /></el-icon>
              添加教师
            </el-button>
            <el-button 
              type="success" 
              @click="handleUpdate" 
              v-if="isEditing && props.user.userType === 'admin'"
            >
              <el-icon><Edit /></el-icon>
              修改教师
            </el-button>
            <el-button 
              type="danger" 
              @click="handleDelete" 
              v-if="isEditing && props.user.userType === 'admin'"
            >
              <el-icon><Delete /></el-icon>
              删除教师
            </el-button>
            <el-button @click="handleResetForm">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </el-card>
        
        <el-card class="select-card">
          <template #header>
            <div class="card-header">
              <span>选择教师</span>
            </div>
          </template>
          <el-table :data="filteredTeachers" style="width: 100%" max-height="400">
            <el-table-column prop="id" label="工号" width="120" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="gender" label="性别" width="80" />
            <el-table-column prop="age" label="年龄" width="80" />
            <el-table-column prop="department" label="部门" width="120" />
            <el-table-column prop="email" label="邮箱" min-width="180" />
            <el-table-column label="操作" width="80">
              <template #default="scope">
                <el-button 
                  size="small" 
                  @click="selectTeacher(scope.row)"
                  :disabled="props.user.userType !== 'admin'"
                >
                  选择
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue';

const props = defineProps({
  teachers: {
    type: Array,
    default: () => []
  },
  user: {
    type: Object,
    default: () => ({})
  },
  activeMenu: {
    type: String,
    default: '/main/teacher/list'
  }
});

const emit = defineEmits(['update:teachers', 'log']);

const currentView = ref('list');
const searchForm = ref({
  keyword: '',
  gender: '',
  department: ''
});

const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const teacherForm = ref({
  id: '',
  name: '',
  gender: '',
  age: 30,
  department: '',
  title: '',
  email: '',
  phone: ''
});

const isEditing = ref(false);
const editingId = ref('');
const formRef = ref(null);

const rules = {
  id: [{ required: true, message: '请输入工号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
  department: [{ required: true, message: '请选择部门', trigger: 'change' }],
  title: [{ required: true, message: '请选择职称', trigger: 'change' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [{ required: true, message: '请输入电话', trigger: 'blur' }]
};

const filteredTeachers = ref([...props.teachers]);

const paginatedTeachers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredTeachers.value.slice(start, end);
});

const checkPermission = () => {
  if (props.user.userType === 'student' || props.user.userType === 'teacher') {
    ElMessage({
      message: '权限不足，只有管理员可以操作教师数据',
      type: 'error',
      duration: 2000
    });
    return false;
  }
  return true;
};

const updateTotal = () => {
  total.value = filteredTeachers.value.length;
};

const handleSearch = () => {
  const { keyword, gender, department } = searchForm.value;
  filteredTeachers.value = props.teachers.filter(teacher => {
    const matchKeyword = !keyword || 
      teacher.name.includes(keyword) || 
      teacher.id.includes(keyword) || 
      teacher.email.includes(keyword);
    const matchGender = !gender || teacher.gender === gender;
    const matchDepartment = !department || teacher.department === department;
    return matchKeyword && matchGender && matchDepartment;
  });
  currentPage.value = 1;
  updateTotal();
};

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    gender: '',
    department: ''
  };
  filteredTeachers.value = [...props.teachers];
  currentPage.value = 1;
  updateTotal();
  ElMessage({
    message: '搜索条件已重置',
    type: 'info',
    duration: 1500
  });
};

const handleAdd = async () => {
  if (!checkPermission()) return;
  if (!formRef.value) return;
  
  try {
    await formRef.value.validate();
    
    const existingTeacher = props.teachers.find(t => t.id === teacherForm.value.id);
    if (existingTeacher) {
      ElMessage({
        message: '该工号已存在',
        type: 'warning',
        duration: 1500
      });
      return;
    }
    
    const newTeachers = [...props.teachers, { ...teacherForm.value }];
    emit('update:teachers', newTeachers);
    emit('log', '添加', '教师', `${props.user.username} 添加了教师 ${teacherForm.value.name}（工号：${teacherForm.value.id}）`);
    
    filteredTeachers.value = [...newTeachers];
    updateTotal();
    handleResetForm();
    
    ElMessage({
      message: '教师添加成功',
      type: 'success',
      duration: 1500
    });
  } catch (err) {
    if (err === false) return;
  }
};

const handleUpdate = async () => {
  if (!checkPermission()) return;
  if (!isEditing.value) return;
  if (!formRef.value) return;
  
  try {
    await formRef.value.validate();
    
    const index = props.teachers.findIndex(t => t.id === editingId.value);
    if (index !== -1) {
      const newTeachers = [...props.teachers];
      newTeachers[index] = { ...teacherForm.value };
      emit('update:teachers', newTeachers);
      emit('log', '修改', '教师', `${props.user.username} 修改了教师 ${teacherForm.value.name}（工号：${teacherForm.value.id}）的信息`);
      
      filteredTeachers.value = [...newTeachers];
      updateTotal();
      handleResetForm();
      
      ElMessage({
        message: '教师信息修改成功',
        type: 'success',
        duration: 1500
      });
    }
  } catch (err) {
    if (err === false) return;
  }
};

const handleDelete = () => {
  if (!checkPermission()) return;
  if (!isEditing.value) return;
  
  ElMessageBox.confirm(`确定要删除工号为 ${editingId.value} 的教师吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = props.teachers.findIndex(t => t.id === editingId.value);
    if (index !== -1) {
      const deletedTeacher = props.teachers[index];
      const newTeachers = props.teachers.filter(t => t.id !== editingId.value);
      emit('update:teachers', newTeachers);
      emit('log', '删除', '教师', `${props.user.username} 删除了教师 ${deletedTeacher.name}（工号：${deletedTeacher.id}）`);
      
      filteredTeachers.value = [...newTeachers];
      updateTotal();
      handleResetForm();
      
      ElMessage({
        message: '教师删除成功',
        type: 'success',
        duration: 1500
      });
    }
  }).catch(() => {});
};

const selectTeacher = (teacher) => {
  teacherForm.value = { ...teacher };
  isEditing.value = true;
  editingId.value = teacher.id;
  
  ElMessage({
    message: `已选择教师：${teacher.name}`,
    type: 'info',
    duration: 1500
  });
};

const handleResetForm = () => {
  teacherForm.value = {
    id: '',
    name: '',
    gender: '',
    age: 30,
    department: '',
    title: '',
    email: '',
    phone: ''
  };
  isEditing.value = false;
  editingId.value = '';
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

const handleSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
};

const handleCurrentChange = (current) => {
  currentPage.value = current;
};

watch(() => props.activeMenu, (newMenu) => {
  if (newMenu === '/main/teacher/list') {
    currentView.value = 'list';
  } else if (newMenu === '/main/teacher/add') {
    currentView.value = 'add';
  }
}, { immediate: true });

watch(() => props.teachers, (newTeachers) => {
  filteredTeachers.value = [...newTeachers];
  updateTotal();
}, { deep: true });

defineExpose({
  currentView,
  setView: (view) => {
    currentView.value = view;
  }
});
</script>

<style scoped>
.teacher-management {
  padding: 0;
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

.search-form {
  margin-bottom: 20px;
}

.table-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.add-teacher-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-card,
.select-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.card-header {
  font-weight: 600;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

@media (max-width: 1200px) {
  .add-teacher-container {
    grid-template-columns: 1fr;
  }
}
</style>
