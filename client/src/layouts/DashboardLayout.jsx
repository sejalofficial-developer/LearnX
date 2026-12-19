import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../features/auth/authSlice.js';
import {
  GraduationCap,
  BookOpen,
  Receipt,
  LayoutDashboard,
  PlusCircle,
  BarChart3,
  Users,
  ShieldCheck,
  User,
  LogOut,
  ChevronRight
} from 'lucide-react';

export default function DashboardLayout() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  // Role-based Navigation Links
  const studentNav = [
    { name: 'My Courses', path: '/student/my-courses', icon: BookOpen },
    { name: 'Order Receipts', path: '/student/orders', icon: Receipt },
    { name: 'Profile Settings', path: '/profile', icon: User }
  ];

  const instructorNav = [
    { name: 'Dashboard & Analytics', path: '/instructor/dashboard', icon: LayoutDashboard },
    { name: 'My Authored Courses', path: '/instructor/courses', icon: BookOpen },
    { name: 'Create New Course', path: '/instructor/courses/new', icon: PlusCircle },
    { name: 'Revenue Reports', path: '/instructor/analytics', icon: BarChart3 },
    { name: 'Profile Settings', path: '/profile', icon: User }
  ];

  const adminNav = [
    { name: 'Platform Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Course Moderation', path: '/admin/courses', icon: ShieldCheck },
    { name: 'Profile Settings', path: '/profile', icon: User }
  ];

  const currentNav =
    user?.role === 'admin'
      ? adminNav
      : user?.role === 'instructor'
      ? instructorNav
      : studentNav;

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        {/* Brand */}
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-white">Learn<span className="text-indigo-400">X</span></span>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-4 bg-slate-800/60 border border-slate-700/60 rounded-xl flex items-center gap-3">
          <img
            src={user?.avatar?.url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
            alt={user?.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <span className="inline-block px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/80">
              {user?.role}
            </span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 space-y-1">
          {currentNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path.split('/').length > 2}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <NavLink
            to="/courses"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <BookOpen className="w-4 h-4 text-indigo-400" />
            Browse Catalog
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/40 transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 px-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-md">
          <div className="text-sm text-slate-400">
            Workspace: <span className="text-white font-semibold capitalize">{user?.role} Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
              ● API Online
            </span>
          </div>
        </header>
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
