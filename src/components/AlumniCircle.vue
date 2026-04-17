<template>
  <div class="alumni-circle">
    <div class="page-header">
      <h2 class="page-title">校友圈</h2>
    </div>
    
    <!-- 发布动态 -->
    <el-card class="post-card">
      <template #header>
        <div class="card-header">
          <span>发布动态</span>
        </div>
      </template>
      <div class="post-form">
        <el-avatar :size="50" :src="userAvatar"></el-avatar>
        <div class="form-content">
          <el-input
            v-model="postContent"
            type="textarea"
            :rows="3"
            placeholder="分享你的想法..."
            resize="none"
          />
          <div class="form-actions">
            <el-upload
              class="upload-btn"
              action="#"
              :auto-upload="false"
              :on-change="handleImageChange"
              :show-file-list="false"
            >
              <el-button type="primary" :icon="PictureFilled">上传图片</el-button>
            </el-upload>
            <el-select
              v-model="selectedTags"
              multiple
              placeholder="添加标签"
              class="tag-select"
            >
              <el-option
                v-for="tag in availableTags"
                :key="tag"
                :label="tag"
                :value="tag"
              />
            </el-select>
            <el-button 
              type="success" 
              @click="publishPost"
              :disabled="!postContent.trim()"
            >
              <el-icon><ChatLineSquare /></el-icon>
              发布
            </el-button>
          </div>
          <div v-if="selectedImages.length > 0" class="image-preview">
            <div v-for="(img, index) in selectedImages" :key="index" class="preview-item">
              <img :src="img" alt="预览" class="preview-img" />
              <el-button 
                type="danger" 
                size="small" 
                circle 
                @click="removeImage(index)"
              >
                <el-icon><Close /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    
    <!-- 动态列表 -->
    <div class="posts-list">
      <el-card 
        v-for="post in paginatedPosts" 
        :key="post.id"
        class="post-item"
      >
        <div class="post-header">
          <el-avatar :size="40" :src="post.avatar"></el-avatar>
          <div class="post-meta">
            <div class="post-author">{{ post.author }}</div>
            <div class="post-time">{{ post.timestamp }}</div>
          </div>
        </div>
        <div class="post-content">{{ post.content }}</div>
        <div v-if="post.images.length > 0" class="post-images">
          <img 
            v-for="(img, index) in post.images" 
            :key="index" 
            :src="img" 
            alt="图片" 
            class="post-img"
          />
        </div>
        <div v-if="post.tags.length > 0" class="post-tags">
          <el-tag 
            v-for="tag in post.tags" 
            :key="tag" 
            size="small"
            effect="plain"
          >
            #{{ tag }}
          </el-tag>
        </div>
        <div class="post-actions">
          <el-button 
            type="primary" 
            plain 
            size="small"
            @click="toggleLike(post)"
          >
            <el-icon>
              <component :is="post.liked ? 'HeartFilled' : 'Heart'" />
            </el-icon>
            {{ post.likes }} 赞
          </el-button>
          <el-button 
            type="info" 
            plain 
            size="small"
            @click="toggleComments(post)"
          >
            <el-icon><ChatDotSquare /></el-icon>
            {{ post.comments.length }} 评论
          </el-button>
        </div>
        <div v-if="post.showComments" class="post-comments">
          <div v-for="comment in post.comments" :key="comment.id" class="comment-item">
            <el-avatar :size="30" :src="comment.avatar"></el-avatar>
            <div class="comment-content">
              <div class="comment-author">{{ comment.author }}</div>
              <div class="comment-text">{{ comment.text }}</div>
              <div class="comment-time">{{ comment.timestamp }}</div>
            </div>
          </div>
          <div class="comment-form">
            <el-avatar :size="30" :src="userAvatar"></el-avatar>
            <el-input
              v-model="commentText[post.id]"
              placeholder="写下你的评论..."
              @keyup.enter="addComment(post.id)"
            />
            <el-button 
              type="primary" 
              size="small"
              @click="addComment(post.id)"
              :disabled="!commentText[post.id]?.trim()"
            >
              评论
            </el-button>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[5, 10, 20]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { 
  ChatLineSquare, PictureFilled, Heart, HeartFilled, Close, ChatDotSquare 
} from '@element-plus/icons-vue';

