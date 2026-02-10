"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Music, User, Check } from "lucide-react";

interface Artist {
  id: number;
  name: string;
  profile_picture?: string;
}
interface Genre {
  id: number;
  name: string;
}

export default function OnboardingPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedArtists, setSelectedArtists] = useState<number[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [artistsRes, genresRes] = await Promise.all([
          fetch("http://localhost:8000/api/artists/?ordering=-followers_count&limit=12"),
          fetch("http://localhost:8000/api/genres/?ordering=name"),
        ]);
        const artistsData = await artistsRes.json();
        const genresData = await genresRes.json();
        setArtists(Array.isArray(artistsData.results) ? artistsData.results : artistsData);
        setGenres(Array.isArray(genresData.results) ? genresData.results : genresData);
      } catch (err) {
        setError("Failed to load recommendations. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const toggleArtist = (id: number) => {
    setSelectedArtists((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };
  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const token = localStorage.getItem("authToken") || sessionStorage.getItem("authToken");
      if (!token) throw new Error("Not authenticated");
      const res = await fetch("http://localhost:8000/api/users/me/onboarding/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ artist_ids: selectedArtists, genre_ids: selectedGenres }),
      });
      if (!res.ok) throw new Error("Failed to save your picks. Try again.");
      router.push("/HomePage");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl animate-fadeIn">
        <h1 className="text-4xl font-bold text-white mb-2 text-center">Welcome! 🎧</h1>
        <p className="text-lg text-gray-300 mb-8 text-center">Pick your favorite artists and genres to get personalized recommendations.</p>
        {error && <div className="text-red-400 text-center mb-4">{error}</div>}
        {loading ? (
          <div className="text-white text-center py-12">Loading recommendations...</div>
        ) : (
          <>
            <div>
              <h2 className="text-2xl font-semibold text-white mb-4">Artists</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {artists.map((artist) => (
                  <button
                    key={artist.id}
                    onClick={() => toggleArtist(artist.id)}
                    className={`group flex flex-col items-center p-4 rounded-2xl border-2 transition-all duration-200 shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500/60 ${selectedArtists.includes(artist.id) ? "border-purple-500 bg-purple-700/30" : "border-white/10 bg-black/30 hover:border-purple-400"}`}
                  >
                    <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center mb-2">
                      {artist.profile_picture ? (
                        <img src={artist.profile_picture} alt={artist.name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10 text-white/50" />
                      )}
                    </div>
                    <span className="text-white font-medium text-lg mb-1 group-hover:text-purple-300 transition-colors">{artist.name}</span>
                    {selectedArtists.includes(artist.id) && <Check className="w-5 h-5 text-purple-400 mt-1" />}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white mb-4">Genres</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {genres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => toggleGenre(genre.id)}
                    className={`group flex flex-col items-center p-4 rounded-2xl border-2 transition-all duration-200 shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500/60 ${selectedGenres.includes(genre.id) ? "border-purple-500 bg-purple-700/30" : "border-white/10 bg-black/30 hover:border-purple-400"}`}
                  >
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-2">
                      <Music className="w-7 h-7 text-white/60" />
                    </div>
                    <span className="text-white font-medium text-lg mb-1 group-hover:text-purple-300 transition-colors">{genre.name}</span>
                    {selectedGenres.includes(genre.id) && <Check className="w-5 h-5 text-purple-400 mt-1" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-center">
              <button
                onClick={handleSubmit}
                disabled={submitting || (selectedArtists.length === 0 && selectedGenres.length === 0)}
                className="px-8 py-3 rounded-full font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:scale-105 transition-transform text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Saving..." : "Show me my music!"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
} 