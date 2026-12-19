import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseApi } from '../../api/courseApi.js';
import { curriculumApi } from '../../api/curriculumApi.js';
import {
  Upload,
  Plus,
  Video,
  FileText,
  Trash2,
  Save,
  CheckCircle,
  AlertCircle,
  Loader2,
  ChevronRight
} from 'lucide-react';

const CATEGORIES = ['Web Development', 'Cloud Architecture', 'Data Science', 'Mobile Development', 'Cybersecurity'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];

export default function CourseBuilder() {
  const { id: editCourseId } = useParams();
  const navigate = useNavigate();

  // Step 1: Course Info
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [price, setPrice] = useState('499');
  const [discountedPrice, setDiscountedPrice] = useState('299');
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  // Saved course info
  const [savedCourse, setSavedCourse] = useState(null);
  const [sections, setSections] = useState([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newSectionTitle, setNewSectionTitle] = useState('');

  // Lecture Modal State
  const [activeSectionId, setActiveSectionId] = useState(null);
  const [lectureTitle, setLectureTitle] = useState('');
  const [isPreviewFree, setIsPreviewFree] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [resourceFile, setResourceFile] = useState(null);
  const [uploadingLecture, setUploadingLecture] = useState(false);

  // Load existing course if edit mode
  useEffect(() => {
    if (editCourseId) {
      const loadCourse = async () => {
        try {
          setLoading(true);
          const res = await courseApi.getAllCourses();
          const found = res.data?.courses?.find((c) => c._id === editCourseId);
          if (found) {
            const detail = await courseApi.getCourseBySlug(found.slug);
            const c = detail.data?.course;
            setSavedCourse(c);
            setTitle(c.title);
            setSubtitle(c.subtitle || '');
            setDescription(c.description);
            setCategory(c.category);
            setLevel(c.level);
            setPrice(String(c.price));
            setDiscountedPrice(String(c.discountedPrice || ''));
            setThumbnailPreview(c.thumbnail?.url);
            setSections(c.sections || []);
          }
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      loadCourse();
    }
  }, [editCourseId]);

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  // Create or Update Course Master Details
  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setError(null);

    if (!title || !description || !price) {
      setError('Title, description, and price are required');
      return;
    }

    if (!editCourseId && !thumbnailFile) {
      setError('Please upload a course thumbnail image');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('title', title);
      formData.append('subtitle', subtitle);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('level', level);
      formData.append('price', price);
      if (discountedPrice) formData.append('discountedPrice', discountedPrice);
      if (thumbnailFile) formData.append('thumbnail', thumbnailFile);

      if (editCourseId) {
        const res = await courseApi.updateCourse(editCourseId, formData);
        setSavedCourse(res.data);
        alert('Course details updated successfully!');
      } else {
        const res = await courseApi.createCourse(formData);
        setSavedCourse(res.data);
        navigate(`/instructor/courses/${res.data._id}/edit`, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  // Add Section
  const handleAddSection = async (e) => {
    e.preventDefault();
    if (!newSectionTitle.trim() || !savedCourse) return;

    try {
      const res = await curriculumApi.createSection(savedCourse._id, {
        title: newSectionTitle.trim()
      });
      setSections([...sections, { ...res.data, lectures: [] }]);
      setNewSectionTitle('');
    } catch (err) {
      alert(err.message || 'Failed to create section');
    }
  };

  // Upload Video Lecture to Cloudinary
  const handleAddLecture = async (e) => {
    e.preventDefault();
    if (!lectureTitle.trim() || !videoFile || !savedCourse || !activeSectionId) {
      alert('Please provide lecture title and select a video file');
      return;
    }

    try {
      setUploadingLecture(true);
      const formData = new FormData();
      formData.append('title', lectureTitle.trim());
      formData.append('isPreviewFree', isPreviewFree);
      formData.append('video', videoFile);
      if (resourceFile) formData.append('resource', resourceFile);

      const res = await curriculumApi.createLecture(
        savedCourse._id,
        activeSectionId,
        formData
      );

      // Update local state
      setSections(
        sections.map((sec) =>
          sec._id === activeSectionId
            ? { ...sec, lectures: [...(sec.lectures || []), res.data] }
            : sec
        )
      );

      // Reset modal state
      setActiveSectionId(null);
      setLectureTitle('');
      setVideoFile(null);
      setResourceFile(null);
      setIsPreviewFree(false);
    } catch (err) {
      alert(err.message || 'Failed to upload video lecture to Cloudinary');
    } finally {
      setUploadingLecture(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {savedCourse ? `Curriculum Studio: ${savedCourse.title}` : 'Create a New Course'}
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure course metadata, upload video lectures to Cloudinary, and publish to students.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-950/60 border border-red-800 rounded-2xl flex items-center gap-3 text-red-300 text-xs">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Course Info Form */}
      <form onSubmit={handleSaveCourse} className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6">
        <h2 className="text-lg font-bold text-white">1. Course Overview & Pricing</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">Course Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Production Microservices with Node.js & Docker"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">Subtitle / Tagline</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Build enterprise distributed architectures from scratch"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">Comprehensive Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed syllabus outline, prerequisites, and learning outcomes..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Target Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Regular Price (INR ₹)</label>
            <input
              type="number"
              required
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Discounted Price (INR ₹)</label>
            <input
              type="number"
              min={0}
              value={discountedPrice}
              onChange={(e) => setDiscountedPrice(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Thumbnail Uploader */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">Course Thumbnail Image (16:9)</label>
            <div className="flex items-center gap-6">
              {thumbnailPreview && (
                <img
                  src={thumbnailPreview}
                  alt="Thumbnail"
                  className="w-36 h-20 rounded-xl object-cover bg-slate-950 border border-slate-700"
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
                className="text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-800">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-xs shadow-md transition disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {savedCourse ? 'Update Course Info' : 'Create Course & Continue to Curriculum'}
          </button>
        </div>
      </form>

      {/* Step 2: Curriculum Hierarchy Builder */}
      {savedCourse && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">2. Curriculum & Video Lecture Uploads</h2>
              <p className="text-xs text-slate-400">Add sections, upload MP4 video lessons, and attach PDF study notes.</p>
            </div>
          </div>

          {/* Section creation input */}
          <form onSubmit={handleAddSection} className="flex gap-3">
            <input
              type="text"
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="e.g. Section 1: Foundation & Setup"
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition"
            >
              <Plus className="w-4 h-4 text-indigo-400" />
              Add Section
            </button>
          </form>

          {/* Sections List */}
          <div className="space-y-4">
            {sections.map((section, idx) => (
              <div
                key={section._id || idx}
                className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-sm">
                    Section {idx + 1}: {section.title}
                  </h3>
                  <button
                    onClick={() => setActiveSectionId(section._id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-700/60 text-xs font-semibold transition"
                  >
                    <Video className="w-3.5 h-3.5" />
                    Upload Video Lecture
                  </button>
                </div>

                {/* Lecture list inside section */}
                <div className="divide-y divide-slate-800/60">
                  {section.lectures?.map((lecture, lIdx) => (
                    <div
                      key={lecture._id || lIdx}
                      className="py-2.5 flex items-center justify-between text-xs text-slate-300"
                    >
                      <div className="flex items-center gap-2.5">
                        <Video className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{lecture.title}</span>
                        {lecture.isPreviewFree && (
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                            Free Preview
                          </span>
                        )}
                      </div>
                      <span className="text-slate-500">
                        {Math.round((lecture.duration || 0) / 60)} min
                      </span>
                    </div>
                  ))}
                  {(!section.lectures || section.lectures.length === 0) && (
                    <p className="text-xs text-slate-500 py-2 italic">
                      No video lectures added yet in this section.
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Lecture Upload Modal */}
      {activeSectionId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddLecture}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-sm">Upload Video Lecture</h3>
              <button
                type="button"
                onClick={() => setActiveSectionId(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Lecture Title</label>
              <input
                type="text"
                required
                value={lectureTitle}
                onChange={(e) => setLectureTitle(e.target.value)}
                placeholder="e.g. Understanding Docker Containerization"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Video File (MP4, MKV, MOV)</label>
              <input
                type="file"
                required
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files[0])}
                className="text-xs text-slate-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Optional PDF Lecture Notes</label>
              <input
                type="file"
                accept=".pdf,.doc,.zip"
                onChange={(e) => setResourceFile(e.target.files[0])}
                className="text-xs text-slate-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-700 file:text-white cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="previewCheck"
                checked={isPreviewFree}
                onChange={(e) => setIsPreviewFree(e.target.checked)}
                className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="previewCheck" className="text-xs text-slate-300 cursor-pointer">
                Allow free sample preview (non-enrolled students can watch this video)
              </label>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveSectionId(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingLecture}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition disabled:opacity-50"
              >
                {uploadingLecture ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading to Cloudinary...
                  </>
                ) : (
                  'Upload Lecture'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