const props = defineProps({
  posts: {
    type: Array,
    default: () => []
  },
  user: {
    type: Object,
    default: () => ({})
  },
  userAvatar: {
    type: String,
    default: '/avatar.png'
  }
});

const emit = defineEmits(['update:posts', 'log']);

const postContent = ref('');
const selectedTags = ref([]);
const selectedImages = ref([]);
const availableTags = ref(['校友', '毕业', '聚会', '工作', '生活', '回忆', '活动', '分享']);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const commentText = ref({});

const paginatedPosts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return props.posts.slice(start, end);
});

const handleImageChange = (file) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    selectedImages.value.push(e.target.result);
  };
  reader.readAsDataURL(file.raw);
};

const removeImage = (index) => {
  selectedImages.value.splice(index, 1);
};

const publishPost = () => {
  if (!postContent.value.trim()) return;
  
  const newPost = {
    id: Date.now().toString(),
    author: props.user.username,
    avatar: props.userAvatar,
    content: postContent.value,
    images: [...selectedImages.value],
    tags: [...selectedTags.value],
    likes: 0,
    liked: false,
    comments: [],
    showComments: false,
    timestamp: new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  };
  
  const newPosts = [newPost, ...props.posts];
  emit('update:posts', newPosts);
  emit('log', '发布', '校友圈', `${props.user.username} 发布了一条动态`);
  
  postContent.value = '';
  selectedTags.value = [];
  selectedImages.value = [];
  
  ElMessage({
    message: '动态发布成功',
    type: 'success',
    duration: 1500
  });
};

const toggleLike = (post) => {
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  emit('update:posts', [...props.posts]);
};

const toggleComments = (post) => {
  post.showComments = !post.showComments;
};

const addComment = (postId) => {
  const text = commentText.value[postId];
  if (!text?.trim()) return;
  
  const post = props.posts.find(p => p.id === postId);
  if (post) {
    const newComment = {
      id: Date.now().toString(),
      author: props.user.username,
      avatar: props.userAvatar,
      text: text.trim(),
      timestamp: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      })
    };
    post.comments.push(newComment);
    emit('update:posts', [...props.posts]);
    emit('log', '评论', '校友圈', `${props.user.username} 评论了一条动态`);
    commentText.value[postId] = '';
  }
};

const handleSizeChange = (val) => {
  pageSize.value = val;
  currentPage.value = 1;
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
};

watch(() => props.posts, (newPosts) => {
  total.value = newPosts.length;
}, { immediate: true });
</script>

<style scoped>
.alumni-circle {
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

.post-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  margin-bottom: 20px;
}

.post-form {
  display: flex;
  gap: 15px;
  padding: 10px 0;
}

.form-content {
  flex: 1;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  align-items: center;
}

.tag-select {
  flex: 1;
  max-width: 300px;
}

.image-preview {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.preview-item {
  position: relative;
  width: 100px;
  height: 100px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-item .el-button {
  position: absolute;
  top: 5px;
  right: 5px;
  z-index: 1;
}

.posts-list {
  margin-bottom: 20px;
}

.post-item {
  margin-bottom: 15px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.post-header {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.post-meta {
  flex: 1;
}

.post-author {
  font-weight: 500;
  margin-bottom: 2px;
}

.post-time {
  font-size: 12px;
  color: #909399;
}

.post-content {
  margin-bottom: 10px;
  line-height: 1.5;
}

.post-images {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.post-img {
  width: 150px;
  height: 150px;
  object-fit: cover;
  border-radius: 4px;
}

.post-tags {
  display: flex;
  gap: 5px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.post-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.post-comments {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.comment-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.comment-content {
  flex: 1;
}

.comment-author {
  font-weight: 500;
  font-size: 14px;
  margin-bottom: 2px;
}

.comment-text {
  margin-bottom: 2px;
  line-height: 1.4;
}

.comment-time {
  font-size: 12px;
  color: #909399;
}

.comment-form {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  align-items: center;
}

.comment-form .el-input {
  flex: 1;
  max-width: 400px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .post-form {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .form-actions {
    flex-wrap: wrap;
  }
  
  .tag-select {
    max-width: 100%;
  }
  
  .preview-item {
    width: 80px;
    height: 80px;
  }
  
  .post-img {
    width: 120px;
    height: 120px;
  }
  
  .comment-form {
    flex-wrap: wrap;
  }
  
  .comment-form .el-input {
    max-width: 100%;
  }
}
</style>
