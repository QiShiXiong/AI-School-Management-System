import { ref } from 'vue';

export function useLogs() {
  const logs = ref([]);
  
  const loadLogs = () => {
    try {
      const item = localStorage.getItem('systemLogs');
      if (item) {
        logs.value = JSON.parse(item);
      }
    } catch (error) {
      console.error('Error loading logs:', error);
    }
  };
  
  const addLog = (action, module, description, user = {}) => {
    const log = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }),
      user: user.username || '未知',
      userType: user.userType || 'unknown',
      action,
      module,
      description,
      ip: '127.0.0.1'
    };
    
    logs.value.unshift(log);
    saveLogs();
  };
  
  const saveLogs = () => {
    try {
      localStorage.setItem('systemLogs', JSON.stringify(logs.value));
    } catch (error) {
      console.error('Error saving logs:', error);
    }
  };
  
  const clearLogs = () => {
    logs.value = [];
    saveLogs();
  };
  
  return {
    logs,
    loadLogs,
    addLog,
    saveLogs,
    clearLogs
  };
}
