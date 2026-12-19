import axiosClient from './axiosClient.js';

export const courseApi = {
  getAllCourses: (params) => axiosClient.get('/courses', { params }),
  getCourseBySlug: (slug) => axiosClient.get(`/courses/${slug}`),
  getInstructorCourses: () => axiosClient.get('/courses/instructor/my-courses'),
  createCourse: (formData) =>
    axiosClient.post('/courses', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  updateCourse: (id, formData) =>
    axiosClient.put(`/courses/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  togglePublish: (id) => axiosClient.patch(`/courses/${id}/publish`),
  deleteCourse: (id) => axiosClient.delete(`/courses/${id}`)
};
