import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourses } from '../../features/course/courseSlice.js';
import {
  GraduationCap,
  Sparkles,
  PlayCircle,
  ShieldCheck,
  Award,
  ArrowRight,
  Star,
  Users
} from 'lucide-react';

export default function Home() {
  const dispatch = useDispatch();
  const { courses, loading } = useSelector((state) => state.course);

  useEffect(() => {
    dispatch(fetchCourses({ limit: 4, sort: 'popular' }));
  }, [dispatch]);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.25),rgba(255,255,255,0))]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-700/60 text-xs font-semibold text-indigo-300">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Empowering Next-Gen Software Engineers & Creators
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Master High-Impact Skills with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-indigo-200">Production-Grade</span> Courses
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto">
            Interactive video curricula, progress checkpoints, and verifiable PDF completion certificates tailored for software architects and practitioners.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/courses"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
            >
              Explore Course Catalog
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/signup"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-700 hover:border-slate-600 font-semibold text-slate-300 hover:text-white transition"
            >
              Join as Instructor
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Courses Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Popular & Trending Courses</h2>
            <p className="text-sm text-slate-400 mt-1">Curated programs with high enrollment and top ratings.</p>
          </div>
          <Link
            to="/courses"
            className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            View all courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 animate-pulse h-72"></div>
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course) => (
              <Link
                key={course._id}
                to={`/courses/${course.slug}`}
                className="group bg-slate-800/40 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 hover:bg-slate-800/70 transition flex flex-col"
              >
                <div className="aspect-video w-full overflow-hidden bg-slate-900 relative">
                  <img
                    src={course.thumbnail?.url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 backdrop-blur-md text-indigo-300 border border-slate-700">
                    {course.category}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-indigo-300 transition line-clamp-2 text-sm leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{course.description}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-amber-400 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {course.averageRating || 'New'}
                    </div>
                    <span className="text-sm font-bold text-white">
                      ₹{course.discountedPrice !== undefined ? course.discountedPrice : course.price}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-800/20 border border-slate-800 rounded-2xl">
            <p className="text-slate-400 text-sm">No published courses found. Be the first to create one!</p>
          </div>
        )}
      </section>

      {/* Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-slate-800/30 border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center">
              <PlayCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Adaptive Streaming</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Cloudinary video streaming delivering low-latency HD playback across all devices and bandwidth profiles.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/30 border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Razorpay Secure Checkout</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Instant course activation via Razorpay INR payment processing with cryptographic signature verification.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/30 border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-950 border border-amber-800 text-amber-400 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Verified PDF Certificates</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Automated vector completion certificates issued on 100% lecture completion with unique cryptographic IDs.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
