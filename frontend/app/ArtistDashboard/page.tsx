"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Edit, Plus, Music, Calendar, BarChart3, User, Star, Globe, TrendingUp, DollarSign, Trash2, AlertTriangle, Crown, Edit3, CheckCircle, Users, Instagram, Twitter, Facebook } from "lucide-react";
import { ResponsiveContainer, LineChart, XAxis, YAxis, Tooltip, Line, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import AnimatedNumber from "@/components/AnimatedNumber"; // Added import for AnimatedNumber
import { authFetch } from "../authFetch";
import { LabelProps } from 'recharts';

// Update Artist, Stats, Track, Album interfaces
interface Artist {
  id: number;
  name: string;
  bio: string;
  profile_picture: string | null;
  verified: boolean;
  followers_count: number;
  created_at: string;
  updated_at: string;
  song_count: number;
  total_plays: number;
  // Add all used fields, make optional if not always present
  role?: string;
  monthlyListeners?: number;
  genre?: string;
  location?: string;
  cover_image?: string; // Added for cover image
}

interface Stats {
  total_songs: number;
  total_albums: number;
  total_plays: number;
  total_likes: number;
  total_duration: number;
  // Add more fields as needed
}

interface Track {
  id: number;
  title: string;
  album?: string | number | { id: number; title: string };
  play_count?: number;
  likes?: number;
  likes_count?: number;
  is_public?: boolean | number;
  cover_image?: string;
  genre?: string | number | { id: number; name: string };
  lyrics?: string;
  streaming_quality?: string;
  is_explicit?: boolean;
  track_number?: number;
  // Add more fields as needed
}

interface Album {
  id: number;
  title: string;
  release_date?: string;
  genre?: string | { id: number; name: string };
  cover_image?: string;
  artist?: { name: string };
  total_tracks?: number;
  // ...other fields
}

// Separate form state type
interface AlbumForm {
  id?: number;
  title: string;
  release_date?: string;
  genre?: string | { id: number; name: string };
  cover_image: File | string | null;
}

// Add mock data for top countries
const topCountries = [
  { country: 'USA', percent: 45 },
  { country: 'UK', percent: 20 },
  { country: 'Canada', percent: 15 },
  { country: 'Germany', percent: 10 },
  { country: 'Other', percent: 10 },
];

// Add mock data for top tracks
const topTracks = [
  { title: 'Song 1', play_count: 1500000 },
  { title: 'Song 2', play_count: 1200000 },
  { title: 'Song 3', play_count: 1000000 },
  { title: 'Song 4', play_count: 900000 },
  { title: 'Song 5', play_count: 850000 },
];

// These will be replaced with real data from API
// const [deviceStats, setDeviceStats] = useState([
//   { name: 'Mobile', value: 60, color: '#a855f7' },
//   { name: 'Desktop', value: 30, color: '#6366f1' },
//   { name: 'Tablet', value: 10, color: '#f59e42' },
// ]);

// Modern Modal Component
function ModernModal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-all">
      <div className="bg-gradient-to-br from-[#232323] via-[#181818] to-[#2d1a3a] rounded-2xl shadow-2xl p-4 md:p-6 w-full max-w-lg relative border border-[#a259ff]/30 animate-fadeIn flex flex-col max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-[#a259ff] text-2xl font-bold z-10"
        >
          &times;
        </button>
        {title && <h2 className="text-lg md:text-xl font-bold text-white mb-2 md:mb-4 pr-8">{title}</h2>}
        <div className="overflow-y-auto flex-1 px-1 md:px-2 pb-24 md:pb-28">{/* Modal body, scrollable if needed */}
          {children}
        </div>
      </div>
    </div>
  );
}

// Add helper function
function isPublicBool(val: boolean | number | undefined): boolean {
  return val === true || val === 1;
}

