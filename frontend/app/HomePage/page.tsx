'use client';
import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Heart,
  Search,
  Library,
  Plus,
  Check,
  Shuffle,
  TrendingUp,
  User,
  Music,
  Disc3,
  Radio,
  Volume2,
  SkipBack,
  SkipForward,
  Repeat,
  Crown,
  Zap,
  Award,
  Eye,
  Download,
  Share2,
  MoreHorizontal,
  Settings,
  LogOut,
  Home,
  Compass,
  Coffee,
  Sun,
  Moon,
  Flame,
  Wind,
  Mountain,
  Maximize2,
  Trash2,
  List
} from 'lucide-react';
import { authFetch } from '../authFetch';
import { useRouter } from 'next/navigation';
import ReactDOM from 'react-dom';
import { toast } from 'react-toastify';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// --- INTERFACES ---
interface Artist {
  id: number;
  name: string;
  bio?: string;
  profile_picture?: string;
  verified?: boolean;
  followers_count?: number;
  user_id?: number;
}

interface Song {
  id: number;
  title: string;
  artist: Artist;
  album?: Album;
  genre?: { id: number; name: string } | { name: string } | string;
  audio_file?: string;
  cover_image?: string;
  duration?: number;
  duration_formatted?: string;
  file_size?: number;
  file_size_mb?: number;
  streaming_quality?: string;
  lyrics?: string | Array<{ time: number; text: string }>;
  track_number?: number;
  play_count?: number;
  likes_count?: number;
  is_explicit?: boolean;
  is_public?: boolean;
  uploaded_by?: { id: number; username: string; email: string };
  created_at?: string;
  updated_at?: string;
  bpm?: number;
  key?: string;
  waveform?: number[];
  comments?: number;
  tags?: string[];
  // Additional properties used in the UI
  plays?: number;
  trend?: string;
  type?: string;
  year?: number;
  tracks?: number;
}

interface Album {
  id: number;
  title: string;
  artist: Artist;
  cover_image?: string;
  release_date?: string;
  genre?: { id: number; name: string } | { name: string } | string;
  description?: string;
  total_tracks?: number;
  duration?: number;
  duration_formatted?: string;
  songs?: Song[];
  created_at?: string;
  updated_at?: string;
}

interface Playlist {
  id: number;
  title: string;
  description?: string;
  owner?: { id: number; username: string };
  songs?: Song[];
  cover_image?: string;
  visibility?: string;
  total_tracks?: number;
  duration?: number;
  duration_formatted?: string;
  followers_count?: number;
  created_at?: string;
  updated_at?: string;
}

// --- END INTERFACES ---

// --- NORMALIZATION HELPERS ---
function normalizeArtist(artist: Partial<Artist> | null | undefined): Artist {
  if (!artist) return { id: 0, name: "Unknown Artist" };
  return {
    ...artist,
    id: Number(artist.id),
    name: artist.name ?? "Unknown Artist",
    followers_count: artist.followers_count ? Number(artist.followers_count) : 0,
    user_id: artist.user_id ? Number(artist.user_id) : undefined,
  };
}

function normalizeAlbum(album: Partial<Album>): Album {
  return {
    ...album,
    id: Number(album.id),
    artist: normalizeArtist(album.artist),
    total_tracks: album.total_tracks ? Number(album.total_tracks) : 0,
  } as Album;
}

function normalizeSong(song: Partial<Song>): Song {
  return {
    ...song,
    id: Number(song.id),
    artist: normalizeArtist(song.artist),
    album: song.album ? normalizeAlbum(song.album) : undefined,
    play_count: song.play_count ? Number(song.play_count) : 0,
    likes_count: song.likes_count ? Number(song.likes_count) : 0,
  } as Song;
}

function normalizePlaylist(playlist: Partial<Playlist>): Playlist {
  return {
    ...playlist,
    id: Number(playlist.id),
    owner: playlist.owner
      ? { ...playlist.owner, id: Number(playlist.owner.id) }
      : undefined,
    songs: playlist.songs ? playlist.songs.map(normalizeSong) : [],
    followers_count: playlist.followers_count ? Number(playlist.followers_count) : 0,
  } as Playlist;
}
// --- END NORMALIZATION HELPERS ---

