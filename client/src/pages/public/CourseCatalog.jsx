import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourses, setFilters } from '../../features/course/courseSlice.js';
import { Search, Filter, Star, BookOpen, Clock, Loader2 } from 'lucide-react';

const CATEGORIES = ['All', 'Web Development', 'Cloud Architecture', 'Data Science', 'Mobile Development', 'Cybersecurity'];
const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

export default function CourseCatalog() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    courses,
    totalCourses,
    totalPages,
    currentPage,
    loading,
    filters
  } = useSelector((state) => state.course);

  // Sync URL search params with Redux filters
  useEffect(() => {
    const searchFromUrl = searchParams.get('search') || '';
    const categoryFromUrl = searchParams.get('category') || 'All';
    const pageFromUrl = searchParams.get('page') || 1;

    dispatch(
      setFilters({
        search: searchFromUrl,
        category: categoryFromUrl
      })
    );

    dispatch(
      fetchCourses({
        search: searchFromUrl,
        category: categoryFromUrl !== 'All' ? categoryFromUrl : undefined,
        level: filters.level !== 'All Levels' ? filters.level : undefined,
        sort: filters.sort,
        page: pageFromUrl
      })
    );
  }, [dispatch, searchParams, filters.level, filters.sort]);

  const handleCategoryClick = (cat) => {
    setSearchParams({ category: cat, search: filters.search });
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchParams({ search: val, category: filters.category });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Course Catalog</h1>
          <p className="text-sm text-slate-400 mt-1">
            Discover {totalCourses} certified engineering and software development programs.
          </p>
        </div>

        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={handleSearchChange}
            placeholder="Search catalog..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
        </div>
      </div>

      {/* Filter Chips & Sorting */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                filters.category === cat
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800/80 border border-slate-700/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Level and Sort Selects */}
        <div className="flex items-center gap-3">
          <select
            value={filters.level}
            onChange={(e) => dispatch(setFilters({ level: e.target.value }))}
            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => dispatch(setFilters({ sort: e.target.value }))}
            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="newest">Newest Releases</option>
            <option value="popular">Most Popular</option>
            <option value="highest-rated">Highest Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Link
              key={course._id}
              to={`/courses/${course.slug}`}
              className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 hover:shadow-xl hover:shadow-indigo-950/30 transition flex flex-col"
            >
              <div className="aspect-video w-full bg-slate-950 relative overflow-hidden">
                <img
                  src={course.thumbnail?.url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/90 backdrop-blur-md text-indigo-300 border border-slate-700">
                    {course.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/90 backdrop-blur-md text-emerald-300 border border-slate-700">
                    {course.level}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition line-clamp-2 leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{course.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <img
                      src={course.instructor?.avatar?.url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                      alt={course.instructor?.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="truncate max-w-[100px]">{course.instructor?.name}</span>
                  </div>

                  <div className="flex items-center gap-1 text-amber-400 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>{course.averageRating ? course.averageRating.toFixed(1) : 'New'}</span>
                  </div>

                  <div className="text-right">
                    {course.discountedPrice !== undefined && course.discountedPrice < course.price ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500 line-through">₹{course.price}</span>
                        <span className="text-sm font-bold text-emerald-400">₹{course.discountedPrice}</span>
                      </div>
                    ) : (
                      <span className="text-sm font-bold text-white">₹{course.price}</span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-900 border border-slate-800 rounded-3xl space-y-3">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Courses Matched Your Search</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try broadening your search term or clearing filters to discover other available programs.
          </p>
        </div>
      )}
    </div>
  );
}
