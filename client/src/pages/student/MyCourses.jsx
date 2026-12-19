import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { authApi } from '../../api/authApi.js';
import { PlayCircle, Award, BookOpen, Clock, Loader2 } from 'lucide-react';

export default function MyCourses() {
  const { user } = useSelector((state) => state.auth);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrolled = async () => {
      try {
        const res = await authApi.getMe();
        setCourses(res.data?.enrolledCourses || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEnrolled();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">My Enrolled Courses</h1>
        <p className="text-xs text-slate-400 mt-1">
          Pick up where you left off and advance your certification.
        </p>
      </div>

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course._id}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg hover:border-slate-700 transition flex flex-col"
            >
              <div className="aspect-video w-full bg-slate-950 relative overflow-hidden">
                <img
                  src={course.thumbnail?.url}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/90 backdrop-blur-md text-indigo-300 border border-slate-700">
                  {course.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-white text-base leading-snug line-clamp-2">
                    {course.title}
                  </h3>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <Link
                    to={`/student/courses/${course._id}/learn`}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-600/30 transition"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Continue Learning
                  </Link>

                  <a
                    href={`/api/v1/progress/${course._id}/certificate/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700 transition"
                  >
                    <Award className="w-4 h-4 text-emerald-400" />
                    Certificate (PDF)
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Enrolled Courses Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You haven't enrolled in any courses. Explore our curated catalog to begin your journey.
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
          >
            Explore Courses
          </Link>
        </div>
      )}
    </div>
  );
}
