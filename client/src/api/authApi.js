import axiosClient from './axiosClient.js';

export const authApi = {
  signup: (userData) => axiosClient.post('/auth/signup', userData),
  login: (credentials) => axiosClient.post('/auth/login', credentials),
  logout: () => axiosClient.post('/auth/logout'),
  getMe: () => axiosClient.get('/auth/me'),
  updateProfile: (data) => axiosClient.put('/users/profile', data),
  updateAvatar: (formData) =>
    axiosClient.put('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  changePassword: (passwords) => axiosClient.put('/users/change-password', passwords),
  getInstructorProfile: (id) => axiosClient.get(`/users/instructor/${id}`)
};
