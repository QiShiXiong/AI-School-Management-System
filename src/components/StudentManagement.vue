<template>
  <div class="student-management">
    <!-- 学生列表页面 -->
    <div v-if="currentView === 'list'" class="student-list-page">
      <div class="page-header">
        <h2 class="page-title">学生列表</h2>
      </div>
      
      <!-- 搜索区域 -->
      <div class="search-form">
        <el-form :inline="true" :model="searchForm" class="form-inline">
          <el-form-item label="关键词">
            <el-input 
              v-model="searchForm.keyword" 
              placeholder="请输入姓名/学号/邮箱"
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
          <el-form-item label="班级">
            <el-select v-model="searchForm.class" placeholder="请选择班级" style="width: 150px">
              <el-option label="全部" value="" />
              <el-option label="软件工程" value="软件工程" />
              <el-option label="计算机科学" value="计算机科学" />
              <el-option label="信息安全" value="信息安全" />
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
      
      <!-- 学生表格 -->
      <el-card class="table-card">
        <el-table :data="paginatedStudents" style="width: 100%" max-height="500">
          <el-table-column prop="id" label="学号" width="120" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="gender" label="性别" width="80" />
          <el-table-column prop="age" label="年龄" width="80" />
          <el-table-column prop="class" label="班级" width="120" />
          <el-table-column prop="email" label="邮箱" min-width="180" />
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
    
    <!-- 添加/修改学生页面 -->
    <div v-else class="add-student-page">
      <div class="page-header">
        <h2 class="page-title">{{ isEditing ? '修改学生' : '添加学生' }}</h2>
      </div>
      
      <div class="add-student-container">
        <el-card class="form-card">
          <el-form :model="studentForm" :rules="rules" ref="formRef" label-width="100px">
            <el-form-item label="学号" prop="id">
              <el-input v-model="studentForm.id" placeholder="请输入学号" :disabled="isEditing" />
            </el-form-item>
            <el-form-item label="姓名" prop="name">
              <el-input v-model="studentForm.name" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item label="性别" prop="gender">
              <el-select v-model="studentForm.gender" placeholder="请选择性别">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
            <el-form-item label="年龄" prop="age">
              <el-input-number v-model="studentForm.age" :min="1" :max="100" />
            </el-form-item>
            <el-form-item label="班级" prop="class">
              <el-select v-model="studentForm.class" placeholder="请选择班级">
                <el-option label="软件工程" value="软件工程" />
                <el-option label="计算机科学" value="计算机科学" />
                <el-option label="信息安全" value="信息安全" />
              </el-select>
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="studentForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="电话" prop="phone">
              <el-input v-model="studentForm.phone" placeholder="请输入电话" />
            </el-form-item>
          </el-form>
          
          <div class="form-actions">
            <el-button 
              type="primary" 
              @click="handleAdd" 
              v-if="!isEditing && props.user.userType !== 'student'"
            >
              <el-icon><Plus /></el-icon>
              添加学生
            </el-button>
            <el-button 
              type="success" 
              @click="handleUpdate" 
              v-if="isEditing && props.user.userType !== 'student'"
            >
              <el-icon><Edit /></el-icon>
              修改学生
            </el-button>
            <el-button 
              type="danger" 
              @click="handleDelete" 
              v-if="isEditing && props.user.userType !== 'student'"
            >
              <el-icon><Delete /></el-icon>
              删除学生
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
              <span>选择学生</span>
            </div>
          </template>
          <el-table :data="filteredStudents" style="width: 100%" max-height="400">
            <el-table-column prop="id" label="学号" width="120" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="gender" label="性别" width="80" />
            <el-table-column prop="age" label="年龄" width="80" />
            <el-table-column prop="class" label="班级" width="120" />
            <el-table-column prop="email" label="邮箱" min-width="180" />
            <el-table-column label="操作" width="80">
              <template #default="scope">
                <el-button 
                  size="small" 
                  @click="selectStudent(scope.row)"
                  :disabled="props.user.userType === 'student'"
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
  students: {
    type: Array,
    default: () => []
  },
  user: {
    type: Object,
    default: () => ({})
  },
  activeMenu: {
    type: String,
    default: '/main/student/list'
  }
});

const emit = defineEmits(['update:students', 'log']);

