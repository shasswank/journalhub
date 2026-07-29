<template>
  <div class="profile-page">
    <h2>My Profile</h2>
    <div v-if="loading">Loading profile...</div>
    <form v-else @submit.prevent="updateProfile" class="profile-form">
      <div class="profile-image-container">
        <img v-if="user.profile_image" :src="`http://localhost:5000${user.profile_image}`" alt="Profile Image" class="profile-img" />
        <div v-else class="profile-placeholder">{{ user.full_name?.charAt(0) }}</div>
      </div>
      
      <div class="form-group">
        <label for="profile_image">Change Profile Image</label>
        <input type="file" id="profile_image" @change="handleFileUpload" accept="image/*" />
      </div>

      <div class="form-group">
        <label for="full_name">Full Name</label>
        <input type="text" id="full_name" v-model="form.full_name" required />
      </div>
      
      <div class="form-group">
        <label>Username (Cannot be changed)</label>
        <input type="text" :value="user.username" disabled />
      </div>

      <div class="form-group">
        <label>Email (Cannot be changed)</label>
        <input type="email" :value="user.email" disabled />
      </div>

      <div class="form-group">
        <label for="bio">Bio</label>
        <textarea id="bio" v-model="form.bio" rows="4"></textarea>
      </div>

      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Saving...' : 'Update Profile' }}
      </button>
      <p v-if="message" class="success-msg">{{ message }}</p>
      <p v-if="error" class="error-msg">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue';
import api from '../services/api';

const user = ref({});
const loading = ref(true);
const saving = ref(false);
const message = ref('');
const error = ref('');

const form = reactive({
  full_name: '',
  bio: '',
  profile_image: null
});

onMounted(async () => {
  try {
    const response = await api.get('/profile');
    user.value = response.data.user;
    form.full_name = user.value.full_name;
    form.bio = user.value.bio || '';
  } catch (err) {
    error.value = 'Failed to load profile';
  } finally {
    loading.value = false;
  }
});

const handleFileUpload = (event) => {
  form.profile_image = event.target.files[0];
};

const updateProfile = async () => {
  saving.value = true;
  message.value = '';
  error.value = '';
  
  try {
    const formData = new FormData();
    formData.append('full_name', form.full_name);
    formData.append('bio', form.bio);
    if (form.profile_image) {
      formData.append('profile_image', form.profile_image);
    }

    const response = await api.put('/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    user.value = response.data.user;
    // Update local storage user info
    localStorage.setItem('user', JSON.stringify(user.value));
    message.value = 'Profile updated successfully!';
  } catch (err) {
    error.value = 'Failed to update profile';
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.profile-page {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  max-width: 600px;
  margin: 0 auto;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
.profile-page h2 {
  margin-bottom: 2rem;
  text-align: center;
}
.profile-image-container {
  display: flex;
  justify-content: center;
  margin-bottom: 2rem;
}
.profile-img, .profile-placeholder {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
}
.profile-placeholder {
  background: #007bff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 4rem;
}
.form-group {
  margin-bottom: 1.5rem;
}
.form-group label {
  display: block;
  font-weight: bold;
  margin-bottom: 0.5rem;
}
.form-group input, .form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.form-group input:disabled {
  background: #e9ecef;
}
.btn-primary {
  width: 100%;
}
.success-msg {
  color: green;
  margin-top: 1rem;
  text-align: center;
}
.error-msg {
  color: red;
  margin-top: 1rem;
  text-align: center;
}
</style>
