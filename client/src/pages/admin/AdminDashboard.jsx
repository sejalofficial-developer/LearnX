import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/featureApis.js';
import {
  IndianRupee,
  Users,
  BookOpen,
  ShieldCheck,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Loader2
} from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await adminApi.getAnalytics();
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  const { metrics, recentOrders } = data || { metrics: {}, recentOrders: [] };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Platform Administration</h1>
        <p className="text-xs text-slate-400 mt-1">
          Platform-wide financial auditing, user governance, and catalog oversight.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Gross Platform Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">₹{metrics.totalRevenue || 0}</p>
          <p className="text-[11px] text-slate-500">{metrics.totalPaidOrders || 0} successful orders</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Registered Students</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{metrics.totalStudents || 0}</p>
          <p className="text-[11px] text-slate-500">Active student accounts</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Instructors & Pending</span>
            <div className="w-8 h-8 rounded-lg bg-amber-950 border border-amber-800 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{metrics.totalInstructors || 0}</p>
          <p className="text-[11px] text-amber-400 font-semibold">
            {metrics.pendingInstructors || 0} pending review
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Published Curricula</span>
            <div className="w-8 h-8 rounded-lg bg-purple-950 border border-purple-800 text-purple-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{metrics.publishedCourses || 0}</p>
          <p className="text-[11px] text-slate-500">Out of {metrics.totalCourses || 0} total created</p>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden space-y-4">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="font-bold text-white text-base">Recent Platform Transactions (Razorpay)</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Student</th>
                <th className="px-6 py-3.5">Course</th>
                <th className="px-6 py-3.5">Amount</th>
                <th className="px-6 py-3.5">Razorpay Order ID</th>
                <th className="px-6 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <img
                      src={order.user?.avatar?.url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                      alt={order.user?.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-white">{order.user?.name}</p>
                      <p className="text-[10px] text-slate-500">{order.user?.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 max-w-xs truncate font-medium text-white">
                    {order.course?.title}
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-400">₹{order.amount}</td>
                  <td className="px-6 py-4 font-mono text-[11px] text-slate-400">
                    {order.razorpayOrderId}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()}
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
