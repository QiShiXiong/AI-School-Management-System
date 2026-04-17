<template>
  <el-drawer
    v-model="open"
    title="AI 助手"
    size="380px"
    direction="rtl"
    :with-header="true"
  >
    <div class="assistant">
      <div class="messages" ref="messagesEl">
        <div
          v-for="m in messages"
          :key="m.id"
          class="message"
          :class="m.role"
        >
          <div class="bubble">
            <div class="meta">{{ m.role === 'user' ? '你' : '助手' }}</div>
            <div class="content">{{ m.content }}</div>
          </div>
        </div>
      </div>

      <div class="composer">
        <el-input
          v-model="input"
          type="textarea"
          :rows="2"
          placeholder="例如：张三的年龄是多少？/ 教师 张教授 的邮箱？"
          @keydown.enter.exact.prevent="send()"
        />
        <div class="actions">
          <el-button @click="clear" text>清空</el-button>
          <el-button type="primary" @click="send" :disabled="!input.trim()">发送</el-button>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  students: { type: Array, default: () => [] },
  teachers: { type: Array, default: () => [] }
});

const emit = defineEmits(['update:modelValue']);

const open = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
});

const input = ref('');
const messages = ref([
  {
    id: 'welcome',
    role: 'assistant',
    content: '你好！你可以问我“张三的年龄是多少？”、“教师张教授的邮箱？”之类的问题。'
  }
]);

const messagesEl = ref(null);

function normalize(s) {
  return String(s ?? '').trim();
}

function findByName(list, name) {
  const n = normalize(name);
  if (!n) return null;
  return list.find((x) => normalize(x?.name) === n) || null;
}

function answer(qRaw) {
  const q = normalize(qRaw);
  if (!q) return '你还没有输入问题。';

  // 学生：<姓名> 的 年龄/邮箱/电话/班级/学号
  const studentName =
    (q.match(/学生\s*([^\s的，。？?]+)\s*/)?.[1]) ||
    (q.match(/^([^\s的，。？?]+)\s*的\s*/)?.[1]);

  const wantsAge = /年龄|多大/.test(q);
  const wantsEmail = /邮箱|email|mail/.test(q.toLowerCase());
  const wantsPhone = /电话|手机号|手机|联系方式/.test(q);
  const wantsClass = /班级|专业|班/.test(q);
  const wantsId = /学号|编号|id/.test(q.toLowerCase());

  // 教师：教师 <姓名> 的 年龄/邮箱/电话/部门/职称/工号
  const teacherName = q.match(/教师\s*([^\s的，。？?]+)\s*/)?.[1];
  const wantsDept = /部门|院系|系|学院/.test(q);
  const wantsTitle = /职称|头衔/.test(q);

  if (teacherName) {
    const t = findByName(props.teachers, teacherName);
    if (!t) return `我没找到教师“${teacherName}”。`;
    if (wantsAge && t.age != null) return `${t.name} 的年龄是 ${t.age}。`;
    if (wantsEmail && t.email) return `${t.name} 的邮箱是 ${t.email}。`;
    if (wantsPhone && t.phone) return `${t.name} 的电话是 ${t.phone}。`;
    if (wantsDept && t.department) return `${t.name} 的部门是 ${t.department}。`;
    if (wantsTitle && t.title) return `${t.name} 的职称是 ${t.title}。`;
    if (wantsId && (t.id || t.ID)) return `${t.name} 的工号是 ${t.id || t.ID}。`;
    return `我找到了教师“${t.name}”，你想问：年龄/邮箱/电话/部门/职称/工号 里的哪一项？`;
  }

  if (studentName) {
    const s = findByName(props.students, studentName);
    if (!s) return `我没找到学生“${studentName}”。`;
    if (wantsAge && s.age != null) return `${s.name} 的年龄是 ${s.age}。`;
    if (wantsEmail && s.email) return `${s.name} 的邮箱是 ${s.email}。`;
    if (wantsPhone && s.phone) return `${s.name} 的电话是 ${s.phone}。`;
    if (wantsClass && (s.class || s.major)) return `${s.name} 的班级是 ${s.class || s.major}。`;
    if (wantsId && (s.id || s.ID)) return `${s.name} 的学号是 ${s.id || s.ID}。`;
    return `我找到了学生“${s.name}”，你想问：年龄/邮箱/电话/班级/学号 里的哪一项？`;
  }

  if (/有多少|数量|人数/.test(q)) {
    if (/学生/.test(q)) return `当前学生数量：${props.students.length}。`;
    if (/教师/.test(q)) return `当前教师数量：${props.teachers.length}。`;
  }

  return '我目前只能回答页面内的学生/教师基础信息查询。你可以试试：张三的年龄？教师 张教授 的邮箱？';
}

async function scrollToBottom() {
  await nextTick();
  const el = messagesEl.value;
  if (!el) return;
  el.scrollTop = el.scrollHeight;
}

async function send() {
  const q = input.value.trim();
  if (!q) return;

  messages.value.push({ id: String(Date.now()) + '-u', role: 'user', content: q });
  input.value = '';

  const a = answer(q);
  messages.value.push({ id: String(Date.now()) + '-a', role: 'assistant', content: a });
  await scrollToBottom();
}

function clear() {
  messages.value = [
    {
      id: 'welcome',
      role: 'assistant',
      content: '你好！你可以问我“张三的年龄是多少？”、“教师张教授的邮箱？”之类的问题。'
    }
  ];
}

watch(
  () => open.value,
  (v) => {
    if (v) scrollToBottom();
  }
);
</script>

<style scoped>
.assistant {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.messages {
  flex: 1 1 auto;
  overflow: auto;
  padding-right: 4px;
}

.message {
  display: flex;
  margin-bottom: 10px;
}

.message.user {
  justify-content: flex-end;
}

.bubble {
  max-width: 92%;
  border-radius: 12px;
  padding: 10px 12px;
  background: #f5f7fa;
  border: 1px solid #ebeef5;
}

.message.user .bubble {
  background: rgba(0, 87, 146, 0.12);
  border-color: rgba(0, 87, 146, 0.25);
}

.meta {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.content {
  white-space: pre-wrap;
  word-break: break-word;
  color: #303133;
  line-height: 1.5;
}

.composer {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>

