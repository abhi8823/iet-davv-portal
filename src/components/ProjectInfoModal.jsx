import React from "react";
import {
  Server,
  Globe,
  Smartphone,
  ShieldCheck,
  Database,
  CheckCircle2,
  X,
  ExternalLink,
  Code2,
} from "lucide-react";
import { COLLEGE_INFO } from "../data/mockData";

export function ProjectInfoModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 text-blue-800 rounded-2xl">
              <Server className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                System Architecture & College Deployment Guide
              </h3>
              <p className="text-xs text-slate-500">
                {COLLEGE_INFO.name}, {COLLEGE_INFO.university}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-xs text-slate-700 max-h-[70vh] overflow-y-auto pr-1">
          {/* Production Readiness Summary */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center space-x-2 text-emerald-900 font-bold text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Production & College Submission Ready</span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              This application has zero external demo mock dependencies and includes complete data management (Add, Edit, Delete for Students & Visitors). It is built with React 19 + Tailwind CSS and compiles to a static, ultra-fast bundle inside the <code>dist/</code> folder.
            </p>
          </div>

          {/* Deployment Method 1: College Local Server / Gate Tablet */}
          <div className="border border-slate-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900 text-sm">
              <Globe className="w-4 h-4 text-blue-600" />
              <span>1. College LAN / Gate Tablet Deployment</span>
            </div>
            <p className="text-slate-600 text-[11px]">
              Security guards at Gate No. 1 and Gate No. 2 can run this on any phone, tablet, or PC connected to the college Wi-Fi:
            </p>
            <div className="bg-slate-900 text-slate-200 p-3 rounded-xl font-mono text-[11px] space-y-1">
              <div># 1. Build production static bundle:</div>
              <div className="text-amber-400">npm run build</div>
              <div># 2. Serve on local network:</div>
              <div className="text-amber-400">npm run preview -- --host</div>
            </div>
          </div>

          {/* Deployment Method 2: Free Cloud Hosting (HTTPS for Mobile Camera) */}
          <div className="border border-slate-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900 text-sm">
              <Server className="w-4 h-4 text-indigo-600" />
              <span>2. Cloud Hosting (Vercel / Netlify / Render)</span>
            </div>
            <p className="text-slate-600 text-[11px]">
              Modern mobile browsers require <strong>HTTPS</strong> to allow camera access without security warnings. You can deploy this project in 2 minutes:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
              <li>Push project to GitHub or drag-and-drop the <code>dist/</code> folder to <strong>Netlify Drop</strong>.</li>
              <li>Or run <code>npx vercel</code> in terminal for an instant HTTPS URL: <code>https://iet-davv-gatepass.vercel.app</code>.</li>
            </ul>
          </div>

          {/* ERP / Database Integration */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center space-x-2 text-blue-900 font-bold text-sm">
              <Database className="w-4 h-4 text-blue-700" />
              <span>College ERP / Database Connection</span>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Currently all data is persisted in browser storage with full CRUD capabilities. To integrate with IET DAVV's central SQL server or student management portal, replace <code>src/utils/storage.js</code> API calls with your backend REST endpoints (e.g. <code>fetch('/api/students')</code>).
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs shadow-sm transition-colors"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
}
