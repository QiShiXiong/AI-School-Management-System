<template>
  <div class="statistics">
    <div class="page-header">
      <h2 class="page-title">{{ title }}</h2>
    </div>
    
    <div class="chart-container">
      <el-card 
        v-for="chart in charts" 
        :key="chart.title"
        class="chart-card"
      >
        <template #header>
          <div class="chart-title">{{ chart.title }}</div>
        </template>
        <div class="chart-wrapper">
          <v-chart :option="chart.option" :style="{ height: chart.height || '400px' }" />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { use } from 'echarts/core';
import { PieChart as EPieChart } from 'echarts/charts';
import { TooltipComponent, LegendComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import VChart from 'vue-echarts';

use([EPieChart, TooltipComponent, LegendComponent, CanvasRenderer]);

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (value) => ['student', 'teacher'].includes(value)
  },
  students: {
    type: Array,
    default: () => []
  },
  teachers: {
    type: Array,
    default: () => []
  }
});

const title = computed(() => {
  return props.type === 'student' ? '学生统计分析' : '教师统计分析';
});

const charts = computed(() => {
  if (props.type === 'student') {
    return getStudentCharts();
  } else {
    return getTeacherCharts();
  }
});

const getStudentCharts = () => {
  const classData = {};
  const genderData = {};
  const ageData = { 成年: 0, 未成年: 0 };
  
  props.students.forEach(student => {
    classData[student.class] = (classData[student.class] || 0) + 1;
    genderData[student.gender] = (genderData[student.gender] || 0) + 1;
    if (student.age >= 18) {
      ageData.成年++;
    } else {
      ageData.未成年++;
    }
  });
  
  return [
    {
      title: '班级分布',
      option: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          top: 'middle'
        },
        series: [
          {
            name: '班级分布',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: true,
            label: {
              show: true,
              formatter: '{b}: {c}人'
            },
            labelLine: {
              show: true
            },
            data: Object.entries(classData).map(([name, value]) => ({ name, value }))
          }
        ]
      }
    },
    {
      title: '性别分布',
      option: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          top: 'middle'
        },
        series: [
          {
            name: '性别分布',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: true,
            label: {
              show: true,
              formatter: '{b}: {c}人'
            },
            labelLine: {
              show: true
            },
            data: Object.entries(genderData).map(([name, value]) => ({ name, value }))
          }
        ]
      }
    },
    {
      title: '年龄分布',
      option: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          top: 'middle'
        },
        series: [
          {
            name: '年龄分布',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: true,
            label: {
              show: true,
              formatter: '{b}: {c}人'
            },
            labelLine: {
              show: true
            },
            data: Object.entries(ageData).map(([name, value]) => ({ name, value }))
          }
        ]
      }
    }
  ];
};

const getTeacherCharts = () => {
    const departmentData = {};
    const genderData = {};
    const titleData = {};
    const ageData = { 青年: 0, 中年: 0, 老年: 0 };
    
    props.teachers.forEach(teacher => {
      departmentData[teacher.department] = (departmentData[teacher.department] || 0) + 1;
      genderData[teacher.gender] = (genderData[teacher.gender] || 0) + 1;
      titleData[teacher.title] = (titleData[teacher.title] || 0) + 1;
      if (teacher.age < 35) {
        ageData.青年++;
      } else if (teacher.age < 50) {
        ageData.中年++;
      } else {
        ageData.老年++;
      }
    });
    
    return [
      {
        title: '部门分布',
        option: {
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            left: 'left',
            top: 'middle'
          },
          series: [
            {
              name: '部门分布',
              type: 'pie',
              radius: ['40%', '70%'],
              avoidLabelOverlap: true,
              label: {
                show: true,
                formatter: '{b}: {c}人'
              },
              labelLine: {
                show: true
              },
              data: Object.entries(departmentData).map(([name, value]) => ({ name, value }))
            }
          ]
        }
      },
      {
        title: '性别分布',
        option: {
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            left: 'left',
            top: 'middle'
          },
          series: [
            {
              name: '性别分布',
              type: 'pie',
              radius: ['40%', '70%'],
              avoidLabelOverlap: true,
              label: {
                show: true,
                formatter: '{b}: {c}人'
              },
              labelLine: {
                show: true
              },
              data: Object.entries(genderData).map(([name, value]) => ({ name, value }))
            }
          ]
        }
      },
      {
        title: '职称分布',
        option: {
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            left: 'left',
            top: 'middle'
          },
          series: [
            {
              name: '职称分布',
              type: 'pie',
              radius: ['40%', '70%'],
              avoidLabelOverlap: true,
              label: {
                show: true,
                formatter: '{b}: {c}人'
              },
              labelLine: {
                show: true
              },
              data: Object.entries(titleData).map(([name, value]) => ({ name, value }))
            }
          ]
        }
      },
      {
        title: '年龄分布',
        option: {
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            left: 'left',
            top: 'middle'
          },
          series: [
            {
              name: '年龄分布',
              type: 'pie',
              radius: ['40%', '70%'],
              avoidLabelOverlap: true,
              label: {
                show: true,
                formatter: '{b}: {c}人'
              },
              labelLine: {
                show: true
              },
              data: Object.entries(ageData).map(([name, value]) => ({ name, value }))
            }
          ]
        }
      }
    ];
  };
</script>

<style scoped>
.statistics {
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

.chart-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  overflow: visible;
}

.chart-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  width: 100%;
  margin-bottom: 20px;
  overflow: visible;
}

.chart-title {
  font-weight: 600;
}

.chart-wrapper {
  padding: 20px;
  width: 100%;
  height: 400px;
  overflow: visible;
}

@media (max-width: 1200px) {
  .chart-container {
    flex-direction: column;
    gap: 20px;
  }
  
  .chart-card {
    margin-bottom: 20px;
  }
  
  .chart-wrapper {
    height: 350px;
  }
}

@media (max-width: 768px) {
  .chart-wrapper {
    height: 300px;
  }
}
</style>
