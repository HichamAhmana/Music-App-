"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  User, 
  Settings, 
  Heart, 
  Music, 
  Calendar, 
  Crown, 
  Edit3, 
  Camera, 
  Bell, 
  Shield, 
  Download, 
  Play,
  Check,
  X,
  Target,
  BarChart3,
  Activity,
  Disc3,
  List,
  Plus,
  MapPin,
  Share2,
  UserPlus,
  UserCog,
  ArrowLeft,
  LogOut,
  Trash2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { authFetch } from '../authFetch';
import jsPDF from 'jspdf';

interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  profile_picture?: string;
  bio?: string;
  date_joined: string;
  last_login?: string;
  is_premium?: boolean;
  total_plays?: number;
  total_likes?: number;
  total_playlists?: number;
  total_followers?: number;
  total_following?: number;
  streak?: number;
  favorite_genres?: string[];
  listening_time?: number;
  account_type?: string;
  location?: string;
  website?: string;
  social_links?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    youtube?: string;
  };
}

interface Song {
  id: number;
  title: string;
  artist: string | { name?: string; username?: string; title?: string };
  cover_image?: string;
  play_count?: number;
  duration_formatted?: string;
}

interface Album {
  id: number;
  title: string;
  artist: string;
  cover_image?: string;
  total_tracks?: number;
}

interface Playlist {
  id: number;
  title: string;
  cover_image?: string;
  total_tracks?: number;
  owner?: { id: number; username: string };
}

interface RecentActivity {
  id: number;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
  color: string;
}

interface Genre {
  name: string;
  percentage: number;
}

