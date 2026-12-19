import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourseProgress, toggleLecture } from '../../features/progress/progressSlice.js';
import { courseApi } from '../../api/courseApi.js';
import { progressApi } from '../../api/featureApis.js';
import {
  PlayCircle,
  CheckCircle,
  Award,
  Download,
  FileText,
  ChevronLeft,
  Loader2,
  Check,
  Lock,
  Video,
  Headphones,
  Volume2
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

export default function PlayerView() {
  const { courseId } = useParams();
  const dispatch = useDispatch();

  const [course, setCourse] = useState(null);
  const [activeLecture, setActiveLecture] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [mediaMode, setMediaMode] = useState('video'); // 'video' | 'audio'

  const {
    progress,
    completedLectures,
    progressPercentage,
    isCompleted,
    certificateUrl
  } = useSelector((state) => state.progress);

  useEffect(() => {
    const loadCourseAndProgress = async () => {
      try {
        setLoadingCourse(true);
        dispatch(fetchCourseProgress(courseId));

        // Get full course data by ID
        const res = await courseApi.getAllCourses();
        // Fallback or find slug
        const activeOne = res.data?.courses?.find((c) => c._id === courseId);
        if (activeOne) {
          const detailRes = await courseApi.getCourseBySlug(activeOne.slug);
          const fullCourse = detailRes.data?.course;
          setCourse(fullCourse);

          // Default to first lecture
          if (fullCourse?.sections?.[0]?.lectures?.[0]) {
            setActiveLecture(fullCourse.sections[0].lectures[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingCourse(false);
      }
    };

    loadCourseAndProgress();
  }, [courseId, dispatch]);

  const handleToggle = (lectureId) => {
    dispatch(toggleLecture({ courseId, lectureId }));
  };

  const isLectureDone = (lectureId) => {
    return completedLectures.some(
      (item) => (item.lectureId || item).toString() === lectureId.toString()
    );
  };

  if (loadingCourse || !course) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Learning Bar */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/student/my-courses"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            <ChevronLeft className="w-4 h-4" />
            My Dashboard
          </Link>
          <div className="h-4 w-px bg-slate-800"></div>
          <h1 className="text-xs font-semibold text-white truncate max-w-md">
            {course.title}
          </h1>
        </div>

        {/* Course Progress Indicator */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-slate-400">Progress:</span>
            <span className="font-bold text-indigo-400">{progressPercentage}%</span>
            <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Certificate Download Action */}
          {progressPercentage === 100 || isCompleted ? (
            <a
              href={`/api/v1/progress/${courseId}/certificate/download`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition animate-pulse"
            >
              <Award className="w-4 h-4" />
              Download Certificate
            </a>
          ) : (
            <div
              title="Complete all lectures to unlock your certificate"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 text-xs font-semibold cursor-not-allowed"
            >
              <Award className="w-3.5 h-3.5 text-slate-500" />
              <span>Certificate ({progressPercentage}%)</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Learning Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 overflow-hidden">
        {/* Video Player Column */}
        <div className="lg:col-span-3 bg-black flex flex-col">
          {/* Format Switcher Bar */}
          <div className="bg-slate-900/90 border-b border-slate-800 px-6 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Format:</span>
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setMediaMode('video')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    mediaMode === 'video'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  Video Lecture
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode('audio')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    mediaMode === 'audio'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  Audio Lecture (Podcast)
                </button>
              </div>
            </div>

            {activeLecture?.audioUrl && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-950/80 text-indigo-400 border border-indigo-800/60">
                <Volume2 className="w-3 h-3" /> Audio Track Attached
              </span>
            )}
          </div>

          <div className="aspect-video w-full bg-slate-950 flex items-center justify-center relative">
            {mediaMode === 'video' ? (
              activeLecture?.videoUrl ? (
                getEmbedUrl(activeLecture.videoUrl) ? (
                  <iframe
                    key={activeLecture._id + '-iframe'}
                    src={getEmbedUrl(activeLecture.videoUrl)}
                    title={activeLecture.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <video
                    key={activeLecture._id + '-' + activeLecture.videoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    src={activeLecture.videoUrl}
                    className="w-full h-full object-contain"
                  >
                    Your browser does not support the video tag.
                  </video>
                )
              ) : activeLecture?.videoLocked ? (
                <div className="text-center p-8 space-y-3">
                  <Lock className="w-12 h-12 text-amber-500 mx-auto" />
                  <h3 className="text-base font-bold text-white">Lecture Locked</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    This premium lecture is locked. You must be enrolled in this course to access it.
                  </p>
                </div>
              ) : (
                <div className="text-center p-8 space-y-3">
                  <PlayCircle className="w-12 h-12 text-slate-700 mx-auto" />
                  <p className="text-sm text-slate-500">Select a lecture to start streaming</p>
                </div>
              )
            ) : (
              /* Audio / Podcast Player View */
              <div className="w-full h-full bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center mb-3 shadow-xl shadow-indigo-600/20 animate-pulse">
                  <Headphones className="w-8 h-8 text-indigo-400" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">{activeLecture?.title || 'Select a lecture'}</h3>
                <p className="text-xs text-indigo-300/80 mb-5">🎧 Studio Audio Masterclass & Audio Lesson</p>
                <div className="w-full max-w-md bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-2xl">
                  <audio
                    key={activeLecture?._id + '-audio-' + (activeLecture?.audioUrl || 'default')}
                    controls
                    className="w-full"
                    src={activeLecture?.audioUrl || '/audios/mern-audio.mp3'}
                  ></audio>
                </div>
              </div>
            )}
          </div>

          {/* Active Lecture Details */}
          {activeLecture && (
            <div className="p-6 bg-slate-900 border-t border-slate-800">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white">{activeLecture.title}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Duration: {Math.round((activeLecture.duration || 0) / 60)} minutes
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {activeLecture.resources?.length > 0 && (
                    <a
                      href={activeLecture.resources[0].fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
                    >
                      <Download className="w-3.5 h-3.5 text-indigo-400" />
                      Lecture Notes (PDF)
                    </a>
                  )}

                  <button
                    onClick={() => handleToggle(activeLecture._id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      isLectureDone(activeLecture._id)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    {isLectureDone(activeLecture._id) ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>
              </div>

              {/* Inline Quick Audio Player */}
              <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                  <Volume2 className="w-4 h-4 text-indigo-400" />
                  <span>Audio Lesson Track (MP3):</span>
                </div>
                <audio
                  key={activeLecture._id + '-audio-strip-' + (activeLecture?.audioUrl || 'default')}
                  controls
                  className="h-9 w-full sm:w-80"
                  src={activeLecture.audioUrl || '/audios/mern-audio.mp3'}
                ></audio>
              </div>
            </div>
          )}

          {/* 100% Completion Celebration Banner */}
          {(progressPercentage === 100 || isCompleted) && (
            <div className="mx-6 my-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-700/80 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-600/30">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">🎉 Congratulations! Course 100% Completed!</h3>
                  <p className="text-xs text-slate-300 mt-0.5">Your official verified Certificate of Completion is ready to download.</p>
                </div>
              </div>
              <a
                href={`/api/v1/progress/${courseId}/certificate/download`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs text-white shadow-lg shadow-emerald-600/40 transition flex items-center gap-2 shrink-0"
              >
                <Download className="w-4 h-4" />
                Download PDF Certificate
              </a>
            </div>
          )}
        </div>

        {/* Sidebar Curriculum Checklist */}
        <div className="bg-slate-900 border-l border-slate-800 flex flex-col overflow-y-auto max-h-[calc(100vh-3.5rem)]">
          <div className="p-4 border-b border-slate-800">
            <h3 className="font-bold text-white text-sm">Course Content</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {completedLectures.length} of {course.sections?.reduce((acc, s) => acc + (s.lectures?.length || 0), 0)} completed
            </p>
          </div>

          <div className="divide-y divide-slate-800/80 flex-1">
            {course.sections?.map((section) => (
              <div key={section._id} className="py-2">
                <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-950/40">
                  {section.title}
                </div>
                <div className="divide-y divide-slate-800/40">
                  {section.lectures?.map((lecture) => {
                    const done = isLectureDone(lecture._id);
                    const isActive = activeLecture?._id === lecture._id;

                    return (
                      <div
                        key={lecture._id}
                        className={`px-4 py-3 flex items-center justify-between gap-3 text-xs cursor-pointer transition ${
                          isActive
                            ? 'bg-indigo-950/40 text-indigo-300 border-l-2 border-indigo-500'
                            : 'hover:bg-slate-800/40 text-slate-300'
                        }`}
                        onClick={() => setActiveLecture(lecture)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggle(lecture._id);
                            }}
                            className={`w-4 h-4 rounded flex items-center justify-center border transition ${
                              done
                                ? 'bg-emerald-600 border-emerald-500 text-white'
                                : 'border-slate-600 hover:border-slate-400'
                            }`}
                          >
                            {done && <Check className="w-3 h-3" />}
                          </button>
                          <span className="truncate">{lecture.title}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 shrink-0">
                          {Math.round((lecture.duration || 0) / 60)}m
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
