import axiosClient from './axiosClient.js';

export const curriculumApi = {
  createSection: (courseId, data) =>
    axiosClient.post(`/courses/${courseId}/sections`, data),
  updateSection: (courseId, sectionId, data) =>
    axiosClient.put(`/courses/${courseId}/sections/${sectionId}`, data),
  deleteSection: (courseId, sectionId) =>
    axiosClient.delete(`/courses/${courseId}/sections/${sectionId}`),

  createLecture: (courseId, sectionId, formData) =>
    axiosClient.post(
      `/courses/${courseId}/sections/${sectionId}/lectures`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    ),
  updateLecture: (courseId, sectionId, lectureId, data) =>
    axiosClient.put(
      `/courses/${courseId}/sections/${sectionId}/lectures/${lectureId}`,
      data
    ),
  deleteLecture: (courseId, sectionId, lectureId) =>
    axiosClient.delete(
      `/courses/${courseId}/sections/${sectionId}/lectures/${lectureId}`
    )
};