const currentView = ref('list');
const searchForm = ref({
  keyword: '',
  gender: '',
  class: ''
});

const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const studentForm = ref({
  id: '',
  name: '',
  gender: '',
  age: 18,
  class: '',
  email: '',
  phone: ''
});

const isEditing = ref(false);
const editingId = ref('');
const formRef = ref(null);

const rules = {
  id: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
  class: [{ required: true, message: '请选择班级', trigger: 'change' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [{ required: true, message: '请输入电话', trigger: 'blur' }]
};

const filteredStudents = ref([...props.students]);

const paginatedStudents = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredStudents.value.slice(start, end);
});

const checkPermission = () => {
  if (props.user.userType === 'student') {
    ElMessage({
      message: '权限不足，只有教师和管理员可以操作学生数据',
      type: 'error',
      duration: 2000
    });
    return false;
  }
  return true;
};

const updateTotal = () => {
  total.value = filteredStudents.value.length;
};

const handleSearch = () => {
  const { keyword, gender, class: className } = searchForm.value;
  filteredStudents.value = props.students.filter(student => {
    const matchKeyword = !keyword || 
      student.name.includes(keyword) || 
      student.id.includes(keyword) || 
      student.email.includes(keyword);
    const matchGender = !gender || student.gender === gender;
    const matchClass = !className || student.class === className;
    return matchKeyword && matchGender && matchClass;
  });
  currentPage.value = 1;
  updateTotal();
};

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    gender: '',
    class: ''
  };
  filteredStudents.value = [...props.students];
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
    
    const existingStudent = props.students.find(s => s.id === studentForm.value.id);
    if (existingStudent) {
      ElMessage({
        message: '该学号已存在',
        type: 'warning',
        duration: 1500
      });
      return;
    }
    
    const newStudents = [...props.students, { ...studentForm.value }];
    emit('update:students', newStudents);
    emit('log', '添加', '学生', `${props.user.username} 添加了学生 ${studentForm.value.name}（学号：${studentForm.value.id}）`);
    
    filteredStudents.value = [...newStudents];
    updateTotal();
    handleResetForm();
    
    ElMessage({
      message: '学生添加成功',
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
    
    const index = props.students.findIndex(s => s.id === editingId.value);
    if (index !== -1) {
      const newStudents = [...props.students];
      newStudents[index] = { ...studentForm.value };
      emit('update:students', newStudents);
      emit('log', '修改', '学生', `${props.user.username} 修改了学生 ${studentForm.value.name}（学号：${studentForm.value.id}）的信息`);
      
      filteredStudents.value = [...newStudents];
      updateTotal();
      handleResetForm();
      
      ElMessage({
        message: '学生信息修改成功',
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
  
  ElMessageBox.confirm(`确定要删除学号为 ${editingId.value} 的学生吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = props.students.findIndex(s => s.id === editingId.value);
    if (index !== -1) {
      const deletedStudent = props.students[index];
      const newStudents = props.students.filter(s => s.id !== editingId.value);
      emit('update:students', newStudents);
      emit('log', '删除', '学生', `${props.user.username} 删除了学生 ${deletedStudent.name}（学号：${deletedStudent.id}）`);
      
      filteredStudents.value = [...newStudents];
      updateTotal();
      handleResetForm();
      
      ElMessage({
        message: '学生删除成功',
        type: 'success',
        duration: 1500
      });
    }
  }).catch(() => {});
};

const selectStudent = (student) => {
  studentForm.value = { ...student };
  isEditing.value = true;
  editingId.value = student.id;
  
  ElMessage({
    message: `已选择学生：${student.name}`,
    type: 'info',
    duration: 1500
  });
};

const handleResetForm = () => {
  studentForm.value = {
    id: '',
    name: '',
    gender: '',
    age: 18,
    class: '',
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
  if (newMenu === '/main/student/list') {
    currentView.value = 'list';
  } else if (newMenu === '/main/student/add') {
    currentView.value = 'add';
  }
}, { immediate: true });

watch(() => props.students, (newStudents) => {
  filteredStudents.value = [...newStudents];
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
.student-management {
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

.add-student-container {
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
  .add-student-container {
    grid-template-columns: 1fr;
  }
}
</style>