// Dropdown Menu Component
interface DropdownMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  item: Song | Album | Artist | Playlist | undefined;
  itemType: string;
  onAction: (action: string, item: Song | Album | Artist | Playlist | undefined, itemType: string) => void;
  onClose: () => void;
  likedSongs: Set<number>;
}
const DropdownMenu = ({
  isOpen,
  position,
  item,
  itemType,
  onAction,
  onClose,
  likedSongs
}: DropdownMenuProps) => {
  if (!isOpen) return null;

  // Moved here to fix TS error
  const getMenuItems = () => {
    switch (itemType) {
      case 'song':
        return [
          { icon: Play, label: item && typeof item.id === 'number' && likedSongs.has(item.id) ? 'Play Again' : 'Play', action: 'play' },
          { icon: Heart, label: item && typeof item.id === 'number' && likedSongs.has(item.id) ? 'Unlike' : 'Like', action: 'like' },
          { icon: Plus, label: 'Add to Playlist', action: 'add-to-playlist' },
          { icon: Share2, label: 'Share', action: 'share' },
          { icon: Download, label: 'Download', action: 'download' },
          { icon: Music, label: 'View Album', action: 'view-album', condition: item && 'album' in item && item.album && typeof item.album === 'object' && 'id' in item.album },
          { icon: User, label: 'View Artist', action: 'view-artist', condition: item && 'artist' in item && item.artist && typeof item.artist === 'object' && 'id' in item.artist },
          { icon: Eye, label: 'View Song', action: 'view-song' },
        ];
      case 'album':
        return [
          { icon: Play, label: 'Play', action: 'play' },
          { icon: Heart, label: 'Like', action: 'like' },
          { icon: Plus, label: 'Add to Playlist', action: 'add-to-playlist' },
          { icon: Share2, label: 'Share', action: 'share' },
          { icon: Download, label: 'Download', action: 'download' },
          { icon: User, label: 'View Artist', action: 'view-artist', condition: item && 'artist' in item && item.artist && typeof item.artist === 'object' && 'id' in item.artist },
          { icon: Eye, label: 'View Album', action: 'view-album-detail' },
        ];
      case 'artist':
        return [
          { icon: Play, label: 'Play Top Songs', action: 'play' },
          { icon: Heart, label: 'Follow', action: 'follow' },
          { icon: Share2, label: 'Share', action: 'share' },
          { icon: Eye, label: 'View Artist', action: 'view-artist' },
        ];
      case 'playlist':
        return [
          { icon: Play, label: 'Play', action: 'play' },
          { icon: Heart, label: 'Like', action: 'like' },
          { icon: Plus, label: 'Add to Playlist', action: 'add-to-playlist' },
          { icon: Share2, label: 'Share', action: 'share' },
          { icon: Download, label: 'Download', action: 'download' },
        ];
      default:
        return [];
    }
  };

  const menu = (
    <div 
      className="dropdown-menu fixed z-[9999] bg-gradient-to-br from-[#181c2b] to-[#131326] bg-opacity-95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl min-w-48"
      style={{ 
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, 0)'
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-2">
        <div className="text-white text-sm font-medium mb-2 px-2">Menu Options</div>
        {(getMenuItems() as { icon: React.ElementType; label: string; action: string; condition?: boolean }[]).map((menuItem, index) => (
          <button
            key={index}
            onClick={(e) => {
              e.stopPropagation();
              onAction(menuItem.action, item, itemType);
            }}
            className="w-full text-left px-3 py-2 text-gray-200 hover:text-white hover:bg-purple-500/20 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group"
          >
            <menuItem.icon className="w-4 h-4 group-hover:text-purple-300 transition-colors" />
            <span>{menuItem.label}</span>
          </button>
        ))}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="w-full text-left px-3 py-2 text-red-300 hover:text-red-200 hover:bg-red-500/20 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group mt-2 border-t border-white/10 pt-2"
        >
          <span>✕</span>
          <span>Close</span>
        </button>
      </div>
    </div>
  );
  return typeof window !== 'undefined' ? ReactDOM.createPortal(menu, document.body) : null;
};

// Helper function to safely get artist name
const getArtistName = (artist: Artist): string => {
  return artist.name;
};

const FreeUserHomepage = () => {
  const [currentlyPlaying, setCurrentlyPlaying] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(240);
  const [volume, setVolume] = useState(0.7);
  const [activeTab, setActiveTab] = useState<'home' | 'library'>('home');
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [likedSongs, setLikedSongs] = useState<Set<number>>(new Set([1, 3, 5]));
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trendingSongs, setTrendingSongs] = useState<Song[]>([]);
  const [newReleases, setNewReleases] = useState<Song[]>([]);
  const [topArtists, setTopArtists] = useState<Artist[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [particles, setParticles] = useState<{left: number, top: number, delay: number, duration: number}[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playlist, setPlaylist] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [searchResults, setSearchResults] = useState<{
    songs: Song[];
    artists: Artist[];
    albums: Album[];
    playlists: Playlist[];
  }>({ songs: [], artists: [], albums: [], playlists: [] });
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Dropdown menu states
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0 });
  const [dropdownAnchor, setDropdownAnchor] = useState<HTMLElement | null>(null);

  const mainScrollRef = useRef<HTMLDivElement>(null);

  // Add state to track followed artists
  const [followedArtists, setFollowedArtists] = useState<Set<number>>(new Set());

  // Update dropdown position on scroll/resize
  useEffect(() => {
    if (!activeDropdown || !dropdownAnchor) return;
    let running = true;
    const checkPosition = () => {
      if (!running) return;
      const rect = dropdownAnchor.getBoundingClientRect();
      // If the anchor is out of view, close the dropdown
      if (
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth
      ) {
        setActiveDropdown(null);
        return;
      }
      let left = rect.left + rect.width / 2;
      let top = rect.bottom + 5;
      const dropdownWidth = 220;
      const padding = 12;
      if (left + dropdownWidth / 2 > window.innerWidth - padding) {
        left = window.innerWidth - dropdownWidth / 2 - padding;
      }
      if (left - dropdownWidth / 2 < padding) {
        left = dropdownWidth / 2 + padding;
      }
      const dropdownHeight = 320;
      if (top + dropdownHeight > window.innerHeight - padding) {
        top = rect.top - dropdownHeight - 5;
        if (top < padding) top = window.innerHeight - dropdownHeight - padding;
      }
      setDropdownPosition({ x: left, y: top });
      requestAnimationFrame(checkPosition);
    };
    checkPosition();
    return () => { running = false; };
  }, [activeDropdown, dropdownAnchor]);

  useEffect(() => {
    if (!activeDropdown) return;
    const handleScroll = () => setActiveDropdown(null);
    // Listen to main scrollable container
    const node: HTMLElement | null = mainScrollRef.current;
    if (node) node.addEventListener('scroll', handleScroll);
    // Fallback: listen to window scroll
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      if (node) node.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [activeDropdown]);

  // Debounced search
  useEffect(() => {
    if (!searchInput) {
      setSearchResults({ songs: [], artists: [], albums: [], playlists: [] });
      setShowSearchDropdown(false);
      return;
    }
    setSearchLoading(true);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      try {
        const [songsRes, artistsRes, albumsRes, playlistsRes] = await Promise.all([
          fetch(`http://localhost:8000/api/songs/?search=${encodeURIComponent(searchInput)}&limit=5`),
          fetch(`http://localhost:8000/api/artists/?search=${encodeURIComponent(searchInput)}&limit=3`),
          fetch(`http://localhost:8000/api/albums/?search=${encodeURIComponent(searchInput)}&limit=3`),
          fetch(`http://localhost:8000/api/playlists/?search=${encodeURIComponent(searchInput)}&limit=3`),
        ]);
        const [songs, artists, albums, playlists] = await Promise.all([
          songsRes.json(),
          artistsRes.json(),
          albumsRes.json(),
          playlistsRes.json(),
        ]);
        setSearchResults({
          songs: (Array.isArray(songs) ? songs : songs.results || []).map(normalizeSong),
          artists: (Array.isArray(artists) ? artists : artists.results || []).map(normalizeArtist),
          albums: (Array.isArray(albums) ? albums : albums.results || []).map(normalizeAlbum),
          playlists: (Array.isArray(playlists) ? playlists : playlists.results || []).map(normalizePlaylist),
        });
        setShowSearchDropdown(true);
      } catch {
        setSearchResults({ songs: [], artists: [], albums: [], playlists: [] });
        setShowSearchDropdown(false);
      } finally {
        setSearchLoading(false);
      }
    }, 300);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchInput]);

  // Hide dropdown on click outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest('.search-dropdown')
      ) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    // Redirect to login if not authenticated
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login';
      return;
    }
  }, []);

  // Close settings dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showSettingsDropdown && !target.closest('.settings-dropdown')) {
        setShowSettingsDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettingsDropdown]);

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await authFetch('http://localhost:8000/api/users/me/');
        if (!response.ok) throw new Error('Failed to fetch user');
        const data = await response.json();
        setUser(data);
        console.log('Fetched user:', data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
          if (err.message.includes('Session expired')) {
            window.location.href = '/login';
          }
        } else {
          setError('Unknown error');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  useEffect(() => {
    // Trending Songs
    fetch('http://localhost:8000/api/songs/?ordering=-play_count&limit=6')
      .then(res => res.json())
      .then(data => {
        const songs = Array.isArray(data) ? data : data.results || [];
        console.log('Trending songs loaded:', songs.length, songs);
        setTrendingSongs(songs.map(normalizeSong));
      })
      .catch(err => {
        console.error('Failed to load trending songs:', err);
        // Fallback data for testing
        setTrendingSongs([
          { id: 1, title: 'Test Song 1', artist: { id: 1, name: 'Test Artist 1' }, plays: 1000, trend: '+15%' },
          { id: 2, title: 'Test Song 2', artist: { id: 2, name: 'Test Artist 2' }, plays: 800, trend: '+8%' }
        ]);
      });

    // New Releases
    fetch('http://localhost:8000/api/songs/?ordering=-created_at&limit=6')
      .then(res => res.json())
      .then(data => {
        const releases = Array.isArray(data) ? data : data.results || [];
        console.log('New releases loaded:', releases.length, releases);
        setNewReleases(releases.map(normalizeSong));
      })
      .catch(err => {
        console.error('Failed to load new releases:', err);
        // Fallback data for testing
        setNewReleases([
          { id: 3, title: 'New Release 1', artist: { id: 3, name: 'New Artist 1' } },
          { id: 4, title: 'New Release 2', artist: { id: 4, name: 'New Artist 2' } }
        ]);
      });

    // Top Artists
    fetch('http://localhost:8000/api/artists/?ordering=-followers_count&limit=6')
      .then(res => res.json())
      .then(data => {
        const artists = Array.isArray(data) ? data : data.results || [];
        console.log('Top artists loaded:', artists.length, artists);
        setTopArtists(artists.map(normalizeArtist));
        setTimeout(() => {
          console.log('Top artists after normalization:', artists.map(normalizeArtist));
        }, 1000);
      })
      .catch(err => {
        console.error('Failed to load top artists:', err);
        // Fallback data for testing
        setTopArtists([
          { id: 1, name: 'Test Artist 1', followers_count: 10000, verified: true },
          { id: 2, name: 'Test Artist 2', followers_count: 8000, verified: false }
        ]);
      });

    // Playlists
    fetch('http://localhost:8000/api/playlists/?limit=8')
      .then(res => res.json())
      .then(data => {
        const playlists = Array.isArray(data) ? data : data.results || [];
        console.log('Playlists loaded:', playlists.length, playlists);
        setPlaylists(playlists.map(normalizePlaylist));
      })
      .catch(err => {
        console.error('Failed to load playlists:', err);
        // Fallback data for testing
        setPlaylists([
          { id: 1, title: 'Test Playlist 1', total_tracks: 20 },
          { id: 2, title: 'Test Playlist 2', total_tracks: 15 }
        ]);
      });

    // Albums
    fetch('http://localhost:8000/api/albums/?limit=6')
      .then(res => res.json())
      .then(data => {
        const albums = Array.isArray(data) ? data : data.results || [];
        console.log('Albums loaded:', albums.length, albums);
        setAlbums(albums.map(normalizeAlbum));
      })
      .catch(err => {
        console.error('Failed to load albums:', err);
        // Fallback data for testing
        setAlbums([
          { id: 1, title: 'Test Album 1', artist: { id: 1, name: 'Test Artist 1' }, total_tracks: 12 },
          { id: 2, title: 'Test Album 2', artist: { id: 2, name: 'Test Artist 2' }, total_tracks: 10 }
        ]);
      });
  }, []);

  useEffect(() => {
    const generated = Array.from({ length: 20 }).map(() => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 2 + Math.random() * 2,
    }));
    setParticles(generated);
  }, []);

  // Dynamic content based on time
  const getTimeBasedContent = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { greeting: 'Good morning', mood: 'energetic', icon: Sun };
    if (hour < 17) return { greeting: 'Good afternoon', mood: 'focused', icon: Coffee };
    if (hour < 22) return { greeting: 'Good evening', mood: 'relaxed', icon: Moon };
    return { greeting: 'Good night', mood: 'chill', icon: Moon };
  };

  const timeContent = getTimeBasedContent();

  // Helper function to get gradient color based on playlist title or ID
  const getPlaylistColor = (playlist: Playlist) => {
    const colors = [
      'from-blue-500 to-cyan-500',
      'from-purple-500 to-pink-500', 
      'from-orange-500 to-red-500',
      'from-green-500 to-emerald-500',
      'from-indigo-500 to-purple-500',
      'from-pink-500 to-rose-500',
      'from-yellow-500 to-orange-500',
      'from-teal-500 to-cyan-500'
    ];
    const index = playlist.id ? playlist.id % colors.length : 0;
    return colors[index];
  };

  // Helper function to get icon based on playlist title
  const getPlaylistIcon = (playlist: Playlist) => {
    const title = playlist.title?.toLowerCase() || '';
    if (title.includes('focus') || title.includes('work')) return <Zap className="w-6 h-6" />;
    if (title.includes('chill') || title.includes('relax')) return <Wind className="w-6 h-6" />;
    if (title.includes('energy') || title.includes('workout')) return <Flame className="w-6 h-6" />;
    if (title.includes('nature') || title.includes('peace')) return <Mountain className="w-6 h-6" />;
    return <Music className="w-6 h-6" />;
  };

  const personalizedStations = [
    { id: 'discover', title: 'Discover Weekly', description: 'Your weekly mix of fresh finds', icon: <Compass className="w-8 h-8" /> },
    { id: 'release', title: 'Release Radar', description: 'New releases from your favorites', icon: <Radio className="w-8 h-8" /> },
    { id: 'daily', title: 'Daily Mix', description: 'Songs you love and might love', icon: <Shuffle className="w-8 h-8" /> },
    { id: 'replay', title: 'Your 2024 Replay', description: 'Your most played this year', icon: <TrendingUp className="w-8 h-8" /> }
  ];

  // Build playlist from trendingSongs + newReleases when loaded
  useEffect(() => {
    const combined = [
      ...(Array.isArray(trendingSongs) ? trendingSongs : []),
      ...(Array.isArray(newReleases) ? newReleases : [])
    ];
    setPlaylist(combined);
  }, [trendingSongs, newReleases]);

  // Next song
  const playNext = () => {
    if (isShuffle && playlist.length > 1) {
      let next;
      do {
        next = Math.floor(Math.random() * playlist.length);
      } while (next === currentIndex);
      setCurrentIndex(next);
      setCurrentlyPlaying(playlist[next].id);
      setIsPlaying(true);
    } else if (currentIndex < playlist.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCurrentlyPlaying(playlist[currentIndex + 1].id);
      setIsPlaying(true);
    } else if (isRepeat) {
      setCurrentIndex(0);
      setCurrentlyPlaying(playlist[0].id);
      setIsPlaying(true);
    }
  };

  // Previous song
  const playPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setCurrentlyPlaying(playlist[currentIndex - 1].id);
      setIsPlaying(true);
    } else if (isRepeat && playlist.length > 0) {
      setCurrentIndex(playlist.length - 1);
      setCurrentlyPlaying(playlist[playlist.length - 1].id);
      setIsPlaying(true);
    }
  };

  // On song end
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play();
      } else {
        playNext();
      }
    };
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('ended', handleEnded);
    };
  }, [isRepeat, playNext, playlist, currentIndex]);

  // Progress bar seek handler (update currentTime after seeked event)
  // const handleSeek = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
  //   const audio = audioRef.current;
  //   if (!audio) return;
  //   const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
  //   const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  //   const seekTime = percent * duration;
  //   audio.currentTime = seekTime;
  //   // Don't setCurrentTime here; let 'timeupdate' event handle it for accuracy
  // };

  // Interactive volume (clamp and debounce)
  let volumeTimeout: NodeJS.Timeout | null = null;
  const handleVolumeBar = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    let percent = (e.clientX - rect.left) / rect.width;
    percent = Math.max(0, Math.min(1, percent));
    setVolume(percent);
    if (audioRef.current) {
      if (volumeTimeout) clearTimeout(volumeTimeout);
      volumeTimeout = setTimeout(() => {
        if (audioRef.current) audioRef.current.volume = percent;
      }, 50);
    }
  };

  // Update volume on slider change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Play a random song from an album
  const playRandomAlbumSong = async (albumId: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/albums/${albumId}/`);
      if (!response.ok) throw new Error('Failed to fetch album');
      const album = await response.json();
      
      if (album.songs && album.songs.length > 0) {
        // Select a random song from the album
        const randomIndex = Math.floor(Math.random() * album.songs.length);
        const randomSong = album.songs[randomIndex];
        console.log('Playing random song:', randomSong);
        
        // Add the song to the playlist if it's not already there
        const existingIndex = playlist.findIndex(s => s.id === randomSong.id);
        if (existingIndex === -1) {
          setPlaylist(prev => [...prev, randomSong]);
          setCurrentIndex(playlist.length);
        } else {
          setCurrentIndex(existingIndex);
        }
        
        // Set as currently playing and start playing
        setCurrentlyPlaying(randomSong.id);
        setIsPlaying(true);
      } else {
        console.log('No songs found in album');
      }
    } catch (error) {
      console.error('Error fetching album songs:', error);
    }
  };

  // Update togglePlay to use playlist
  const togglePlay = (songId: number | null = null) => {
    if (songId) {
      setCurrentlyPlaying(songId);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const toggleLike = (songId: number) => {
    setLikedSongs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(songId)) {
        newSet.delete(songId);
      } else {
        newSet.add(songId);
      }
      return newSet;
    });
  };

  const formatTime = (seconds: number) => {
    if (typeof seconds !== 'number' || isNaN(seconds) || !isFinite(seconds) || seconds < 0) return '0:00';
    const clamped = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Replace the simulated progress useEffect with real audio logic
  useEffect(() => {
    let song = Array.isArray(trendingSongs) ? trendingSongs.find(s => s.id === currentlyPlaying) : null;
    if (!song && Array.isArray(newReleases)) {
      song = newReleases.find(s => s.id === currentlyPlaying);
    }
    if (!song && Array.isArray(playlist)) {
      song = playlist.find(s => s.id === currentlyPlaying);
    }
    if (song && song.audio_file && audioRef.current) {
      if (audioRef.current.src !== song.audio_file) {
        audioRef.current.src = song.audio_file;
        audioRef.current.currentTime = 0;
      }
      if (isPlaying) {
        audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [currentlyPlaying, isPlaying, trendingSongs, newReleases, playlist]);

  // Sync currentTime and duration with audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const updateTime = () => setCurrentTime(Math.floor(audio.currentTime));
    const updateDuration = () => setDuration(Math.floor(audio.duration) || 0);
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', () => setIsPlaying(false));
    audio.addEventListener('seeked', updateTime);
    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', () => setIsPlaying(false));
      audio.removeEventListener('seeked', updateTime);
    };
  }, [audioRef.current]);

  // Navigate to song page
  const goToSongPage = () => {
    if (currentlyPlaying) {
      router.push(`/Song/${currentlyPlaying?.toString()}`);
    }
  };

  // Dropdown menu functions
  const handleDropdownClick = (e: React.MouseEvent, itemId: number, itemType: string) => {
    e.stopPropagation();
    setActiveDropdown(`${itemType}-${itemId}`);
    setDropdownAnchor(e.currentTarget as HTMLElement);
  };

  const closeDropdown = () => {
    setActiveDropdown(null);
  };

  const handleMenuAction = (action: string, item: Song | Album | Artist | Playlist | undefined, itemType: string) => {
    if (!item) return;
    switch (action) {
      case 'play':
        if (itemType === 'song' && typeof item.id === 'number') {
          togglePlay(item.id);
        } else if (itemType === 'album' && typeof item.id === 'number') {
          playRandomAlbumSong(item.id);
        }
        break;
      case 'like':
        if (itemType === 'song' && typeof item.id === 'number') {
          toggleLike(item.id);
        }
        break;
      case 'add-to-playlist':
        // TODO: Implement add to playlist functionality
        console.log('Add to playlist:', item);
        break;
      case 'share':
        // TODO: Implement share functionality
        console.log('Share:', item);
        break;
      case 'download':
        // TODO: Implement download functionality
        console.log('Download:', item);
        break;
      case 'view-album':
        if ('album' in item && item.album && typeof item.album === 'object' && 'id' in item.album) {
          router.push(`/Album/${(item.album as { id: number }).id.toString()}`);
        }
        break;
      case 'view-artist':
        if ('artist' in item && item.artist && typeof item.artist === 'object' && 'id' in item.artist) {
          router.push(`/Artist/${(item.artist as { id: number }).id.toString()}`);
        } else if (itemType === 'artist' && typeof item.id === 'number') {
          router.push(`/Artist/${item.id.toString()}`);
        }
        break;
      case 'view-song':
        if (typeof item.id === 'number') {
          router.push(`/Song/${item.id.toString()}`);
        }
        break;
      case 'view-album-detail':
        if (typeof item.id === 'number') {
          router.push(`/Album/${item.id.toString()}`);
        }
        break;
      case 'follow':
        // TODO: Implement follow functionality
        console.log('Follow:', item);
        break;
      case 'unfollow':
        // TODO: Implement unfollow functionality
        console.log('Unfollow:', item);
        break;
    }
  };

  const filterBySearch = (text: string, search: string) => text.toLowerCase().includes(search.toLowerCase());

  const filteredSongs = searchResults.songs.filter(song =>
    filterBySearch(song.title, searchInput) ||
    (typeof song.artist === 'string'
      ? filterBySearch(song.artist, searchInput)
      : song.artist?.name && filterBySearch(song.artist.name, searchInput))
  );
  const filteredArtists = searchResults.artists.filter(artist =>
    filterBySearch(artist.name, searchInput)
  );
  const filteredAlbums = searchResults.albums.filter(album =>
    filterBySearch(album.title, searchInput) ||
    (album.artist && filterBySearch(album.artist.name, searchInput))
  );
  const filteredPlaylists = searchResults.playlists.filter(playlist =>
    filterBySearch(playlist.title, searchInput) ||
    (playlist.owner?.username && filterBySearch(playlist.owner.username, searchInput))
  );

  const showFilteredResults = searchInput.length >= 3;

  function isBestMatch(text: string, search: string) {
    const lowerText = text.toLowerCase();
    const lowerSearch = search.toLowerCase();
    return (
      lowerText.startsWith(lowerSearch) ||
      lowerText.split(' ').some(word => word.startsWith(lowerSearch))
    );
  }

  // For best match (when only 1 character is typed)
  const bestMatchSong = filteredSongs.find(song =>
    searchInput.length < 3
      ? isBestMatch(song.title, searchInput)
      : (
          isBestMatch(song.title, searchInput) ||
          (typeof song.artist === 'string'
            ? isBestMatch(song.artist, searchInput)
            : song.artist?.name && isBestMatch(song.artist.name, searchInput))
        )
  );
  const bestMatchArtist = filteredArtists.find(artist =>
    isBestMatch(artist.name, searchInput)
  );
  const bestMatchAlbum = filteredAlbums.find(album =>
    isBestMatch(album.title, searchInput) ||
    (album.artist && isBestMatch(album.artist.name, searchInput))
  );
  const bestMatchPlaylist = filteredPlaylists.find(playlist =>
    isBestMatch(playlist.title, searchInput) ||
    (playlist.owner?.username && isBestMatch(playlist.owner.username, searchInput))
  );

  // Fetch followed artists on mount
  useEffect(() => {
    if (!user) return;
    authFetch('http://localhost:8000/api/userfollows/?follower=' + user.id)
      .then(res => res.json())
      .then(data => {
        const followed = new Set<number>();
        (data.results || data).forEach((f: { following: number }) => {
          if (f.following && typeof f.following === 'number') followed.add(f.following);
        });
        setFollowedArtists(followed);
        setTimeout(() => {
          console.log('Followed artists set:', Array.from(followed));
        }, 1000);
      })
      .catch(() => {});
  }, [user]);

  // Follow/unfollow handler
  const handleFollow = async (e: React.MouseEvent, userId: number) => {
    e.stopPropagation();
    if (!user) {
      toast.info('Please log in to follow artists.');
      return;
    }
    if (userId === user.id) {
      toast.error("You can't follow yourself.");
      return;
    }
    if (userId === undefined) {
      toast.error('Artist cannot be followed (missing user id).');
      return;
    }
    if (followedArtists.has(userId)) {
      // Unfollow: find the follow id
      const res = await authFetch(`http://localhost:8000/api/userfollows/?follower=${user.id}&following=${userId}`);
      const data = await res.json();
      const followId = data.results && data.results[0]?.id;
      if (followId) {
        await authFetch(`http://localhost:8000/api/userfollows/${followId}/`, { method: 'DELETE' });
        toast.success('Unfollowed artist.');
        // Optimistically update followers_count in topArtists
        setTopArtists(prev => prev.map(a => a.user_id === userId ? { ...a, followers_count: (a.followers_count || 1) - 1 } : a));
        // Re-fetch follows
        const res2 = await authFetch(`http://localhost:8000/api/userfollows/?follower=${user.id}`);
        const data2 = await res2.json();
        const followed = new Set<number>();
        (data2.results || data2).forEach((f: { following: number }) => {
          if (typeof f.following === 'number') followed.add(f.following);
        });
        setFollowedArtists(followed);
        setTimeout(() => {
          console.log('Followed artists set:', Array.from(followed));
        }, 1000);
      }
    } else {
      // Follow
      const res = await authFetch('http://localhost:8000/api/userfollows/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ following: userId })
      });
      if (res.ok) {
        toast.success('Followed artist!');
        // Optimistically update followers_count in topArtists
        setTopArtists(prev => prev.map(a => a.user_id === userId ? { ...a, followers_count: (a.followers_count || 0) + 1 } : a));
        // Re-fetch follows
        const res2 = await authFetch(`http://localhost:8000/api/userfollows/?follower=${user.id}`);
        const data2 = await res2.json();
        const followed = new Set<number>();
        (data2.results || data2).forEach((f: { following: number }) => {
          if (typeof f.following === 'number') followed.add(f.following);
        });
        setFollowedArtists(followed);
        setTimeout(() => {
          console.log('Followed artists set:', Array.from(followed));
        }, 1000);
      } else {
        toast.error('Failed to follow artist.');
      }
    }
  };

  const [librarySongs, setLibrarySongs] = useState<Set<number>>(new Set());
  const [libraryAlbums, setLibraryAlbums] = useState<Set<number>>(new Set());
  const [libraryPlaylists, setLibraryPlaylists] = useState<Set<number>>(new Set());

  useEffect(() => {
    async function fetchLibrary() {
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
        setLibrarySongs(new Set((songsData.results || songsData).map((item: { song: { id: number } }) => item.song.id)));
        setLibraryAlbums(new Set((albumsData.results || albumsData).map((item: { album: { id: number } }) => item.album.id)));
        setLibraryPlaylists(new Set((playlistsData.results || playlistsData).map((item: { playlist: { id: number } }) => item.playlist.id)));
      } catch {
        // ignore
      }
    }
    fetchLibrary();
  }, []);

  // Add to Library handlers
  const handleAddSong = async (songId: number | undefined) => {
    if (typeof songId !== 'number' || isNaN(songId) || songId < 1) {
      return;
    }
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
    if (!token) {
      return;
    }
    if (librarySongs.has(songId)) {
      return;
    }
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };
    const postBody = { song_id: songId };
    setLibrarySongs(prev => new Set(prev).add(songId));
    const res = await fetch('http://localhost:8000/api/library/songs/', {
      method: 'POST',
      headers,
      body: JSON.stringify(postBody)
    });
    if (res.ok) {
      fetchLibrarySongs();
    } else {
      setLibrarySongs(prev => {
        const newSet = new Set(prev);
        newSet.delete(songId);
        return newSet;
      });
    }
  };
  const handleAddAlbum = async (albumId: number | undefined) => {
    if (typeof albumId !== 'number' || isNaN(albumId)) {
      return;
    }
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
    if (!token) {
      return;
    }
    if (libraryAlbums.has(albumId)) {
      return;
    }
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };
    const postBody = { album_id: albumId };
    setLibraryAlbums(prev => new Set(prev).add(albumId));
    const res = await fetch('http://localhost:8000/api/library/albums/', {
      method: 'POST',
      headers,
      body: JSON.stringify(postBody)
    });
    if (!res.ok) {
      setLibraryAlbums(prev => {
        const newSet = new Set(prev);
        newSet.delete(albumId);
        return newSet;
      });
    }
  };
  const handleAddPlaylist = async (playlistId: number | undefined) => {
    if (typeof playlistId !== 'number' || isNaN(playlistId)) {
      return;
    }
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
    if (!token) {
      return;
    }
    if (libraryPlaylists.has(playlistId)) {
      return;
    }
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };
    const postBody = { playlist_id: playlistId };
    setLibraryPlaylists(prev => new Set(prev).add(playlistId));
    const res = await fetch('http://localhost:8000/api/library/playlists/', {
      method: 'POST',
      headers,
      body: JSON.stringify(postBody)
    });
    if (!res.ok) {
      setLibraryPlaylists(prev => {
        const newSet = new Set(prev);
        newSet.delete(playlistId);
        return newSet;
      });
    }
  };

  const [likedSongsList, setLikedSongsList] = useState<Song[]>([]);

  useEffect(() => {
    async function fetchLikedSongs() {
      try {
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
        if (!token) return;
        const res = await fetch('http://localhost:8000/users/me/favorites/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch liked songs');
        const data = await res.json();
        setLikedSongsList(Array.isArray(data) ? data.map(normalizeSong) : []);
      } catch {
        setLikedSongsList([]);
      }
    }
    fetchLikedSongs();
  }, []);

  // Before rendering trendingSongs and newReleases
  console.log('trendingSongs:', trendingSongs);
  console.log('newReleases:', newReleases);

  const [librarySongObjects, setLibrarySongObjects] = useState<Song[]>([]);

  // Fetch library songs (full objects)
  const fetchLibrarySongs = async () => {
    try {
      const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
      if (!token) return;
      const res = await fetch('http://localhost:8000/api/library/songs/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      // data.results or data is an array of { id, user, song, added_at }
      const songs = (data.results || data).map((item: unknown) => normalizeSong((item as { song: Song }).song));
      setLibrarySongObjects(songs);
    } catch { /* ignore errors */ }
  };

  // Fetch on mount and after add
  useEffect(() => {
    fetchLibrarySongs();
  }, []);

  // Remove from Library handlers
  const handleRemoveSong = async (songId: number | undefined) => {
    if (typeof songId !== 'number' || isNaN(songId)) {
      return;
    }
    setLibrarySongs(prev => {
      const newSet = new Set(prev);
      newSet.delete(songId);
      return newSet;
    });
    setLibrarySongObjects(prev => prev.filter(song => song.id !== songId));
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
    if (!token) {
      return;
    }
    await fetch(`http://localhost:8000/api/library/songs/${songId}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
  };
  const handleRemoveAlbum = async (albumId: number | undefined) => {
    if (typeof albumId !== 'number' || isNaN(albumId)) {
      return;
    }
    setLibraryAlbums(prev => {
      const newSet = new Set(prev);
      newSet.delete(albumId);
      return newSet;
    });
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
    if (!token) {
      return;
    }
    await fetch(`http://localhost:8000/api/library/albums/${albumId}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
  };
  const handleRemovePlaylist = async (playlistId: number | undefined) => {
    if (typeof playlistId !== 'number' || isNaN(playlistId)) {
      return;
    }
    setLibraryPlaylists(prev => {
      const newSet = new Set(prev);
      newSet.delete(playlistId);
      return newSet;
    });
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken') || localStorage.getItem('accessToken');
    if (!token) {
      return;
    }
    await fetch(`http://localhost:8000/api/library/playlists/${playlistId}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">

      {/* Background Elements */}
      <div className="fixed inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/10 via-purple-900/10 to-pink-900/10 animate-pulse" />
        {/* Floating Particles */}
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-blue-500/30 rounded-full animate-pulse"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex">
        {/* Sidebar */}
        <div className="fixed top-0 left-0 h-screen w-72 bg-black/60 backdrop-blur-xl border-r border-white/10 flex flex-col z-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
          {/* Logo & User */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl">
                <Music className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">MusicFlow</h1>
                <p className="text-xs text-gray-400">Free Tier</p>
              </div>
            </div>

            {/* User Profile Quick View */}
            <div className="bg-white/5 rounded-xl p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                  {user && user.profile_picture ? (
                    <img src={user.profile_picture as string} alt="Profile" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <User className="w-5 h-5 text-white" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-white">{user && typeof user.username === 'string' ? user.username : 'Unknown User'}</p>
                  <p className="text-xs text-gray-400">{user && typeof user.totalPlays === 'number' ? user.totalPlays : 0} plays</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{user && typeof user.streak === 'number' ? user.streak : 0} day streak</span>
                <span className="flex items-center space-x-1">
                  <Flame className="w-3 h-3 text-orange-400" />
                  <span>Hot</span>
                </span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {[ // Only allow 'home' and 'library' for activeTab
                { id: 'home', icon: Home, label: 'Home', active: true },
                { id: 'search', icon: Search, label: 'Search' },
                { id: 'library', icon: Library, label: 'Your Library' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'home' || item.id === 'library') {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === item.id 
                      ? 'bg-white/20 text-white shadow-lg' 
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </div>

            {/* Made For You */}
            <div className="mt-8">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-4">Made For You</h3>
              <div className="space-y-2">
                {personalizedStations.map((station) => (
                  <div key={station.id} className="flex items-center space-x-3 px-4 py-2 text-gray-400 hover:text-white transition-colors cursor-pointer group">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                      {station.icon}
                    </div>
                    <div>
                      <p className="text-sm font-medium group-hover:text-white">{station.title}</p>
                      <p className="text-xs text-gray-500">{station.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recently Played Playlists */}
            <div className="mt-8">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-4">Recently Played</h3>
              <div className="space-y-2">
                {Array.isArray(playlists) && playlists.slice(0, 4).map((playlist) => (
                  <div key={playlist.id} className="flex items-center space-x-3 px-4 py-2 text-gray-400 hover:text-white transition-colors cursor-pointer group">
                    <div className={`w-8 h-8 bg-gradient-to-r ${getPlaylistColor(playlist)} rounded-lg flex items-center justify-center`}>
                      <Music className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium group-hover:text-white truncate">{playlist.title}</p>
                      <p className="text-xs text-gray-500">{playlist.total_tracks ?? 0} songs</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </nav>

          {/* Premium Upgrade */}
          <div className="p-4">
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl p-4 border border-yellow-500/30">
              <div className="flex items-center space-x-3 mb-3">
                <Crown className="w-6 h-6 text-yellow-400" />
                <div>
                  <h4 className="font-bold text-white">MusicFlow Premium</h4>
                  <p className="text-xs text-yellow-200">Ad-free, unlimited</p>
                </div>
              </div>
              <button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-black py-2 px-4 rounded-lg font-medium hover:scale-105 transition-transform">
                Try Free for 30 Days
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className={`flex-1 flex flex-col ml-72 ${showSearchDropdown ? 'pointer-events-none' : ''} scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900`}>
          {/* Header */}
          <header className="bg-black/40 backdrop-blur-xl border-b border-white/10 p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <timeContent.icon className="w-8 h-8 text-yellow-400" />
                  <h1 className="text-3xl font-bold text-white">{timeContent.greeting}</h1>
                </div>
                <p className="text-gray-400">Ready for some {timeContent.mood} music?</p>
              </div>

              {/* Smart Search Bar (moved here) */}
              <div className="flex-1 max-w-xl mx-8 pointer-events-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                    onFocus={() => searchInput && setShowSearchDropdown(true)}
                    placeholder="Search for songs, artists, albums, playlists..."
                    className="w-full pl-12 pr-6 py-3 rounded-full bg-gradient-to-br from-[#181c2b] to-[#131326] bg-opacity-80 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 shadow-lg backdrop-blur-xl border border-white/10"
                  />
                  {showSearchDropdown && (
                    <div className="search-dropdown fixed left-1/2 transform -translate-x-1/2 mt-2 bg-gradient-to-br from-[#181c2b] to-[#131326] bg-opacity-95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl z-[9999] max-h-96 overflow-y-auto w-full max-w-xl pointer-events-auto">
                      {searchLoading ? (
                        <div className="p-6 text-center text-gray-400">Searching...</div>
                      ) : (
                        <>
                          {showFilteredResults ? (
                            <>
                              {filteredSongs.length > 0 && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Songs</div>
                                  {filteredSongs.map(song => (
                                    <button
                                      key={song.id}
                                      className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-purple-500/10 transition-all text-left"
                                      onClick={() => router.push(`/Song/${song.id.toString()}`)}
                                    >
                                      {song.cover_image ? (
                                        <img src={song.cover_image} alt={song.title} className="w-8 h-8 rounded-md object-cover" />
                                      ) : (
                                        <Music className="w-8 h-8 text-purple-400" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <div className="font-medium text-white truncate">{song.title}</div>
                                        <div className="text-xs text-gray-400 truncate">
                                          {typeof song.artist === 'object' && song.artist?.id ? (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                router.push(`/Artist/${song.artist.id.toString()}`);
                                              }}
                                              className="hover:underline hover:text-blue-400 transition-colors"
                                            >
                                              {getArtistName(song.artist)}
                                            </button>
                                          ) : (
                                            getArtistName(song.artist)
                                          )}
                                        </div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                              {filteredArtists.length > 0 && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Artists</div>
                                  {filteredArtists.map(artist => (
                                    <button
                                      key={artist.id}
                                      className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-blue-500/10 transition-all text-left"
                                      onClick={() => router.push(`/Artist/${artist.id.toString()}`)}
                                    >
                                      {artist.profile_picture ? (
                                        <img src={artist.profile_picture} alt={artist.name} className="w-8 h-8 rounded-full object-cover" />
                                      ) : (
                                        <User className="w-8 h-8 text-blue-400" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <div className="font-medium text-white truncate">{artist.name}</div>
                                        <div className="text-xs text-gray-400 truncate">Artist</div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                              {filteredAlbums.length > 0 && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Albums</div>
                                  {filteredAlbums.map(album => (
                                    <button
                                      key={album.id}
                                      className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-pink-500/10 transition-all text-left"
                                      onClick={() => router.push(`/Album/${album.id.toString()}`)}
                                    >
                                      {album.cover_image ? (
                                        <img src={album.cover_image} alt={album.title} className="w-8 h-8 rounded-md object-cover" />
                                      ) : (
                                        <Disc3 className="w-8 h-8 text-pink-400" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <div className="font-medium text-white truncate">{album.title}</div>
                                        <div className="text-xs text-gray-400 truncate">
                                          {album.artist?.id ? (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                router.push(`/Artist/${album.artist.id.toString()}`);
                                              }}
                                              className="hover:underline hover:text-blue-400 transition-colors"
                                            >
                                              {album.artist.name || 'Unknown Artist'}
                                            </button>
                                          ) : (
                                            album.artist.name || 'Unknown Artist'
                                          )}
                                        </div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                              {filteredPlaylists.length > 0 && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Playlists</div>
                                  {filteredPlaylists.map(playlist => (
                                    <button
                                      key={playlist.id}
                                      className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-green-500/10 transition-all text-left"
                                      onClick={() => router.push(`/Playlist/${playlist.id.toString()}`)}
                                    >
                                      {playlist.cover_image ? (
                                        <img src={playlist.cover_image} alt={playlist.title} className="w-8 h-8 rounded-md object-cover" />
                                      ) : (
                                        <List className="w-8 h-8 text-green-400" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <div className="font-medium text-white truncate">{playlist.title}</div>
                                        <div className="text-xs text-gray-400 truncate">{playlist.owner?.username || 'Playlist'}</div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                              {filteredSongs.length === 0 && filteredArtists.length === 0 && filteredAlbums.length === 0 && filteredPlaylists.length === 0 && !searchLoading && (
                                <div className="p-6 text-center text-gray-400">No results found.</div>
                              )}
                            </>
                          ) : (
                            <>
                              {bestMatchSong && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Songs</div>
                                  <button
                                    key={bestMatchSong.id}
                                    className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-purple-500/10 transition-all text-left"
                                    onClick={() => router.push(`/Song/${bestMatchSong.id.toString()}`)}
                                  >
                                    {bestMatchSong.cover_image ? (
                                      <img src={bestMatchSong.cover_image} alt={bestMatchSong.title} className="w-8 h-8 rounded-md object-cover" />
                                    ) : (
                                      <Music className="w-8 h-8 text-purple-400" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-white truncate">{bestMatchSong.title}</div>
                                      <div className="text-xs text-gray-400 truncate">
                                        {typeof bestMatchSong.artist === 'object' && bestMatchSong.artist?.id ? (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              router.push(`/Artist/${bestMatchSong.artist.id.toString()}`);
                                            }}
                                            className="hover:underline hover:text-blue-400 transition-colors"
                                          >
                                            {getArtistName(bestMatchSong.artist)}
                                          </button>
                                        ) : (
                                          getArtistName(bestMatchSong.artist)
                                        )}
                                      </div>
                                    </div>
                                  </button>
                                </div>
                              )}
                              {bestMatchArtist && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Artists</div>
                                  <button
                                    key={bestMatchArtist.id}
                                    className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-blue-500/10 transition-all text-left"
                                    onClick={() => router.push(`/Artist/${bestMatchArtist.id.toString()}`)}
                                  >
                                    {bestMatchArtist.profile_picture ? (
                                      <img src={bestMatchArtist.profile_picture} alt={bestMatchArtist.name} className="w-8 h-8 rounded-full object-cover" />
                                    ) : (
                                      <User className="w-8 h-8 text-blue-400" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-white truncate">{bestMatchArtist.name}</div>
                                      <div className="text-xs text-gray-400 truncate">Artist</div>
                                    </div>
                                  </button>
                                </div>
                              )}
                              {bestMatchAlbum && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Albums</div>
                                  <button
                                    key={bestMatchAlbum.id}
                                    className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-pink-500/10 transition-all text-left"
                                    onClick={() => router.push(`/Album/${bestMatchAlbum.id.toString()}`)}
                                  >
                                    {bestMatchAlbum.cover_image ? (
                                      <img src={bestMatchAlbum.cover_image} alt={bestMatchAlbum.title} className="w-8 h-8 rounded-md object-cover" />
                                    ) : (
                                      <Disc3 className="w-8 h-8 text-pink-400" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-white truncate">{bestMatchAlbum.title}</div>
                                      <div className="text-xs text-gray-400 truncate">
                                        {bestMatchAlbum.artist?.id ? (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              router.push(`/Artist/${bestMatchAlbum.artist.id.toString()}`);
                                            }}
                                            className="hover:underline hover:text-blue-400 transition-colors"
                                          >
                                            {bestMatchAlbum.artist.name || 'Unknown Artist'}
                                          </button>
                                        ) : (
                                          bestMatchAlbum.artist.name || 'Unknown Artist'
                                        )}
                                      </div>
                                    </div>
                                  </button>
                                </div>
                              )}
                              {bestMatchPlaylist && (
                                <div className="px-4 pt-4 pb-2">
                                  <div className="text-xs text-white font-semibold mb-2">Playlists</div>
                                  <button
                                    key={bestMatchPlaylist.id}
                                    className="w-full flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-green-500/10 transition-all text-left"
                                    onClick={() => router.push(`/Playlist/${bestMatchPlaylist.id.toString()}`)}
                                  >
                                    {bestMatchPlaylist.cover_image ? (
                                      <img src={bestMatchPlaylist.cover_image} alt={bestMatchPlaylist.title} className="w-8 h-8 rounded-md object-cover" />
                                    ) : (
                                      <List className="w-8 h-8 text-green-400" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-white truncate">{bestMatchPlaylist.title}</div>
                                      <div className="text-xs text-gray-400 truncate">{bestMatchPlaylist.owner?.username || 'Playlist'}</div>
                                    </div>
                                  </button>
                                </div>
                              )}
                              {!bestMatchSong && !bestMatchArtist && !bestMatchAlbum && !bestMatchPlaylist && !searchLoading && (
                                <div className="p-6 text-center text-gray-400">No results found.</div>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* User Avatar */}
              <div className="flex items-center space-x-4">
                <div className="relative settings-dropdown">
                  <button 
                    className="text-gray-400 hover:text-white transition-colors"
                    onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
                  >
                  <Settings className="w-5 h-5" />
                </button>
                  {/* Settings Dropdown */}
                  {showSettingsDropdown && (
                    <div className="absolute right-0 top-10 w-64 bg-gradient-to-br from-[#181c2b] to-[#131326] bg-opacity-80 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl z-50">
                      <div className="p-4">
                        <h3 className="text-white font-semibold mb-3 text-sm bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">Settings</h3>
                        
                        {/* Popular Suggestions */}
                        <div className="space-y-2 mb-4">
                          <button className="w-full text-left px-3 py-2 text-gray-200 hover:text-white hover:bg-purple-500/20 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group">
                            <User className="w-4 h-4 group-hover:text-purple-300 transition-colors" />
                            <span>Profile Settings</span>
                          </button>
                          <button className="w-full text-left px-3 py-2 text-gray-200 hover:text-white hover:bg-purple-500/20 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group">
                            <Volume2 className="w-4 h-4 group-hover:text-purple-300 transition-colors" />
                            <span>Audio Quality</span>
                          </button>
                          <button className="w-full text-left px-3 py-2 text-gray-200 hover:text-white hover:bg-purple-500/20 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group">
                            <Download className="w-4 h-4 group-hover:text-purple-300 transition-colors" />
                            <span>Download Settings</span>
                          </button>
                          <button className="w-full text-left px-3 py-2 text-gray-200 hover:text-white hover:bg-purple-500/20 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group">
                            <Moon className="w-4 h-4 group-hover:text-purple-300 transition-colors" />
                            <span>Dark Mode</span>
                          </button>
                        </div>
                        
                        {/* Divider */}
                        <div className="border-t border-white/10 my-3"></div>
                        
                        {/* Account Actions */}
                        <div className="space-y-2">
                          <button className="w-full text-left px-3 py-2 text-gray-200 hover:text-white hover:bg-purple-500/20 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group">
                            <LogOut className="w-4 h-4 group-hover:text-purple-300 transition-colors" />
                            <span>Sign Out</span>
                          </button>
                          <button className="w-full text-left px-3 py-2 text-red-300 hover:text-red-200 hover:bg-red-500/30 hover:backdrop-blur-sm rounded-xl transition-all duration-300 text-sm flex items-center space-x-3 group">
                            <Trash2 className="w-4 h-4 group-hover:text-red-200 transition-colors" />
                            <span>Delete Account</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <button
                  className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden transition-transform duration-200 hover:scale-110 hover:ring-2 hover:ring-purple-400 cursor-pointer"
                  onClick={() => router.push('/profile')}
                  title="Go to Profile"
                >
                  {user && user.profile_picture ? (
                    <img src={user.profile_picture as string} alt="Profile" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <User className="w-5 h-5 text-white" />
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <div ref={mainScrollRef} className="flex-1 overflow-y-auto">
            <main>
            {loading ? (
              <div className="text-white p-8">Loading user...</div>
            ) : error ? (
              <div className="text-red-500 p-8">{error}</div>
            ) : !user ? (
              <div className="text-white p-8">No user data found.</div>
            ) : (
              <div className="p-6 space-y-8">
                {activeTab === 'home' && (
                  <>
                    {/* Home content - all the existing sections */}
                    {/* Quick Pick Section */}
                    <section>
                      <h2 className="text-2xl font-bold text-white mb-6">Jump back in</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.isArray(playlists) && playlists.slice(0, 6).map((playlist) => (
                          <div
                            key={playlist.id}
                            className="bg-white/5 hover:bg-white/10 rounded-lg p-3 flex items-center space-x-4 cursor-pointer transition-all group"
                            onClick={() => togglePlay(playlist.id)}
                          >
                            <div className={`w-16 h-16 bg-gradient-to-r ${getPlaylistColor(playlist)} rounded-lg flex items-center justify-center`}>
                              <Music className="w-8 h-8 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-white truncate">{playlist.title}</h3>
                              <p className="text-gray-400 text-sm">{playlist.total_tracks ?? 0} songs</p>
                            </div>
                            <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (libraryPlaylists.has(playlist.id)) {
                                    handleRemovePlaylist(playlist.id);
                                  } else {
                                    handleAddPlaylist(playlist.id);
                                  }
                                }}
                                className={`p-2 rounded-full transition-colors ${
                                  libraryPlaylists.has(playlist.id)
                                    ? 'text-green-400 hover:text-green-300'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                {libraryPlaylists.has(playlist.id) ? <Trash2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                              </button>
                              <button className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-full transition-all duration-200">
                                <Play className="w-4 h-4 ml-0.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Mood-based Playlists */}
                    <section>
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white">Playlists for your mood</h2>
                        <button className="text-gray-400 hover:text-white text-sm transition-colors">Show all</button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {Array.isArray(playlists) && playlists.slice(0, 4).map((playlist) => (
                          <div key={playlist.id} className="group cursor-pointer">
                            <div className={`bg-gradient-to-br ${getPlaylistColor(playlist)} rounded-2xl p-6 mb-4 relative overflow-hidden hover:scale-105 transition-transform`}>
                              <div className="flex items-center justify-between mb-4">
                                <div className="text-white">
                                  {getPlaylistIcon(playlist)}
                                </div>
                                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (libraryPlaylists.has(playlist.id)) {
                                        handleRemovePlaylist(playlist.id);
                                      } else {
                                        handleAddPlaylist(playlist.id);
                                      }
                                    }}
                                    className={`p-2 rounded-full transition-colors ${
                                      libraryPlaylists.has(playlist.id)
                                        ? 'text-green-400 hover:text-green-300 bg-white/20'
                                        : 'text-gray-400 hover:text-white hover:bg-white/10'
                                    }`}
                                  >
                                    {libraryPlaylists.has(playlist.id) ? <Trash2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                  </button>
                                  <button className="bg-gray-300 hover:bg-gray-400 text-gray-900 p-2 rounded-full transition-all duration-200">
                                    <Play className="w-5 h-5 ml-0.5 text-gray-900" />
                                  </button>
                                </div>
                              </div>
                              <h3 className="text-xl font-bold text-white mb-2">{playlist.title}</h3>
                              <p className="text-white/80 text-sm">{playlist.total_tracks ?? 0} songs</p>
                              <div className="absolute -bottom-4 -right-4 opacity-20">
                                <Music className="w-20 h-20" />
                              </div>
                            </div>
                            <p className="text-gray-400 text-sm px-2">{playlist.description || 'Curated playlist'}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Trending Now */}
                    <section>
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white flex items-center">
                          <TrendingUp className="w-6 h-6 mr-3 text-green-400" />
                          Trending Now
                        </h2>
                        <button className="text-gray-400 hover:text-white text-sm transition-colors">View chart</button>
                      </div>
                      <div className="bg-black/40 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                        <div className="divide-y divide-white/5">
                          {Array.isArray(trendingSongs) && trendingSongs.filter(song => typeof song.id === 'number' && !isNaN(song.id)).map((song, index) => (
                            <div key={song.id} className="p-4 hover:bg-white/5 transition-all group cursor-pointer">
                              <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-4 w-8">
                                  <span className={`font-bold text-lg ${index < 3 ? 'text-yellow-400' : 'text-gray-400'}`}>
                                    {index + 1}
                                  </span>
                                </div>
                                
                                <button
                                  onClick={() => togglePlay(song.id)}
                                    className="w-10 h-10 bg-gray-300 hover:bg-gray-400 text-gray-900 rounded-full flex items-center justify-center transition-all duration-200"
                                >
                                  {currentlyPlaying === song.id && isPlaying ? (
                                      <Pause className="w-4 h-4 text-gray-900" />
                                  ) : (
                                      <Play className="w-4 h-4 ml-0.5 text-gray-900" />
                                  )}
                                </button>
                                
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-white truncate group-hover:text-purple-400 transition-colors">
                                      {song.title}
                                    </h4>
                                    <div className="text-gray-400 text-sm truncate">
                                      {typeof song.artist === 'object' && song.artist?.id ? (
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            router.push(`/Artist/${song.artist.id.toString()}`);
                                          }}
                                          className="hover:underline hover:text-blue-400 transition-colors"
                                        >
                                          {getArtistName(song.artist)}
                                        </button>
                                      ) : (
                                        getArtistName(song.artist)
                                      )}
                                    </div>
                                </div>

                                <div className="text-right">
                                  <p className="text-white font-medium">{song.plays}</p>
                                  <p className="text-green-400 text-sm">{song.trend}</p>
                                </div>

                                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => toggleLike(song.id)}
                                    className={`p-2 rounded-full transition-colors ${
                                      likedSongs.has(song.id)
                                        ? 'text-red-400 hover:text-red-300'
                                        : 'text-gray-400 hover:text-white'
                                    }`}
                                  >
                                    <Heart className={`w-4 h-4 ${likedSongs.has(song.id) ? 'fill-current' : ''}`} />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (librarySongs.has(song.id)) {
                                        handleRemoveSong(song.id);
                                      } else {
                                        handleAddSong(song.id);
                                      }
                                    }}
                                    className={`p-2 rounded-full transition-colors ${
                                      librarySongs.has(song.id)
                                        ? 'text-green-400 hover:text-green-300'
                                        : 'text-gray-400 hover:text-white'
                                    }`}
                                  >
                                    {librarySongs.has(song.id) ? <Trash2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                  </button>
                                    <button 
                                      onClick={(e) => {
                                        console.log('Song three dots clicked!', song.id, song.title);
                                        handleDropdownClick(e, song.id, 'song');
                                      }}
                                      className="text-gray-400 hover:text-white p-2 rounded-full transition-colors"
                                    >
                                    <MoreHorizontal className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>

                    {/* New Releases */}
                    <section>
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white">New releases for you</h2>
                        <button className="text-gray-400 hover:text-white text-sm transition-colors">Show all</button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {Array.isArray(newReleases) && newReleases.filter(release => typeof release.id === 'number' && !isNaN(release.id)).map((release) => (
                          <div key={release.id} className="group cursor-pointer relative">
                            <div className="aspect-square bg-gradient-to-br from-gray-600 to-gray-800 rounded-2xl mb-4 flex items-center justify-center relative overflow-hidden hover:scale-105 transition-transform">
                              {release.cover_image ? (
                                <img src={release.cover_image} alt={release.title} className="absolute inset-0 w-full h-full object-cover" />
                              ) : (
                                <Disc3 className="w-16 h-16 text-white/50" />
                              )}
                              {/* Less visible plus/check button, bottom-left */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (librarySongs.has(release.id)) {
                                    handleRemoveSong(release.id);
                                  } else {
                                    handleAddSong(release.id);
                                  }
                                }}
                                className={`absolute bottom-2 left-2 z-20 p-1.5 rounded-full transition-all duration-300 bg-black/40 hover:bg-black/60 border border-white/5 opacity-60 group-hover:opacity-90 ${
                                  librarySongs.has(release.id)
                                    ? 'text-green-400 hover:text-green-300'
                                    : 'text-gray-200 hover:text-white'
                                }`}
                                style={{ backdropFilter: 'blur(2px)' }}
                                aria-label={librarySongs.has(release.id) ? 'In Library' : 'Add to Library'}
                              >
                                {librarySongs.has(release.id) ? (
                                  <Check className="w-4 h-4" />
                                ) : (
                                  <Plus className="w-4 h-4" />
                                )}
                              </button>
                              {/* Overlay for play and menu, only on hover */}
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                                <button
                                  className="bg-gray-300 hover:bg-gray-400 text-gray-900 p-3 rounded-full transition-all duration-200"
                                  onClick={e => { e.stopPropagation(); togglePlay(release.id); }}
                                >
                                  <Play className="w-6 h-6 ml-1 text-gray-900" />
                                </button>
                                <button 
                                  onClick={(e) => {
                                    console.log('Release three dots clicked!', release.id, release.title);
                                    handleDropdownClick(e, release.id, 'song');
                                  }}
                                  className="absolute top-3 left-3 text-gray-400 hover:text-purple-400 p-2 rounded-full hover:bg-white/10 transition-all duration-300"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </div>
                              {/* Restore label to original top-right position */}
                              <div className="absolute top-3 right-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-2 py-1 rounded-full text-xs font-medium z-10">
                                Track
                              </div>
                            </div>
                            <h3 className="font-semibold text-white mb-1 truncate">{release.title}</h3>
                            <div className="text-gray-400 text-sm truncate">
                              {typeof release.artist === 'object' && release.artist?.id ? (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/Artist/${release.artist.id.toString()}`);
                                  }}
                                  className="hover:underline hover:text-blue-400 transition-colors"
                                >
                                  {getArtistName(release.artist)}
                                </button>
                              ) : (
                                getArtistName(release.artist)
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Albums */}
                    <section>
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white">Featured Albums</h2>
                        <button className="text-gray-400 hover:text-white text-sm transition-colors">Show all</button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {Array.isArray(albums) && albums.map((album) => (
                          <div key={album.id} className="group cursor-pointer relative">
                            <div className="aspect-square bg-gradient-to-br from-gray-600 to-gray-800 rounded-2xl mb-4 flex items-center justify-center relative overflow-hidden hover:scale-105 transition-transform">
                              {album.cover_image ? (
                                <img src={album.cover_image} alt={album.title} className="absolute inset-0 w-full h-full object-cover" />
                              ) : (
                                <Disc3 className="w-16 h-16 text-white/50" />
                              )}
                              {/* Less visible plus/check button, bottom-left */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (libraryAlbums.has(album.id)) {
                                    handleRemoveAlbum(album.id);
                                  } else {
                                    handleAddAlbum(album.id);
                                  }
                                }}
                                className={`absolute bottom-2 left-2 z-20 p-1.5 rounded-full transition-all duration-300 bg-black/40 hover:bg-black/60 border border-white/5 opacity-60 group-hover:opacity-90 ${
                                  libraryAlbums.has(album.id)
                                    ? 'text-green-400 hover:text-green-300'
                                    : 'text-gray-200 hover:text-white'
                                }`}
                                style={{ backdropFilter: 'blur(2px)' }}
                                aria-label={libraryAlbums.has(album.id) ? 'In Library' : 'Add to Library'}
                              >
                                {libraryAlbums.has(album.id) ? (
                                  <Check className="w-4 h-4" />
                                ) : (
                                  <Plus className="w-4 h-4" />
                                )}
                              </button>
                              {/* Overlay for play and menu, only on hover */}
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                                <button
                                  className="bg-gray-300 hover:bg-gray-400 text-gray-900 p-3 rounded-full transition-all duration-200"
                                  onClick={e => { e.stopPropagation(); playRandomAlbumSong(album.id); }}
                                >
                                  <Play className="w-6 h-6 ml-1 text-gray-900" />
                                </button>
                                <button 
                                  onClick={(e) => {
                                    console.log('Album three dots clicked!', album.id, album.title);
                                    handleDropdownClick(e, album.id, 'album');
                                  }}
                                  className="absolute top-3 left-3 text-gray-400 hover:text-purple-400 p-2 rounded-full hover:bg-white/10 transition-all duration-300"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </div>
                              {/* Restore label to original top-right position */}
                              <div className="absolute top-3 right-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-2 py-1 rounded-full text-xs font-medium z-10">
                                Album
                              </div>
                            </div>
                            <h3 className="font-semibold text-white mb-1 truncate">{album.title}</h3>
                            <div className="text-gray-400 text-sm truncate">
                              {album.artist?.id ? (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/Artist/${album.artist.id.toString()}`);
                                  }}
                                  className="hover:underline hover:text-blue-400 transition-colors"
                                >
                                  {album.artist.name || 'Unknown Artist'}
                                </button>
                              ) : (
                                album.artist.name || 'Unknown Artist'
                              )}
                            </div>
                            <p className="text-gray-500 text-xs">
                              {album.release_date ? new Date(album.release_date).getFullYear() : ''} • {album.total_tracks ?? 0} track{(album.total_tracks ?? 0) !== 1 ? 's' : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Top Artists */}
                    <section>
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-white">Popular artists</h2>
                        <button className="text-gray-400 hover:text-white text-sm transition-colors">Show all</button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        {Array.isArray(topArtists) && topArtists.map((artist) => (
                            <div 
                              key={artist.id} 
                              className="text-center group cursor-pointer flex flex-col items-center"
                              onClick={() => router.push(`/Artist/${artist.id.toString()}`)}
                            >
                            <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center hover:scale-105 transition-transform overflow-hidden">
                              {artist.profile_picture ? (
                                <img src={artist.profile_picture} alt={artist.name} className="w-full h-full object-cover rounded-full" />
                              ) : (
                                <User className="w-16 h-16 text-white" />
                              )}
                            </div>
                            <div className="flex items-center justify-center space-x-2 mb-2">
                              <h3 className="font-semibold text-white text-sm">{artist.name}</h3>
                              {artist.verified && (
                                <Award className="w-4 h-4 text-blue-400" />
                              )}
                            </div>
                            <p className="text-gray-400 text-xs mb-1">{artist.followers_count} followers</p>
                            <p className="text-gray-500 text-xs mb-3">{typeof artist.bio === 'string' ? (artist.bio.length > 40 ? artist.bio.slice(0, 40) + '...' : artist.bio) : ''}</p>
                              <button 
                                className={`px-4 py-2 rounded-full text-sm transition-all hover:scale-105 w-full max-w-[120px] mx-auto block mt-2 
                                  ${artist.user_id !== undefined && followedArtists.has(Number(artist.user_id)) 
                                    ? 'bg-gradient-to-r from-[#232136] via-[#2a233a] to-[#181825] text-white border border-[#393552] shadow-md hover:from-[#2a233a] hover:via-[#393552] hover:to-[#232136] hover:shadow-lg' 
                                    : 'bg-transparent border border-gray-600 text-gray-300 hover:border-white hover:text-white'}`}
                                onClick={e => { if (artist.user_id !== undefined) handleFollow(e, Number(artist.user_id)); }}
                                disabled={artist.user_id === undefined}
                              >
                                {artist.user_id !== undefined && followedArtists.has(Number(artist.user_id)) ? 'Unfollow' : 'Follow'}
                              </button>
                              <button 
                                onClick={(e) => {
                                  handleDropdownClick(e, artist.id, 'artist');
                                }}
                                className="text-gray-400 hover:text-white p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100 mt-2"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
                )}
                {activeTab === 'library' && (
                  <div className="space-y-8">
                    {/* Library Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-3xl font-bold text-white mb-1">Your Library</h2>
                        <div className="flex items-center space-x-6 text-gray-400 text-sm">
                          <span><Heart className="inline w-4 h-4 mr-1 text-red-400" /> {likedSongsList.length} songs</span>
                          <span><Disc3 className="inline w-4 h-4 mr-1 text-blue-400" /> {libraryAlbums.size} albums</span>
                          <span><List className="inline w-4 h-4 mr-1 text-green-400" /> {libraryPlaylists.size} playlists</span>
                        </div>
                      </div>
                      <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full text-sm transition-colors flex items-center">
                        <Plus className="w-4 h-4 mr-1" /> Create Playlist
                      </button>
                    </div>

                    {/* Liked Songs */}
                    <section>
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                        <Heart className="w-5 h-5 mr-2 text-red-400" /> Liked Songs
                      </h3>
                      {librarySongObjects.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {librarySongObjects.map(song => (
                            <div key={song.id} className="bg-white/5 hover:bg-white/10 rounded-lg p-3 flex items-center space-x-4 cursor-pointer transition-all group">
                              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-600 rounded-lg flex items-center justify-center overflow-hidden relative">
                                {song.cover_image ? (
                                  <img src={song.cover_image} alt={song.title} className="absolute inset-0 w-full h-full object-cover rounded-lg" />
                                ) : (
                                  <Heart className="w-6 h-6 text-white fill-current z-10" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-white truncate">{song.title}</h3>
                                <p className="text-gray-400 text-sm truncate">{getArtistName(song.artist)}</p>
                              </div>
                              <button
                                onClick={e => { e.stopPropagation(); togglePlay(song.id); }}
                                className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-full transition-all duration-200 mr-2"
                              >
                                <Play className="w-4 h-4 ml-0.5" />
                              </button>
                              {librarySongs.has(song.id) && (
                                <button
                                  onClick={e => { e.stopPropagation(); handleRemoveSong(song.id); }}
                                  className="text-gray-400 hover:text-red-400 p-2 rounded-full transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-white/5 rounded-xl p-8 text-center">
                          <Heart className="w-10 h-10 mx-auto text-gray-400 mb-4" />
                          <h4 className="text-lg font-medium text-white mb-2">No liked songs yet</h4>
                          <p className="text-gray-400">Like songs to see them here</p>
                        </div>
                      )}
                    </section>

                    {/* Albums */}
                    <section>
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                        <Disc3 className="w-5 h-5 mr-2 text-blue-400" /> Albums
                      </h3>
                      {libraryAlbums.size > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                          {[...libraryAlbums].map(albumId => {
                            const album = albums.find(a => a.id === albumId);
                            return album ? (
                              <div
                                key={album.id}
                                className="bg-white/5 rounded-lg p-4 flex items-center space-x-4 cursor-pointer hover:bg-white/10 transition"
                              >
                                {album.cover_image ? (
                                  <img src={album.cover_image} alt={album.title} className="w-16 h-16 rounded-md object-cover" />
                                ) : (
                                  <Disc3 className="w-8 h-8 text-pink-400" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-white">{album.title}</div>
                                  <div className="text-gray-400 text-sm">{album.artist?.name || 'Unknown Artist'}</div>
                                </div>
                                <button
                                  onClick={e => { e.stopPropagation(); playRandomAlbumSong(album.id); }}
                                  className="bg-gray-300 hover:bg-gray-400 text-gray-900 p-2 rounded-full transition-all duration-200 mr-2"
                                  title="Play Album"
                                >
                                  <Play className="w-5 h-5 ml-0.5" />
                                </button>
                                <button
                                  onClick={e => { e.stopPropagation(); handleRemoveAlbum(album.id); }}
                                  className="text-gray-400 hover:text-red-400 p-2 rounded-full transition-colors"
                                  title="Remove from Library"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                            ) : null;
                          })}
                        </div>
                      ) : null}
                    </section>

                    {/* Playlists */}
                    <section>
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                        <List className="w-5 h-5 mr-2 text-green-400" /> Playlists
                      </h3>
                      {libraryPlaylists.size > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {[...libraryPlaylists].map(playlistId => {
                            const playlist = playlists.find(p => p.id === playlistId);
                            return playlist ? (
                              <div key={playlist.id} className="bg-white/5 hover:bg-white/10 rounded-lg p-3 flex items-center space-x-4 cursor-pointer transition-all group">
                                <div className={`w-16 h-16 bg-gradient-to-r ${getPlaylistColor(playlist)} rounded-lg flex items-center justify-center`}>
                                  <Music className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-white truncate">{playlist.title}</h3>
                                  <p className="text-gray-400 text-sm">{playlist.total_tracks ?? 0} songs</p>
                                </div>
                                <button
                                  onClick={e => { e.stopPropagation(); togglePlay(playlist.id); }}
                                  className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-full transition-all duration-200"
                                >
                                  <Play className="w-4 h-4 ml-0.5" />
                                </button>
                                {libraryPlaylists.has(playlist.id) && (
                                  <button
                                    onClick={e => { e.stopPropagation(); handleRemovePlaylist(playlist.id); }}
                                    className="bg-gray-800 hover:bg-red-700 text-white p-2 rounded-full transition-all duration-200"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            ) : null;
                          })}
                        </div>
                      ) : (
                        <div className="bg-white/5 rounded-xl p-8 text-center">
                          <List className="w-10 h-10 mx-auto text-gray-400 mb-4" />
                          <h4 className="text-lg font-medium text-white mb-2">No playlists yet</h4>
                          <p className="text-gray-400">Create or save playlists to see them here</p>
                        </div>
                      )}
                    </section>
                  </div>
                )}
              </div>
            )}
          </main>
          </div>
        </div>
      </div>

      {/* Bottom Player */}
      {currentlyPlaying && (
        <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/10 p-4 z-50">
          <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
            {/* Now Playing */}
            <div className="flex items-center space-x-4 flex-1 min-w-0">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center overflow-hidden">
                {(() => {
                  let song = Array.isArray(trendingSongs) ? trendingSongs.find(s => s.id === currentlyPlaying) : null;
                  if (!song && Array.isArray(newReleases)) {
                    song = newReleases.find(s => s.id === currentlyPlaying);
                  }
                  if (!song && Array.isArray(playlist)) {
                    song = playlist.find(s => s.id === currentlyPlaying);
                  }
                  return song && song.cover_image ? (
                    <img src={song.cover_image} alt={song.title} className="w-full h-full object-cover" />
                  ) : (
                    <Music className="w-8 h-8 text-white" />
                  );
                })()}
              </div>
              <div className="min-w-0">
                <h4 className="text-white font-medium truncate">
                  {(() => {
                    let song = Array.isArray(trendingSongs) ? trendingSongs.find(s => s.id === currentlyPlaying) : null;
                    if (!song && Array.isArray(newReleases)) {
                      song = newReleases.find(s => s.id === currentlyPlaying);
                    }
                    if (!song && Array.isArray(playlist)) {
                      song = playlist.find(s => s.id === currentlyPlaying);
                    }
                    return song ? song.title : 'Unknown Track';
                  })()}
                </h4>
                <p className="text-gray-400 text-sm truncate">
                  {(() => {
                    let song = Array.isArray(trendingSongs) ? trendingSongs.find(s => s.id === currentlyPlaying) : null;
                    if (!song && Array.isArray(newReleases)) {
                      song = newReleases.find(s => s.id === currentlyPlaying);
                    }
                    if (!song && Array.isArray(playlist)) {
                      song = playlist.find(s => s.id === currentlyPlaying);
                    }
                    if (!song) return 'Unknown Artist';
                    return getArtistName(song.artist);
                  })()}
                </p>
              </div>
              <button
                onClick={() => toggleLike(currentlyPlaying)}
                className={`p-2 rounded-full transition-colors ${
                  likedSongs.has(currentlyPlaying)
                    ? 'text-red-400 hover:text-red-300'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${likedSongs.has(currentlyPlaying) ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Player Controls */}
            <div className="flex flex-col items-center space-y-3 flex-1">
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => setIsShuffle(!isShuffle)}
                  className={`transition-colors rounded-full p-2 ${isShuffle ? 'bg-purple-700 text-white' : 'text-gray-400 hover:text-white'}`}
                  aria-label="Shuffle"
                >
                  <Shuffle className="w-5 h-5" />
                </button>
                <button onClick={playPrev} className="text-gray-400 hover:text-white transition-colors" aria-label="Previous">
                  <SkipBack className="w-6 h-6" />
                </button>
                <button
                  onClick={() => togglePlay()}
                  className="bg-gradient-to-r from-purple-700 via-purple-600 to-purple-800 hover:from-purple-800 hover:via-purple-700 hover:to-purple-900 text-white p-3 rounded-full hover:scale-110 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/50 transform shadow-lg"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                </button>
                <button onClick={playNext} className="text-gray-400 hover:text-white transition-colors" aria-label="Next">
                  <SkipForward className="w-6 h-6" />
                </button>
                <button
                  onClick={() => setIsRepeat(!isRepeat)}
                  className={`transition-colors rounded-full p-2 ${isRepeat ? 'bg-purple-700 text-white' : 'text-gray-400 hover:text-white'}`}
                  aria-label="Repeat"
                >
                  <Repeat className="w-5 h-5" />
                </button>
                <button
                  onClick={goToSongPage}
                  className="text-gray-400 hover:text-white transition-colors rounded-full p-2"
                  aria-label="Go to Song Page"
                >
                  <Maximize2 className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center space-x-3 w-full max-w-lg">
                <span className="text-gray-400 text-xs w-10 text-right">{formatTime(currentTime)}</span>
                <div
                  className="flex-1 h-1 bg-gray-700 rounded-full cursor-pointer group"
                  onClick={e => {
                    const audio = audioRef.current;
                    if (!audio) return;
                    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                    const percent = (e.clientX - rect.left) / rect.width;
                    const seekTime = percent * duration;
                    audio.currentTime = seekTime;
                    setCurrentTime(seekTime);
                  }}
                >
                  <div
                    className="h-full bg-white rounded-full transition-all group-hover:bg-green-400"
                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-gray-400 text-xs w-10">{formatTime(duration)}</span>
              </div>
            </div>

            {/* Volume & Options */}
            <div className="flex items-center space-x-4 flex-1 justify-end">
              <div className="flex items-center space-x-3">
                <Volume2 className="w-5 h-5 text-gray-400" />
                <div className="w-24 h-1 bg-gray-700 rounded-full cursor-pointer group" onClick={handleVolumeBar}>
                  <div 
                    className="h-full bg-white rounded-full group-hover:bg-green-400 transition-colors"
                    style={{ width: `${volume * 100}%` }}
                  />
                </div>
              </div>
              <button className="text-gray-400 hover:text-white transition-colors">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreatePlaylist && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900/95 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md border border-white/20 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6">Create playlist</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">Give your playlist a name</label>
                <input
                  type="text"
                  placeholder="My Playlist #1"
                  className="w-full bg-black/40 border border-gray-600 rounded-xl p-4 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">Description</label>
                <textarea
                  placeholder="Add an optional description"
                  className="w-full bg-black/40 border border-gray-600 rounded-xl p-4 text-white placeholder-gray-400 resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all"
                  rows={3}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Make private</span>
                <button className="relative w-12 h-6 bg-gray-600 rounded-full transition-colors focus:outline-none">
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform" />
                </button>
              </div>
            </div>
            <div className="flex space-x-4 mt-8">
              <button
                onClick={() => setShowCreatePlaylist(false)}
                className="flex-1 bg-transparent border border-gray-600 text-gray-300 hover:border-white hover:text-white py-3 px-6 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowCreatePlaylist(false)}
                className="flex-1 bg-white text-black hover:bg-gray-200 py-3 px-6 rounded-xl font-medium transition-all"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Free Plan Reminder */}
      {isPlaying && (
        <div className="fixed top-20 right-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-xl rounded-2xl p-4 border border-yellow-500/30 max-w-sm z-40 animate-slide-in">
          <div className="flex items-start space-x-3">
            <Zap className="w-5 h-5 text-yellow-400 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-white mb-1">Free listening</h4>
              <p className="text-gray-300 text-sm mb-3">
                Enjoying the music? Upgrade to Premium for unlimited, ad-free listening.
              </p>
              <button className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Try Premium
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Dropdown Menu */}
      {activeDropdown && (() => {
        const [itemType, itemId] = activeDropdown.split('-');
        let item: Song | Album | Artist | Playlist | undefined = undefined;
        
        if (itemType === 'song') {
          item = [...(trendingSongs || []), ...(newReleases || [])].find(s => s.id === parseInt(itemId));
        } else if (itemType === 'album') {
          item = (albums || []).find(a => a.id === parseInt(itemId));
        } else if (itemType === 'artist') {
          item = (topArtists || []).find(a => a.id === parseInt(itemId));
        } else if (itemType === 'playlist') {
          item = (playlists || []).find(p => p.id === parseInt(itemId));
        }

        if (!item) {
          console.log('No item found for dropdown:', { itemType, itemId });
          return null;
        }

        return (
          <DropdownMenu
            isOpen={true}
            position={dropdownPosition}
            item={item}
            itemType={itemType}
            onAction={handleMenuAction}
            onClose={closeDropdown}
            likedSongs={likedSongs}
          />
        );
      })()}

      {/* Custom Styles */}
      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.5s ease-out;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #444;
          border-radius: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #18181b;
        }
        .scrollbar-thin {
          scrollbar-width: thin;
          scrollbar-color: #444 #18181b;
        }
      `}</style>
      <audio
        ref={audioRef}
        style={{ display: 'none' }}
      />
      <ToastContainer position="top-right" autoClose={2500} hideProgressBar={false} newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover theme="dark" />
      <ToastContainer position="bottom-right" autoClose={2500} hideProgressBar theme="dark" />
    </div>
  );
};

export default FreeUserHomepage;