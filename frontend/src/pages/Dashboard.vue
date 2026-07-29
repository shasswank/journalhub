<template>
  <div class="dashboard">
    <div class="header">
      <h2>Author Dashboard</h2>
      <router-link to="/create-blog" class="btn btn-primary">Create New Blog</router-link>
    </div>

    <div v-if="loading" class="loading">Loading dashboard...</div>
    <div v-else>
      <div class="stats-grid">
        <div class="stat-card">
          <h3>Total Blogs</h3>
          <p class="stat-num">{{ stats.total }}</p>
        </div>
        <div class="stat-card">
          <h3>Published</h3>
          <p class="stat-num">{{ stats.published }}</p>
        </div>
        <div class="stat-card">
          <h3>Drafts</h3>
          <p class="stat-num">{{ stats.draft }}</p>
        </div>
        <div class="stat-card">
          <h3>Archived</h3>
          <p class="stat-num">{{ stats.archived }}</p>
        </div>
      </div>

      <div class="blogs-list">
        <h3>My Blogs</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Visibility</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="blog in blogs" :key="blog.id">
              <td>{{ blog.title }}</td>
              <td><span :class="['badge', blog.status]">{{ blog.status }}</span></td>
              <td>{{ blog.visibility }}</td>
              <td>{{ new Date(blog.created_at).toLocaleDateString() }}</td>
              <td class="actions">
                <router-link :to="`/edit-blog/${blog.id}`" class="btn btn-sm btn-secondary">Edit</router-link>
                <button @click="deleteBlog(blog.id)" class="btn btn-sm btn-danger">Delete</button>
              </td>
            </tr>
            <tr v-if="blogs.length === 0">
              <td colspan="5" class="text-center">No blogs found. Start writing!</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';

const stats = ref({});
const blogs = ref([]);
const loading = ref(true);

const fetchDashboard = async () => {
  loading.value = true;
  try {
    const response = await api.get('/profile');
    stats.value = response.data.stats;
    blogs.value = response.data.blogs;
  } catch (error) {
    console.error('Error fetching dashboard');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchDashboard);

const deleteBlog = async (id) => {
  if (confirm('Are you sure you want to delete this blog?')) {
    try {
      await api.delete(`/blogs/${id}`);
      fetchDashboard();
    } catch (error) {
      alert('Failed to delete blog');
    }
  }
};
</script>

<style scoped>
.dashboard {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}
.stat-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  text-align: center;
  border: 1px solid #eee;
}
.stat-card h3 {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 0.5rem;
}
.stat-num {
  font-size: 2.5rem;
  font-weight: bold;
  color: #007bff;
}
.table {
  width: 100%;
  border-collapse: collapse;
}
.table th, .table td {
  padding: 1rem;
  border-bottom: 1px solid #eee;
  text-align: left;
}
.table th {
  background: #f8f9fa;
}
.badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: bold;
  text-transform: capitalize;
}
.badge.published { background: #d4edda; color: #155724; }
.badge.draft { background: #fff3cd; color: #856404; }
.badge.archived { background: #e2e3e5; color: #383d41; }
.btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
}
.btn-danger {
  background: #dc3545;
  color: #fff;
}
.btn-danger:hover {
  background: #c82333;
}
.actions {
  display: flex;
  gap: 0.5rem;
}
.text-center {
  text-align: center;
}
</style>
