"use client";
// pages/landing.tsx
import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { 
  Music, 
  Search, 
  Play, 
  TrendingUp, 
  Users, 
  Heart,
  ChevronRight,
  Volume2,
  Globe,
  Award,
  User,
  Home,
  ListMusic,
  MoreVertical,
  Zap,
  Mic,
  Radio,
  Star,
} from 'lucide-react';

// Add missing API types for data mapping
interface GenreApi { id: string; name: string; song_count?: number; }
interface SongApi { id: string; title: string; artist?: { name?: string }; cover_image?: string; album?: { cover_image?: string }; genre?: { name?: string }; duration_formatted?: string; play_count?: number; created_at?: string; }
interface ArtistApi { id: string; name: string; profile_picture?: string; followers_count?: number; }
interface PlaylistApi { id: string; title: string; cover_image?: string; song_count?: number; }

// 1. Define a User interface
interface User {
  id: string;
  username: string;
  email?: string;
  // Add other fields as needed
}

interface Genre {
  id: string;
  name: string;
  color: string;
  icon: React.ReactNode;
  songCount: number;
}

interface Release {
  id: string;
  title: string;
  artist: string;
  cover: string;
  genre: string;
  duration: string;
  plays: number;
  isNew: boolean;
}

interface FloatingElement {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  rotation: number;
}

interface Artist {
  id: string;
  name: string;
  profile_picture?: string;
  followers_count: number;
  // Add other fields as needed
}

interface Playlist {
  id: string;
  title: string;
  cover_image?: string;
  song_count: number;
  // Add other fields as needed
}

// Add discriminated union types for search results
interface SongResult { type: 'song'; id: string; title: string; }
interface ArtistResult { type: 'artist'; id: string; name: string; }
interface PlaylistResult { type: 'playlist'; id: string; title: string; }
type SearchResult = SongResult | ArtistResult | PlaylistResult;

const getGenreColor = (genreName: string): string => {
  const colors: { [key: string]: string } = {
    'Electronic': 'from-purple-500 to-pink-500',
    'Hip Hop': 'from-orange-500 to-red-500',
    'Jazz': 'from-blue-500 to-purple-500',
    'Rock': 'from-gray-600 to-gray-800',
    'Pop': 'from-pink-500 to-rose-500',
    'Classical': 'from-amber-500 to-yellow-500',
    'R&B': 'from-purple-600 to-blue-600',
    'Country': 'from-yellow-600 to-orange-600',
    'Reggae': 'from-green-500 to-teal-500',
    'Folk': 'from-brown-500 to-orange-700',
    'Rap': 'from-blue-500 to-green-500',
  };
  return colors[genreName] || 'from-gray-500 to-gray-700';
};

const getGenreIcon = (genreName: string): React.ReactNode => {
  const icons: { [key: string]: React.ReactNode } = {
    'Electronic': <Zap className="w-6 h-6" />,
    'Hip Hop': <Mic className="w-6 h-6" />,
    'Jazz': <Music className="w-6 h-6" />,
    'Rock': <Volume2 className="w-6 h-6" />,
    'Pop': <Radio className="w-6 h-6" />,
    'Classical': <Award className="w-6 h-6" />,
    'R&B': <Heart className="w-6 h-6" />,
    'Country': <Star className="w-6 h-6" />,
    'Reggae': <Globe className="w-6 h-6" />,
    'Folk': <Users className="w-6 h-6" />,
  };
  return icons[genreName] || <Music className="w-6 h-6" />;
};

const isNewRelease = (createdAt: string): boolean => {
  if (!createdAt) return false;
  const releaseDate = new Date(createdAt);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  return releaseDate > thirtyDaysAgo;
};

