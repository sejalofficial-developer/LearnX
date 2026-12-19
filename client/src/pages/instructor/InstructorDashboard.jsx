import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { instructorApi } from '../../api/featureApis.js';
import { courseApi } from '../../api/courseApi.js';
import {
  IndianRupee,
  Users,
  BookOpen,
  PlusCircle,
  TrendingUp,
  Star,
  Edit,
  Eye,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

export default function InstructorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await instructorApi.getAnalytics();
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTogglePublish = async (courseId) => {
    try {
      await courseApi.togglePublish(courseId);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to toggle publication state');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  const { metrics, coursePerformance, recentEnrollments } = data || {
    metrics: {},
    coursePerformance: [],
    recentEnrollments: []
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Instructor Studio</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track student engagement, course revenue, and curriculum publishing.
          </p>
        </div>

        <Link
          to="/instructor/courses/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Course
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Earnings</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">₹{metrics.totalEarnings || 0}</p>
          <p className="text-[11px] text-slate-500">{metrics.totalSales || 0} lifetime course sales</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Enrolled Students</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-950/80 border border-indigo-800/80 text-indigo-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{metrics.totalEnrolledStudents || 0}</p>
          <p className="text-[11px] text-slate-500">Active platform learners</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Authored Courses</span>
            <div className="w-8 h-8 rounded-lg bg-amber-950/80 border border-amber-800/80 text-amber-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{metrics.totalCourses || 0}</p>
          <p className="text-[11px] text-slate-500">Drafts and published curricula</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">System State</span>
            <div className="w-8 h-8 rounded-lg bg-purple-950/80 border border-purple-800/80 text-purple-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">Active</p>
          <p className="text-[11px] text-emerald-400 font-semibold">100% Payout Synchronized</p>
        </div>
      </div>

      {/* Course Performance Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden space-y-4">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="font-bold text-white text-base">Course Revenue & Curriculum Status</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Course</th>
                <th className="px-6 py-3.5">Price</th>
                <th className="px-6 py-3.5">Enrolled</th>
                <th className="px-6 py-3.5">Rating</th>
                <th className="px-6 py-3.5">Gross Revenue</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {coursePerformance.map((course) => (
                <tr key={course._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <img
                      src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'}
                      alt={course.title}
                      className="w-10 h-7 rounded object-cover bg-slate-950"
                    />
                    <span className="font-semibold text-white max-w-xs truncate">{course.title}</span>
                  </td>
                  <td className="px-6 py-4 font-medium text-white">₹{course.price}</td>
                  <td className="px-6 py-4">{course.enrolledStudentsCount}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-amber-400 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{course.averageRating ? course.averageRating.toFixed(1) : '—'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-400">₹{course.revenue || 0}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        course.status === 'published'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {course.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleTogglePublish(course._id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                        course.status === 'published'
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {course.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <Link
                      to={`/instructor/courses/${course._id}/edit`}
                      className="inline-block p-1 text-slate-400 hover:text-white transition"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
