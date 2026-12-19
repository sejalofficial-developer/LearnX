import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourseBySlug } from '../../features/course/courseSlice.js';
import { orderApi, reviewApi } from '../../api/featureApis.js';
import {
  PlayCircle,
  Lock,
  Star,
  Users,
  Clock,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  FileText,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';

const getEmbedUrl = (url) => {
  if (!url) return null;
  if (url.includes('youtube.com/embed/') || url.includes('youtube-nocookie.com/embed/')) {
    return url;
  }
  const ytMatch = url.match(/(?:youtu\.be\/|(?:www\.)?youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`;
  }
  return null;
};

export default function CourseDetail() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { activeCourse: course, hasFullAccess, loading, error } = useSelector((state) => state.course);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [expandedSections, setExpandedSections] = useState({});
  const [activePreviewVideo, setActivePreviewVideo] = useState(null);
  const [purchasing, setPurchasing] = useState(false);
  const [paymentError, setPaymentError] = useState(null);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    dispatch(fetchCourseBySlug(slug));
  }, [dispatch, slug]);

  useEffect(() => {
    if (course?._id) {
      reviewApi.getReviews(course._id).then((res) => {
        setReviews(res.data?.reviews || []);
      });
      // Expand first section by default
      if (course.sections?.length > 0) {
        setExpandedSections({ [course.sections[0]._id]: true });
      }
    }
  }, [course]);

  const toggleSection = (id) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Razorpay Checkout Handler
  const handlePurchase = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/courses/${slug}` } } });
      return;
    }

    try {
      setPurchasing(true);
      setPaymentError(null);

      const orderRes = await orderApi.createOrder(course._id);

      // Instant activation if course is free
      if (orderRes.data?.isFree) {
        navigate(`/student/courses/${course._id}/learn`);
        return;
      }

      const { orderId, amountInPaise, currency, keyId } = orderRes.data;

      const options = {
        key: keyId,
        amount: amountInPaise,
        currency,
        name: 'LearnX LMS',
        description: `Enrollment for ${course.title}`,
        image: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
        order_id: orderId,
        handler: async function (response) {
          try {
            await orderApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              courseId: course._id
            });
            navigate(`/student/courses/${course._id}/learn`);
          } catch (err) {
            setPaymentError(err.message || 'Signature verification failed');
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email
        },
        theme: {
          color: '#4F46E5'
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setPaymentError(err.message || 'Failed to initialize payment gateway');
    } finally {
      setPurchasing(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userComment.trim()) return;

    try {
      setSubmittingReview(true);
      await reviewApi.addReview(course._id, {
        rating: userRating,
        comment: userComment
      });
      setUserComment('');
      // Refresh reviews
      const updated = await reviewApi.getReviews(course._id);
      setReviews(updated.data?.reviews || []);
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !course) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  const finalPrice =
    course.discountedPrice !== undefined && course.discountedPrice !== null
      ? course.discountedPrice
      : course.price;

  return (
    <div className="pb-20 space-y-10">
      {/* Hero Header */}
      <section className="bg-slate-950 border-b border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-indigo-950 text-indigo-300 border border-indigo-800">
                  {course.category}
                </span>
                <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {course.level}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                {course.title}
              </h1>

              {course.subtitle && (
                <p className="text-base text-slate-300">{course.subtitle}</p>
              )}

              <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
                <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                  <Star className="w-4 h-4 fill-current" />
                  <span>{course.averageRating ? course.averageRating.toFixed(1) : 'New'}</span>
                  <span className="text-slate-500 font-normal">({course.totalRatings} ratings)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <span>{course.enrolledStudentsCount} students enrolled</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>{Math.round((course.totalDuration || 0) / 60)} mins total</span>
                </div>
              </div>

              {/* Author pill */}
              <div className="flex items-center gap-3 pt-2">
                <img
                  src={course.instructor?.avatar?.url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                  alt={course.instructor?.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-xs text-slate-400">Created by</p>
                  <p className="text-sm font-semibold text-white">{course.instructor?.name}</p>
                </div>
              </div>
            </div>

            {/* Sticky Enrollment Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl h-fit space-y-6">
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 relative">
                <img
                  src={course.thumbnail?.url}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {paymentError && (
                <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl flex items-center gap-2 text-xs text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{paymentError}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Course Price</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-white">₹{finalPrice}</span>
                    {course.discountedPrice && (
                      <span className="text-sm text-slate-500 line-through">₹{course.price}</span>
                    )}
                  </div>
                </div>
                {finalPrice === 0 && (
                  <span className="px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-bold">
                    FREE
                  </span>
                )}
              </div>

              {hasFullAccess ? (
                <Link
                  to={`/student/courses/${course._id}/learn`}
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition"
                >
                  <PlayCircle className="w-5 h-5" />
                  Go to Course Player
                </Link>
              ) : (
                <button
                  onClick={handlePurchase}
                  disabled={purchasing}
                  className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
                >
                  {purchasing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Connecting Razorpay...
                    </>
                  ) : (
                    'Enroll Now via Razorpay'
                  )}
                </button>
              )}

              <div className="space-y-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Full lifetime access</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Verifiable completion certificate</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Downloadable PDF lecture resources</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Curriculum & Syllabus */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Course Curriculum</h2>
            <p className="text-xs text-slate-400 mt-1">
              {course.sections?.length || 0} Sections • Click any preview lecture to watch immediately.
            </p>
          </div>

          <div className="space-y-3">
            {course.sections?.map((section) => (
              <div
                key={section._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition"
              >
                <button
                  onClick={() => toggleSection(section._id)}
                  className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-800/50 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-950/70 border border-indigo-800/80 px-2 py-0.5 rounded">
                      Section {section.order}
                    </span>
                    <span className="font-semibold text-white text-sm">{section.title}</span>
                  </div>
                  {expandedSections[section._id] ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {expandedSections[section._id] && (
                  <div className="px-5 pb-4 divide-y divide-slate-800/60">
                    {section.lectures?.map((lecture) => (
                      <div
                        key={lecture._id}
                        className="py-3 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {lecture.isPreviewFree || hasFullAccess ? (
                            <button
                              onClick={() => setActivePreviewVideo(lecture)}
                              className="text-indigo-400 hover:text-indigo-300"
                            >
                              <PlayCircle className="w-4 h-4 shrink-0" />
                            </button>
                          ) : (
                            <Lock className="w-4 h-4 text-slate-600 shrink-0" />
                          )}
                          <span className={`truncate ${lecture.isPreviewFree ? 'text-slate-200' : 'text-slate-400'}`}>
                            {lecture.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {lecture.isPreviewFree && (
                            <button
                              onClick={() => setActivePreviewVideo(lecture)}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-800 hover:bg-indigo-900 transition"
                            >
                              Preview
                            </button>
                          )}
                          <span className="text-slate-500">{Math.round((lecture.duration || 0) / 60)} min</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Course Description */}
          <div className="pt-6 border-t border-slate-800 space-y-3">
            <h2 className="text-xl font-bold text-white">About this course</h2>
            <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900 border border-slate-800 rounded-2xl p-6">
              {course.description}
            </div>
          </div>

          {/* Student Reviews & Feedback */}
          <div className="pt-6 border-t border-slate-800 space-y-6">
            <h2 className="text-xl font-bold text-white">Student Feedback & Reviews</h2>

            {/* Submit Review Form (if enrolled) */}
            {hasFullAccess && (
              <form onSubmit={handleReviewSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-white">Leave a Review</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setUserRating(star)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= userRating ? 'text-amber-400 fill-current' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  placeholder="Share your thoughts about this course..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                ></textarea>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev._id} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rev.user?.avatar?.url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                        alt={rev.user?.name}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-white">{rev.user?.name}</span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400 text-xs">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{rev.rating}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Free Preview Video Modal */}
      {activePreviewVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="font-bold text-white text-sm">Preview: {activePreviewVideo.title}</h3>
              <button
                onClick={() => setActivePreviewVideo(null)}
                className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1 bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black">
              {getEmbedUrl(activePreviewVideo.videoUrl) ? (
                <iframe
                  src={getEmbedUrl(activePreviewVideo.videoUrl)}
                  title={activePreviewVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                ></iframe>
              ) : (
                <video
                  controls
                  playsInline
                  src={activePreviewVideo.videoUrl}
                  className="w-full h-full"
                ></video>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
