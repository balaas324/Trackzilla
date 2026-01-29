import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileLayout } from '../components/Layout/MobileLayout';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <MobileLayout>
      <div className="bg-gray-900 min-h-screen text-white">
        {/* Header */}
        <div className="bg-gray-800 p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold mb-1">Profile</h1>
          <p className="text-gray-400 text-sm">Manage your account settings</p>
        </div>

        {/* User Info Card */}
        <div className="p-4">
          <div className="bg-gray-800 rounded-2xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-2xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold">{user.name}</h2>
                <p className="text-sm text-gray-400">{user.email}</p>
              </div>
            </div>

            {user.profile && (
              <div className="pt-4 border-t border-gray-700">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400 mb-1">Member Since</p>
                    <p className="font-semibold">
                      {format(new Date(user.createdAt), 'MMM yyyy')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 mb-1">Weight Unit</p>
                    <p className="font-semibold capitalize">
                      {user.profile.weightUnit}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Settings Sections */}
        <div className="px-4 pb-4">
          {/* Preferences */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
              Preferences
            </h3>
            <div className="bg-gray-800 rounded-2xl overflow-hidden">
              <button
                onClick={() => alert('Weight unit settings coming soon!')}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-600/20 rounded-lg">
                    <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-medium">Weight Unit</p>
                    <p className="text-sm text-gray-400 capitalize">{user.profile?.weightUnit || 'kg'}</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <div className="border-t border-gray-700"></div>

              <button
                onClick={() => alert('Goals settings coming soon!')}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-600/20 rounded-lg">
                    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-medium">Goals</p>
                    <p className="text-sm text-gray-400">Set your fitness targets</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* App Info */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
              About
            </h3>
            <div className="bg-gray-800 rounded-2xl overflow-hidden">
              <button
                onClick={() => alert('Version 1.0.0 - MVP\nBuilt with React + TypeScript')}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-600/20 rounded-lg">
                    <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-medium">App Version</p>
                    <p className="text-sm text-gray-400">1.0.0 - MVP</p>
                  </div>
                </div>
              </button>

              <div className="border-t border-gray-700"></div>

              <button
                onClick={() => window.open('https://github.com', '_blank')}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-600/20 rounded-lg">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-medium">GitHub</p>
                    <p className="text-sm text-gray-400">View source code</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
              Account
            </h3>
            <div className="bg-gray-800 rounded-2xl overflow-hidden">
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-600/20 rounded-lg">
                    <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-red-400">Log Out</p>
                    <p className="text-sm text-gray-400">Sign out of your account</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Branding */}
          <div className="text-center py-8">
            <div className="inline-block p-3 bg-gray-800 rounded-2xl mb-3">
              <span className="text-4xl">🦖</span>
            </div>
            <p className="text-xl font-bold mb-1">Trackzilla</p>
            <p className="text-sm text-gray-400">Track your fitness journey</p>
          </div>
        </div>

        {/* Logout Confirmation Modal */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 rounded-2xl p-6 max-w-sm w-full">
              <h3 className="text-xl font-bold mb-2">Log Out?</h3>
              <p className="text-gray-400 mb-6">
                Are you sure you want to log out of your account?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 bg-gray-700 text-white py-3 rounded-xl font-semibold hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition"
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MobileLayout>
  );
};