import React, { useState } from "react";
import {
  Settings,
  Shield,
  MapPin,
  User,
  Clock,
  Volume2,
  VolumeX,
  X,
  Save,
  RotateCcw,
  CheckCircle,
} from "lucide-react";
import { getGuardSettings, saveGuardSettings, resetAllData } from "../utils/storage";
import { COLLEGE_INFO } from "../data/mockData";

export function SystemSettingsModal({ isOpen, onClose, onSettingsUpdated }) {
  if (!isOpen) return null;

  const [settings, setSettings] = useState(getGuardSettings());
  const [saveMessage, setSaveMessage] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    saveGuardSettings(settings);
    setSaveMessage("Gate Terminal settings updated successfully!");
    if (onSettingsUpdated) onSettingsUpdated();
    setTimeout(() => {
      setSaveMessage(null);
      onClose();
    }, 1200);
  };

  const handleReset = () => {
    if (window.confirm("Reset all students, visitors, logs, and settings to default IET DAVV records?")) {
      resetAllData();
      if (onSettingsUpdated) onSettingsUpdated();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <div className="p-2.5 bg-blue-100 text-blue-900 rounded-xl">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Gate Terminal & Shift Settings
              </h3>
              <p className="text-xs text-slate-500">IET DAVV Campus Security Setup</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {saveMessage && (
          <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center space-x-1.5 font-medium">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{saveMessage}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              <span>Campus Gate Location:</span>
            </label>
            <select
              value={settings.gateName}
              onChange={(e) => setSettings({ ...settings, gateName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs font-medium"
            >
              {COLLEGE_INFO.gates.map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span>Security Incharge / Guard on Duty:</span>
            </label>
            <input
              type="text"
              value={settings.guardName}
              onChange={(e) => setSettings({ ...settings, guardName: e.target.value })}
              placeholder="Guard Name"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>Security Duty Shift:</span>
            </label>
            <select
              value={settings.shift}
              onChange={(e) => setSettings({ ...settings, shift: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs font-medium"
            >
              <option value="Morning Shift (07:00 - 15:00)">Morning Shift (07:00 - 15:00)</option>
              <option value="Evening Shift (15:00 - 23:00)">Evening Shift (15:00 - 23:00)</option>
              <option value="Night Shift (23:00 - 07:00)">Night Shift (23:00 - 07:00)</option>
            </select>
          </div>

          {/* Audio Chimes Toggle */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center space-x-2">
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <div>
                <span className="font-semibold text-slate-800 block">Security Audio Alerts</span>
                <span className="text-[10px] text-slate-400">Synthesizer chimes on verification</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => setSettings({ ...settings, soundEnabled: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded"
            />
          </div>

          {/* Reset Database Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="w-full flex items-center justify-center space-x-1.5 py-2 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl font-semibold text-xs transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Entire Master Database to Defaults</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-100 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl shadow-sm flex items-center space-x-1"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
