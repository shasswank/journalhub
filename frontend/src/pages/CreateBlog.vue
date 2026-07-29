<template>
  <div class="create-blog">
    <h2>Create New Blog</h2>
    <form @submit.prevent="submitBlog">
      <div class="form-group">
        <label for="title">Title</label>
        <input type="text" id="title" v-model="form.title" required />
      </div>

      <div class="form-group">
        <label for="cover_image">Cover Image (Optional)</label>
        <input type="file" id="cover_image" @change="handleFileUpload" accept="image/*" />
      </div>

      <div class="form-group">
        <label for="visibility">Visibility</label>
        <select id="visibility" v-model="form.visibility">
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
      </div>

      <div class="form-group quill-wrapper">
        <label>Content</label>
        <QuillEditor theme="snow" v-model:content="form.content" contentType="html" />
      </div>

      <div class="actions">
        <button type="button" class="btn btn-secondary" @click="saveDraft" :disabled="loading">Save as Draft</button>
        <button type="submit" class="btn btn-primary" :disabled="loading">Publish</button>
      </div>
      <p v-if="error" class="error-msg">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';

const router = useRouter();
const loading = ref(false);
const error = ref('');

const form = reactive({
  title: '',
  content: '',
  visibility: 'public',
  cover_image: null,
});

const handleFileUpload = (event) => {
  form.cover_image = event.target.files[0];
};

const sendRequest = async (status) => {
  loading.value = true;
  error.value = '';
  try {
    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('content', form.content);
    formData.append('visibility', form.visibility);
    formData.append('status', status);
    
    if (form.cover_image) {
      formData.append('cover_image', form.cover_image);
    }

    await api.post('/blogs', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    router.push('/dashboard');
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to create blog.';
  } finally {
    loading.value = false;
  }
};

const submitBlog = () => sendRequest('published');
const saveDraft = () => sendRequest('draft');

</script>

<style scoped>
.create-blog {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
.create-blog h2 {
  margin-bottom: 1.5rem;
}
.form-group {
  margin-bottom: 1.5rem;
}
.form-group label {
  display: block;
  font-weight: bold;
  margin-bottom: 0.5rem;
}
.form-group input[type="text"],
.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.quill-wrapper {
  height: 350px;
  margin-bottom: 4rem;
}
.actions {
  display: flex;
  gap: 1rem;
}
.btn-secondary {
  background-color: #6c757d;
  color: #fff;
}
.btn-secondary:hover {
  background-color: #5a6268;
}
.error-msg {
  color: red;
  margin-top: 1rem;
}
</style>