export default function ArtistDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [artist, setArtist] = useState<Artist | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isArtist, setIsArtist] = useState(false);
  // Add state and handler for profile form
  const [profileSaveStatus, setProfileSaveStatus] = useState<string | null>(null);
  // Add state for modals and banners
  const [showAddSongModal, setShowAddSongModal] = useState(false);

  const profileLinkRef = useRef<HTMLInputElement>(null);
  // Add modal state for album CRUD at the top of the component
  const [showAddAlbumModal, setShowAddAlbumModal] = useState(false);

  // Album modal state and handlers
  const [showAddTrackModal, setShowAddTrackModal] = useState<{ open: boolean; albumId: number | null }>({ open: false, albumId: null });
  const [showViewTracksModal, setShowViewTracksModal] = useState<{ open: boolean; albumId: number | null }>({ open: false, albumId: null });
  const [showEditAlbumModal, setShowEditAlbumModal] = useState<{ open: boolean; album: Album | null }>({ open: false, album: null });
  const [trackForm, setTrackForm] = useState<{ title: string; file: File | null }>({ title: '', file: null });
  const [editAlbumForm, setEditAlbumForm] = useState<AlbumForm | null>(null);
  const [addAlbumForm, setAddAlbumForm] = useState<AlbumForm>({
    title: '',
    release_date: '',
    genre: '',
    cover_image: null,
  });
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Add delete album modal state
  const [showDeleteAlbumModal, setShowDeleteAlbumModal] = useState<{ open: boolean; album: Album | null }>({ open: false, album: null });

  // Handlers for album modals
  const openAddTrackModal = (albumId: number) => {
    setTrackForm({ title: '', file: null });
    setShowAddTrackModal({ open: true, albumId });
    setModalError(null);
  };
  const openViewTracksModal = (albumId: number) => {
    setShowViewTracksModal({ open: true, albumId });
  };
  const openEditAlbumModal = (album: Album) => {
    setEditAlbumForm({
      id: album.id,
      title: album.title,
      release_date: album.release_date,
      genre: album.genre,
      cover_image: album.cover_image || null,
    });
    setShowEditAlbumModal({ open: true, album });
    setModalError(null);
  };

  // Song modal state and handlers
  const [showEditSongModal, setShowEditSongModal] = useState<{ open: boolean; song: Track | null }>({ open: false, song: null });
  const [showDeleteSongModal, setShowDeleteSongModal] = useState<{ open: boolean; song: Track | null }>({ open: false, song: null });
  const [showAssignAlbumModal, setShowAssignAlbumModal] = useState<{ open: boolean; song: Track | null }>({ open: false, song: null });
  const [songForm, setSongForm] = useState<{
    title: string;
    file: File | null;
    albumId: string | number | null;
    coverImage: File | null;
    genreId: string | number | null;
    lyrics: string;
    streamingQuality: string;
    isExplicit: boolean;
    trackNumber: number;
    isPublic: boolean;
  }>({
    title: '',
    file: null,
    albumId: '',
    coverImage: null,
    genreId: '',
    lyrics: '',
    streamingQuality: 'medium',
    isExplicit: false,
    trackNumber: 1,
    isPublic: true,
  });
  // Add genre list state
  const [genres, setGenres] = useState<{ id: number; name: string }[]>([]);
  const [recentActivity, setRecentActivity] = useState<unknown[]>([]);

  // Mock device stats data
  const deviceStats = [
    { name: 'Mobile', value: 60, color: '#a855f7' },
    { name: 'Desktop', value: 30, color: '#6366f1' },
    { name: 'Tablet', value: 10, color: '#f59e42' },
  ];

  const openAddSongModal = () => {
    setSongForm({
      title: '',
      file: null,
      albumId: '',
      coverImage: null,
      genreId: '',
      lyrics: '',
      streamingQuality: 'medium',
      isExplicit: false,
      trackNumber: 1,
      isPublic: true,
    });
    setShowAddSongModal(true);
    setModalError(null);
  };
  const openEditSongModal = (song: Track | null) => {
    console.log('Editing song:', song);
    try {
      if (!song || !song.id) {
        setModalError('Invalid song selected for editing.');
        console.error('openEditSongModal called with:', song);
        return;
      }
      setSongForm({
        title: song.title,
        file: null,
        albumId: song.album && typeof song.album === 'object' && song.album.id ? song.album.id : '',
        coverImage: song.cover_image ? new File([], song.cover_image) : null,
        genreId: song.genre ? (typeof song.genre === 'object' ? song.genre.id : song.genre) : '',
        lyrics: song.lyrics || '',
        streamingQuality: song.streaming_quality || 'medium',
        isExplicit: Boolean(song.is_explicit),
        trackNumber: song.track_number || 1,
        isPublic: Boolean(song.is_public),
      });
      setShowEditSongModal({ open: true, song });
      setModalError(null);
    } catch (err) {
      setModalError('Unexpected error opening edit modal.');
      console.error('Error in openEditSongModal:', err, song);
    }
  };
  const openDeleteSongModal = (song: Track) => {
    setShowDeleteSongModal({ open: true, song });
  };
  const openAssignAlbumModal = (song: Track) => {
    setSongForm({
      title: song.title,
      file: null,
      albumId: song.album && typeof song.album === 'object' && song.album.id ? song.album.id : '',
      coverImage: song.cover_image ? new File([], song.cover_image) : null,
      genreId: song.genre ? (typeof song.genre === 'object' ? song.genre.id : song.genre) : '',
      lyrics: song.lyrics || '',
      streamingQuality: song.streaming_quality || 'medium',
      isExplicit: Boolean(song.is_explicit),
      trackNumber: song.track_number || 1,
      isPublic: Boolean(song.is_public),
    });
    setShowAssignAlbumModal({ open: true, song });
    setModalError(null);
  };

  const fetchArtistActivity = async () => {
    try {
      const response = await authFetch('http://localhost:8000/api/artists/me/activity/');
      if (response.ok) {
        const activities = await response.json();
        setRecentActivity(activities);
      }
    } catch (error) {
      console.error('Error fetching artist activity:', error);
    }
  };



  // Move fetchAll to top-level so it's accessible everywhere
  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    const isMounted = true;
    try {
      // Check authentication first
      const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
      if (!token) {
        setError('Please log in to access the artist dashboard.');
        setIsAuthenticated(false);
        setLoading(false);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
        return;
      }
      
      setIsAuthenticated(true);
      console.log('[DEBUG] Token:', token);
      // 1. Fetch current user
      const userRes = await authFetch("http://localhost:8000/api/users/me/");
      console.log('[DEBUG] /users/me/ response:', userRes.status);
      if (!userRes.ok) {
        console.error('[DEBUG] /users/me/ failed:', userRes.status, await userRes.text());
        router.replace('/login');
        return;
      }
      const user = await userRes.json();
      console.log('[DEBUG] /users/me/ data:', user);
      // 2. Check if user is an artist
      if (!user.is_artist && !user.artist_id) {
        setError('You need an artist account to access this dashboard.');
        setIsArtist(false);
        setLoading(false);
        setTimeout(() => {
          router.push('/HomePage');
        }, 2000);
        return;
      }
      
      setIsArtist(true);
      // 3. Get artist ID (try user.artist_id, fallback to user.id)
      const artistId = user.artist_id || user.id;
      // 4. Fetch artist profile
      const artistRes = await authFetch(`http://localhost:8000/api/artists/${artistId}/`);
      console.log(`[DEBUG] /api/artists/${artistId}/ response:`, artistRes.status);
      if (!artistRes.ok) {
        console.error(`[DEBUG] /api/artists/${artistId}/ failed:`, artistRes.status, await artistRes.text());
        throw new Error("Failed to load artist");
      }
      const artistData: Artist = await artistRes.json();
      console.log('[DEBUG] Artist data:', artistData);
      if (!isMounted) return;
      // 4.1 Handle verification status
      if (!artistData.verified) {
        setError("Your artist account is not verified yet. Please complete the verification process.");
        setLoading(false);
        setArtist(null);
        console.warn('[DEBUG] Artist not verified:', artistData);
        return;
      }
      setArtist(artistData);
      // 5. Fetch stats
      const statsRes = await authFetch(`http://localhost:8000/api/artists/${artistData.id}/stats/`);
      console.log(`[DEBUG] /api/artists/${artistData.id}/stats/ response:`, statsRes.status);
      if (!statsRes.ok) {
        console.error(`[DEBUG] /api/artists/${artistData.id}/stats/ failed:`, statsRes.status, await statsRes.text());
        throw new Error("Failed to load stats");
      }
      const statsData: Stats = await statsRes.json();
      console.log('[DEBUG] Stats data:', statsData);
      if (!isMounted) return;
      setStats(statsData);
      // 6. Fetch tracks
      const tracksRes = await authFetch(`http://localhost:8000/api/songs/?artist=${artistData.id}`);
      console.log(`[DEBUG] /api/songs/?artist=${artistData.id} response:`, tracksRes.status);
      const tracksData = await tracksRes.json();
      console.log('[DEBUG] Tracks data:', tracksData);
      if (!isMounted) return;
      const rawTracks = Array.isArray(tracksData) ? tracksData : tracksData.results || [];
      const validTracks = rawTracks.filter(
        (track: unknown) => track && typeof track === 'object' && track !== null && 'id' in track && typeof (track as { id: unknown }).id === 'number' && (track as { id: number }).id > 0
      );
      setTracks(validTracks);
      // 7. Fetch albums
      const albumsRes = await authFetch(`http://localhost:8000/api/albums/?artist=${artistData.id}`);
      console.log(`[DEBUG] /api/albums/?artist=${artistData.id} response:`, albumsRes.status);
      const albumsData = await albumsRes.json();
      console.log('[DEBUG] Albums data:', albumsData);
      if (!isMounted) return;
      setAlbums(Array.isArray(albumsData) ? albumsData : albumsData.results || []);
      // Fetch genres
      const genresRes = await authFetch('http://localhost:8000/api/genres/');
      const genresData = await genresRes.json();
      setGenres(Array.isArray(genresData) ? genresData : genresData.results || []);

      // Fetch real activity
      await fetchArtistActivity();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load data";
      setError(errorMessage);
      console.error('[DEBUG] Caught error in fetchAll:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [router]);

  useEffect(() => {
    // Fetch user info for profile section
    const userData = localStorage.getItem('user');
    if (userData) {
      // Parse user data but don't store it since we removed the user state
      console.log('User data:', JSON.parse(userData));
    }
  }, []);

  const canEdit = artist && (artist.role === "admin" || artist.role === "artist");

  // Loading and error states
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white text-xl">Loading dashboard...</div>;
  }
  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error}</div>
          {!isAuthenticated && (
            <button
              onClick={() => router.push('/login')}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
            >
              Go to Login
            </button>
          )}
          {!isArtist && isAuthenticated && (
            <button
              onClick={() => router.push('/HomePage')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all"
            >
              Go to Homepage
            </button>
          )}
          {isArtist && !artist?.verified && (
            <div className="space-y-4">
              <p className="text-gray-400">Complete the verification process to access your artist dashboard.</p>
              <button
                onClick={() => router.push('/artist-verification')}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center space-x-2 mx-auto"
              >
                <Crown className="w-4 h-4" />
                <span>Start Verification</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }
  
  if (!artist) {
    return <div className="min-h-screen flex items-center justify-center text-white text-xl">No artist data found.</div>;
  }

  // Prepare stats for cards using backend data
  const statCards = stats ? [
    { label: "Total Songs", value: stats.total_songs || 0 },
    { label: "Total Albums", value: stats.total_albums || 0 },
    { label: "Total Plays", value: stats.total_plays || 0 },
    { label: "Total Likes", value: stats.total_likes || 0 },
    { label: "Total Duration (min)", value: stats.total_duration ? Math.round(stats.total_duration / 60) : 0 },
    { label: "Followers", value: artist.followers_count || 0 },
  ] : [];

  // Prepare monthly stats for table/chart (mock for now)
  const monthlyStats = [
    { month: "Jan", listeners: 7000000, streams: 40000000, revenue: 100000 },
    { month: "Feb", listeners: 7500000, streams: 42000000, revenue: 110000 },
    { month: "Mar", listeners: 8000000, streams: 45000000, revenue: 120000 },
    { month: "Apr", listeners: 8200000, streams: 47000000, revenue: 130000 },
    { month: "May", listeners: 7900000, streams: 46000000, revenue: 125000 },
  ];

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileSaveStatus(null);
    if (!artist) return; // Prevents null access
    const form = e.currentTarget;
    const formData = new FormData(form);
    const updated = {
      name: formData.get('name'),
      bio: formData.get('bio'),
      genre: formData.get('genre'),
      location: formData.get('location'),
    };
    try {
      const token = localStorage.getItem('authToken');
      const res = await authFetch(`http://localhost:8000/api/artists/${artist.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error('Failed to update profile');
      const data = await res.json();
      setArtist(data);
      setProfileSaveStatus('Saved!');
    } catch {
      setProfileSaveStatus('Failed to save');
    }
  }

  // Helper: Copy profile link
  function handleCopyProfileLink() {
    if (profileLinkRef.current) {
      profileLinkRef.current.select();
      document.execCommand('copy');
      // Show a temporary success message (could be implemented with a toast notification)
      console.log('Profile link copied to clipboard');
    }
  }

  // Sidebar navigation items
  const navItems = [
    { label: "Home", icon: <BarChart3 />, tab: "overview" },
    { label: "Profile", icon: <User />, tab: "profile" },
    { label: "Audience Stats", icon: <Star />, tab: "analytics" },
    { label: "Music", icon: <Music />, tab: "music" },
    { label: "Albums", icon: <BarChart3 className="text-[#a259ff]" />, tab: "albums" },
    { label: "Concerts", icon: <Calendar />, tab: "concerts" },
    { label: "Merchandise", icon: <DollarSign />, tab: "merch" },
  ];

  return (
    <div className="flex min-h-screen w-full bg-black">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-screen w-72 z-20 bg-gradient-to-b from-[#3a185a] via-[#2d0b47] to-black p-8 flex flex-col gap-8 shadow-2xl">
        <div className="flex flex-col items-center gap-2 mb-8">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/20 shadow-xl bg-gradient-to-br from-purple-400 to-indigo-700">
            {artist?.profile_picture ? (
              <img src={artist.profile_picture} alt={artist.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl text-white/30 bg-black/40">{artist?.name?.[0]}</div>
            )}
              </div>
          <div className="text-center mt-2">
            <div className="text-lg font-bold text-white flex items-center justify-center gap-2">{artist?.name} {artist?.verified && <CheckCircle className="w-5 h-5 text-blue-400" />}</div>
            <div className="text-xs text-white/60">{artist?.role ? artist.role : "Artist"}</div>
                </div>
                </div>
        <nav className="flex flex-col gap-2">
          {navItems.map(item => (
            <button
              key={item.tab}
              className={`flex items-center gap-3 px-5 py-3 rounded-xl text-white/90 font-semibold transition-all ${activeTab === item.tab ? "bg-white/20" : "hover:bg-white/10"}`}
              onClick={() => setActiveTab(item.tab)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="flex-1" />
        <Button className="bg-white text-black rounded-full px-6 py-3 font-bold shadow-lg hover:bg-black hover:text-white border border-white/20 transition mt-8" onClick={() => { localStorage.clear(); router.push('/login'); }}>Log out</Button>
      </aside>
      {/* Main Content */}
      <main className="flex-1 ml-72 max-w-7xl mx-auto px-4 md:px-12 py-8 flex flex-col gap-8 relative">
        {/* Cover Image and banners */}
        <div className="relative w-full h-64 md:h-80 flex items-end justify-end overflow-hidden shadow-2xl">
          {artist?.profile_picture ? (
            <img
              src={artist.profile_picture}
              alt={artist.name}
              className="absolute inset-0 w-full h-full object-cover scale-110 filter blur-lg brightness-50"
              style={{ zIndex: 1 }}
            />
          ) : artist?.cover_image ? (
            <img src={artist.cover_image} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-80" style={{ zIndex: 1 }} />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-700 via-indigo-900 to-black opacity-80" style={{ zIndex: 1 }} />
          )}
          {/* Optionally, overlay a subtle gradient for extra dimming */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/80" style={{ zIndex: 2 }} />
          {canEdit && (
            <Button className="absolute top-4 right-4 bg-white/80 text-black rounded-full px-4 py-2 font-bold shadow hover:bg-white z-10" onClick={() => {/* open modal for editing background */}}>Edit Background</Button>
          )}
          <div className="absolute bottom-4 right-4 bg-black/60 rounded-xl px-6 py-2 text-white text-lg font-bold shadow-xl z-10">359th in the world</div>
                </div>
        {/* Role-based banners */}
        {artist && !artist.verified && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-yellow-600/80 to-yellow-900/80 border border-yellow-400/30 text-yellow-100 flex items-center gap-4 shadow-lg">
            <AlertTriangle className="w-6 h-6 text-yellow-300" />
            <span>Your artist account is <b>pending verification</b>. Some features are disabled.</span>
            <Button className="ml-auto bg-yellow-400 text-black rounded-full px-6 py-2 font-bold hover:bg-yellow-300 transition">Request Verification</Button>
              </div>
        )}
        {/* Admin tools for admin artists */}
        {artist && artist.role === 'admin' && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-blue-800/80 to-blue-900/80 border border-blue-400/30 text-blue-100 flex items-center gap-4 shadow-lg">
            <Crown className="w-6 h-6 text-blue-300" />
            <span>Admin tools: <Button className="ml-2 bg-white text-black rounded-full px-4 py-1 font-bold hover:bg-black hover:text-white border border-white/20 transition">Approve Artists</Button></span>
            </div>
        )}
        {/* Sections */}
        {activeTab === "overview" && (
          <section className="mb-12">
            <h1 className="text-3xl font-extrabold text-white mb-8 tracking-tight">Dashboard Overview</h1>
            {/* Animated Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {statCards.slice(0, 4).map((stat) => (
                <Card key={stat.label} className={`bg-gradient-to-br from-purple-500 to-indigo-500 p-6 rounded-xl shadow-lg flex flex-col items-center justify-center`}>
                  <span className="text-white/80 text-sm mb-2">{stat.label}</span>
                  <AnimatedNumber value={stat.value} className="text-3xl font-extrabold text-white tracking-tight" />
                </Card>
              ))}
          </div>
            {/* Optionally, show more stats below or in widgets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Animated Line Chart */}
              <Card className="bg-gray-900/50 border-gray-800 rounded-xl">
                <CardContent className="p-6">
                  <div className="h-64 mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlyStats}>
                        <XAxis 
                          dataKey="month" 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#9ca3af', fontSize: 12 }}
                        />
                        <YAxis 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#9ca3af', fontSize: 12 }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1f2937', 
                            border: '1px solid #374151',
                            borderRadius: '8px',
                            color: '#fff'
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="listeners" 
                          stroke="url(#gradient)" 
                          strokeWidth={3}
                          dot={false}
                          isAnimationActive={true}
                          activeDot={{ r: 6, fill: '#7c3aed' }}
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#7c3aed" />
                            <stop offset="100%" stopColor="#a855f7" />
                          </linearGradient>
                        </defs>
                      </LineChart>
                    </ResponsiveContainer>
        </div>
                </CardContent>
              </Card>
              {/* Device Stats Pie Chart */}
              <Card className="bg-gray-900/50 border-gray-800 rounded-xl flex flex-col items-center justify-center">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-cyan-400">
                    <BarChart3 className="w-5 h-5" />
                    <span>Device Usage</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width={250} height={200}>
                    <PieChart>
                      <Pie
                        data={deviceStats}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        fill="#8884d8"
                        label={({ name, percent }: LabelProps) => `${name} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                        isAnimationActive={true}
                      >
                        {deviceStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 mt-4">
                    {deviceStats.map((d) => (
                      <span key={d.name} className="flex items-center gap-2 text-white/80 text-sm">
                        <span className="inline-block w-3 h-3 rounded-full" style={{ background: d.color }} />
                        {d.name}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
            {/* Top Tracks Bar Chart */}
            <Card className="bg-gray-900/50 border-gray-800 rounded-xl mb-8">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-pink-400">
                  <TrendingUp className="w-5 h-5" />
                  <span>Top Tracks</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={topTracks} layout="vertical" barCategoryGap={16}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="title" type="category" tick={{ fill: '#9ca3af', fontSize: 14 }} width={120} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }} />
                    <Bar dataKey="play_count" fill="url(#trackBarGradient)" radius={[8, 8, 8, 8]} isAnimationActive={true} />
                    <defs>
                      <linearGradient id="trackBarGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#ec4899" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
                </CardContent>
              </Card>
            {/* Recent Activity */}
            <Card className="bg-gray-900/50 border-gray-800 rounded-xl">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-green-400">
                  <Plus className="w-5 h-5" />
                  <span>Recent Activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                <ul className="divide-y divide-gray-800">
                  {recentActivity.map((item, index) => {
                    const activityItem = item as { icon?: string; text?: string; time?: string };
                    const iconMap = { User, Music, Edit3 };
                    const Icon = activityItem.icon ? iconMap[activityItem.icon as keyof typeof iconMap] : null;
                    return (
                      <li key={index} className="flex items-center gap-4 py-3">
                        <span className="bg-gray-800 p-2 rounded-full">
                          {Icon && <Icon className="w-5 h-5 text-white/80" />}
                        </span>
                        <span className="flex-1 text-white/90">{activityItem.text}</span>
                        <span className="text-xs text-gray-400">{activityItem.time}</span>
                      </li>
                    );
                  })}
                </ul>
                </CardContent>
              </Card>
          </section>
        )}
        {activeTab === "music" && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-white">Music Library</h2>
              {canEdit && (
                <Button className="bg-black border border-white text-white hover:bg-white hover:text-black flex items-center gap-2"> <Plus className="w-4 h-4" /> Add Track </Button>
              )}
            </div>
            <Card className="bg-black border border-white/10 shadow-none">
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-y-2">
                  <thead>
                    <tr className="text-white/80 text-xs border-b border-white/10">
                      <th className="p-4">Title</th>
                      <th className="p-4">Album</th>
                      <th className="p-4">Streams</th>
                      <th className="p-4">Status</th>
                      {canEdit && <th className="p-4">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {tracks
                      .filter(
                        (track): track is Track =>
                          !!track &&
                          typeof track === 'object' &&
                          'id' in track &&
                          Boolean(track.id)
                      )
                      .map((track: Track, index) => {
                        console.log('RENDERING TRACK:', track);
                        return (
                          <tr key={track.id} className={index % 2 ? "bg-white/5" : ""}>
                            <td className="p-4 text-white font-medium">{track.title}</td>
                            <td className="p-4 text-white/80">{
                              typeof track.album === 'object' && track.album !== null && 'title' in track.album
                                ? track.album.title
                                : albums.find(a => a.id === track.album)?.title || 'Unassigned'
                            }</td>
                            <td className="p-4 text-white/80">{track.play_count?.toLocaleString() || 0}</td>
                            <td className="p-4"><span className="inline-block px-2 py-1 border border-white/30 rounded text-xs text-white/80">{isPublicBool(track.is_public) ? "published" : "draft"}</span></td>
                            {canEdit && (
                              <td className="p-4 flex gap-2">
                                <button
                                  aria-label="Edit"
                                  onClick={() => {
                                    if (!track || !track.id) {
                                      setModalError('Invalid song selected for editing.');
                                      console.error('Edit button clicked with invalid track:', track);
                                      return;
                                    }
                                    openEditSongModal(track);
                                  }}
                                  className="p-2 rounded hover:bg-white/10"
                                >
                                  <Edit className="w-4 h-4 text-white" />
                                </button>
                                <button aria-label="Delete" className="p-2 rounded hover:bg-white/10"><Trash2 className="w-4 h-4 text-white" /></button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </section>
        )}
        {activeTab === "albums" && (
          <section className="mb-12">
            {/* Albums Statistics Summary */}
            <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-[#a259ff] to-[#1db954] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Total Albums</span>
                <AnimatedNumber value={albums.length} className="text-3xl font-extrabold text-white tracking-tight" />
              </Card>
              <Card className="bg-gradient-to-br from-[#1db954] to-[#a259ff] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Total Tracks</span>
                <AnimatedNumber value={tracks.filter(t => t.album).length} className="text-3xl font-extrabold text-white tracking-tight" />
              </Card>
              <Card className="bg-gradient-to-br from-[#a259ff] to-[#232323] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Most Recent Album</span>
                <span className="text-white text-lg font-bold">{albums.length > 0 ? albums[albums.length-1].title : 'N/A'}</span>
              </Card>
              <Card className="bg-gradient-to-br from-[#232323] to-[#a259ff] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Actions</span>
                <button onClick={() => setShowAddAlbumModal(true)} className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition">+ Add Album</button>
              </Card>
            </div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span className="inline-block animate-fadeIn"><BarChart3 className="w-6 h-6 text-[#a259ff]" /></span>
                My Albums
              </h2>
              <button
                onClick={() => setShowAddAlbumModal(true)}
                className="relative group bg-white text-black px-6 py-2 rounded-lg font-bold shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#a259ff] focus:ring-offset-2"
              >
                <span className="inline-block transition-transform group-hover:rotate-90 duration-300"><Plus className="w-5 h-5 mr-1" /></span>
                Add Album
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 animate-fadeIn">
              {albums.length === 0 ? (
                <div className="col-span-full text-gray-400 text-center py-10 text-lg">No albums yet. Click &apos;Add Album&apos; to create your first album!</div>
              ) : (
                albums.map(album => (
                  <div key={album.id} className="bg-[#232323] rounded-2xl shadow-lg p-6 flex flex-col gap-3 border border-[#a259ff]/20 hover:shadow-2xl transition-all duration-300 animate-fadeIn">
                    <div className="relative w-full h-40 mb-3">
                      {album.cover_image ? (
                        <img src={album.cover_image} alt="cover" className="w-full h-full object-cover rounded-xl shadow-md transition-transform duration-300 hover:scale-105" />
                      ) : (
                        <div className="w-full h-full bg-gray-700 rounded-xl flex items-center justify-center text-gray-400">
                          <BarChart3 className="w-10 h-10" />
                        </div>
                      )}
                      <span className="absolute top-2 right-2 bg-[#a259ff] text-white text-xs px-3 py-1 rounded-full shadow">{album.release_date || 'TBA'}</span>
                      </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-1 text-white truncate">{album.title}</h3>
                      <div className="text-gray-400 text-sm mb-2">
                        {album.genre && typeof album.genre === 'object' ? album.genre.name : (album.genre || 'No genre')}
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <button onClick={() => openViewTracksModal(album.id)} aria-label="View Tracks" className="bg-[#1db954]/10 text-[#1db954] px-3 py-1 rounded-full text-xs font-semibold hover:bg-[#1db954]/20 transition">View Tracks</button>
                        <button onClick={() => openAddTrackModal(album.id)} aria-label="Add Track" className="bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full text-xs font-semibold hover:bg-blue-500/20 transition">Add Track</button>
                        <button onClick={() => openEditAlbumModal(album)} aria-label="Edit Album" className="bg-[#a259ff]/10 text-[#a259ff] px-3 py-1 rounded-full text-xs font-semibold hover:bg-[#a259ff]/20 transition">Edit</button>
                        <button onClick={() => setShowDeleteAlbumModal({ open: true, album })} aria-label="Delete Album" className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full text-xs font-semibold hover:bg-red-500/20 transition">Delete</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
        {activeTab === "music" && (
          <section className="mb-12">
            {/* Songs Statistics Summary */}
            <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-[#1db954] to-[#a259ff] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Total Songs</span>
                <AnimatedNumber value={tracks.length} className="text-3xl font-extrabold text-white tracking-tight" />
            </Card>
              <Card className="bg-gradient-to-br from-[#a259ff] to-[#232323] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Total Plays</span>
                <AnimatedNumber value={tracks.reduce((acc, t) => acc + (t.play_count || 0), 0)} className="text-3xl font-extrabold text-white tracking-tight" />
              </Card>
              <Card className="bg-gradient-to-br from-[#1db954] to-[#232323] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Most Played Song</span>
                <span className="text-white text-lg font-bold">{tracks.length > 0 ? tracks.reduce((a, b) => (a.play_count || 0) > (b.play_count || 0) ? a : b).title : 'N/A'}</span>
              </Card>
              <Card className="bg-gradient-to-br from-[#232323] to-[#1db954] p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
                <span className="text-white/80 text-sm mb-2">Actions</span>
                <button onClick={openAddSongModal} className="bg-white hover:bg-gray-200 text-black px-6 py-2 rounded-lg font-bold shadow transition">+ Add Song</button>
              </Card>
            </div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Music className="w-6 h-6 text-[#1db954]" />
                My Songs
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 animate-fadeIn">
              {tracks.length === 0 ? (
                <div className="col-span-full text-gray-400 text-center py-10 text-lg">No songs yet. Click &apos;Add Song&apos; to upload your first track!</div>
              ) : (
                tracks
                  .filter(
                    (track): track is Track =>
                      !!track &&
                      typeof track === 'object' &&
                      'id' in track &&
                      Boolean(track.id)
                  )
                  .map(track => {
                    // Find album object for cover
                    const albumObj = typeof track.album === 'object' && track.album !== null && 'cover_image' in track.album
                      ? track.album
                      : albums.find(a => a.id === track.album);
                    const cover = typeof albumObj?.cover_image === 'string' ? albumObj.cover_image : undefined;
                    return (
                      <div key={track.id} className="flex items-center gap-4 bg-gradient-to-br from-[#181818] via-[#232323] to-[#1a1a2e] rounded-2xl shadow-lg p-4 md:p-6 border border-[#1db954]/20 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 animate-fadeIn">
                        {/* Album Cover or Fallback */}
                        <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-gray-800 flex items-center justify-center">
                          {cover ? (
                            <img src={cover} alt="cover" className="w-full h-full object-cover" />
                          ) : (
                            <Music className="w-8 h-8 text-[#1db954] opacity-60" />
                          )}
                        </div>
                        {/* Song Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-white truncate flex-1">{track.title}</h3>
                            {track.is_explicit && <span className="ml-2 px-2 py-0.5 bg-red-600/80 text-xs text-white rounded-full">Explicit</span>}
                          </div>
                          <div className="text-gray-400 text-xs mt-1 truncate">
                            Album: {albumObj?.title || 'Unassigned'}
                          </div>
                          <div className="flex gap-4 text-xs text-gray-400 mt-2">
                            <span className="flex items-center gap-1"><BarChart3 className="w-4 h-4 text-[#1db954]" /> {track.play_count || 0} Plays</span>
                            <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-400" /> {(track.likes_count ?? track.likes ?? 0)} Likes</span>
                            {track.streaming_quality && <span className="flex items-center gap-1"><Globe className="w-4 h-4 text-blue-400" /> {track.streaming_quality}</span>}
                          </div>
                        </div>
                        {/* Actions */}
                        <div className="flex flex-col gap-2 ml-4">
                          <button title="Assign to Album" onClick={() => openAssignAlbumModal(track)} className="p-2 rounded-full bg-[#a259ff]/10 hover:bg-[#a259ff]/30 text-[#a259ff] transition-all"><BarChart3 className="w-5 h-5" /></button>
                          <button title="Edit" onClick={() => {
                            if (!track || !track.id) {
                              setModalError('Invalid song selected for editing.');
                              console.error('Edit button clicked with invalid track:', track);
                              return;
                            }
                            openEditSongModal(track);
                          }} className="p-2 rounded-full bg-[#1db954]/10 hover:bg-[#1db954]/30 text-[#1db954] transition-all"><Edit className="w-5 h-5" /></button>
                          <button title="Delete" onClick={() => openDeleteSongModal(track)} className="p-2 rounded-full bg-red-500/10 hover:bg-red-500/30 text-red-400 transition-all"><Trash2 className="w-5 h-5" /></button>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </section>
        )}
        {activeTab === "analytics" && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-white">Listeners overview</h2>
                      <Button
                variant="outline"
                className="bg-transparent border-white/20 text-white hover:bg-white/10"
              >
                Export Reports
                      </Button>
                      </div>
            {/* Animated Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[
                { label: 'Total Listeners', value: 8200000, color: 'from-purple-500 to-indigo-500' },
                { label: 'Total Streams', value: 47000000, color: 'from-pink-500 to-purple-500' },
                { label: 'Revenue (USD)', value: 130000, color: 'from-green-500 to-emerald-500' },
              ].map((stat) => (
                <Card key={stat.label} className={`bg-gradient-to-br ${stat.color} p-6 rounded-xl shadow-lg flex flex-col items-center justify-center`}>
                  <span className="text-white/80 text-sm mb-2">{stat.label}</span>
                  <AnimatedNumber value={stat.value} className="text-3xl font-extrabold text-white tracking-tight" />
                </Card>
              ))}
            </div>
            {/* Animated Line Chart */}
            <Card className="bg-gray-900/50 border-gray-800 rounded-xl mb-8">
              <CardContent className="p-6">
                <div className="h-64 mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyStats}>
                      <XAxis 
                        dataKey="month" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                      />
                      <YAxis 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="listeners" 
                        stroke="url(#gradient)" 
                        strokeWidth={3}
                        dot={false}
                        isAnimationActive={true}
                        activeDot={{ r: 6, fill: '#7c3aed' }}
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#7c3aed" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                    </LineChart>
                  </ResponsiveContainer>
                    </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-400">Arrange for</span>
                  <div className="flex space-x-2">
                    {["Total", "Region"].map((period) => (
                        <Button
                        key={period}
                        variant={period === "Total" ? "default" : "outline"}
                          size="sm"
                        className={
                          period === "Total"
                            ? "bg-purple-600 text-white"
                            : "bg-transparent border-white/20 text-white hover:bg-white/10"
                        }
                        // onClick={() => setSelectedPeriod(period)}
                      >
                        {period}
                        </Button>
                    ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
            {/* Top Countries Bar Chart */}
            <Card className="bg-gray-900/50 border-gray-800 rounded-xl mb-8">
                <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-purple-400">
                  <Globe className="w-5 h-5" />
                  <span>Top Countries</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={topCountries} layout="vertical" barCategoryGap={16}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="country" type="category" tick={{ fill: '#9ca3af', fontSize: 14 }} width={100} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }} />
                    <Bar dataKey="percent" fill="url(#barGradient)" radius={[8, 8, 8, 8]} isAnimationActive={true} />
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
                </CardContent>
              </Card>
            {/* Demographic Data */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <Card className="bg-gray-900/50 border-gray-800 hover:bg-gray-800/50 transition-colors">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-purple-400">
                    <User className="w-5 h-5" />
                    <span>Women</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-gray-400">Age:</span> 20-30 Years</p>
                    <p><span className="text-gray-400">Location:</span> USA, Mexico.</p>
                    <p><span className="text-gray-400">Device:</span></p>
                    <p>50% Laptop - 50% Phone</p>
                    <Button variant="link" className="text-purple-400 p-0 h-auto">
                      Read more
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gray-900/50 border-gray-800 hover:bg-gray-800/50 transition-colors">
              <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-purple-400">
                    <Users className="w-5 h-5" />
                    <span>Men</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-gray-400">Age:</span> 20-30 Years</p>
                    <p><span className="text-gray-400">Location:</span> USA, Mexico.</p>
                    <p><span className="text-gray-400">Device:</span></p>
                    <p>50% Laptop - 50% Phone</p>
                    <Button variant="link" className="text-purple-400 p-0 h-auto">
                      Read more
                    </Button>
                </div>
              </CardContent>
            </Card>
              <Card className="bg-gray-900/50 border-gray-800 hover:bg-gray-800/50 transition-colors">
              <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-purple-400">
                    <Globe className="w-5 h-5" />
                    <span>Region</span>
                  </CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-gray-400">America:</span> 50%</p>
                    <p><span className="text-gray-400">Asia:</span> 35%</p>
                    <p><span className="text-gray-400">Europa:</span> 15%</p>
                    <p><span className="text-gray-400">Other:</span> 0.15%</p>
                    <Button variant="link" className="text-purple-400 p-0 h-auto">
                      Read more
                    </Button>
                    </div>
                </CardContent>
              </Card>
                    </div>
          </section>
        )}
        {activeTab === "profile" && (
          <section className="mb-12">
            {/* Hero banner removed as requested */}
            <div className="max-w-3xl mx-auto bg-black/60 border border-white/10 shadow-2xl rounded-2xl p-8 pt-16 flex flex-col md:flex-row gap-8 items-start backdrop-blur-xl relative z-10">
              {/* Avatar and Info */}
              <div className="flex flex-col items-center gap-4 w-full md:w-1/3">
                <div className="relative w-36 h-36 rounded-full overflow-hidden border-4 border-white/20 shadow-2xl bg-gradient-to-br from-[#232323] via-[#181818] to-[#2d1a3a] -mt-24">
                  {artist.profile_picture ? (
                    <img src={artist.profile_picture} alt={artist.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl text-white/30 bg-black/40">{artist.name[0]}</div>
                  )}
                  {/* Edit Avatar Overlay */}
                  <button className="absolute bottom-2 right-2 bg-white/80 text-black rounded-full p-2 shadow hover:bg-white/90 border border-white/30 transition" title="Edit Profile Picture">
                    <Edit className="w-5 h-5" />
                  </button>
                  {artist.verified && (
                    <div className="absolute bottom-2 left-2 bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-full border-4 border-black shadow-xl">
                      <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  )}
                  </div>
                <div className="text-center mt-2">
                  <div className="text-2xl font-bold text-white flex items-center justify-center gap-2">{artist.name} {artist.verified && <CheckCircle className="w-5 h-5 text-blue-400" />}</div>
                  <div className="text-sm text-white/60 mb-2">{artist.verified ? 'Verified Artist' : 'Unverified'}</div>
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {artist.genre && <span className="bg-purple-700/40 text-purple-200 px-3 py-1 rounded-full text-xs font-semibold">{artist.genre}</span>}
                    {artist.location && <span className="bg-indigo-700/40 text-indigo-200 px-3 py-1 rounded-full text-xs font-semibold">{artist.location}</span>}
                    <span className="bg-blue-700/40 text-blue-200 px-3 py-1 rounded-full text-xs font-semibold">{artist.followers_count?.toLocaleString()} Followers</span>
                  </div>
                  {/* Social Media Icons (mock) */}
                  <div className="flex gap-3 justify-center mt-4">
                    <a href="#" className="p-2 bg-gradient-to-br from-pink-500 to-yellow-500 rounded-full hover:scale-110 transition" title="Instagram"><Instagram className="w-5 h-5 text-white" /></a>
                    <a href="#" className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full hover:scale-110 transition" title="Twitter"><Twitter className="w-5 h-5 text-white" /></a>
                    <a href="#" className="p-2 bg-gradient-to-br from-blue-700 to-blue-900 rounded-full hover:scale-110 transition" title="Facebook"><Facebook className="w-5 h-5 text-white" /></a>
                      </div>
                      </div>
                {/* Animated Stats */}
                <div className="flex flex-col gap-2 mt-6 w-full">
                  <div className="flex items-center justify-between bg-white/10 rounded-lg px-4 py-2">
                    <span className="text-white/80 text-xs">Monthly Listeners</span>
                    <span className="text-lg font-bold text-white"><AnimatedNumber value={artist.monthlyListeners || 0} /></span>
                      </div>
                  <div className="flex items-center justify-between bg-white/10 rounded-lg px-4 py-2">
                    <span className="text-white/80 text-xs">Total Streams</span>
                    <span className="text-lg font-bold text-white"><AnimatedNumber value={stats?.total_plays || 0} /></span>
                      </div>
                  <div className="flex items-center justify-between bg-white/10 rounded-lg px-4 py-2">
                    <span className="text-white/80 text-xs">Followers</span>
                    <span className="text-lg font-bold text-white"><AnimatedNumber value={artist.followers_count || 0} /></span>
                    </div>
                  </div>
      </div>
              {/* Bio and Edit Form */}
              <div className="flex-1 w-full space-y-8">
                {/* Modern Edit Form */}
                <form className="space-y-6" onSubmit={handleProfileSubmit} autoComplete="off">
                  <div className="relative">
                    <Label htmlFor="name" className="text-white/80 flex items-center gap-2"><User className="w-4 h-4" /> Artist Name</Label>
                    <Input id="name" name="name" defaultValue={artist.name} className="bg-black/60 border border-white/20 text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition placeholder:italic" placeholder="Artist Name" />
              </div>
                  <div className="relative">
                    <Label htmlFor="bio" className="text-white/80 flex items-center gap-2"><Edit3 className="w-4 h-4" /> Bio</Label>
                    <textarea id="bio" name="bio" defaultValue={artist.bio || ''} rows={4} className="w-full bg-black/60 border border-white/20 text-white rounded-xl p-3 resize-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition placeholder:italic" placeholder="Tell your fans about yourself..." />
              </div>
                  <div className="flex gap-4">
                    <div className="flex-1 relative">
                      <Label htmlFor="genre" className="text-white/80 flex items-center gap-2"><Music className="w-4 h-4" /> Genre</Label>
                      <Input id="genre" name="genre" defaultValue={artist.genre || ""} className="bg-black/60 border border-white/20 text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition placeholder:italic" placeholder="Genre" />
              </div>
                    <div className="flex-1 relative">
                      <Label htmlFor="location" className="text-white/80 flex items-center gap-2"><Globe className="w-4 h-4" /> Location</Label>
                      <Input id="location" name="location" defaultValue={artist.location || ""} className="bg-black/60 border border-white/20 text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition placeholder:italic" placeholder="Location" />
              </div>
              </div>
                  <div className="flex items-center gap-4 mt-2">
                    <Button type="submit" className="bg-white text-black rounded-full px-8 py-3 font-bold shadow-lg hover:bg-black hover:text-white border border-white/20 transition">Save Changes</Button>
                    {profileSaveStatus && <span className={`text-sm ${profileSaveStatus === 'Saved!' ? 'text-green-400' : 'text-red-400'}`}>{profileSaveStatus}</span>}
              </div>
                </form>
                {/* Profile Link & Actions */}
                <div className="mt-6 flex flex-col gap-2">
                  <input ref={profileLinkRef} value={`https://yourmusicapp.com/artist/${artist.id}`} readOnly className="w-full text-xs bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-white/60" />
                  <div className="flex gap-2 mt-2">
                    <Button type="button" className="flex-1 bg-gray-200 text-black rounded-md px-4 py-2 font-bold hover:bg-black hover:text-white border border-white/20 transition" onClick={handleCopyProfileLink}>Copy Profile Link</Button>
                    <Button type="button" className="flex-1 bg-gray-200 text-black rounded-md px-4 py-2 font-bold hover:bg-black hover:text-white border border-white/20 transition">View Public Profile</Button>
              </div>
              </div>
              </div>
              </div>
          </section>
        )}
        {activeTab === "concerts" && (
          <section className="mb-12">
            {/* ...concerts content as before... */}
          </section>
        )}
        {activeTab === "merch" && (
          <section className="mb-12">
            {/* ...merchandise content as before... */}
          </section>
        )}
      </main>
      {/* Album Modals */}
      {/* View Tracks Modal */}
      <ModernModal
        open={showViewTracksModal.open}
        onClose={() => setShowViewTracksModal({ open: false, albumId: null })}
        title="Album Tracks"
      >
        <div className="space-y-4">
          {showViewTracksModal.albumId && (
            <>
              <div className="text-gray-300 mb-4">
                Tracks in album: {albums.find(a => a.id === showViewTracksModal.albumId)?.title}
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {tracks
                  .filter(track => {
                    const albumId = typeof track.album === 'object' && track.album !== null && 'id' in track.album 
                      ? track.album.id 
                      : track.album;
                    return albumId === showViewTracksModal.albumId;
                  })
                  .map(track => (
                    <div key={track.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Music className="w-5 h-5 text-[#1db954]" />
                        <div>
                          <div className="text-white font-medium">{track.title}</div>
                          <div className="text-gray-400 text-sm">{track.play_count || 0} plays</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-1 rounded bg-[#1db954]/10 text-[#1db954] hover:bg-[#1db954]/20">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-1 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                {tracks.filter(track => {
                  const albumId = typeof track.album === 'object' && track.album !== null && 'id' in track.album 
                    ? track.album.id 
                    : track.album;
                  return albumId === showViewTracksModal.albumId;
                }).length === 0 && (
                  <div className="text-gray-400 text-center py-8">No tracks in this album yet.</div>
                )}
              </div>
            </>
          )}
        </div>
      </ModernModal>

      {/* Add Track Modal */}
      <ModernModal
        open={showAddTrackModal.open}
        onClose={() => setShowAddTrackModal({ open: false, albumId: null })}
        title="Add Track to Album"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setModalLoading(true);
            setModalError(null);
            try {
              const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
              const formData = new FormData();
              formData.append('title', trackForm.title);
              if (trackForm.file) formData.append('audio_file', trackForm.file);
              formData.append('album', showAddTrackModal.albumId?.toString() || '');
              formData.append('artist_id', artist?.id?.toString() || '');
              formData.append('is_public', 'true');
              
              const res = await authFetch('http://localhost:8000/api/songs/', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
              });
              if (!res.ok) throw new Error('Failed to add track');
              setShowAddTrackModal({ open: false, albumId: null });
              setTrackForm({ title: '', file: null });
              fetchAll();
            } catch {
              setModalError('Failed to add track');
            } finally {
              setModalLoading(false);
            }
          }}
          className="space-y-4"
          encType="multipart/form-data"
        >
          <div>
            <label className="block text-gray-300 mb-1">Track Title</label>
            <input
              value={trackForm.title}
              onChange={(e) => setTrackForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Audio File</label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setTrackForm(f => ({ ...f, file: e.target.files?.[0] || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
              required
            />
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setShowAddTrackModal({ open: false, albumId: null })} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#1db954] text-white font-bold hover:bg-[#34e27a] transition-all" disabled={modalLoading}>{modalLoading ? 'Adding...' : 'Add Track'}</button>
          </div>
        </form>
      </ModernModal>

      {/* Edit Album Modal */}
      <ModernModal
        open={showEditAlbumModal.open}
        onClose={() => setShowEditAlbumModal({ open: false, album: null })}
        title="Edit Album"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setModalLoading(true);
            setModalError(null);
            try {
              if (!showEditAlbumModal.album) throw new Error('No album selected');
              const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
              const formData = new FormData();
              formData.append('title', editAlbumForm?.title || '');
              if (editAlbumForm?.release_date) formData.append('release_date', editAlbumForm.release_date);
              if (editAlbumForm?.genre && typeof editAlbumForm.genre !== 'object') formData.append('genre_id', editAlbumForm.genre);
              if (editAlbumForm?.cover_image && typeof editAlbumForm.cover_image !== 'string') formData.append('cover_image', editAlbumForm.cover_image);
              formData.append('artist_id', artist?.id?.toString() || '');
              
              const res = await authFetch(`http://localhost:8000/api/albums/${showEditAlbumModal.album.id}/`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
              });
              if (!res.ok) throw new Error('Failed to update album');
              setShowEditAlbumModal({ open: false, album: null });
              fetchAll();
            } catch {
              setModalError('Failed to update album');
            } finally {
              setModalLoading(false);
            }
          }}
          className="space-y-4"
          encType="multipart/form-data"
        >
          <div>
            <label className="block text-gray-300 mb-1">Album Title</label>
            <input
              value={editAlbumForm?.title || ''}
              onChange={(e) => setEditAlbumForm(f => f ? { ...f, title: e.target.value } : f)}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Release Date</label>
            <input
              type="date"
              value={editAlbumForm?.release_date || ''}
              onChange={(e) => setEditAlbumForm(f => f ? { ...f, release_date: e.target.value } : f)}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Genre</label>
            <select
              value={typeof editAlbumForm?.genre === 'object' && 'id' in editAlbumForm.genre ? editAlbumForm.genre.id : (editAlbumForm?.genre || '')}
              onChange={(e) => setEditAlbumForm(f => f ? { ...f, genre: e.target.value } : f)}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            >
              <option value="">Select Genre</option>
              {genres.map(genre => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Cover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setEditAlbumForm(f => f ? { ...f, cover_image: e.target.files?.[0] || null } : f)}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            />
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setShowEditAlbumModal({ open: false, album: null })} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#a259ff] text-white font-bold hover:bg-[#b47aff] transition-all" disabled={modalLoading}>{modalLoading ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </ModernModal>

      {/* Delete Album Modal */}
      <ModernModal
        open={showDeleteAlbumModal.open}
        onClose={() => setShowDeleteAlbumModal({ open: false, album: null })}
        title="Delete Album"
      >
        <div className="space-y-4">
          <div className="text-gray-200">
            Are you sure you want to delete <span className="font-bold text-red-400">{showDeleteAlbumModal.album?.title}</span>?
          </div>
          <div className="text-gray-400 text-sm">
            This action cannot be undone. All tracks in this album will also be deleted.
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button 
              onClick={() => setShowDeleteAlbumModal({ open: false, album: null })} 
              className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={async () => {
                setModalLoading(true);
                try {
                  if (!showDeleteAlbumModal.album) throw new Error('No album selected');
                  const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
                  const res = await authFetch(`http://localhost:8000/api/albums/${showDeleteAlbumModal.album.id}/`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  if (!res.ok) throw new Error('Failed to delete album');
                  setShowDeleteAlbumModal({ open: false, album: null });
                  fetchAll();
                } catch {
                  setModalError('Failed to delete album');
                } finally {
                  setModalLoading(false);
                }
              }} 
              className="px-5 py-2 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all" 
              disabled={modalLoading}
            >
              {modalLoading ? 'Deleting...' : 'Delete'}
            </button>
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
        </div>
      </ModernModal>

      {/* Edit Song Modal */}
      <ModernModal
        open={showEditSongModal.open}
        onClose={() => setShowEditSongModal({ open: false, song: null })}
        title="Edit Song"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setModalLoading(true);
            setModalError(null);
            try {
              if (!showEditSongModal.song) throw new Error('No song selected');
              const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
              const formData = new FormData();
              formData.append('title', songForm.title);
              if (songForm.file) formData.append('audio_file', songForm.file);
              if (songForm.coverImage) formData.append('cover_image', songForm.coverImage);
              if (songForm.genreId) formData.append('genre_id', songForm.genreId.toString());
              formData.append('is_public', songForm.isPublic ? 'true' : 'false');
              formData.append('is_explicit', songForm.isExplicit ? 'true' : 'false');
              
              const res = await authFetch(`http://localhost:8000/api/songs/${showEditSongModal.song.id}/`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
              });
              if (!res.ok) throw new Error('Failed to update song');
              setShowEditSongModal({ open: false, song: null });
              setSongForm({
                title: '',
                file: null,
                albumId: '',
                coverImage: null,
                genreId: '',
                lyrics: '',
                streamingQuality: 'medium',
                isExplicit: false,
                trackNumber: 1,
                isPublic: true,
              });
              fetchAll();
            } catch {
              setModalError('Failed to update song');
            } finally {
              setModalLoading(false);
            }
          }}
          className="space-y-4"
          encType="multipart/form-data"
        >
          <div>
            <label className="block text-gray-300 mb-1">Song Title</label>
            <input
              value={songForm.title}
              onChange={(e) => setSongForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Audio File (optional)</label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setSongForm(f => ({ ...f, file: e.target.files?.[0] || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Cover Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSongForm(f => ({ ...f, coverImage: e.target.files?.[0] || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Genre</label>
            <select
              value={songForm.genreId || ''}
              onChange={(e) => setSongForm(f => ({ ...f, genreId: e.target.value || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            >
              <option value="">Select Genre</option>
              {genres.map(genre => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={songForm.isPublic}
                onChange={(e) => setSongForm(f => ({ ...f, isPublic: e.target.checked }))}
                className="rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-gray-300">Public</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={songForm.isExplicit}
                onChange={(e) => setSongForm(f => ({ ...f, isExplicit: e.target.checked }))}
                className="rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-gray-300">Explicit</span>
            </label>
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setShowEditSongModal({ open: false, song: null })} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#1db954] text-white font-bold hover:bg-[#34e27a] transition-all" disabled={modalLoading}>{modalLoading ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </ModernModal>

      {/* Delete Song Modal */}
      <ModernModal
        open={showDeleteSongModal.open}
        onClose={() => setShowDeleteSongModal({ open: false, song: null })}
        title="Delete Song"
      >
        <div className="space-y-4">
          <div className="text-gray-200">
            Are you sure you want to delete <span className="font-bold text-red-400">{showDeleteSongModal.song?.title}</span>?
          </div>
          <div className="text-gray-400 text-sm">
            This action cannot be undone.
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button 
              onClick={() => setShowDeleteSongModal({ open: false, song: null })} 
              className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={async () => {
                setModalLoading(true);
                try {
                  if (!showDeleteSongModal.song) throw new Error('No song selected');
                  const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
                  const res = await authFetch(`http://localhost:8000/api/songs/${showDeleteSongModal.song.id}/`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  if (!res.ok) throw new Error('Failed to delete song');
                  setShowDeleteSongModal({ open: false, song: null });
                  fetchAll();
                } catch {
                  setModalError('Failed to delete song');
                } finally {
                  setModalLoading(false);
                }
              }} 
              className="px-5 py-2 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all" 
              disabled={modalLoading}
            >
              {modalLoading ? 'Deleting...' : 'Delete'}
            </button>
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
        </div>
      </ModernModal>

      {/* Assign Album Modal */}
      <ModernModal
        open={showAssignAlbumModal.open}
        onClose={() => setShowAssignAlbumModal({ open: false, song: null })}
        title="Assign Song to Album"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setModalLoading(true);
            setModalError(null);
            try {
              if (!showAssignAlbumModal.song) throw new Error('No song selected');
              const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
              const formData = new FormData();
              formData.append('album', songForm.albumId?.toString() || '');
              
              const res = await authFetch(`http://localhost:8000/api/songs/${showAssignAlbumModal.song.id}/`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
              });
              if (!res.ok) throw new Error('Failed to assign song to album');
              setShowAssignAlbumModal({ open: false, song: null });
              setSongForm({
                title: '',
                file: null,
                albumId: '',
                coverImage: null,
                genreId: '',
                lyrics: '',
                streamingQuality: 'medium',
                isExplicit: false,
                trackNumber: 1,
                isPublic: true,
              });
              fetchAll();
            } catch {
              setModalError('Failed to assign song to album');
            } finally {
              setModalLoading(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-gray-300 mb-1">Select Album</label>
            <select
              value={songForm.albumId || ''}
              onChange={(e) => setSongForm(f => ({ ...f, albumId: e.target.value || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            >
              <option value="">No Album (Single)</option>
              {albums.map(album => (
                <option key={album.id} value={album.id}>{album.title}</option>
              ))}
            </select>
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setShowAssignAlbumModal({ open: false, song: null })} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#a259ff] text-white font-bold hover:bg-[#b47aff] transition-all" disabled={modalLoading}>{modalLoading ? 'Assigning...' : 'Assign to Album'}</button>
          </div>
        </form>
      </ModernModal>

      {/* Add Song Modal */}
      <ModernModal
        open={showAddSongModal}
        onClose={() => setShowAddSongModal(false)}
        title="Add New Song"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setModalLoading(true);
            setModalError(null);
            try {
              const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
              const formData = new FormData();
              formData.append('title', songForm.title);
              if (songForm.file) formData.append('audio_file', songForm.file);
              if (songForm.coverImage) formData.append('cover_image', songForm.coverImage);
              if (songForm.genreId) formData.append('genre_id', songForm.genreId.toString());
              if (songForm.albumId) formData.append('album', songForm.albumId.toString());
              formData.append('is_public', songForm.isPublic ? 'true' : 'false');
              formData.append('is_explicit', songForm.isExplicit ? 'true' : 'false');
              formData.append('artist_id', artist?.id?.toString() || '');
              
              const res = await authFetch('http://localhost:8000/api/songs/', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
              });
              if (!res.ok) throw new Error('Failed to add song');
              setShowAddSongModal(false);
              setSongForm({
                title: '',
                file: null,
                albumId: '',
                coverImage: null,
                genreId: '',
                lyrics: '',
                streamingQuality: 'medium',
                isExplicit: false,
                trackNumber: 1,
                isPublic: true,
              });
              fetchAll();
            } catch {
              setModalError('Failed to add song');
            } finally {
              setModalLoading(false);
            }
          }}
          className="space-y-4"
          encType="multipart/form-data"
        >
          <div>
            <label className="block text-gray-300 mb-1">Song Title</label>
            <input
              value={songForm.title}
              onChange={(e) => setSongForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Audio File</label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setSongForm(f => ({ ...f, file: e.target.files?.[0] || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Cover Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSongForm(f => ({ ...f, coverImage: e.target.files?.[0] || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Genre</label>
            <select
              value={songForm.genreId || ''}
              onChange={(e) => setSongForm(f => ({ ...f, genreId: e.target.value || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            >
              <option value="">Select Genre</option>
              {genres.map(genre => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Album (optional)</label>
            <select
              value={songForm.albumId || ''}
              onChange={(e) => setSongForm(f => ({ ...f, albumId: e.target.value || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            >
              <option value="">No Album (Single)</option>
              {albums.map(album => (
                <option key={album.id} value={album.id}>{album.title}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={songForm.isPublic}
                onChange={(e) => setSongForm(f => ({ ...f, isPublic: e.target.checked }))}
                className="rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-gray-300">Public</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={songForm.isExplicit}
                onChange={(e) => setSongForm(f => ({ ...f, isExplicit: e.target.checked }))}
                className="rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-gray-300">Explicit</span>
            </label>
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setShowAddSongModal(false)} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#1db954] text-white font-bold hover:bg-[#34e27a] transition-all" disabled={modalLoading}>{modalLoading ? 'Adding...' : 'Add Song'}</button>
          </div>
        </form>
      </ModernModal>

      {/* Add Album Modal */}
      <ModernModal
        open={showAddAlbumModal}
        onClose={() => setShowAddAlbumModal(false)}
        title="Add New Album"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setModalLoading(true);
            setModalError(null);
            try {
              const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
              const formData = new FormData();
              formData.append('title', addAlbumForm.title);
              if (addAlbumForm.release_date) formData.append('release_date', addAlbumForm.release_date);
              if (addAlbumForm.genre && typeof addAlbumForm.genre !== 'object') formData.append('genre_id', addAlbumForm.genre);
              if (addAlbumForm.cover_image && typeof addAlbumForm.cover_image !== 'string') formData.append('cover_image', addAlbumForm.cover_image);
              formData.append('artist_id', artist?.id?.toString() || '');
              
              const res = await authFetch('http://localhost:8000/api/albums/', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
              });
              if (!res.ok) throw new Error('Failed to add album');
              setShowAddAlbumModal(false);
              setAddAlbumForm({
                title: '',
                release_date: '',
                genre: '',
                cover_image: null,
              });
              fetchAll();
            } catch {
              setModalError('Failed to add album');
            } finally {
              setModalLoading(false);
            }
          }}
          className="space-y-4"
          encType="multipart/form-data"
        >
          <div>
            <label className="block text-gray-300 mb-1">Album Title</label>
            <input
              value={addAlbumForm.title}
              onChange={(e) => setAddAlbumForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Release Date</label>
            <input
              type="date"
              value={addAlbumForm.release_date || ''}
              onChange={(e) => setAddAlbumForm(f => ({ ...f, release_date: e.target.value }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Genre</label>
            <select
              value={typeof addAlbumForm.genre === 'object' && addAlbumForm.genre && 'id' in addAlbumForm.genre ? addAlbumForm.genre.id.toString() : (addAlbumForm.genre || '')}
              onChange={(e) => setAddAlbumForm(f => ({ ...f, genre: e.target.value }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            >
              <option value="">Select Genre</option>
              {genres.map(genre => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-300 mb-1">Cover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAddAlbumForm(f => ({ ...f, cover_image: e.target.files?.[0] || null }))}
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
            />
          </div>
          {modalError && <div className="text-red-400 text-sm mt-2">{modalError}</div>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setShowAddAlbumModal(false)} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#a259ff] text-white font-bold hover:bg-[#b47aff] transition-all" disabled={modalLoading}>{modalLoading ? 'Adding...' : 'Add Album'}</button>
          </div>
        </form>
      </ModernModal>
    </div>
  );
}