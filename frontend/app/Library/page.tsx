"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authFetch } from '../authFetch';
import { Music, Disc3, List, FolderOpen, LogIn } from 'lucide-react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface Song {
  id: number;
  title: string;
  artist: { id: number; name: string };
  cover_image?: string;
}
interface Album {
  id: number;
  title: string;
  artist: { id: number; name: string };
  cover_image?: string;
}
interface Playlist {
  id: number;
  title: string;
  owner?: { id: number; username: string };
  cover_image?: string;
}

export default function LibraryPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'songs' | 'albums' | 'playlists'>('songs');
  const [songs, setSongs] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    async function fetchLibrary() {
      setLoading(true);
      setError(null);
      
      // Check authentication first
      const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
      if (!token) {
        setError('Please log in to access your library.');
        setIsAuthenticated(false);
        setLoading(false);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
        return;
      }
      
      setIsAuthenticated(true);
      
      try {
        const [songsRes, albumsRes, playlistsRes] = await Promise.all([
          authFetch('http://localhost:8000/api/library/songs/'),
          authFetch('http://localhost:8000/api/library/albums/'),
          authFetch('http://localhost:8000/api/library/playlists/'),
        ]);
        const [songsData, albumsData, playlistsData] = await Promise.all([
          songsRes.json(),
          albumsRes.json(),
          playlistsRes.json(),
        ]);
        setSongs(songsData.results || songsData);
        setAlbums(albumsData.results || albumsData);
        setPlaylists(playlistsData.results || playlistsData);
      } catch (err: any) {
        if (err.message.includes('Session expired') || err.message.includes('401')) {
          setError('Your session has expired. Please log in again.');
          setTimeout(() => {
            router.push('/login');
          }, 2000);
        } else {
        setError('Failed to load library.');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchLibrary();
  }, [router]);

  // Remove handlers
  const handleRemoveSong = async (id: number) => {
    const res = await authFetch(`http://localhost:8000/api/library/songs/${id}/`, { method: 'DELETE' });
    if (res.ok) {
      setSongs(prev => prev.filter(item => item.id !== id));
      toast.success('Song removed from your library.');
    } else {
      toast.error('Failed to remove song.');
    }
  };
  const handleRemoveAlbum = async (id: number) => {
    const res = await authFetch(`http://localhost:8000/api/library/albums/${id}/`, { method: 'DELETE' });
    if (res.ok) {
      setAlbums(prev => prev.filter(item => item.id !== id));
      toast.success('Album removed from your library.');
    } else {
      toast.error('Failed to remove album.');
    }
  };
  const handleRemovePlaylist = async (id: number) => {
    const res = await authFetch(`http://localhost:8000/api/library/playlists/${id}/`, { method: 'DELETE' });
    if (res.ok) {
      setPlaylists(prev => prev.filter(item => item.id !== id));
      toast.success('Playlist removed from your library.');
    } else {
      toast.error('Failed to remove playlist.');
    }
  };

  // Tab config for icons and labels
  const tabs = [
    { key: 'songs', label: 'Songs', icon: <Music className="w-5 h-5 mr-2" /> },
    { key: 'albums', label: 'Albums', icon: <Disc3 className="w-5 h-5 mr-2" /> },
    { key: 'playlists', label: 'Playlists', icon: <List className="w-5 h-5 mr-2" /> },
  ];

  return (
    <div className="relative min-h-screen text-white">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-black/80" />
      </div>
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-12">
        <ToastContainer position="bottom-right" autoClose={2500} hideProgressBar theme="dark" />
        <h1 className="text-4xl font-extrabold mb-10 tracking-tight bg-gradient-to-r from-purple-400 via-blue-400 to-pink-400 bg-clip-text text-transparent drop-shadow-lg">Your Library</h1>
        {/* Tabs */}
        <div className="flex space-x-4 mb-10">
          {tabs.map(tab => (
            <button
              key={tab.key}
              className={`flex items-center px-6 py-2 rounded-full font-semibold transition-all text-lg shadow-sm border
                ${activeTab === tab.key
                  ? 'bg-gradient-to-r from-purple-700 via-blue-800 to-gray-900 text-white border-purple-500 shadow-lg scale-105'
                  : 'bg-black/40 border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white'}
              `}
              onClick={() => setActiveTab(tab.key as any)}
            >
              {tab.icon}{tab.label}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="text-lg text-gray-300 py-16 flex flex-col items-center">
            <span className="animate-spin mb-4"><Music className="w-8 h-8 text-purple-400" /></span>
            Loading your library...
          </div>
        ) : error ? (
          <div className="text-red-400 text-lg py-16 flex flex-col items-center">
            <FolderOpen className="w-10 h-10 mb-2" />
            {error}
            {!isAuthenticated && (
              <button
                onClick={() => router.push('/login')}
                className="mt-4 flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
              >
                <LogIn className="w-5 h-5" />
                <span>Go to Login</span>
              </button>
            )}
          </div>
        ) : (
          <div>
            {activeTab === 'songs' && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center"><Music className="w-6 h-6 mr-2 text-purple-400" />Saved Songs</h2>
                {songs.length === 0 ? (
                  <div className="text-gray-400 flex flex-col items-center py-16">
                    <Music className="w-12 h-12 mb-2 text-purple-700" />
                    <span className="text-lg">No songs in your library yet.</span>
                  </div>
                ) : (
                  <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {songs.map((item: any) => (
                      <li key={item.id} className="bg-white/5 backdrop-blur-xl rounded-2xl p-5 flex items-center space-x-5 border border-white/10 shadow-xl hover:shadow-2xl transition-all group">
                        <img src={item.song.cover_image || '/default-placeholder.png'} alt={item.song.title} className="w-20 h-20 rounded-xl object-cover shadow-md group-hover:scale-105 transition-transform" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-white text-lg truncate">{item.song.title}</div>
                          <div className="text-gray-400 text-sm truncate">{item.song.artist?.name}</div>
                        </div>
                        <button onClick={() => handleRemoveSong(item.id)} className="ml-4 px-4 py-2 rounded-full bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold shadow hover:from-red-700 hover:to-pink-700 transition-all">Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {activeTab === 'albums' && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center"><Disc3 className="w-6 h-6 mr-2 text-blue-400" />Saved Albums</h2>
                {albums.length === 0 ? (
                  <div className="text-gray-400 flex flex-col items-center py-16">
                    <Disc3 className="w-12 h-12 mb-2 text-blue-700" />
                    <span className="text-lg">No albums in your library yet.</span>
                  </div>
                ) : (
                  <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {albums.map((item: any) => (
                      <li key={item.id} className="bg-white/5 backdrop-blur-xl rounded-2xl p-5 flex items-center space-x-5 border border-white/10 shadow-xl hover:shadow-2xl transition-all group">
                        <img src={item.album.cover_image || '/default-placeholder.png'} alt={item.album.title} className="w-20 h-20 rounded-xl object-cover shadow-md group-hover:scale-105 transition-transform" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-white text-lg truncate">{item.album.title}</div>
                          <div className="text-gray-400 text-sm truncate">{item.album.artist?.name}</div>
                        </div>
                        <button onClick={() => handleRemoveAlbum(item.id)} className="ml-4 px-4 py-2 rounded-full bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold shadow hover:from-red-700 hover:to-pink-700 transition-all">Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {activeTab === 'playlists' && (
              <div>
                <h2 className="text-2xl font-bold mb-6 flex items-center"><List className="w-6 h-6 mr-2 text-pink-400" />Saved Playlists</h2>
                {playlists.length === 0 ? (
                  <div className="text-gray-400 flex flex-col items-center py-16">
                    <List className="w-12 h-12 mb-2 text-pink-700" />
                    <span className="text-lg">No playlists in your library yet.</span>
                  </div>
                ) : (
                  <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {playlists.map((item: any) => (
                      <li key={item.id} className="bg-white/5 backdrop-blur-xl rounded-2xl p-5 flex items-center space-x-5 border border-white/10 shadow-xl hover:shadow-2xl transition-all group">
                        <img src={item.playlist.cover_image || '/default-placeholder.png'} alt={item.playlist.title} className="w-20 h-20 rounded-xl object-cover shadow-md group-hover:scale-105 transition-transform" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-white text-lg truncate">{item.playlist.title}</div>
                          <div className="text-gray-400 text-sm truncate">{item.playlist.owner?.username}</div>
                        </div>
                        <button onClick={() => handleRemovePlaylist(item.id)} className="ml-4 px-4 py-2 rounded-full bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold shadow hover:from-red-700 hover:to-pink-700 transition-all">Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 