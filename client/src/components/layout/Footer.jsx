import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck, CreditCard, Video } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              LearnX
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Production-grade Learning Management System powered by the MERN stack, Cloudinary high-fidelity video delivery, and Razorpay instant checkout.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-3">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/courses" className="hover:text-white transition">All Courses</Link></li>
              <li><Link to="/courses?category=Web%20Development" className="hover:text-white transition">Web Development</Link></li>
              <li><Link to="/courses?category=Cloud%20Architecture" className="hover:text-white transition">Cloud Architecture</Link></li>
              <li><Link to="/courses?category=Data%20Science" className="hover:text-white transition">Data Science & AI</Link></li>
            </ul>
          </div>

          {/* Platform Pillars */}
          <div>
            <h4 className="text-white font-semibold mb-3">Capabilities</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2"><Video className="w-3.5 h-3.5 text-indigo-400" /> Cloudinary Video Streaming</li>
              <li className="flex items-center gap-2"><CreditCard className="w-3.5 h-3.5 text-emerald-400" /> Razorpay INR Gateway</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> RBAC & PDF Verification</li>
            </ul>
          </div>

          {/* User Portals */}
          <div>
            <h4 className="text-white font-semibold mb-3">Portals</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/login" className="hover:text-white transition">Student Portal</Link></li>
              <li><Link to="/signup" className="hover:text-white transition">Become an Instructor</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Administrator Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} LearnX Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
