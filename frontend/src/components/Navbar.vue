<template>
  <nav class="navbar">
    <div class="nav-brand">
      <router-link to="/">JournalHub</router-link>
    </div>
    <div class="nav-links">
      <router-link to="/">Home</router-link>
      <template v-if="isAuthenticated">
        <router-link to="/dashboard">Dashboard</router-link>
        <router-link to="/profile">Profile</router-link>
        <a href="#" @click.prevent="logout">Logout</a>
      </template>
      <template v-else>
        <router-link to="/login">Login</router-link>
        <router-link to="/register" class="btn btn-primary nav-btn">Register</router-link>
      </template>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();
const isAuthenticated = ref(false);

const checkAuth = () => {
  isAuthenticated.value = !!localStorage.getItem('token');
};

onMounted(checkAuth);

// Watch for route changes to update auth state
watch(route, () => {
  checkAuth();
});

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  checkAuth();
  router.push('/login');
};
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.nav-brand a {
  font-size: 1.5rem;
  font-weight: bold;
  color: #0056b3;
}
.nav-brand a:hover {
  text-decoration: none;
}
.nav-links {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}
.nav-links a {
  color: #333;
  font-weight: 500;
}
.nav-links a:hover {
  color: #007bff;
}
.nav-btn {
  color: #fff !important;
}
</style>
