<template>
  <div class="blog-details" v-if="blog">
    <div v-if="blog.cover_image" class="cover-image">
      <img :src="`http://localhost:5000${blog.cover_image}`" alt="Cover" />
    </div>
    
    <h1 class="title">{{ blog.title }}</h1>
    
    <div class="meta">
      <span class="author">By {{ blog.author_name }}</span>
      <span class="date">{{ new Date(blog.created_at).toLocaleDateString() }}</span>
    </div>
    
    <div class="content ql-editor" v-html="blog.content"></div>
    
    <div class="actions">
      <button class="btn btn-outline" @click="likeBlog">
        👍 Like ({{ likesCount }})
      </button>
    </div>

    <div class="comments-section">
      <h3>Comments</h3>
      <form @submit.prevent="submitComment" class="comment-form">
        <input type="text" v-model="newComment.name" placeholder="Your Name" required />
        <textarea v-model="newComment.text" placeholder="Add a comment..." required></textarea>
        <button type="submit" class="btn btn-primary" :disabled="loadingComment">Post Comment</button>
      </form>
      
      <div class="comments-list">
        <div v-for="comment in comments" :key="comment.id" class="comment">
          <strong>{{ comment.user_name }}</strong>
          <p>{{ comment.comment }}</p>
          <small>{{ new Date(comment.created_at).toLocaleString() }}</small>
        </div>
      </div>
    </div>
  </div>
  <div v-else-if="loading" class="loading">Loading blog...</div>
  <div v-else-if="error" class="error-msg">{{ error }}</div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api from '../services/api';

const route = useRoute();
const blog = ref(null);
const loading = ref(true);
const error = ref('');
const likesCount = ref(0);
const comments = ref([]);
const newComment = ref({ name: '', text: '' });
const loadingComment = ref(false);

onMounted(async () => {
  try {
    const response = await api.get(`/blogs/${route.params.slug}`);
    blog.value = response.data;
    comments.value = response.data.comments || [];
    // Currently no like count returned in this basic setup, assuming 0 to start
    likesCount.value = 0;
  } catch (err) {
    error.value = 'Blog not found or is private.';
  } finally {
    loading.value = false;
  }
});

const likeBlog = async () => {
  try {
    const res = await api.post(`/blogs/${blog.value.id}/likes`);
    likesCount.value = res.data.likes;
  } catch (err) {
    console.error('Failed to like blog');
  }
};

const submitComment = async () => {
  loadingComment.value = true;
  try {
    const res = await api.post(`/blogs/${blog.value.id}/comments`, {
      user_name: newComment.value.name,
      comment: newComment.value.text
    });
    comments.value.unshift(res.data.comment);
    newComment.value = { name: '', text: '' };
  } catch (err) {
    alert('Failed to post comment');
  } finally {
    loadingComment.value = false;
  }
};
</script>

<style scoped>
.blog-details {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
.cover-image img {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 2rem;
}
.title {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}
.meta {
  color: #666;
  margin-bottom: 2rem;
  display: flex;
  gap: 1rem;
}
.content {
  line-height: 1.8;
  font-size: 1.1rem;
  margin-bottom: 3rem;
}
.actions {
  margin-bottom: 3rem;
  border-top: 1px solid #eee;
  padding-top: 1rem;
}
.btn-outline {
  background: transparent;
  border: 1px solid #007bff;
  color: #007bff;
}
.btn-outline:hover {
  background: #007bff;
  color: #fff;
}
.comments-section {
  margin-top: 2rem;
  border-top: 1px solid #eee;
  padding-top: 2rem;
}
.comment-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}
.comment-form input, .comment-form textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.comments-list .comment {
  background: #f9f9f9;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
}
.loading, .error-msg {
  text-align: center;
  font-size: 1.2rem;
  margin-top: 2rem;
}
</style>
