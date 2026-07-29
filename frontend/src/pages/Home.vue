<template>
  <div class="home">
    <div class="hero">
      <h1>Welcome to JournalHub</h1>
      <p>Discover interesting stories, thoughts, and ideas.</p>
      <div class="search-bar">
        <input type="text" v-model="searchQuery" placeholder="Search blogs..." @keyup.enter="fetchBlogs" />
        <button class="btn btn-primary" @click="fetchBlogs">Search</button>
      </div>
    </div>

    <div class="blogs-container">
      <h2>Latest Blogs</h2>
      <div v-if="loading" class="loading">Loading...</div>
      <div v-else-if="blogs.length === 0" class="no-blogs">No blogs found.</div>
      <div v-else class="blog-grid">
        <div v-for="blog in blogs" :key="blog.id" class="card blog-card">
          <img v-if="blog.cover_image" :src="`http://localhost:5000${blog.cover_image}`" alt="Cover" class="card-img" />
          <div class="card-content">
            <h3><router-link :to="`/blog/${blog.slug}`">{{ blog.title }}</router-link></h3>
            <p class="meta">By {{ blog.author_name }} | {{ new Date(blog.created_at).toLocaleDateString() }}</p>
            <p class="excerpt" v-html="getExcerpt(blog.content)"></p>
            <router-link :to="`/blog/${blog.slug}`" class="read-more">Read More &rarr;</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';

const blogs = ref([]);
const loading = ref(true);
const searchQuery = ref('');

const fetchBlogs = async () => {
  loading.value = true;
  try {
    const query = searchQuery.value ? `?search=${encodeURIComponent(searchQuery.value)}` : '';
    const response = await api.get(`/blogs${query}`);
    blogs.value = response.data;
  } catch (error) {
    console.error('Failed to fetch blogs');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchBlogs);

const getExcerpt = (content) => {
  // Strip HTML and get first 100 characters
  const temp = document.createElement('div');
  temp.innerHTML = content;
  const text = temp.textContent || temp.innerText || '';
  return text.length > 100 ? text.substring(0, 100) + '...' : text;
};
</script>

<style scoped>
.hero {
  text-align: center;
  padding: 4rem 2rem;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
}
.hero h1 {
  font-size: 3rem;
  color: #333;
  margin-bottom: 1rem;
}
.search-bar {
  margin-top: 2rem;
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}
.search-bar input {
  padding: 0.75rem;
  width: 300px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.blogs-container h2 {
  margin-bottom: 1.5rem;
}
.blog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}
.blog-card {
  padding: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.card-img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}
.card-content {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.card-content h3 {
  margin-bottom: 0.5rem;
}
.meta {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 1rem;
}
.excerpt {
  color: #444;
  margin-bottom: 1rem;
  flex: 1;
}
.read-more {
  font-weight: bold;
}
</style>
