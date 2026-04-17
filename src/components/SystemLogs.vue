<template>
  <div class="system-logs">
    <div class="page-header">
      <h2 class="page-title">系统日志</h2>
      <div class="header-actions">
        <el-button type="danger" @click="handleClearLogs" :disabled="!canClear">
          <el-icon><Delete /></el-icon>
          清空日志
        </el-button>
      </div>
    </div>
    
    <el-card class="logs-card">
      <el-table :data="paginatedLogs" style="width: 100%" max-height="600">
        <el-table-column prop="timestamp" label="时间" width="180" />
        <el-table-column prop="user" label="操作人" width="120" />
        <el-table-column prop="userType" label="用户类型" width="100">
          <template #default="scope">
            <el-tag :type="getUserTypeTag(scope.row.userType)">
              {{ scope.row.userType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作类型" width="120">
          <template #default="scope">
            <el-tag :type="getActionTag(scope.row.action)">
              {{ scope.row.action }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="module" label="模块" width="100" />
        <el-table-column prop="description" label="操作详情" min-width="200" />
        <el-table-column prop="ip" label="IP 地址" width="120" />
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
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Delete } from '@element-plus/icons-vue';

const props = defineProps({
  logs: {
    type: Array,
    default: () => []
  },
  user: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['update:logs']);

const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return props.logs.slice(start, end);
});

const canClear = computed(() => {
  return props.user.userType === 'admin';
});

const getUserTypeTag = (type) => {
  const tags = {
    admin: 'danger',
    teacher: 'warning',
    student: 'success'
  };
  return tags[type] || 'info';
};

const getActionTag = (action) => {
  const tags = {
    '登录': 'success',
    '添加': 'primary',
    '修改': 'warning',
    '删除': 'danger',
    '查看': 'info',
    '搜索': 'info',
    '系统设置': 'warning',
    '发布': 'primary',
    '评论': 'info',
    '退出': 'warning'
  };
  return tags[action] || 'info';
};

const handleClearLogs = () => {
  if (!canClear.value) return;
  
  ElMessageBox.confirm('确定要清空所有日志吗？此操作不可恢复！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    emit('update:logs', []);
    ElMessage({
      message: '日志清空成功',
      type: 'success',
      duration: 1500
    });
  }).catch(() => {});
};

const handleSizeChange = (val) => {
  pageSize.value = val;
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
};

watch(() => props.logs, (newLogs) => {
  total.value = newLogs.length;
}, { immediate: true });
</script>

<style scoped>
.system-logs {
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

.header-actions {
  display: flex;
  gap: 10px;
}

.logs-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>