export default function LandingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [floatingElements, setFloatingElements] = useState<FloatingElement[]>([]);
  // 2. Replace unknown[] with specific types
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [apiGenres, setApiGenres] = useState<Genre[]>([]);
  const [apiSongs, setApiSongs] = useState<Release[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  // 2. Replace unknown[] with specific types
  const [popularArtists, setPopularArtists] = useState<Artist[]>([]);
  const [artistsLoading, setArtistsLoading] = useState(true);
  // 2. Replace unknown[] with specific types
  const [apiPlaylists, setApiPlaylists] = useState<Playlist[]>([]);
  // Use SearchResult[] for searchResults state
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [hasError, setHasError] = useState(false);

  const sectionRefs = {
    home: useRef<HTMLElement>(null),
    discover: useRef<HTMLElement>(null),
    genres: useRef<HTMLElement>(null),
    latestReleases: useRef<HTMLElement>(null),
    popularArtists: useRef<HTMLElement>(null),
    features: useRef<HTMLElement>(null),
  };
  const [activeSection, setActiveSection] = useState('home');

  // Check if user is logged in
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user');
      if (userData) {
        try {
          setCurrentUser(JSON.parse(userData));
        } catch (err) {
          console.error('Error parsing user data:', err);
        }
      }
    }
  }, []);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Initialize floating elements
  useEffect(() => {
    const elements = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 40 + 20,
      speed: Math.random() * 0.5 + 0.2,
      opacity: Math.random() * 0.4 + 0.4,
      rotation: Math.random() * 360,
    }));
    setFloatingElements(elements);
  }, []);

  // Animate floating elements
  useEffect(() => {
    const interval = setInterval(() => {
      setFloatingElements(prev => 
        prev.map(element => ({
          ...element,
          y: element.y < -element.size ? window.innerHeight + element.size : element.y - element.speed,
          rotation: element.rotation + 0.5,
        }))
      );
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Scroll handler to highlight active section
  useEffect(() => {
    const handleScroll = () => {
      const offsets = Object.entries(sectionRefs).map(([key, ref]) => ({
        key,
        offset: ref.current ? ref.current.getBoundingClientRect().top : Infinity,
      }));
      const visible = offsets.filter(o => o.offset < window.innerHeight / 2 && o.offset > -window.innerHeight / 2);
      if (visible.length > 0) {
        setActiveSection(visible[0].key);
      } else {
        // fallback: find the last section above the fold
        const above = offsets.filter(o => o.offset < 100);
        if (above.length > 0) setActiveSection(above[above.length - 1].key);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll to section
  const scrollToSection = (key: keyof typeof sectionRefs) => (e: React.MouseEvent) => {
    e.preventDefault();
    sectionRefs[key].current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Fetch data from API
  useEffect(() => {
    let errorOccurred = false;
    // Fetch genres
    fetch('http://localhost:8000/api/genres/')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch genres');
        return res.json();
      })
      .then((data: {results?: GenreApi[]; genres?: GenreApi[]}) => {
        let genresArray: Genre[] = [];
        if (Array.isArray(data)) {
          genresArray = data.map((genre: GenreApi) => ({
            id: genre.id,
            name: genre.name,
            color: getGenreColor(genre.name),
            icon: getGenreIcon(genre.name),
            songCount: genre.song_count || 0,
          }));
        } else if (Array.isArray(data.results)) {
          genresArray = data.results.map((genre: GenreApi) => ({
            id: genre.id,
            name: genre.name,
            color: getGenreColor(genre.name),
            icon: getGenreIcon(genre.name),
            songCount: genre.song_count || 0,
          }));
        } else if (Array.isArray(data.genres)) {
          genresArray = data.genres.map((genre: GenreApi) => ({
            id: genre.id,
            name: genre.name,
            color: getGenreColor(genre.name),
            icon: getGenreIcon(genre.name),
            songCount: genre.song_count || 0,
          }));
        }
        setApiGenres(genresArray);
      })
      .catch(err => {
        console.error('Error fetching genres:', err);
        errorOccurred = true;
      })
      .finally(() => setArtistsLoading(false));

    // Fetch songs for latest releases
    fetch('http://localhost:8000/api/songs/')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch songs');
        return res.json();
      })
      .then((data: {results?: SongApi[]; songs?: SongApi[]}) => {
        let songsArray: Release[] = [];
        if (Array.isArray(data)) {
          songsArray = data.map((song: SongApi) => ({
            id: song.id,
            title: song.title,
            artist: song.artist?.name || 'Unknown Artist',
            cover: song.cover_image || song.album?.cover_image || '/default-placeholder.png',
            genre: song.genre?.name || 'Unknown',
            duration: song.duration_formatted || '0:00',
            plays: song.play_count || 0,
            isNew: isNewRelease(song.created_at || ''),
          }));
        } else if (Array.isArray(data.results)) {
          songsArray = data.results.map((song: SongApi) => ({
            id: song.id,
            title: song.title,
            artist: song.artist?.name || 'Unknown Artist',
            cover: song.cover_image || song.album?.cover_image || '/default-placeholder.png',
            genre: song.genre?.name || 'Unknown',
            duration: song.duration_formatted || '0:00',
            plays: song.play_count || 0,
            isNew: isNewRelease(song.created_at || ''),
          }));
        } else if (Array.isArray(data.songs)) {
          songsArray = data.songs.map((song: SongApi) => ({
            id: song.id,
            title: song.title,
            artist: song.artist?.name || 'Unknown Artist',
            cover: song.cover_image || song.album?.cover_image || '/default-placeholder.png',
            genre: song.genre?.name || 'Unknown',
            duration: song.duration_formatted || '0:00',
            plays: song.play_count || 0,
            isNew: isNewRelease(song.created_at || ''),
          }));
        }
        setApiSongs(songsArray.slice(0, 6)); // Get latest 6 songs
      })
      .catch(err => {
        console.error('Error fetching songs:', err);
        errorOccurred = true;
      })
      .finally(() => setArtistsLoading(false));

    // Fetch popular artists
    fetch('http://localhost:8000/api/artists/?verified=true&ordering=-followers_count&page_size=10')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch artists');
        return res.json();
      })
      .then((data: {results?: ArtistApi[]; artists?: ArtistApi[]}) => {
        let artistsArray: Artist[] = [];
        if (Array.isArray(data)) {
          artistsArray = data.map((artist: ArtistApi) => ({
            id: artist.id,
            name: artist.name,
            profile_picture: artist.profile_picture,
            followers_count: artist.followers_count || 0,
          }));
        } else if (Array.isArray(data.results)) {
          artistsArray = data.results.map((artist: ArtistApi) => ({
            id: artist.id,
            name: artist.name,
            profile_picture: artist.profile_picture,
            followers_count: artist.followers_count || 0,
          }));
        } else if (Array.isArray(data.artists)) {
          artistsArray = data.artists.map((artist: ArtistApi) => ({
            id: artist.id,
            name: artist.name,
            profile_picture: artist.profile_picture,
            followers_count: artist.followers_count || 0,
          }));
        }
        setPopularArtists(artistsArray);
      })
      .catch(err => {
        console.error('Error fetching artists:', err);
        errorOccurred = true;
      })
      .finally(() => setArtistsLoading(false));

    // Fetch playlists for search
    fetch('http://localhost:8000/api/playlists/?page_size=20')
      .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch playlists'))
      .then((data: {results?: PlaylistApi[]; playlists?: PlaylistApi[]}) => {
        let playlistsArray: Playlist[] = [];
        if (Array.isArray(data)) {
          playlistsArray = data.map((playlist: PlaylistApi) => ({
            id: playlist.id,
            title: playlist.title,
            cover_image: playlist.cover_image,
            song_count: playlist.song_count || 0,
          }));
        } else if (Array.isArray(data.results)) {
          playlistsArray = data.results.map((playlist: PlaylistApi) => ({
            id: playlist.id,
            title: playlist.title,
            cover_image: playlist.cover_image,
            song_count: playlist.song_count || 0,
          }));
        } else if (Array.isArray(data.playlists)) {
          playlistsArray = data.playlists.map((playlist: PlaylistApi) => ({
            id: playlist.id,
            title: playlist.title,
            cover_image: playlist.cover_image,
            song_count: playlist.song_count || 0,
          }));
        }
        setApiPlaylists(playlistsArray);
      })
      .catch(err => {
        console.error('Error fetching playlists:', err);
        errorOccurred = true;
      });
    // After all fetches, set hasError if any failed
    setTimeout(() => {
      if (errorOccurred) setHasError(true);
    }, 1000);
  }, []);

  // Search logic
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }
    const term = searchTerm.toLowerCase();
    const songResults = apiSongs.filter(song => song.title?.toLowerCase().includes(term));
    const artistResults = popularArtists.filter(artist => artist.name?.toLowerCase().includes(term));
    const playlistResults = apiPlaylists.filter(playlist => playlist.title?.toLowerCase().includes(term));
    setSearchResults([
      ...songResults.map(s => ({ type: 'song' as const, id: s.id, title: s.title })),
      ...artistResults.map(a => ({ type: 'artist' as const, id: a.id, name: a.name })),
      ...playlistResults.map(p => ({ type: 'playlist' as const, id: p.id, title: p.title })),
    ]);
    setShowSearchDropdown(true);
  }, [searchTerm, apiSongs, popularArtists, apiPlaylists]);

  // Static genres with fallback to API data
  console.log('apiGenres:', apiGenres);
  const genres: Genre[] = apiGenres.length > 0 ? apiGenres : [
    { id: '1', name: 'Electronic', color: 'from-purple-500 to-pink-500', icon: <Zap className="w-6 h-6" />, songCount: 1247 },
    { id: '2', name: 'Hip Hop', color: 'from-orange-500 to-red-500', icon: <Mic className="w-6 h-6" />, songCount: 892 },
    { id: '3', name: 'Jazz', color: 'from-blue-500 to-indigo-500', icon: <Music className="w-6 h-6" />, songCount: 634 },
    { id: '4', name: 'Rock', color: 'from-gray-600 to-gray-800', icon: <Volume2 className="w-6 h-6" />, songCount: 1156 },
    { id: '5', name: 'Pop', color: 'from-pink-500 to-rose-500', icon: <Radio className="w-6 h-6" />, songCount: 2341 },
    { id: '6', name: 'Classical', color: 'from-amber-500 to-yellow-500', icon: <Award className="w-6 h-6" />, songCount: 456 },
  ];

  // Static releases with fallback to API data
  const latestReleases: Release[] = apiSongs.length > 0 ? apiSongs : [
    { id: '1', title: 'Midnight Dreams', artist: 'Luna Echo', cover: '/default-placeholder.png', genre: 'Electronic', duration: '3:24', plays: 12847, isNew: true },
    { id: '2', title: 'Urban Pulse', artist: 'Street Vibe', cover: '/default-placeholder.png', genre: 'Hip Hop', duration: '2:56', plays: 8934, isNew: true },
    { id: '3', title: 'Ocean Waves', artist: 'Serene Sounds', cover: '/default-placeholder.png', genre: 'Ambient', duration: '4:12', plays: 15672, isNew: false },
    { id: '4', title: 'Electric Storm', artist: 'Voltage', cover: '/default-placeholder.png', genre: 'Rock', duration: '3:45', plays: 21456, isNew: true },
    { id: '5', title: 'Sunset Boulevard', artist: 'City Lights', cover: '/default-placeholder.png', genre: 'Pop', duration: '3:18', plays: 18923, isNew: false },
    { id: '6', title: 'Digital Horizon', artist: 'Cyber Wave', cover: '/default-placeholder.png', genre: 'Electronic', duration: '4:01', plays: 9876, isNew: true },
  ];

  const stats = [
    { label: 'Active Users', value: '2.5M+', icon: <Users className="w-6 h-6" /> },
    { label: 'Songs', value: '50M+', icon: <Music className="w-6 h-6" /> },
    { label: 'Artists', value: '100K+', icon: <Mic className="w-6 h-6" /> },
    { label: 'Countries', value: '180+', icon: <Globe className="w-6 h-6" /> },
  ];

  // Handler for protected actions
  const requireAuth = (e: React.MouseEvent) => {
    if (!currentUser) {
      e.preventDefault();
      setShowAuthModal(true);
    }
  };

  if (hasError) {
    return <div className="flex items-center justify-center min-h-screen text-red-500 text-2xl">Failed to load data. Please check your connection or try again later.</div>;
  }
  if (artistsLoading) {
    return <div className="flex items-center justify-center min-h-screen text-white text-2xl">Loading...</div>;
  }

  return (
    <>
      <Head>
        <title>MusicFlow - Discover Amazing Music</title>
        <meta name="description" content="Discover, upload, and share amazing music with the world" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-black relative overflow-hidden flex flex-row">
        {/* Sidebar */}
        <aside className="fixed top-0 left-0 h-screen w-60 bg-gradient-to-b from-black/95 via-gray-900/90 to-black/95 border-r border-white/10 flex flex-col justify-between z-40 shadow-2xl backdrop-blur-md">
          <div>
            {/* Logo */}
            <div className="flex items-center space-x-3 px-6 py-8">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl">
                <Music className="w-8 h-8 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">MusicFlow</span>
            </div>
            {/* Navigation */}
            <nav className="flex flex-col gap-2 px-4 mt-4 ">
              <a href="#home" onClick={scrollToSection('home')} className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeSection === 'home' ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/10'}`}>
                <Home className="w-5 h-5" /> Home
              </a>
              <Link href="/discover" className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeSection === 'discover' ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/10'}`}> <Search className="w-5 h-5" /> Discover </Link>
              <a href="#genres" onClick={scrollToSection('genres')} className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeSection === 'genres' ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/10'}`}>
                <Radio className="w-5 h-5" /> Genres
              </a>
              <a href="#latest-releases" onClick={scrollToSection('latestReleases')} className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeSection === 'latestReleases' ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/10'}`}>
                <ListMusic className="w-5 h-5" /> Latest Releases
              </a>
              <a href="#popular-artists" onClick={scrollToSection('popularArtists')} className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeSection === 'popularArtists' ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/10'}`}>
                <Mic className="w-5 h-5" /> Popular Artists
              </a>
              <Link href="/about" className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${activeSection === 'about' ? 'bg-white/10 text-white' : 'text-white/90 hover:bg-white/10'}`}> <Star className="w-5 h-5" /> About </Link>
            </nav>
          </div>
          {/* User/Profile */}
          <div className="px-6 py-8 border-t border-white/10 flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-full">
              <User className="w-6 h-6 text-white" />
            </div>
            <span className="text-white/80 font-medium">Your Profile</span>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-grow ml-60 transition-all duration-300">
          {/* Navigation - Fixed with higher z-index */}
          <nav className={`fixed top-0 left-60 right-0 z-50 transition-all duration-300 ${
            isScrolled ? 'bg-black/90 backdrop-blur-md border-b border-white/5' : 'bg-transparent'
          }`}>
            <div className="w-full px-6 py-4 flex items-center justify-between">
              {/* Empty left space for sidebar */}
              <div className="flex-1"></div>
              
              {/* Navigation Links */}
              <div className="hidden md:flex items-center space-x-8 mr-10">
                <Link href="/discover" className="text-gray-300 hover:text-white transition-colors">Discover</Link>
                <Link href="#genres" className="text-gray-300 hover:text-white transition-colors">Genres</Link>
                <Link href="#artists" className="text-gray-300 hover:text-white transition-colors">Artists</Link>
                <Link href="/about" className="text-gray-300 hover:text-white transition-colors">About</Link>
              </div>
              
              {/* Login/Sign Up Buttons */}
              <div className="flex items-center space-x-4">
                <Link href="/login" className="px-5 py-2 rounded-full border border-white/20 text-white font-semibold hover:bg-white/10 transition-all">
                  Login
                </Link>
                <Link href="/signup" className="px-5 py-2 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold shadow-lg hover:from-purple-600 hover:to-blue-600 transition-all">
                  Sign Up
                </Link>
              </div>
            </div>
          </nav>

          {/* Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
            {/* Floating Music Elements */}
            {floatingElements.map((element) => (
              <div
                key={element.id}
                className="absolute pointer-events-none"
                style={{
                  left: element.x,
                  top: element.y,
                  opacity: element.opacity,
                  transform: `rotate(${element.rotation}deg)`,
                  filter: 'drop-shadow(0 0 16px #7f5fff88) drop-shadow(0 0 32px #a78bfa66)',
                  zIndex: 1,
                }}
              >
                <div 
                  className="bg-gradient-to-r from-blue-400/60 to-purple-500/80 rounded-full backdrop-blur-md border border-white/10 flex items-center justify-center"
                  style={{
                    width: element.size,
                    height: element.size,
                    boxShadow: '0 0 32px 8px #a78bfa44',
                  }}
                >
                  <Music className="w-1/2 h-1/2 text-white/30" />
                </div>
              </div>
            ))}

            {/* Grid Pattern Overlay */}
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(59, 130, 246, 0.05) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(59, 130, 246, 0.05) 1px, transparent 1px)
                `,
                backgroundSize: '50px 50px',
                animation: 'float 20s ease-in-out infinite',
              }}
            />
          </div>

          {/* Hero Section */}
          <section id="home" ref={sectionRefs.home} className="relative pt-32 pb-20 px-6">
            <div className="container mx-auto text-center">
              <div className="max-w-4xl mx-auto">
                <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 leading-tight">
                  Discover
                  <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent"> Amazing </span>
                  Music
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
                  Stream, upload, and share your favorite tracks with millions of music lovers worldwide
                </p>

                {/* Search Bar */}
                <div className="max-w-2xl mx-auto mb-12 relative">
                  <div className="relative group">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6 group-focus-within:text-blue-400 transition-colors" />
                    <input
                      type="text"
                      placeholder="Search for songs, artists, or albums..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onFocus={() => searchTerm && setShowSearchDropdown(true)}
                      onBlur={() => setTimeout(() => setShowSearchDropdown(false), 150)}
                      className="w-full pl-12 pr-6 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-lg"
                    />
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                      <button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-2 rounded-lg transition-all transform hover:scale-105">
                        <Search className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  {showSearchDropdown && searchResults.length > 0 && (
                    <div className="absolute left-0 right-0 mt-2 bg-black/90 border border-white/10 rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto animate-fadeIn">
                      {searchResults.map((result, idx) => (
                        <div
                          key={result.type + '-' + result.id + '-' + idx}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-white/10 cursor-pointer border-b border-white/5 last:border-b-0"
                          onMouseDown={e => { e.preventDefault(); setShowAuthModal(true); setShowSearchDropdown(false); }}
                        >
                          {result.type === 'song' && <Music className="w-5 h-5 text-blue-400" />}
                          {result.type === 'artist' && <Mic className="w-5 h-5 text-purple-400" />}
                          {result.type === 'playlist' && <ListMusic className="w-5 h-5 text-pink-400" />}
                          <span className="text-white font-medium">
                            {result.type === 'song' && result.title}
                            {result.type === 'artist' && result.name}
                            {result.type === 'playlist' && result.title}
                          </span>
                          <span className="ml-auto text-xs text-gray-400 capitalize">{result.type}</span>
                        </div>
                      ))}
                      {searchResults.length === 0 && (
                        <div className="px-4 py-3 text-gray-400">No results found.</div>
                      )}
                    </div>
                  )}
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link 
                    href="/signup" 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all transform hover:scale-105 shadow-2xl"
                  >
                    Start Listening Free
                  </Link>
                  <Link 
                    href="#discover" 
                    className="border border-white/30 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-white/10 transition-all transform hover:scale-105"
                  >
                    Explore Music
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Stats Section */}
          <section className="py-16 px-6 relative">
            <div className="container mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center group">
                    <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-6 border border-white/5 hover:bg-black/50 transition-all transform hover:scale-105">
                      <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full group-hover:scale-110 transition-transform">
                        {stat.icon}
                      </div>
                      <h3 className="text-3xl font-bold text-white mb-2">{stat.value}</h3>
                      <p className="text-gray-400">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Genres Section */}
          <section id="genres" ref={sectionRefs.genres} className="py-20 px-6 relative">
            <div className="container mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  Explore by <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Genre</span>
                </h2>
                <p className="text-xl text-gray-300">Find your perfect sound</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {genres.map((genre) => (
                  <div 
                    key={genre.id} 
                    className="group cursor-pointer"
                    onClick={requireAuth}
                  >
                    <div className={`bg-gradient-to-br ${genre.color} p-6 rounded-2xl hover:scale-105 transition-all duration-300 shadow-2xl`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-white">
                          {genre.icon}
                        </div>
                        <ChevronRight className="w-6 h-6 text-white/70 group-hover:text-white group-hover:translate-x-1 transition-all" />
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">{genre.name}</h3>
                      <p className="text-white/80">{genre.songCount.toLocaleString()} songs</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Latest Releases */}
          <section id="latest-releases" ref={sectionRefs.latestReleases} className="py-20 px-6 relative">
            <div className="container mx-auto">
              <div className="flex flex-col items-center justify-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 text-center w-full">
                  Latest <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Releases</span>
                </h2>
                <p className="text-xl text-gray-300 text-center w-full">Fresh tracks from talented artists</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                {latestReleases.map((release) => (
                  <div 
                    key={release.id} 
                    className="relative group rounded-xl overflow-hidden shadow-xl bg-black/60 hover:scale-105 transition-all cursor-pointer aspect-square backdrop-blur-md border border-white/10"
                    onClick={requireAuth}
                  >
                    {release.cover ? (
                      <img
                        src={release.cover}
                        alt={release.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                        <Music className="w-16 h-16 text-white/50" />
                      </div>
                    )}
                    {/* Play and More Info Icons (Three Dots) */}
                    <div className="absolute inset-0 flex flex-col justify-end">
                      <div className="flex justify-between items-end p-3">
                        <button className="opacity-0 group-hover:opacity-100 transition-all duration-200 bg-black/60 hover:bg-purple-600/80 hover:text-white text-white p-2 rounded-full shadow-lg backdrop-blur-md hover:scale-110">
                          <Play className="w-5 h-5" />
                        </button>
                        <button className="opacity-0 group-hover:opacity-100 transition-all duration-200 bg-black/60 hover:bg-purple-600/80 hover:text-white text-white p-2 rounded-full shadow-lg backdrop-blur-md hover:scale-110">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    {/* Card hover overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Popular Artists Section */}
          <section id="popular-artists" ref={sectionRefs.popularArtists} className="py-20 px-6 relative">
            <div className="container mx-auto">
              <div className="flex flex-col items-center justify-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 text-center w-full">
                  Popular <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Artists</span>
                </h2>
                <p className="text-xl text-gray-300 text-center w-full">Meet the stars lighting up the charts</p>
              </div>
              {artistsLoading ? (
                <div className="text-center text-white py-10">Loading artists...</div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                  {popularArtists.length > 0 ? popularArtists.map((artist) => (
                    <div
                      key={artist.id}
                      className="relative group rounded-xl overflow-hidden shadow-xl bg-black/60 hover:scale-105 transition-all cursor-pointer aspect-square backdrop-blur-md border border-white/10"
                      onClick={() => { if (!currentUser) setShowAuthModal(true); }}
                    >
                      <img
                        src={artist.profile_picture || '/default-placeholder.png'}
                        alt={artist.name}
                        className="w-full h-full object-cover"
                      />
                      {/* Play and More Info Icons (Three Dots) */}
                      <div className="absolute inset-0 flex flex-col justify-end">
                        <div className="flex justify-between items-end p-3">
                          <button className="opacity-0 group-hover:opacity-100 transition-all duration-200 bg-black/60 hover:bg-purple-600/80 hover:text-white text-white p-2 rounded-full shadow-lg backdrop-blur-md hover:scale-110">
                            <Play className="w-5 h-5" />
                          </button>
                          <button className="opacity-0 group-hover:opacity-100 transition-all duration-200 bg-black/60 hover:bg-purple-600/80 hover:text-white text-white p-2 rounded-full shadow-lg backdrop-blur-md hover:scale-110">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      {/* Card hover overlay */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none rounded-xl" />
                      {/* Artist name overlay */}
                      <div className="absolute bottom-0 left-0 right-0 px-4 py-2 bg-gradient-to-t from-black/80 to-transparent text-white text-lg font-semibold text-center pointer-events-none">
                        {artist.name}
                      </div>
                    </div>
                  )) : (
                    <div className="text-center text-gray-400 col-span-full">No popular artists found.</div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Features Section */}
          <section id="features" ref={sectionRefs.features} className="py-20 px-6 relative">
            <div className="container mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  Why Choose <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">MusicFlow</span>
                </h2>
                <p className="text-xl text-gray-300">The ultimate music experience</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-white/5 hover:bg-black/50 transition-all transform hover:scale-105">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 rounded-2xl w-16 h-16 mb-6">
                    <TrendingUp className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">Trending Discovery</h3>
                  <p className="text-gray-300">Discover what&apos;s hot with our AI-powered recommendation system</p>
                </div>

                <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-white/5 hover:bg-black/50 transition-all transform hover:scale-105">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-2xl w-16 h-16 mb-6">
                    <Heart className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">Personalized</h3>
                  <p className="text-gray-300">Create playlists and get recommendations tailored just for you</p>
                </div>

                <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-white/5 hover:bg-black/50 transition-all transform hover:scale-105">
                  <div className="bg-gradient-to-r from-green-500 to-blue-500 p-4 rounded-2xl w-16 h-16 mb-6">
                    <Star className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">High Quality</h3>
                  <p className="text-gray-300">Stream in crystal clear quality with support for lossless audio</p>
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-black/60 backdrop-blur-sm border-t border-white/5 py-12 px-6 relative">
            <div className="container mx-auto">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-3 mb-6">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-xl">
                    <Music className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">MusicFlow</h3>
                </div>
                <p className="text-gray-400 mb-8">Experience music like never before</p>
                <div className="flex justify-center space-x-6 mb-8">
                  <Link href="/about" className="text-gray-400 hover:text-white transition-colors">About</Link>
                  <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy</Link>
                  <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">Terms</Link>
                  <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link>
                </div>
                <p className="text-gray-500 text-sm">© 2024 MusicFlow. All rights reserved.</p>
              </div>
            </div>
          </footer>

          {/* CSS for animations */}
          <style>{`
            @keyframes float {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-20px) rotate(180deg); }
            }
          `}</style>

          {/* Auth Modal */}
          {showAuthModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
              <div className="bg-gradient-to-br from-blue-900 via-purple-900 to-black p-8 rounded-3xl shadow-2xl max-w-md w-full relative animate-fadeIn">
                <button
                  className="absolute top-4 right-4 text-white/70 hover:text-white text-2xl font-bold focus:outline-none"
                  onClick={() => setShowAuthModal(false)}
                  aria-label="Close"
                >
                  ×
                </button>
                <div className="flex flex-col items-center text-center">
                  <Music className="w-12 h-12 text-blue-400 mb-4 animate-bounce" />
                  <h2 className="text-3xl font-bold text-white mb-2">Join MusicFlow</h2>
                  <p className="text-lg text-gray-300 mb-6">Sign up or log in to enjoy full access to songs, genres, and more!</p>
                  <div className="flex flex-col gap-3 w-full">
                    <a
                      href="/login"
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-lg mb-2"
                      onClick={() => setShowAuthModal(false)}
                    >
                      Log In
                    </a>
                    <a
                      href="/signup"
                      className="w-full border border-white/20 text-white py-3 rounded-xl font-semibold text-lg hover:bg-white/10 transition-all transform hover:scale-105"
                      onClick={() => setShowAuthModal(false)}
                    >
                      Sign Up
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
          <style>{`
            .animate-fadeIn {
              animation: fadeIn 0.3s ease;
            }
            @keyframes fadeIn {
              from { opacity: 0; transform: scale(0.95); }
              to { opacity: 1; transform: scale(1); }
            }
          `}</style>

          {/* Banner at Bottom */}
          {showBanner && (
            <div className="fixed bottom-0 left-0 w-full z-50 bg-gradient-to-r from-purple-600 to-blue-500 text-white flex items-center justify-between px-8 py-4 shadow-2xl animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-center gap-2">
                <span className="font-bold text-lg md:text-base">Preview of MusicFlow</span>
                <span className="text-white/90 text-base md:text-sm">Sign up to get unlimited songs and podcasts with occasional ads. No credit card needed.</span>
              </div>
              <div className="flex items-center gap-4">
                <Link href="/signup" className="bg-white text-black font-semibold px-8 py-2 rounded-full text-base shadow hover:bg-gray-100 transition-all">Sign up free</Link>
                <button onClick={() => setShowBanner(false)} className="ml-2 text-white/80 hover:text-white text-2xl font-bold focus:outline-none transition-colors">×</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}