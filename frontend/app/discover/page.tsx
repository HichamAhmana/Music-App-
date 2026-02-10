'use client';
import React, { useEffect, useState } from 'react';
import { Music, Search } from 'lucide-react';

interface Song {
  id: number;
  title: string;
  artist: { id: number; name: string };
  cover_image?: string;
  audio_file?: string;
}

export default function DiscoverPage() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch random songs on load
  useEffect(() => {
    fetchRandomSongs();
  }, []);

  const fetchRandomSongs = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use a random offset for randomness
      const offset = Math.floor(Math.random() * 50);
      const res = await fetch(`http://localhost:8000/api/songs/?limit=12&offset=${offset}`);
      const data = await res.json();
      const results = Array.isArray(data) ? data : data.results || [];
      setSongs(results);
    } catch {
      setError('Failed to load songs.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`http://localhost:8000/api/songs/?search=${encodeURIComponent(search)}&limit=12`);
      const data = await res.json();
      const results = Array.isArray(data) ? data : data.results || [];
      setSongs(results);
    } catch {
      setError('Failed to search songs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#a259ff] to-[#232323] flex flex-col items-center py-20 text-white animate-fadeIn">
      <div className="w-full max-w-2xl mx-auto mb-12">
        <form onSubmit={handleSearch} className="flex items-center bg-black/40 rounded-2xl px-6 py-4 shadow-lg">
          <Search className="w-6 h-6 text-purple-300 mr-4" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search for songs, artists, albums..."
            className="flex-1 bg-transparent outline-none text-lg text-white placeholder-gray-400"
          />
          <button type="submit" className="ml-4 px-6 py-2 rounded-xl bg-gradient-to-r from-[#a259ff] to-blue-500 font-bold text-white hover:from-[#a259ff] hover:to-blue-600 transition">Search</button>
        </form>
      </div>
      <div className="w-full max-w-5xl mx-auto">
        {loading ? (
          <div className="text-center text-lg text-white/80 py-20">Loading songs...</div>
        ) : error ? (
          <div className="text-center text-lg text-red-400 py-20">{error}</div>
        ) : songs.length === 0 ? (
          <div className="text-center text-lg text-white/80 py-20">No songs found. Try a different search or refresh for more random tracks!</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {songs.map(song => (
              <div key={song.id} className="bg-black/30 rounded-2xl shadow-lg p-4 flex flex-col items-center hover:scale-105 transition-transform">
                <div className="w-32 h-32 bg-gradient-to-br from-[#a259ff] to-blue-500 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                  {song.cover_image ? (
                    <img src={song.cover_image} alt={song.title} className="w-full h-full object-cover" />
                  ) : (
                    <Music className="w-12 h-12 text-white/40" />
                  )}
                </div>
                <h3 className="text-lg font-bold text-white mb-1 truncate w-full text-center">{song.title}</h3>
                <p className="text-sm text-purple-200 mb-2 truncate w-full text-center">{song.artist?.name || 'Unknown Artist'}</p>
                {/* Play button removed for professional look */}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 