const ProfilePage = () => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [userLibrary, setUserLibrary] = useState<{
    songs: Song[];
    albums: Album[];
    playlists: Playlist[];
  }>({ songs: [], albums: [], playlists: [] });
  const [listeningStats, setListeningStats] = useState({
    total_listening_time: 0,
    this_month: 0,
    average_daily: 0,
    total_plays: 0
  });
  const [favoriteGenres, setFavoriteGenres] = useState<Genre[]>([]);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    bio: '',
    location: '',
    website: ''
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  useEffect(() => {
    async function fetchUser() {
      try {
        // Check if user is authenticated first
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        if (!token) {
          setMessage({ type: 'error', text: 'Please log in to view your profile.' });
          setTimeout(() => {
            router.push('/login');
          }, 2000);
          return;
        }

        const response = await authFetch('http://localhost:8000/api/users/me/');
        if (!response.ok) throw new Error('Failed to fetch user');
        const data = await response.json();
        
        // Transform the API data to match our interface
        const transformedUser: User = {
          id: data.id,
          username: data.username,
          email: data.email,
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          profile_picture: data.profile_picture,
          bio: data.bio || 'Music enthusiast exploring new sounds and artists daily.',
          date_joined: data.date_joined,
          last_login: data.last_login,
          is_premium: data.is_premium || false,
          total_plays: data.total_plays || 0,
          total_likes: data.total_likes || 0,
          total_playlists: data.total_playlists || 0,
          total_followers: data.total_followers || 0,
          total_following: data.total_following || 0,
          streak: data.streak || 0,
          favorite_genres: data.favorite_genres || ['Pop', 'Rock', 'Electronic', 'Hip Hop'],
          listening_time: data.listening_time || 0,
          account_type: data.account_type || 'free',
          location: data.location || '',
          website: data.website || '',
          social_links: data.social_links || {}
        };
        
        setUser(transformedUser);
        // Initialize edit form with user data
        setEditForm({
          first_name: transformedUser.first_name || '',
          last_name: transformedUser.last_name || '',
          bio: transformedUser.bio || '',
          location: transformedUser.location || '',
          website: transformedUser.website || ''
        });
        
        // Fetch user's library data
        try {
          const [songsRes, albumsRes, playlistsRes] = await Promise.all([
            authFetch('http://localhost:8000/api/library/songs/'),
            authFetch('http://localhost:8000/api/library/albums/'),
            authFetch('http://localhost:8000/api/library/playlists/')
          ]);
          
          const songsData = songsRes.ok ? await songsRes.json() : [];
          const albumsData = albumsRes.ok ? await albumsRes.json() : [];
          const playlistsData = playlistsRes.ok ? await playlistsRes.json() : [];
          
          // Extract the actual items from the nested structure
          const songs = (songsData.results || songsData).map(extractSong);
          const albums = (albumsData.results || albumsData).map(extractAlbum);
          const playlists = (playlistsData.results || playlistsData).map(extractPlaylist);
          
          setUserLibrary({ songs, albums, playlists });
          
          // Fetch listening stats, genre data, and recent activity
          try {
            await fetchListeningStats();
            await fetchFavoriteGenres();
            await fetchRecentActivity();
          } catch (err) {
            console.error('Failed to fetch stats:', err);
          }
        } catch (err) {
          console.error('Failed to fetch library:', err);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
        // Optionally redirect to login if unauthorized
        if (hasMessage(err) && err.message.includes('Session expired')) {
          router.push('/login');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [router]);

  const formatTime = (minutes: number | undefined | null): string => {
    if (minutes === undefined || minutes === null) return '0h 0m';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatDate = (dateString: string | undefined | null): string => {
    if (!dateString) return 'Unknown';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Unknown';
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault(); // Prevent any default behavior
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage({ type: 'error', text: 'Please select a valid image file.' });
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Image size must be less than 5MB.' });
        return;
      }
      
      setProfileImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Clear the input value to allow selecting the same file again
      e.target.value = '';
    }
  };

  const fetchListeningStats = async () => {
    try {
      // Fetch user's listening stats from their library songs
      const songsResponse = await authFetch('http://localhost:8000/api/library/songs/');
      if (songsResponse.ok) {
        const songsData = await songsResponse.json();
        const songs = (songsData.results || songsData).map(extractSong);
        
        // Calculate total plays from library songs
        const totalPlays = songs.reduce((sum: number, song: Song) => sum + (song.play_count || 0), 0);
        
        // Calculate listening time (assuming average 3.5 minutes per song)
        const avgSongDuration = 3.5; // minutes
        const totalListeningTime = Math.round(totalPlays * avgSongDuration);
        
        // Calculate this month (simplified - could be enhanced with actual date filtering)
        const thisMonth = Math.round(totalListeningTime * 0.3); // 30% of total
        
        // Calculate average daily (simplified)
        const averageDaily = Math.round(thisMonth / 30);
        
        setListeningStats({
          total_listening_time: totalListeningTime,
          this_month: thisMonth,
          average_daily: averageDaily,
          total_plays: totalPlays
        });
      }
    } catch (error) {
      console.error('Error fetching listening stats:', error);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const response = await authFetch('http://localhost:8000/api/users/me/activity/');
      if (response.ok) {
        const activities = await response.json();
        
        // Transform the API data to match our interface
        const transformedActivities = activities.map((activity: Record<string, unknown>) => ({
          id: activity.id as number,
          type: activity.type as string,
          title: activity.title as string,
          description: activity.description as string,
          timestamp: activity.timestamp as string,
          icon: getActivityIcon(activity.icon as string),
          color: activity.color as string
        })) as RecentActivity[];
        
        setRecentActivity(transformedActivities);
      }
    } catch {
      // Set empty array if error
      setRecentActivity([]);
    }
  };

  const getActivityIcon = (iconType: string) => {
    switch (iconType) {
      case 'plus':
        return <Plus className="w-4 h-4" />;
      case 'heart':
        return <Heart className="w-4 h-4" />;
      case 'play':
        return <Play className="w-4 h-4" />;
      case 'user':
        return <UserPlus className="w-4 h-4" />;
      case 'share':
        return <Share2 className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const fetchFavoriteGenres = async () => {
    try {
      const response = await authFetch('http://localhost:8000/api/users/me/favorite-genres/');
      if (response.ok) {
        const genres = await response.json();
        if (Array.isArray(genres) && genres.length > 0) {
          setFavoriteGenres(genres as Genre[]);
        } else {
          // Set default genres if no data
          setFavoriteGenres([
            { name: 'Pop', percentage: 35 },
            { name: 'Rock', percentage: 25 },
            { name: 'Electronic', percentage: 20 },
            { name: 'Hip Hop', percentage: 15 },
            { name: 'Jazz', percentage: 5 }
          ]);
        }
      }
    } catch {
      // Set default genres if error
      setFavoriteGenres([
        { name: 'Pop', percentage: 35 },
        { name: 'Rock', percentage: 25 },
        { name: 'Electronic', percentage: 20 },
        { name: 'Hip Hop', percentage: 15 },
        { name: 'Jazz', percentage: 5 }
      ]);
    }
  };

  const handleUpdateProfile = async () => {
    // Check if user is authenticated
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (!token) {
      // Use a more user-friendly approach instead of alert
      setMessage({ type: 'error', text: 'Please log in to update your profile.' });
      setTimeout(() => {
        router.push('/login');
      }, 2000);
      return;
    }

    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append('first_name', editForm.first_name);
      formData.append('last_name', editForm.last_name);
      formData.append('bio', editForm.bio);
      formData.append('location', editForm.location);
      formData.append('website', editForm.website);
      
      if (profileImage) {
        formData.append('profile_picture', profileImage);
      }

      const response = await authFetch('http://localhost:8000/api/users/me/update/', {
        method: 'PATCH',
        body: formData
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(prev => ({
          ...prev!,
          ...updatedUser,
          first_name: editForm.first_name,
          last_name: editForm.last_name,
          bio: editForm.bio,
          location: editForm.location,
          website: editForm.website,
          profile_picture: imagePreview || updatedUser.profile_picture || prev?.profile_picture
        }));
        setShowEditProfile(false);
        setProfileImage(null);
        setImagePreview(null);
        // Show success message
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      if (hasMessage(error) && (error.message.includes('Session expired') || error.message.includes('401'))) {
        setMessage({ type: 'error', text: 'Your session has expired. Please log in again.' });
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#16213e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#16213e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#16213e]">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900/95 via-purple-900/95 to-slate-800/95 backdrop-blur-xl border-b border-white/10 p-6 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => router.push('/HomePage')}
              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300 hover:scale-105 border border-white/5"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-white">Profile</h1>
          </div>
          
          <div className="flex items-center space-x-3">
            <Link href="/settings">
              <button className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300 hover:scale-105 border border-white/5">
                <Settings className="w-5 h-5" />
              </button>
            </Link>
            <button className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300 hover:scale-105 border border-white/5">
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Success/Error Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-xl flex items-center space-x-3 ${
            message.type === 'success' 
              ? 'bg-green-500/20 border border-green-500/30 text-green-300'
              : 'bg-red-500/20 border border-red-500/30 text-red-300'
          }`}>
            {message.type === 'success' ? (
              <Check className="w-5 h-5" />
            ) : (
              <X className="w-5 h-5" />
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
        
        {/* Profile Header */}
        <div className="mb-8">
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
            <div className="flex items-start space-x-8">
              {/* Profile Picture */}
              <div className="relative group">
                <div
                  className="w-32 h-32 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-2xl cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                  title="Click to change profile picture"
                  tabIndex={0}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { fileInputRef.current?.click(); } }}
                  role="button"
                  aria-label="Edit profile picture"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt={user.username} className="w-full h-full object-cover" />
                  ) : user.profile_picture ? (
                    <img src={user.profile_picture} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center">
                      <div className="text-center">
                        <User className="w-12 h-12 text-white mb-1" />
                        <div className="text-white text-xs font-medium">
                          {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    </div>
                  )}
                  {/* Camera icon overlay, always visible on hover */}
                  <button
                    type="button"
                    className="absolute bottom-2 right-2 p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors cursor-pointer group-hover:scale-110"
                    tabIndex={-1}
                    aria-label="Edit profile info"
                    onClick={e => {
                      e.stopPropagation();
                      setShowEditProfile(true);
                    }}
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={e => {
                      handleImageChange(e);
                      setShowEditProfile(true); // open modal after selecting image
                    }}
                    className="hidden"
                  />
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-3">
                  <h2 className="text-3xl font-bold text-white">
                    {user.first_name || user.username} {user.last_name || ''}
                  </h2>
                  {user.is_premium && (
                    <div className="flex items-center space-x-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black px-3 py-1 rounded-full text-sm font-medium">
                      <Crown className="w-4 h-4" />
                      <span>Premium</span>
                    </div>
                  )}
                </div>
                <p className="text-gray-400 mb-3">@{user.username || 'user'}</p>
                {user.bio && (
                  <p className="text-gray-300 max-w-2xl mb-4">{user.bio}</p>
                )}
                
                <div className="flex items-center space-x-6 text-sm text-gray-400 mb-6">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {formatDate(user.date_joined)}</span>
                  </div>
                  {user.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4" />
                      <span>{user.location}</span>
                    </div>
                  )}
                </div>

                {/* Quick Stats Row */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="text-2xl font-bold text-white">{formatNumber(listeningStats.total_plays)}</div>
                    <div className="text-xs text-gray-400">Total Plays</div>
                  </div>
                  <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="text-2xl font-bold text-white">{formatNumber(userLibrary.songs.length)}</div>
                    <div className="text-xs text-gray-400">Songs</div>
                  </div>
                  <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="text-2xl font-bold text-white">{formatNumber(userLibrary.playlists.length)}</div>
                    <div className="text-xs text-gray-400">Playlists</div>
                  </div>
                  <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="text-2xl font-bold text-white">{user.streak || 0}</div>
                    <div className="text-xs text-gray-400">Day Streak</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setShowEditProfile(true)}
                    className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center space-x-2"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                  {!user.is_premium && (
                    <button className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105">
                      <Crown className="w-4 h-4 inline mr-2" />
                      Upgrade to Premium
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>



        {/* Tabs */}
        <div className="flex items-center space-x-1 bg-white/5 backdrop-blur-xl rounded-2xl p-2 mb-8">
          {[
            { id: 'overview', label: 'Overview', icon: <User className="w-4 h-4" /> },
            { id: 'activity', label: 'Activity', icon: <Activity className="w-4 h-4" /> },
            { id: 'music', label: 'My Music', icon: <Music className="w-4 h-4" /> },
            { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-white/20 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.icon}
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Activity */}
              <div className="lg:col-span-2">
                <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-purple-400" />
                    Recent Activity
                  </h3>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center space-x-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                        <div className={`w-10 h-10 bg-white/10 rounded-full flex items-center justify-center ${activity.color}`}>
                          {activity.icon}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium">{activity.title}</p>
                          <p className="text-gray-400 text-sm">{activity.description}</p>
                        </div>
                        <span className="text-gray-500 text-xs">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-6">
                <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-blue-400" />
                    Listening Stats
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Total Listening Time</span>
                      <span className="text-white font-medium">{formatTime(listeningStats.total_listening_time)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">This Month</span>
                      <span className="text-white font-medium">{formatTime(listeningStats.this_month)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Average Daily</span>
                      <span className="text-white font-medium">{formatTime(listeningStats.average_daily)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                    <Target className="w-5 h-5 mr-2 text-green-400" />
                    Favorite Genres
                  </h3>
                  <div className="space-y-3">
                    {favoriteGenres.length === 0 ? (
                      <span className="text-gray-400">You haven&apos;t added any favorite genres yet.</span>
                    ) : (
                      favoriteGenres.map((genre, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-gray-400">{genre.name}</span>
                          <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                              style={{ width: `${genre.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-6">Activity Timeline</h3>
              <div className="space-y-6">
                {recentActivity.map((activity) => {
                  return (
                    <div key={activity.id} className="flex items-start space-x-4">
                      <div className={`w-3 h-3 rounded-full mt-2 ${activity.color.replace('text-', 'bg-')}`}></div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-2">
                          <div className={`w-10 h-10 bg-white/10 rounded-full flex items-center justify-center ${activity.color}`}>
                            {activity.icon}
                          </div>
                          <div>
                            <p className="text-white font-medium">{activity.title}</p>
                            <p className="text-gray-400 text-sm">{activity.description}</p>
                          </div>
                        </div>
                        {/* The original code had a check for index < recentActivity.length - 1,
                            but recentActivity is now unknown[]. This logic needs to be re-evaluated
                            or the type of recentActivity needs to be adjusted.
                            For now, I'm removing the line as it's not directly applicable
                            to the new type of recentActivity. */}
                        {/* <div className="ml-5 w-px h-8 bg-white/10"></div> */}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'music' && (
            <div className="space-y-8">
              {/* Library Songs */}
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <Heart className="w-5 h-5 mr-2 text-red-400" />
                  Library Songs ({userLibrary.songs.length})
                </h3>
                <div className="space-y-4">
                  {userLibrary.songs.length > 0 ? (
                    userLibrary.songs.slice(0, 5).map((song) => (
                      <div key={song.id} className="flex items-center space-x-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center overflow-hidden">
                            {song.cover_image ? (
                              <img src={song.cover_image} alt={song.title} className="w-full h-full object-cover" />
                            ) : (
                              <Music className="w-6 h-6 text-white" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-medium">{song.title}</p>
                            <p className="text-gray-400 text-sm">
  {typeof song.artist === 'string'
    ? song.artist
    : (song.artist && typeof song.artist === 'object'
        ? (song.artist.name || song.artist.username || song.artist.title || '')
        : '')}
</p>
                          </div>
                          <div className="text-right">
                            <p className="text-white font-medium">{song.play_count || 0} plays</p>
                            <p className="text-gray-400 text-sm">{song.duration_formatted || '0:00'}</p>
                          </div>
                          <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
                            <Play className="w-4 h-4" />
                          </button>
                        </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Music className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400">No library songs yet</p>
                      <p className="text-gray-500 text-sm">Add songs to your library to see them here</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Library Albums */}
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <Disc3 className="w-5 h-5 mr-2 text-blue-400" />
                  Library Albums ({userLibrary.albums.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {userLibrary.albums.length > 0 ? (
                    userLibrary.albums.slice(0, 6).map((album) => (
                      <div key={album.id} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                          <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center overflow-hidden">
                              {album.cover_image ? (
                                <img src={album.cover_image} alt={album.title} className="w-full h-full object-cover" />
                              ) : (
                                <Disc3 className="w-8 h-8 text-white" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="text-white font-medium">{album.title}</p>
                              <p className="text-gray-400 text-sm">{typeof album.artist === 'object' && album.artist !== null && 'name' in album.artist ? (album.artist as { name?: string }).name : album.artist || 'Unknown Artist'}</p>
                              <p className="text-gray-400 text-sm">{album.total_tracks || 0} tracks</p>
                            </div>
                          </div>
                        </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-8">
                      <Disc3 className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400">No library albums yet</p>
                      <p className="text-gray-500 text-sm">Add albums to your library to see them here</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Library Playlists */}
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <List className="w-5 h-5 mr-2 text-green-400" />
                  Library Playlists ({userLibrary.playlists.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {userLibrary.playlists.length > 0 ? (
                    userLibrary.playlists.slice(0, 6).map((playlist) => (
                      <div key={playlist.id} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                          <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center overflow-hidden">
                              {playlist.cover_image ? (
                                <img src={playlist.cover_image} alt={playlist.title} className="w-full h-full object-cover" />
                              ) : (
                                <List className="w-8 h-8 text-white" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="text-white font-medium">{playlist.title}</p>
                              <p className="text-gray-400 text-sm">{playlist.owner?.username || 'Unknown'}</p>
                              <p className="text-gray-400 text-sm">{playlist.total_tracks || 0} tracks</p>
                            </div>
                          </div>
                        </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-8">
                      <List className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400">No library playlists yet</p>
                      <p className="text-gray-500 text-sm">Add playlists to your library to see them here</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Account Settings */}
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <User className="w-5 h-5 mr-2 text-purple-400" />
                  Account Settings
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Username</label>
                    <input
                      type="text"
                      value={user.username}
                      readOnly
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Email</label>
                    <input
                      type="email"
                      value={user.email}
                      readOnly
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Bio</label>
                    <textarea
                      value={user.bio || ''}
                      readOnly
                      rows={3}
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none"
                    />
                  </div>
                  <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium transition-colors">
                    Save Changes
                  </button>
                </div>
              </div>

              {/* Preferences */}
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-blue-400" />
                  Preferences
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Dark Mode</p>
                      <p className="text-gray-400 text-sm">Use dark theme</p>
                    </div>
                    <button className="relative w-12 h-6 bg-purple-600 rounded-full transition-colors">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Notifications</p>
                      <p className="text-gray-400 text-sm">Receive push notifications</p>
                    </div>
                    <button className="relative w-12 h-6 bg-gray-600 rounded-full transition-colors">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Auto-play</p>
                      <p className="text-gray-400 text-sm">Automatically play next track</p>
                    </div>
                    <button className="relative w-12 h-6 bg-purple-600 rounded-full transition-colors">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Crossfade</p>
                      <p className="text-gray-400 text-sm">Smooth transition between tracks</p>
                    </div>
                    <button className="relative w-12 h-6 bg-gray-600 rounded-full transition-colors">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Privacy Settings */}
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-green-400" />
                  Privacy Settings
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Profile Visibility</p>
                      <p className="text-gray-400 text-sm">Who can see your profile</p>
                    </div>
                    <select className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40">
                      <option value="public">Public</option>
                      <option value="friends">Friends Only</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Listening Activity</p>
                      <p className="text-gray-400 text-sm">Show what you&apos;re listening to</p>
                    </div>
                    <button className="relative w-12 h-6 bg-purple-600 rounded-full transition-colors">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Library Visibility</p>
                      <p className="text-gray-400 text-sm">Show your music library</p>
                    </div>
                    <button className="relative w-12 h-6 bg-purple-600 rounded-full transition-colors">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Account Management */}
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <UserCog className="w-5 h-5 mr-2 text-orange-400" />
                  Account Management
                </h3>
                <div className="space-y-4">
                  <button
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                    onClick={() => {
                      if (!user) return;
                      const doc = new jsPDF();
                      doc.setFontSize(18);
                      doc.text('User Data Export', 10, 10);
                      doc.setFontSize(12);
                      doc.text(`Username: ${user.username}`, 10, 30);
                      doc.text(`Email: ${user.email}`, 10, 40);
                      doc.text(`First Name: ${user.first_name || ''}`, 10, 50);
                      doc.text(`Last Name: ${user.last_name || ''}`, 10, 60);
                      doc.text(`Bio: ${user.bio || ''}`, 10, 70);
                      doc.text(`Location: ${user.location || ''}`, 10, 80);
                      doc.text(`Website: ${user.website || ''}`, 10, 90);
                      doc.text(`Date Joined: ${user.date_joined}`, 10, 100);
                      doc.save('user_data.pdf');
                    }}
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Data</span>
                  </button>
                  
                  <button
                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                    onClick={() => {
                      localStorage.removeItem('authToken');
                      sessionStorage.removeItem('authToken');
                      localStorage.removeItem('accessToken');
                      localStorage.removeItem('refreshToken');
                      sessionStorage.removeItem('accessToken');
                      sessionStorage.removeItem('refreshToken');
                      window.location.href = '/';
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowDeleteAccount(true)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Account</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 w-full max-w-sm border border-white/20 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Edit Profile</h3>
              <button 
                onClick={() => setShowEditProfile(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
              <div>
                <label className="block text-gray-400 text-xs mb-1">First Name</label>
                <input
                  type="text"
                  value={editForm.first_name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, first_name: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-sm"
                  placeholder="Enter your first name"
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-xs mb-1">Last Name</label>
                <input
                  type="text"
                  value={editForm.last_name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, last_name: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-sm"
                  placeholder="Enter your last name"
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-xs mb-1">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  rows={2}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none text-sm"
                  placeholder="Tell us about yourself..."
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-xs mb-1">Location</label>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-sm"
                  placeholder="Enter your location"
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-xs mb-1">Website</label>
                <input
                  type="url"
                  value={editForm.website}
                  onChange={(e) => setEditForm(prev => ({ ...prev, website: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 text-sm"
                  placeholder="https://your-website.com"
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-xs mb-1">Profile Picture</label>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : user?.profile_picture ? (
                      <img src={user.profile_picture} alt="Current" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-center hover:bg-white/20 transition-colors text-sm flex items-center justify-center"
                  >
                    <Camera className="w-3 h-3 mr-1" />
                    Choose Image
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
              </div>
            </form>
            
            <div className="flex space-x-2 mt-4">
              <button 
                onClick={() => setShowEditProfile(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg font-medium transition-colors text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateProfile}
                disabled={isUpdating}
                className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white py-2 rounded-lg font-medium transition-colors flex items-center justify-center space-x-1 text-sm"
              >
                {isUpdating ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Save</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteAccount && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 w-full max-w-md border border-white/20">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Delete Account</h3>
              <p className="text-gray-400 mb-6">
                Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.
              </p>
              
              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowDeleteAccount(false)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-medium transition-colors">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper functions for extracting correct type from API response
function extractSong(item: Song | { song: Song }): Song {
  return (item as { song: Song }).song ? (item as { song: Song }).song : (item as Song);
}
function extractAlbum(item: Album | { album: Album }): Album {
  return (item as { album: Album }).album ? (item as { album: Album }).album : (item as Album);
}
function extractPlaylist(item: Playlist | { playlist: Playlist }): Playlist {
  return (item as { playlist: Playlist }).playlist ? (item as { playlist: Playlist }).playlist : (item as Playlist);
}

// Type guard for error objects with a message
function hasMessage(e: unknown): e is { message: string } {
  return typeof e === 'object' && e !== null && 'message' in e && typeof (e as { message: unknown }).message === 'string';
}

export default ProfilePage;