import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../../api/featureApis.js';
import {
  Receipt,
  Download,
  CreditCard,
  CheckCircle2,
  Calendar,
  ExternalLink,
  Loader2,
  BookOpen,
  Printer
} from 'lucide-react';

export default function OrderReceipts() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await orderApi.getMyOrders();
        setOrders(res.data || []);
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const totalSpent = orders.reduce((acc, order) => acc + (order.amount || 0), 0);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Order Receipts & Invoices</h1>
          <p className="text-xs text-slate-400 mt-1">
            Review your verified Razorpay payment receipts, transaction IDs, and downloadable invoices.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Spent</p>
            <p className="text-lg font-black text-emerald-400">₹{totalSpent}</p>
          </div>
          <div className="h-8 w-px bg-slate-800"></div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Purchases</p>
            <p className="text-lg font-black text-white">{orders.length}</p>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 hover:border-slate-700 transition space-y-4 shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-950/80 border border-indigo-800/80 text-indigo-400 flex items-center justify-center">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white font-mono">
                        {order.receiptNumber || `RCPT-${order._id.slice(-8).toUpperCase()}`}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {order.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedInvoice(order)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                  >
                    <Printer className="w-3.5 h-3.5 text-indigo-400" />
                    View Invoice
                  </button>
                  {order.course?._id && (
                    <Link
                      to={`/student/courses/${order.course._id}/learn`}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition"
                    >
                      Go to Course
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Course Item Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="flex items-center gap-3 md:col-span-2">
                  <img
                    src={
                      order.course?.thumbnail?.url ||
                      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
                    }
                    alt={order.course?.title}
                    className="w-16 h-11 rounded-xl object-cover bg-slate-950 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-bold text-white text-sm truncate">
                      {order.course?.title || 'Certified Architecture Masterclass'}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                      Razorpay Payment ID: {order.razorpayPaymentId || 'pay_verified_instant'}
                    </p>
                  </div>
                </div>

                <div className="text-left md:text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Amount Charged</p>
                  <p className="text-xl font-black text-white">₹{order.amount}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
          <Receipt className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Payment Receipts Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            When you purchase courses via Razorpay, your payment invoices and tax receipts will appear here automatically.
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
          >
            Explore Courses
          </Link>
        </div>
      )}

      {/* Invoice Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-8 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Payment Tax Invoice</h3>
                <p className="text-xs text-slate-400">Official LearnX Order Receipt</p>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-slate-400 hover:text-white text-xs font-bold px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Receipt Number</span>
                <span className="font-mono text-white font-semibold">{selectedInvoice.receiptNumber}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Razorpay Order ID</span>
                <span className="font-mono text-white">{selectedInvoice.razorpayOrderId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Razorpay Payment ID</span>
                <span className="font-mono text-white">{selectedInvoice.razorpayPaymentId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Payment Status</span>
                <span className="text-emerald-400 font-bold uppercase">{selectedInvoice.status}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Course Enrolled</span>
                <span className="text-white font-semibold text-right max-w-[240px] truncate">
                  {selectedInvoice.course?.title}
                </span>
              </div>
              <div className="flex justify-between py-2 text-sm font-bold text-white">
                <span>Total Amount Paid (INR)</span>
                <span className="text-emerald-400">₹{selectedInvoice.amount}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
