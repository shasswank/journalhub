<template>
  <div class="edit-blog">
    <h2>Edit Blog</h2>
    <div v-if="loadingData">Loading...</div>
    <form v-else @submit.prevent="submitBlog">
      <div class="form-group">
        <label for="title">Title</label>
        <input type="text" id="title" v-model="form.title" required />
      </div>

      <div class="form-group">
        <label for="cover_image">Cover Image (Upload new to replace)</label>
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
        <button type="submit" class="btn btn-primary" :disabled="loading">Update</button>
      </div>
      <p v-if="error" class="error-msg">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import api from '../services/api';

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const loadingData = ref(true);
const error = ref('');
const blogId = route.params.id;

const form = reactive({
  title: '',
  content: '',
  visibility: 'public',
  cover_image: null,
});

onMounted(async () => {
  try {
    // Need an endpoint to fetch blog by ID for editing. Let's just fetch by slug?
    // The requirement didn't specify exactly, but a dashboard edit would likely use an ID or slug.
    // Assuming backend /api/blogs/:id is for PUT/DELETE, and /api/blogs/:slug is GET.
    // Wait, let's fetch by slug. Wait, route param is :id.
    // Let's modify the api to fetch by ID or handle it if we passed slug.
    // For simplicity, let's just fetch all dashboard blogs and find it, OR update the GET route to handle both.
    // Actually, I can use the existing GET /api/blogs/:slug since we can pass slug from dashboard.
    // Wait, the router has `/edit-blog/:id`. Let's assume we need a GET /api/blogs/id/:id or just change the GET logic to handle slug.
    // Actually, I'll update the backend to have GET /api/blogs/manage/:id for the author.
    // For now, let's just make a call. We'll add the backend route for GET /api/blogs/dashboard/:id
    const response = await api.get(`/blogs/manage/${blogId}`);
    form.title = response.data.title;
    form.content = response.data.content;
    form.visibility = response.data.visibility;
  } catch (err) {
    error.value = 'Failed to load blog data';
  } finally {
    loadingData.value = false;
  }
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

    await api.put(`/blogs/${blogId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    router.push('/dashboard');
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to update blog.';
  } finally {
    loading.value = false;
  }
};

const submitBlog = () => sendRequest('published');
const saveDraft = () => sendRequest('draft');

</script>

<style scoped>
.edit-blog {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
.edit-blog h2 {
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
