"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Shield, 
  Trash2, 
  Eye, 
  EyeOff, 
  Save, 
  X, 
  AlertTriangle,
  CheckCircle,
  Settings as SettingsIcon,
  Palette,
  Volume2,
  ArrowLeft,
  Download,
  LogOut,
  Bell,
  Key
} from 'lucide-react';
import { authFetch } from '../authFetch';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  bio: string;
  location: string;
  website: string;
  profile_picture?: string;
  date_joined: string;
  is_artist: boolean;
  artist_name?: string;
}

interface Settings {
  notifications: {
    email: boolean;
    push: boolean;
    marketing: boolean;
    new_releases: boolean;
    artist_updates: boolean;
  };
  privacy: {
    profile_visibility: 'public' | 'private' | 'friends';
    show_email: boolean;
    show_location: boolean;
    allow_messages: boolean;
  };
  playback: {
    autoplay: boolean;
    crossfade: boolean;
    normalize_volume: boolean;
    default_quality: 'low' | 'medium' | 'high';
  };
  appearance: {
    theme: 'light' | 'dark' | 'auto';
    accent_color: string;
    compact_mode: boolean;
  };
}

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<Settings>({
    notifications: {
      email: true,
      push: true,
      marketing: false,
      new_releases: true,
      artist_updates: true,
    },
    privacy: {
      profile_visibility: 'public',
      show_email: false,
      show_location: true,
      allow_messages: true,
    },
    playback: {
      autoplay: true,
      crossfade: false,
      normalize_volume: true,
      default_quality: 'high',
    },
    appearance: {
      theme: 'dark',
      accent_color: '#a259ff',
      compact_mode: false,
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'account' | 'privacy' | 'notifications' | 'playback' | 'appearance' | 'danger'>('account');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      // Check if we have tokens first
      const accessToken = localStorage.getItem('authToken') || 
                         localStorage.getItem('accessToken') || 
                         sessionStorage.getItem('authToken') || 
                         sessionStorage.getItem('accessToken');
      
      if (!accessToken) {
        setMessage({ type: 'error', text: 'Please log in to access settings.' });
        setTimeout(() => {
          router.push('/login');
        }, 2000);
        return;
      }

      const response = await authFetch('http://localhost:8000/api/users/me/');
      
      if (response.ok) {
        const data = await response.json();
        setUser(data);
      } else if (response.status === 401) {
        // Token is invalid, redirect to login
        localStorage.clear();
        sessionStorage.clear();
        router.push('/login');
      } else {
        console.error('Failed to fetch user data:', response.status);
        setMessage({ type: 'error', text: 'Failed to load user data' });
      }
    } catch {
      console.error('Error fetching user data:');
      // Remove the reference to 'error' since it is not defined in this catch block
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.new_password !== passwordData.confirm_password) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (passwordData.new_password.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters long' });
      return;
    }

    setSaving(true);
    try {
      const response = await authFetch('http://localhost:8000/api/users/me/update/', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
        }),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Password updated successfully' });
        setShowPasswordModal(false);
        setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.detail || 'Failed to update password' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred while updating password' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setSaving(true);
    try {
      const response = await authFetch('http://localhost:8000/api/users/me/delete/', {
        method: 'DELETE',
      });

      if (response.ok) {
        localStorage.removeItem('authToken');
        sessionStorage.removeItem('authToken');
        router.push('/');
      } else {
        setMessage({ type: 'error', text: 'Failed to delete account' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred while deleting account' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    // Clear all auth data
    localStorage.clear();
    sessionStorage.clear();
    // Clear cookies
    document.cookie = 'sessionid=; Max-Age=0; path=/;';
    document.cookie = 'csrftoken=; Max-Age=0; path=/;';
    setMessage({ type: 'success', text: 'Logged out successfully!' });
    setTimeout(() => {
      router.push('/');
    }, 1000);
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      // In a real app, you'd save settings to the backend
      // For now, we'll just simulate the save
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage({ type: 'success', text: 'Settings saved successfully' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  // Settings handlers
  const handleExportData = async () => {
    try {
      setMessage({ type: 'success', text: 'Data export feature coming soon!' });
      // In a real app, you'd make an API call to export user data
      // const response = await authFetch('http://localhost:8000/api/users/me/export/', {
      //   method: 'GET',
      // });
      // if (response.ok) {
      //   const blob = await response.blob();
      //   const url = window.URL.createObjectURL(blob);
      //   const a = document.createElement('a');
      //   a.href = url;
      //   a.download = 'musicflow-data.json';
      //   document.body.appendChild(a);
      //   a.click();
      //   window.URL.revokeObjectURL(url);
      //   document.body.removeChild(a);
      //   setMessage({ type: 'success', text: 'Data exported successfully' });
      // }
    } catch {
      setMessage({ type: 'error', text: 'Failed to export data' });
    }
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading settings...</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/HomePage')}
                className="text-gray-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="flex items-center space-x-3">
                <SettingsIcon className="w-6 h-6 text-purple-400" />
                <h1 className="text-xl font-bold text-white">Settings</h1>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <nav className="space-y-2">
              {[
                { id: 'account', label: 'Account', icon: User },
                { id: 'privacy', label: 'Privacy & Security', icon: Shield },
                { id: 'notifications', label: 'Notifications', icon: Bell },
                { id: 'playback', label: 'Playback', icon: Volume2 },
                { id: 'appearance', label: 'Appearance', icon: Palette },
                { id: 'danger', label: 'Account Management', icon: AlertTriangle },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'account' | 'privacy' | 'notifications' | 'playback' | 'appearance' | 'danger')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === tab.id
                      ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-black/20 backdrop-blur-lg rounded-2xl border border-white/10 p-8">
              {/* Success/Error Message */}
              {message && (
                <div className={`mb-6 p-4 rounded-xl flex items-center space-x-3 ${
                  message.type === 'success' 
                    ? 'bg-green-500/20 border border-green-500/30 text-green-300'
                    : 'bg-red-500/20 border border-red-500/30 text-red-300'
                }`}>
                  {message.type === 'success' ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                  <span>{message.text}</span>
                  <button
                    onClick={() => setMessage(null)}
                    className="ml-auto text-gray-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Account Settings */}
              {activeTab === 'account' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <User className="w-6 h-6 text-purple-400" />
                    <h2 className="text-2xl font-bold text-white">Account Information</h2>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Username</label>
                      <input
                        type="text"
                        value={user?.username || ''}
                        disabled
                        readOnly
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        readOnly
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">First Name</label>
                      <input
                        type="text"
                        value={user?.first_name || ''}
                        disabled
                        readOnly
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Last Name</label>
                      <input
                        type="text"
                        value={user?.last_name || ''}
                        disabled
                        readOnly
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 pt-4">
                    <button
                      onClick={() => setShowPasswordModal(true)}
                      className="flex items-center space-x-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-all"
                    >
                      <Key className="w-4 h-4" />
                      <span>Change Password</span>
                    </button>
                    <span className="text-gray-400 text-sm">
                      Last updated: {user?.date_joined ? new Date(user.date_joined).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : 'Unknown'}
                    </span>
                  </div>
                </div>
              )}

              {/* Privacy & Security */}
              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <Shield className="w-6 h-6 text-purple-400" />
                    <h2 className="text-2xl font-bold text-white">Privacy & Security</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">Profile Visibility</label>
                      <select
                        value={settings.privacy.profile_visibility}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          privacy: { ...prev.privacy, profile_visibility: e.target.value as 'public' | 'private' | 'friends' }
                        }))}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                      >
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                        <option value="friends">Friends Only</option>
                      </select>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">Show Email Address</h3>
                          <p className="text-gray-400 text-sm">Allow other users to see your email address</p>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            privacy: { ...prev.privacy, show_email: !prev.privacy.show_email }
                          }))}
                          className={`w-12 h-6 rounded-full transition-all ${
                            settings.privacy.show_email ? 'bg-purple-600' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                            settings.privacy.show_email ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">Show Location</h3>
                          <p className="text-gray-400 text-sm">Display your location on your profile</p>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            privacy: { ...prev.privacy, show_location: !prev.privacy.show_location }
                          }))}
                          className={`w-12 h-6 rounded-full transition-all ${
                            settings.privacy.show_location ? 'bg-purple-600' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                            settings.privacy.show_location ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">Allow Messages</h3>
                          <p className="text-gray-400 text-sm">Let other users send you direct messages</p>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            privacy: { ...prev.privacy, allow_messages: !prev.privacy.allow_messages }
                          }))}
                          className={`w-12 h-6 rounded-full transition-all ${
                            settings.privacy.allow_messages ? 'bg-purple-600' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                            settings.privacy.allow_messages ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <Bell className="w-6 h-6 text-purple-400" />
                    <h2 className="text-2xl font-bold text-white">Notification Preferences</h2>
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      { key: 'email', label: 'Email Notifications', description: 'Receive notifications via email' },
                      { key: 'push', label: 'Push Notifications', description: 'Receive push notifications on your device' },
                      { key: 'marketing', label: 'Marketing Emails', description: 'Receive promotional and marketing content' },
                      { key: 'new_releases', label: 'New Releases', description: 'Get notified when artists you follow release new music' },
                      { key: 'artist_updates', label: 'Artist Updates', description: 'Receive updates from artists you follow' },
                    ].map((notification) => (
                      <div key={notification.key} className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">{notification.label}</h3>
                          <p className="text-gray-400 text-sm">{notification.description}</p>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            notifications: { 
                              ...prev.notifications, 
                              [notification.key as keyof Settings['notifications']]: !prev.notifications[notification.key as keyof Settings['notifications']]
                            }
                          }))}
                          className={`w-12 h-6 rounded-full transition-all ${
                            settings.notifications[notification.key as keyof Settings['notifications']] ? 'bg-purple-600' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                            settings.notifications[notification.key as keyof Settings['notifications']] ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Playback Settings */}
              {activeTab === 'playback' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <Volume2 className="w-6 h-6 text-purple-400" />
                    <h2 className="text-2xl font-bold text-white">Playback Settings</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">Default Audio Quality</label>
                      <select
                        value={settings.playback.default_quality}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          playback: { ...prev.playback, default_quality: e.target.value as 'low' | 'medium' | 'high' }
                        }))}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                      >
                        <option value="low">Low (128 kbps)</option>
                        <option value="medium">Medium (256 kbps)</option>
                        <option value="high">High (320 kbps)</option>
                      </select>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">Autoplay</h3>
                          <p className="text-gray-400 text-sm">Automatically play next track when current track ends</p>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            playback: { ...prev.playback, autoplay: !prev.playback.autoplay }
                          }))}
                          className={`w-12 h-6 rounded-full transition-all ${
                            settings.playback.autoplay ? 'bg-purple-600' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                            settings.playback.autoplay ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">Crossfade</h3>
                          <p className="text-gray-400 text-sm">Fade between tracks for seamless playback</p>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            playback: { ...prev.playback, crossfade: !prev.playback.crossfade }
                          }))}
                          className={`w-12 h-6 rounded-full transition-all ${
                            settings.playback.crossfade ? 'bg-purple-600' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                            settings.playback.crossfade ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">Normalize Volume</h3>
                          <p className="text-gray-400 text-sm">Automatically adjust volume levels between tracks</p>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            playback: { ...prev.playback, normalize_volume: !prev.playback.normalize_volume }
                          }))}
                          className={`w-12 h-6 rounded-full transition-all ${
                            settings.playback.normalize_volume ? 'bg-purple-600' : 'bg-gray-600'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                            settings.playback.normalize_volume ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Appearance */}
              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <Palette className="w-6 h-6 text-purple-400" />
                    <h2 className="text-2xl font-bold text-white">Appearance</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">Theme</label>
                      <select
                        value={settings.appearance.theme}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          appearance: { ...prev.appearance, theme: e.target.value as 'light' | 'dark' | 'auto' }
                        }))}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                      >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="auto">Auto (System)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">Accent Color</label>
                      <div className="flex space-x-3">
                        {['#a259ff', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'].map((color) => (
                          <button
                            key={color}
                            onClick={() => setSettings(prev => ({
                              ...prev,
                              appearance: { ...prev.appearance, accent_color: color }
                            }))}
                            className={`w-12 h-12 rounded-xl border-2 transition-all ${
                              settings.appearance.accent_color === color ? 'border-white scale-110' : 'border-gray-600 hover:border-gray-500'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-white font-medium">Compact Mode</h3>
                        <p className="text-gray-400 text-sm">Use a more compact layout with smaller spacing</p>
                      </div>
                      <button
                        onClick={() => setSettings(prev => ({
                          ...prev,
                          appearance: { ...prev.appearance, compact_mode: !prev.appearance.compact_mode }
                        }))}
                        className={`w-12 h-6 rounded-full transition-all ${
                          settings.appearance.compact_mode ? 'bg-purple-600' : 'bg-gray-600'
                        }`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                          settings.appearance.compact_mode ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Account Management */}
              {activeTab === 'danger' && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                    <h2 className="text-2xl font-bold text-white">Account Management</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                      <h3 className="text-red-400 font-semibold mb-2">Delete Account</h3>
                      <p className="text-gray-300 text-sm mb-4">
                        This action cannot be undone. All your data, including playlists, favorites, and uploaded content will be permanently deleted.
                      </p>
                      <button
                        onClick={() => setShowDeleteModal(true)}
                        className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Account</span>
                      </button>
                    </div>

                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6">
                      <h3 className="text-yellow-400 font-semibold mb-2">Export Data</h3>
                      <p className="text-gray-300 text-sm mb-4">
                        Download a copy of your data including playlists, favorites, and account information.
                      </p>
                      <button 
                        onClick={handleExportData}
                        className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-all"
                      >
                        <Download className="w-4 h-4" />
                        <span>Export Data</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              {activeTab !== 'danger' && (
                <div className="flex justify-end pt-6 border-t border-white/10">
                  <button
                    onClick={saveSettings}
                    disabled={saving}
                    className="flex items-center space-x-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded-xl font-medium transition-all"
                  >
                    {saving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Change Password</h3>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? 'text' : 'password'}
                    value={passwordData.current_password}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, current_password: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    value={passwordData.new_password}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, new_password: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    value={passwordData.confirm_password}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirm_password: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded-xl font-medium transition-all"
                >
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 border border-red-500/30">
            <div className="flex items-center space-x-3 mb-6">
              <AlertTriangle className="w-8 h-8 text-red-400" />
              <h3 className="text-xl font-bold text-white">Delete Account</h3>
            </div>
            
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete your account? This action cannot be undone and will permanently remove all your data.
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-medium transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={saving}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white rounded-xl font-medium transition-all"
              >
                {saving ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 