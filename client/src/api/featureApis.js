import axiosClient from './axiosClient.js';

export const orderApi = {
  createOrder: (courseId) => axiosClient.post('/orders/create', { courseId }),
  verifyPayment: (paymentData) => axiosClient.post('/orders/verify', paymentData),
  getMyOrders: () => axiosClient.get('/orders/my-orders')
};

export const progressApi = {
  getProgress: (courseId) => axiosClient.get(`/progress/${courseId}`),
  toggleLecture: (courseId, lectureId) =>
    axiosClient.post(`/progress/${courseId}/toggle-lecture`, { lectureId }),
  getCertificate: (courseId) => axiosClient.get(`/progress/${courseId}/certificate`)
};

export const reviewApi = {
  getReviews: (courseId, params) =>
    axiosClient.get(`/reviews/${courseId}`, { params }),
  addReview: (courseId, reviewData) =>
    axiosClient.post(`/reviews/${courseId}`, reviewData)
};

export const instructorApi = {
  getAnalytics: () => axiosClient.get('/instructor/analytics')
};

export const adminApi = {
  getAnalytics: () => axiosClient.get('/admin/analytics'),
  getUsers: (params) => axiosClient.get('/admin/users', { params }),
  updateUserStatus: (id, status) =>
    axiosClient.patch(`/admin/users/${id}/status`, { status }),
  moderateCourse: (id, data) =>
    axiosClient.patch(`/admin/courses/${id}/moderate`, data)
};
