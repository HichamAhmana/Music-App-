"use client";
import { useState, useEffect, Fragment } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/navigation';
import { 
  Shield, 
  Users, 
  Music, 
  BarChart3, 
  Settings, 
  TrendingUp,
  Ban,
  CheckCircle,
  XCircle,
  Search,
  Trash2,
  Edit3,
  LogOut,
  Database,
  Flag,
  Play,
  Bell,
  Upload
} from 'lucide-react';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalSongs: number;
  publicSongs: number;
  totalUploads: number;
  flaggedContent: number;
  serverLoad: number;
  storageUsed: number;
}

interface UserData {
  id: string;
  username: string;
  email: string;
  isActive: boolean;
  isStaff: boolean;
  dateJoined: string;
  lastLogin: string;
  songCount: number;
  totalPlays: number;
  isSuperuser: boolean;
  profile_picture?: string;
}

interface SongData {
  id: string;
  title: string;
  artist: string;
  uploader: string;
  isPublic: boolean;
  isFlagged: boolean;
  uploadDate: string;
  plays: number;
  likes: number;
  fileSize: number;
  status: 'approved' | 'pending' | 'rejected';
  cover_image?: string;
  audio_file?: string;
  flag_reason?: string;
}

interface ArtistData {
  id: string;
  name: string;
  bio: string;
  verified: boolean;
  song_count: number;
  total_plays: number;
  isSuperuser: boolean;
}

// Add Modal component for CRUD popups
const Modal = ({
  open,
  onClose,
  children,
  title,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm transition-all">
      <div className="bg-gradient-to-br from-[#232323] via-[#181818] to-[#2d1a3a] rounded-2xl shadow-2xl p-8 w-full max-w-lg relative border border-[#a259ff]/30">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-[#a259ff] text-2xl font-bold"
        >
          &times;
        </button>
        {title && <h2 className="text-xl font-bold text-white mb-4">{title}</h2>}
        {children}
      </div>
    </div>
  );
};

// Add at the top (after imports)
interface Artist {
  id: number;
  name: string;
  bio: string;
  created_at: string;
  verified: boolean;
  // Add other fields as needed
}

// Add AlbumData interface at the top
interface AlbumData {
  id: string;
  title: string;
  artist: string;
  artist_id: string;
  cover_image?: string;
  release_date: string;
  genre: string;
  genre_id: string;
  description: string;
  total_tracks?: number;
  duration?: number;
}

// Add at the top (after imports)
interface GenreData {
  id: string;
  name: string;
}

// Re-add PendingArtistsSection at the top of the file
function PendingArtistsSection() {
  const [pendingArtists, setPendingArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8000/api/artists/?verified=false")
      .then(res => res.json())
      .then(data => setPendingArtists(data.results || data))
      .finally(() => setLoading(false));
  }, []);

  const approveArtist = async (artistId: number) => {
    await fetch(`http://localhost:8000/api/artists/${artistId}/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({ verified: true }),
    });
    setPendingArtists(pendingArtists.filter(a => a.id !== artistId));
  };

  if (loading) return <div className="mb-6">Loading pending artists...</div>;
  if (pendingArtists.length === 0) return <div className="mb-6">No pending artists.</div>;

  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold mb-4">Pending Artist Approvals</h2>
      <table className="w-full text-left border border-gray-700">
        <thead>
          <tr className="bg-gray-900 text-white">
            <th className="p-2">Name</th>
            <th className="p-2">Bio</th>
            <th className="p-2">Requested At</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {pendingArtists.map(artist => (
            <tr key={artist.id} className="border-t border-gray-800">
              <td className="p-2">{artist.name}</td>
              <td className="p-2 max-w-xs truncate">{artist.bio}</td>
              <td className="p-2">{artist.created_at ? new Date(artist.created_at).toLocaleString() : "-"}</td>
              <td className="p-2">
                <button onClick={() => approveArtist(artist.id)} className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded">Approve</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminHomePage() {
  const [admin, setAdmin] = useState<UserData | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // 2. Add missing useState hooks at the top of AdminHomePage
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // 2. Add or restore useState hooks for 'selectedEntity', 'setSelectedEntity' at the top of the component
  const [selectedEntity, setSelectedEntity] = useState<unknown>(null);

  // 1. Restore the useState hook for setFloatingElements
  const [floatingElements, setFloatingElements] = useState<{id:number,x:number,y:number,size:number,speed:number,opacity:number,rotation:number}[]>([]);
  // 2. Restore the useState hook for statusFilter
  const [statusFilter, setStatusFilter] = useState<string>('');

  // AUTH GUARD: Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    let userData = localStorage.getItem('user') || sessionStorage.getItem('user');

    // If userData is missing or missing is_staff/is_superuser, fetch user info and reload
    let needsUserRefresh = false;
    try {
      if (userData) {
        const parsed = JSON.parse(userData);
        if (typeof parsed.is_staff === 'undefined' && typeof parsed.is_superuser === 'undefined') {
          needsUserRefresh = true;
        }
      } else if (token) {
        needsUserRefresh = true;
      }
    } catch { needsUserRefresh = true; }

    if (token && needsUserRefresh) {
      fetch('http://localhost:8000/api/users/me/', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch user');
          return res.json();
        })
        .then(user => {
          localStorage.setItem('user', JSON.stringify(user));
          window.location.reload();
        })
        .catch(() => {
          setIsAuthenticated(false);
          setError('Session expired. Please log in again.');
          setTimeout(() => {
            router.push('/login');
          }, 2000);
        });
      return;
    }

    if (!token || !userData) {
      setIsAuthenticated(false);
      setError('Please log in to access the admin dashboard.');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
      return;
    }
    try {
      const parsedUser = JSON.parse(userData);
      const isAdmin = parsedUser.is_staff || parsedUser.is_superuser || parsedUser.isStaff || parsedUser.isSuperuser;
      if (!isAdmin) {
        setIsAuthenticated(false);
        setError('You need admin privileges to access this dashboard.');
        setTimeout(() => {
          router.push('/HomePage');
        }, 2000);
        return;
      }
      setAdmin(parsedUser);
      setIsAuthenticated(true);
    } catch (err) {
      setIsAuthenticated(false);
      setError('Invalid user data. Please log in again.');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    }
  }, [router]);

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalSongs: 0,
    publicSongs: 0,
    totalUploads: 0,
    flaggedContent: 0,
    serverLoad: 0,
    storageUsed: 0,
  });
  const [recentUsers, setRecentUsers] = useState<UserData[]>([]);
  const [recentSongs, setRecentSongs] = useState<SongData[]>([]);
  const [flaggedContent, setFlaggedContent] = useState<SongData[]>([]);
  const [recentArtists, setRecentArtists] = useState<ArtistData[]>([]);
  const [editArtist, setEditArtist] = useState<ArtistData | null>(null);
// ALBUM CRUD STATE AND HANDLERS GO HERE

const [recentAlbums, setRecentAlbums] = useState<AlbumData[]>([]);
const [albumForm, setAlbumForm] = useState<{
  title: string;
  artist: string;
  artist_id: string;
  cover_image: string | File;
  release_date: string;
  genre: string;
  genre_id: string;
  description: string;
}>({
  title: '',
  artist: '',
  artist_id: '',
  cover_image: '',
  release_date: '',
  genre: '',
  genre_id: '',
  description: '',
});
const [editAlbum, setEditAlbum] = useState<AlbumData | null>(null);
const [showAlbumModal, setShowAlbumModal] = useState(false);
const [albumModalMode, setAlbumModalMode] = useState<'add' | 'edit' | 'delete' | null>(null);
const [artists, setArtists] = useState<ArtistData[]>([]);
const [genres, setGenres] = useState<GenreData[]>([]);

useEffect(() => {
  fetch('http://localhost:8000/api/artists/')
    .then(res => res.json())
    .then(data => setArtists(data.results || data))
    .catch(() => setArtists([]));
  fetch('http://localhost:8000/api/genres/')
    .then(res => res.json())
    .then(data => setGenres(data.results || data))
    .catch(() => setGenres([]));
}, []);

const openAddAlbum = () => {
  setEditAlbum(null);
  setAlbumForm({ title: '', artist: '', artist_id: '', cover_image: '', release_date: '', genre: '', genre_id: '', description: '' });
  setAlbumModalMode('add');
  setShowAlbumModal(true);
};

const openEditAlbum = (album: AlbumData) => {
  setEditAlbum(album);
  setAlbumForm({
    title: album.title || '',
    artist: album.artist || '',
    artist_id: album.artist_id || '',
    cover_image: album.cover_image || '',
    release_date: album.release_date || '',
    genre: album.genre || '',
    genre_id: album.genre_id || '',
    description: album.description || '',
  });
  setAlbumModalMode('edit');
  setShowAlbumModal(true);
};

const openDeleteAlbum = (album: AlbumData) => {
  setEditAlbum(album);
  setAlbumModalMode('delete');
  setShowAlbumModal(true);
};

const handleAlbumFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  const { name, value, type } = e.target;
  if (type === 'file' && (e.target as HTMLInputElement).files) {
    setAlbumForm(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).files?.[0] }));
  } else {
    setAlbumForm(prev => ({ ...prev, [name]: value }));
  }
};

const handleAlbumFormSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const token = localStorage.getItem('authToken');
  const method = editAlbum ? 'PUT' : 'POST';
  const url = editAlbum
    ? `http://localhost:8000/api/albums/${editAlbum.id}/`
    : 'http://localhost:8000/api/albums/';
  const formData = new FormData();
  formData.append('title', albumForm.title);
  formData.append('artist_id', albumForm.artist_id);
  if (albumForm.genre_id) formData.append('genre_id', albumForm.genre_id);
  if (albumForm.release_date) formData.append('release_date', albumForm.release_date);
  if (albumForm.description) formData.append('description', albumForm.description);
  if (albumForm.cover_image && typeof albumForm.cover_image !== 'string') formData.append('cover_image', albumForm.cover_image);
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData,
    });
    const responseData = await res.json().catch(() => ({}));
    if (res.ok) {
      setEditAlbum(null);
      setShowAlbumModal(false);
      setAlbumModalMode(null);
      setAlbumForm({ title: '', artist: '', artist_id: '', cover_image: '', release_date: '', genre: '', genre_id: '', description: '' });
      fetchAdminData();
      alert(editAlbum ? 'Album updated successfully.' : 'Album created successfully.');
    } else {
      if (res.status === 400) {
        const errorMessages = Object.entries(responseData)
          .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
          .join('\n');
        alert(`Validation errors:\n${errorMessages}`);
      } else if (res.status === 403) {
        alert('Permission denied. You need admin privileges to modify albums.');
      } else {
        alert(`Failed to save album: ${responseData.detail || 'Unknown error'}`);
      }
    }
  } catch (err) {
    alert('Error saving album.');
    console.error(err);
  }
};

const handleDeleteAlbumInline = async () => {
  if (!editAlbum) return;
  const token = localStorage.getItem('authToken');
  try {
    const res = await fetch(`http://localhost:8000/api/albums/${editAlbum.id}/`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (res.ok) {
      setEditAlbum(null);
      setShowAlbumModal(false);
      setAlbumModalMode(null);
      fetchAdminData();
      alert('Album deleted successfully.');
    } else {
      const errorData = await res.json().catch(() => ({}));
      if (res.status === 403) {
        alert('Permission denied. You need admin privileges to delete albums.');
      } else if (res.status === 400) {
        alert(`Failed to delete album: ${errorData.detail || 'Album is referenced by other objects.'}`);
      } else {
        alert(`Failed to delete album: ${errorData.detail || 'Unknown error'}`);
      }
    }
  } catch (err) {
    alert('Error deleting album.');
    console.error(err);
  }
};
  const [artistForm, setArtistForm] = useState({ name: '', bio: '', verified: false });
  const [showDeleteArtist, setShowDeleteArtist] = useState<ArtistData | null>(null);
  
  // Add state for user CRUD
  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    isStaff: false,
    isSuperuser: false,
    password: '',
    password_confirm: '',
  });
  const [editUser, setEditUser] = useState<UserData | null>(null);

  // Add state for song CRUD
  const [songForm, setSongForm] = useState({
    title: '',
    artist: '',
    uploader: '',
    isPublic: false,
    isFlagged: false,
    status: 'pending',
    isApproved: false,
  });
  const [editSong, setEditSong] = useState<SongData | null>(null);

  const handleUserFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setUserForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  // User modal state
  const [showUserModal, setShowUserModal] = useState(false);
  const [userModalMode, setUserModalMode] = useState<'add' | 'edit' | 'delete' | null>(null);

  // Update openEditUser and openAddUser
  const openAddUser = () => {
    setEditUser(null);
    setUserForm({ username: '', email: '', isStaff: false, isSuperuser: false, password: '', password_confirm: '' });
    setUserModalMode('add');
    setShowUserModal(true);
  };
  const openEditUser = (user: UserData) => {
    setEditUser(user);
    setUserForm({ username: user.username, email: user.email, isStaff: user.isStaff, isSuperuser: user.isSuperuser, password: '', password_confirm: '' });
    setUserModalMode('edit');
    setShowUserModal(true);
  };
  const openDeleteUser = (user: UserData) => {
    setEditUser(user);
    setUserModalMode('delete');
    setShowUserModal(true);
  };

  // Update handleUserFormSubmit for modal
  const handleUserFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('authToken');
    const method = editUser ? 'PUT' : 'POST';
    const url = editUser ? `http://localhost:8000/api/users/${editUser.id}/` : 'http://localhost:8000/api/users/';
    
    // Convert camelCase to snake_case for backend
    const backendData = userModalMode === 'add'
      ? {
          username: userForm.username,
          email: userForm.email,
          is_staff: userForm.isStaff,
          is_superuser: userForm.isSuperuser,
          password: userForm.password,
          password_confirm: userForm.password_confirm,
        }
      : {
          username: userForm.username,
          email: userForm.email,
          is_staff: userForm.isStaff,
          is_superuser: userForm.isSuperuser,
        };
    
    console.log('Submitting user form:', method, url, backendData);
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(backendData),
    });
    
    const responseData = await res.json().catch(() => ({}));
    console.log('User form response:', res.status, responseData);
    
    if (res.ok) {
      setEditUser(null);
      setUserForm({ username: '', email: '', isStaff: false, isSuperuser: false, password: '', password_confirm: '' });
      setShowUserModal(false);
      setUserModalMode(null);
      fetchAdminData();
      alert(editUser ? 'User updated successfully.' : 'User created successfully.');
    } else {
      console.error('User save error:', res.status, responseData);
      if (res.status === 403) {
        alert('Permission denied. You need admin privileges to modify users.');
      } else if (res.status === 400) {
        const errorMessages = Object.entries(responseData)
          .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
          .join('\n');
        alert(`Validation errors:\n${errorMessages}`);
      } else {
        alert(`Failed to save user: ${responseData.detail || 'Unknown error'}`);
      }
    }
  };

  // Update handleDeleteUserInline with error handling and logging
  const handleDeleteUserInline = async () => {
    if (!editUser) return;
    const token = localStorage.getItem('authToken');
    
    // Check if user is trying to delete themselves
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (currentUser.id === editUser.id) {
      alert('You cannot delete your own account.');
      return;
    }
    
    try {
      console.log('Attempting to delete user:', editUser.id);
      const res = await fetch(`http://localhost:8000/api/users/${editUser.id}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json().catch(() => null);
      console.log('User delete response:', res.status, data);
      if (res.ok) {
        setEditUser(null);
        setShowUserModal(false);
        setUserModalMode(null);
        fetchAdminData();
        alert('User deleted successfully.');
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error('User delete error:', res.status, errorData);
        if (res.status === 403) {
          alert('Permission denied. You need admin privileges to delete users.');
        } else {
          alert(`Failed to delete user: ${errorData.detail || 'Unknown error'}`);
        }
      }
    } catch (err) {
      alert('Error deleting user.');
      console.error(err);
    }
  };

  // Initialize floating elements
  useEffect(() => {
    const elements = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 25 + 10,
      speed: Math.random() * 0.3 + 0.1,
      opacity: Math.random() * 0.15 + 0.05,
      rotation: Math.random() * 360,
    }));
    setFloatingElements(elements);
  }, []);

  // Animate floating elements
  useEffect(() => {
    const interval = setInterval(() => {
      setFloatingElements((prev: {id:number,x:number,y:number,size:number,speed:number,opacity:number,rotation:number}[]) =>
        prev.map((element: {id:number,x:number,y:number,size:number,speed:number,opacity:number,rotation:number}) => ({
          ...element,
          y: element.y < -element.size ? window.innerHeight + element.size : element.y - element.speed,
          rotation: element.rotation + 0.3,
        }))
      );
    }, 60);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
    fetchAdminData();
      // Check if current user has admin permissions
      checkAdminPermissions();
    }
  }, [isAuthenticated]);

  const checkAdminPermissions = async () => {
    const token = localStorage.getItem('authToken');
    try {
      const res = await fetch('http://localhost:8000/api/whoami/', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const userData = await res.json();
        console.log('Current user data:', userData);
        // Store user data in localStorage for permission checks
        localStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (err) {
      console.error('Error checking admin permissions:', err);
    }
  };

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      // Fetch admin statistics
      const statsResponse = await fetch('http://localhost:8000/api/admin/stats/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }
      // Fetch recent users
      const usersResponse = await fetch('http://localhost:8000/api/admin/users/recent/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        // Map API fields to UserData interface
        const mappedUsers = (usersData.results || usersData || []).map((user: any) => ({
          ...user,
          dateJoined: user.date_joined,
          isStaff: user.is_staff,
          isSuperuser: user.is_superuser,
        }));
        setRecentUsers(mappedUsers);
      }
      // Fetch recent songs
      const songsResponse = await fetch('http://localhost:8000/api/admin/songs/recent/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (songsResponse.ok) {
        const songsData = await songsResponse.json();
        // Map API fields to SongData interface with correct extraction
        const mappedSongs = (songsData.results || songsData || []).map((song: any) => ({
          ...song,
          title: song.title,
          artist: song.artist?.name || '',
          uploader: song.uploaded_by?.username || '',
          uploadDate: song.created_at,
          isPublic: song.is_public,
          isFlagged: song.is_flagged,
          status: song.status,
          cover_image: song.cover_image,
          audio_file: song.audio_file,
          plays: song.play_count,
          likes: song.likes_count,
          fileSize: song.file_size,
          flag_reason: song.flag_reason, // will be undefined unless present
        }));
        setRecentSongs(mappedSongs);
      }
      // Fetch flagged content
      const flaggedResponse = await fetch('http://localhost:8000/api/admin/content/flagged/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (flaggedResponse.ok) {
        const flaggedData = await flaggedResponse.json();
        // Map API fields to SongData interface with correct extraction
        const mappedFlagged = (flaggedData.results || flaggedData || []).map((song: any) => ({
          ...song,
          title: song.title,
          artist: song.artist?.name || '',
          uploader: song.uploaded_by?.username || '',
          uploadDate: song.created_at,
          isPublic: song.is_public,
          isFlagged: song.is_flagged,
          status: song.status,
          cover_image: song.cover_image,
          audio_file: song.audio_file,
          plays: song.play_count,
          likes: song.likes_count,
          fileSize: song.file_size,
          flag_reason: song.flag_reason, // will be undefined unless present
        }));
        setFlaggedContent(mappedFlagged);
      }
      // Fetch recent artists
      const artistsResponse = await fetch('http://localhost:8000/api/artists/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (artistsResponse.ok) {
        const artistsData = await artistsResponse.json();
        const mappedArtists = (artistsData.results || artistsData || []).map((artist: any) => ({
          ...artist,
          song_count: artist.song_count,
          total_plays: artist.total_plays,
          isSuperuser: artist.is_superuser,
        }));
        setRecentArtists(mappedArtists);
      }
      // Fetch recent albums
      const albumsResponse = await fetch('http://localhost:8000/api/albums/', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (albumsResponse.ok) {
        const albumsData = await albumsResponse.json();
        const mappedAlbums = (albumsData.results || albumsData || []).map((album: any) => ({
          ...album,
          artist: album.artist?.name || 'Unknown Artist',
          artist_id: album.artist?.id?.toString() || '',
          genre: album.genre?.name || '',
          genre_id: album.genre?.id?.toString() || '',
          cover_image: album.cover_image,
          release_date: album.release_date,
          description: album.description,
          total_tracks: album.total_tracks,
          duration: album.duration,
        }));
        setRecentAlbums(mappedAlbums);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserAction = async (userId: string, action: 'activate' | 'deactivate' | 'delete') => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:8000/api/admin/users/${userId}/${action}/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        fetchAdminData(); // Refresh data
      }
    } catch (err) {
      console.error(`Error ${action} user:`, err);
    }
  };

  const handleContentModeration = async (songId: string, action: 'approve' | 'reject' | 'delete') => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:8000/api/admin/content/${songId}/${action}/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        fetchAdminData(); // Refresh data
      }
    } catch (err) {
      console.error(`Error ${action} content:`, err);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString();
  };

  // Add handlers for artist CRUD:
  const [showArtistModal, setShowArtistModal] = useState(false);
  const [artistModalMode, setArtistModalMode] = useState<'add' | 'edit' | 'delete' | null>(null);

  const openAddArtist = () => {
    setEditArtist(null);
    setArtistForm({ name: '', bio: '', verified: false });
    setArtistModalMode('add');
    setShowArtistModal(true);
  };
  const openEditArtist = (artist: ArtistData) => {
    setEditArtist(artist);
    setArtistForm({ name: artist.name, bio: artist.bio, verified: artist.verified });
    setArtistModalMode('edit');
    setShowArtistModal(true);
  };
  const openDeleteArtist = (artist: ArtistData) => {
    setEditArtist(artist);
    setArtistModalMode('delete');
    setShowArtistModal(true);
  };
  const handleArtistFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setArtistForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };
  const handleArtistFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('authToken');
    const method = editArtist ? 'PUT' : 'POST';
    const url = editArtist ? `http://localhost:8000/api/artists/${editArtist.id}/` : 'http://localhost:8000/api/artists/';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(artistForm),
    });
    if (res.ok) {
      setEditArtist(null);
      setShowArtistModal(false);
      setArtistModalMode(null);
      fetchAdminData();
    } else {
      alert('Failed to save artist.');
    }
  };
  const handleDeleteArtistInline = async () => {
    if (!editArtist) return;
    const token = localStorage.getItem('authToken');
    try {
      const res = await fetch(`http://localhost:8000/api/artists/${editArtist.id}/`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
      const data = await res.json().catch(() => null);
      console.log('Artist delete response:', res.status, data);
      if (res.ok) {
        setEditArtist(null);
        setShowArtistModal(false);
        setArtistModalMode(null);
    fetchAdminData();
        alert('Artist deleted successfully.');
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error('Artist delete error:', res.status, errorData);
        if (res.status === 403) {
          alert('Permission denied. You need admin privileges to delete artists.');
        } else if (res.status === 400) {
          alert(`Failed to delete artist: ${errorData.detail || 'Artist is referenced by other objects.'}`);
        } else {
          alert(`Failed to delete artist: ${errorData.detail || 'Unknown error'}`);
        }
      }
    } catch (err) {
      alert('Error deleting artist.');
      console.error(err);
    }
  };

  // Add handlers for song CRUD:
  const [showSongModal, setShowSongModal] = useState(false);
  const [songModalMode, setSongModalMode] = useState<'add' | 'edit' | 'delete' | null>(null);

  const openAddSong = () => {
    setEditSong(null);
    setSongForm({ title: '', artist: '', uploader: '', isPublic: false, isFlagged: false, status: 'pending', isApproved: false });
    setSongModalMode('add');
    setShowSongModal(true);
  };
  const openEditSong = (song: SongData) => {
    setEditSong(song);
    setSongForm({ title: song.title, artist: song.artist || 'Unknown Artist', uploader: song.uploader || 'Unknown Artist', isPublic: song.isPublic, isFlagged: song.isFlagged, status: song.status, isApproved: false });
    setSongModalMode('edit');
    setShowSongModal(true);
  };
  const openDeleteSong = (song: SongData) => {
    setEditSong(song);
    setSongModalMode('delete');
    setShowSongModal(true);
  };
  const handleSongFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSongForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };
  const handleSongFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('authToken');
    const method = editSong ? 'PUT' : 'POST';
    const url = editSong ? `http://localhost:8000/api/songs/${editSong.id}/` : 'http://localhost:8000/api/songs/';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(songForm),
    });
    if (res.ok) {
      setEditSong(null);
      setShowSongModal(false);
      setSongModalMode(null);
      fetchAdminData();
    } else {
      alert('Failed to save song.');
    }
  };
  const handleDeleteSongInline = async () => {
    if (!editSong) return;
    const token = localStorage.getItem('authToken');
    try {
      const res = await fetch(`http://localhost:8000/api/songs/${editSong.id}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json().catch(() => null);
      console.log('Song delete response:', res.status, data);
      if (res.ok) {
        setEditSong(null);
        setShowSongModal(false);
        setSongModalMode(null);
        fetchAdminData();
      } else {
        alert('Failed to delete song.');
      }
    } catch (err) {
      alert('Error deleting song.');
      console.error(err);
    }
  };

  // Filtered flagged content
  const filteredFlaggedContent = flaggedContent.filter(song => {
    const matchesSearch =
      song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.uploader.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? song.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  // Sidebar links (moved entity switcher here)
  const sidebarLinks = [
    { name: 'Dashboard', icon: <BarChart3 className="w-5 h-5 text-[#a259ff]" />, tab: 'dashboard' },
    { name: 'Users', icon: <Users className="w-5 h-5 text-[#a259ff]" />, tab: 'users' },
    { name: 'Artists', icon: <Users className="w-5 h-5 text-[#a259ff]" />, tab: 'artists' },
    { name: 'Songs', icon: <Music className="w-5 h-5 text-[#a259ff]" />, tab: 'songs' },
    { name: 'Albums', icon: <Database className="w-5 h-5 text-[#a259ff]" />, tab: 'albums' }, // <-- Added Albums button
    { name: 'Flagged', icon: <Flag className="w-5 h-5 text-[#ff6b6b]" />, tab: 'content' },
    { name: 'Analytics', icon: <TrendingUp className="w-5 h-5 text-[#a259ff]" />, tab: 'analytics' },
    { name: 'Settings', icon: <Settings className="w-5 h-5 text-[#a259ff]" />, tab: 'settings' },
  ];

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error}</div>
          <button
            onClick={() => router.push('/login')}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Debug panel: show user object and admin check result
  let debugUser: any = null;
  let debugIsAdmin = false;
  try {
    debugUser = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || 'null');
    debugIsAdmin = debugUser && (debugUser.is_staff || debugUser.is_superuser || debugUser.isStaff || debugUser.isSuperuser);
  } catch {}

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-transparent bg-gradient-to-r from-red-500 to-orange-600 rounded-full mx-auto"></div>
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-black absolute top-2 left-2 bg-black rounded-full"></div>
            <Shield className="w-8 h-8 text-white absolute top-6 left-6" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Loading Admin Dashboard...</h3>
          <p className="text-gray-400">Accessing administrative controls</p>
        </div>
      </div>
    );
  }

  return (
    <Fragment>
      {/* Debug Panel removed */}
      <Head>
        <title>MusicFlow Admin - Dashboard</title>
        <meta name="description" content="Administrative dashboard for MusicFlow platform" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className="min-h-screen flex bg-[#181818] text-white font-sans">
        {/* Sidebar */}
        <aside className="w-64 bg-[#16181c] flex flex-col justify-between py-8 px-4 fixed h-full z-40 border-r border-[#232323]">
          <div>
            <div className="flex items-center gap-3 mb-10 px-2">
              <Shield className="w-7 h-7 text-[#1db954]" />
              <span className="text-2xl font-bold tracking-wide">Admin</span>
          </div>
            <nav className="flex flex-col gap-2">
            {sidebarLinks.map(link => (
              <button
                key={link.tab}
                  onClick={() => setSelectedEntity(link.tab as any)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition text-lg font-medium ${selectedEntity === link.tab ? 'bg-[#232323] text-[#1db954]' : 'text-gray-400 hover:bg-[#232323]/60 hover:text-white'}`}
              >
                {link.icon}
                {link.name}
              </button>
            ))}
          </nav>
          </div>
          <div className="flex flex-col gap-4 items-center">
            <img src={admin?.profile_picture || '/favicon.ico'} alt="admin avatar" className="w-12 h-12 rounded-full border-2 border-[#a259ff] object-cover shadow-md" />
            <div className="text-center">
              <div className="font-semibold">{admin?.username || 'Admin'}</div>
              <div className="text-xs text-gray-400">{admin?.email || 'admin@musicflow.com'}</div>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#232323] hover:bg-red-600 text-red-400 rounded-lg font-bold mt-2"><LogOut className="w-5 h-5" /> Sign out</button>
          </div>
        </aside>
        {/* Main content wrapper (with top bar) */}
        <div className="flex-1 ml-64 min-h-screen flex flex-col">
          {/* Top bar */}
          <header className="flex items-center justify-between px-10 py-6 border-b border-[#232323] shadow-lg bg-[#181818] sticky top-0 z-30">
            <div className="flex-1 flex items-center">
              <div className="relative w-full max-w-xl">
                <input
                  type="text"
                  placeholder="Search here..."
                  className="w-full pl-12 pr-4 py-2 rounded-lg bg-[#232323] text-white border border-[#232323] focus:border-[#1db954] outline-none shadow"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-4 top-2.5 w-5 h-5 text-gray-400" />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <Bell className="w-7 h-7 text-gray-400 hover:text-[#1db954] cursor-pointer" />
              <img src={admin?.profile_picture || '/favicon.ico'} alt="admin avatar" className="w-10 h-10 rounded-full border-2 border-[#a259ff] object-cover shadow-md" />
            </div>
          </header>
          {/* Main content area */}
          <main className="max-w-6xl mx-auto py-10 px-4">
            {selectedEntity === 'dashboard' && (
              <div>
                {/* Pending Artists Section */}
                <PendingArtistsSection />
                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 flex flex-col gap-2 border border-[#232323]">
                    <div className="flex items-center gap-3"><Users className="w-7 h-7 text-[#a259ff]" /><span className="text-lg font-semibold">Users</span></div>
                    <div className="text-3xl font-bold">{stats.totalUsers}</div>
                    <div className="text-xs text-gray-400">Active: {stats.activeUsers}</div>
                  </div>
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 flex flex-col gap-2 border border-[#232323]">
                    <div className="flex items-center gap-3"><Music className="w-7 h-7 text-[#a259ff]" /><span className="text-lg font-semibold">Songs</span></div>
                    <div className="text-3xl font-bold">{stats.totalSongs}</div>
                    <div className="text-xs text-gray-400">Public: {stats.publicSongs}</div>
                  </div>
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 flex flex-col gap-2 border border-[#232323]">
                    <div className="flex items-center gap-3"><Upload className="w-7 h-7 text-[#a259ff]" /><span className="text-lg font-semibold">Uploads</span></div>
                    <div className="text-3xl font-bold">{stats.totalUploads}</div>
                    <div className="text-xs text-gray-400">Storage: {stats.storageUsed} MB</div>
                  </div>
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 flex flex-col gap-2 border border-[#232323]">
                    <div className="flex items-center gap-3"><Flag className="w-7 h-7 text-[#ff6b6b]" /><span className="text-lg font-semibold">Flagged</span></div>
                    <div className="text-3xl font-bold">{stats.flaggedContent}</div>
                    <div className="text-xs text-gray-400">Server Load: {stats.serverLoad}%</div>
                  </div>
                </div>
                {/* Widgets */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Recent Users */}
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 border border-[#232323]">
                    <div className="flex items-center gap-2 mb-4"><Users className="w-5 h-5 text-[#1db954]" /><span className="font-semibold">Recent Users</span></div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr>
                            <th className="text-gray-400 font-medium px-4 py-2">Username</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Email</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Joined</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentUsers.slice(0, 5).map(user => (
                            <tr key={user.id} className="hover:bg-[#181818] transition">
                              <td className="px-4 py-2">{user.username}</td>
                              <td className="px-4 py-2">{user.email}</td>
                              <td className="px-4 py-2">{formatDate(user.dateJoined)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {/* Top Artists */}
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 border border-[#232323]">
                    <div className="flex items-center gap-2 mb-4"><Users className="w-5 h-5 text-[#a259ff]" /><span className="font-semibold">Top Artists</span></div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr>
                            <th className="text-gray-400 font-medium px-4 py-2">Name</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Songs</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Plays</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentArtists.slice(0, 5).map(artist => (
                            <tr key={artist.id} className="hover:bg-[#181818] transition">
                              <td className="px-4 py-2">{artist.name}</td>
                              <td className="px-4 py-2">{artist.song_count}</td>
                              <td className="px-4 py-2">{artist.total_plays}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {/* Recent Songs */}
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 border border-[#232323]">
                    <div className="flex items-center gap-2 mb-4"><Music className="w-5 h-5 text-[#1db954]" /><span className="font-semibold">Recent Songs</span></div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr>
                            <th className="text-gray-400 font-medium px-4 py-2">Title</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Artist</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Uploader</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentSongs.slice(0, 5).map(song => (
                            <tr key={song.id} className="hover:bg-[#181818] transition">
                              <td className="px-4 py-2">{song.title}</td>
                              <td className="px-4 py-2">{song.artist || 'Unknown Artist'}</td>
                              <td className="px-4 py-2">{song.uploader || 'Unknown Artist'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {/* Flagged Content */}
                  <div className="bg-[#232323] rounded-2xl shadow-lg p-6 border border-[#232323]">
                    <div className="flex items-center gap-2 mb-4"><Flag className="w-5 h-5 text-[#ff6b6b]" /><span className="font-semibold">Flagged Content</span></div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr>
                            <th className="text-gray-400 font-medium px-4 py-2">Title</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Artist</th>
                            <th className="text-gray-400 font-medium px-4 py-2">Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {flaggedContent.slice(0, 5).map(song => (
                            <tr key={song.id} className="hover:bg-[#181818] transition">
                              <td className="px-4 py-2">{song.title}</td>
                              <td className="px-4 py-2">{song.artist || 'Unknown Artist'}</td>
                              <td className="px-4 py-2">{song.flag_reason || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                </div>
              </div>
                </div>
              </div>
            )}
            {selectedEntity === 'users' && (
              <div className="bg-[#232323] rounded-xl shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-6"><Users className="w-6 h-6 text-[#a259ff]" /> Users</h2>
                {/* Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        <th className="text-gray-400 font-medium px-6 py-4">Username</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Email</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Joined</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Status</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUsers.map(user => (
                        <tr key={user.id} className="hover:bg-[#181818] transition">
                          <td className="px-6 py-4">{user.username}</td>
                          <td className="px-6 py-4">{user.email}</td>
                          <td className="px-6 py-4">{formatDate(user.dateJoined)}</td>
                          <td className="px-6 py-4">{(user.isStaff || user.isSuperuser) ? <CheckCircle className="inline w-4 h-4 text-[#1db954]" /> : <XCircle className="inline w-4 h-4 text-red-400" />}</td>
                          <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => openEditUser(user)} className="bg-[#232323] hover:bg-[#1db954]/20 text-[#1db954] rounded-full p-2"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => openDeleteUser(user)} className="bg-[#232323] hover:bg-red-500/20 text-red-400 rounded-full p-2"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* '+ Add User' button */}
                <div className="flex justify-end mb-4">
                  <button
                    onClick={openAddUser}
                    className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition"
                  >
                    + Add User
                  </button>
                </div>
              </div>
            )}
            {selectedEntity === 'artists' && (
              <div className="bg-[#232323] rounded-xl shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-6"><Users className="w-6 h-6 text-[#a259ff]" /> Artists</h2>
                {/* Artists Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        <th className="text-gray-400 font-medium px-6 py-4">Name</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Bio</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Verified</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Songs</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Plays</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentArtists.map(artist => (
                        <tr key={artist.id} className="hover:bg-[#181818] transition">
                          <td className="px-6 py-4">{artist.name}</td>
                          <td className="px-6 py-4">{artist.bio}</td>
                          <td className="px-6 py-4">{artist.verified ? <CheckCircle className="inline w-4 h-4 text-[#a259ff]" /> : <XCircle className="inline w-4 h-4 text-red-400" />}</td>
                          <td className="px-6 py-4">{artist.song_count}</td>
                          <td className="px-6 py-4">{artist.total_plays}</td>
                          <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => openEditArtist(artist)} className="bg-[#232323] hover:bg-[#a259ff]/20 text-[#a259ff] rounded-full p-2"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => openDeleteArtist(artist)} className="bg-[#232323] hover:bg-red-500/20 text-red-400 rounded-full p-2"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* '+ Add Artist' button */}
                <div className="flex justify-end mb-4">
                  <button
                    onClick={openAddArtist}
                    className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition"
                  >
                    + Add Artist
                  </button>
                </div>
              </div>
            )}
            {selectedEntity === 'songs' && (
              <div className="bg-[#232323] rounded-xl shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-6"><Music className="w-6 h-6 text-[#a259ff]" /> Songs</h2>
                {/* Inline Add/Edit Song Form */}
                <form onSubmit={handleSongFormSubmit} className="flex gap-4 mb-6 items-end">
                    <div>
                    <label className="block text-gray-300 mb-1">Title</label>
                    <input name="title" value={songForm.title} onChange={handleSongFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
                    </div>
                    <div>
                    <label className="block text-gray-300 mb-1">Artist</label>
                    <input name="artist" value={songForm.artist || 'Unknown Artist'} onChange={handleSongFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
                    </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Uploader</label>
                    <input name="uploader" value={songForm.uploader || 'Unknown Artist'} onChange={handleSongFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
                    </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" name="isPublic" checked={songForm.isPublic} onChange={handleSongFormChange} />
                    <label className="text-gray-300">Public</label>
                    </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" name="isFlagged" checked={songForm.isFlagged} onChange={handleSongFormChange} />
                    <label className="text-gray-300">Flagged</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" name="isApproved" checked={songForm.status === 'approved'} onChange={handleSongFormChange} />
                    <label className="text-gray-300">Approved</label>
                  </div>
                  <button type="submit" className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition">{editSong ? 'Save' : 'Add'}</button>
                  {editSong && (
                    <button type="button" onClick={() => { setEditSong(null); setSongForm({ title: '', artist: '', uploader: '', isPublic: false, isFlagged: false, status: 'pending', isApproved: false }); }} className="px-4 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
                  )}
                  </form>
                {/* Songs Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        <th className="text-gray-400 font-medium px-6 py-4">Cover</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Title</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Artist</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Uploader</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Date</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Status</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Plays</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Likes</th>
                        <th className="text-gray-400 font-medium px-6 py-4">File Size</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Play</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Reason</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentSongs.map(song => (
                        <tr key={song.id} className="hover:bg-[#181818] transition">
                          <td className="px-6 py-4">
                            {song.cover_image ? (
                              <img src={song.cover_image} alt="cover" className="w-10 h-10 rounded object-cover" />
                            ) : (
                              <div className="w-10 h-10 bg-gray-700 rounded flex items-center justify-center text-gray-400">
                                <Music className="w-6 h-6" />
                  </div>
                            )}
                          </td>
                          <td className="px-6 py-4">{song.title}</td>
                          <td className="px-6 py-4">{song.artist || 'Unknown Artist'}</td>
                          <td className="px-6 py-4">{song.uploader || 'Unknown Artist'}</td>
                          <td className="px-6 py-4">{formatDate(song.uploadDate)}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              song.status === 'approved' ? 'bg-green-700 text-green-300' :
                              song.status === 'pending' ? 'bg-yellow-700 text-yellow-300' :
                              'bg-red-700 text-red-300'
                            }`}>
                              {song.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">{song.plays}</td>
                          <td className="px-6 py-4">{song.likes}</td>
                          <td className="px-6 py-4">{song.fileSize ? formatFileSize(song.fileSize) : '-'}</td>
                          <td className="px-6 py-4">
                            {song.audio_file && (
                              <button
                                onClick={() => {
                                  // Play the audio in the background or log for now
                                  const audio = new Audio(song.audio_file);
                                  audio.play();
                                  console.log('Playing', song.title);
                                }}
                                className="bg-[#a259ff] hover:bg-[#b47aff] text-white rounded-full px-3 py-1 font-bold shadow transition"
                                title="Play"
                              >
                                <Play className="w-4 h-4 inline" />
                              </button>
                            )}
                          </td>
                          <td className="px-6 py-4">{song.flag_reason || '-'}</td>
                          <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => handleContentModeration(song.id, 'approve')} className="bg-[#232323] hover:bg-[#1db954]/20 text-[#1db954] rounded-full p-2" title="Approve"><CheckCircle className="w-4 h-4" /></button>
                            <button onClick={() => handleContentModeration(song.id, 'reject')} className="bg-[#232323] hover:bg-yellow-500/20 text-yellow-400 rounded-full p-2" title="Reject"><Ban className="w-4 h-4" /></button>
                            <button onClick={() => openDeleteSong(song)} className="bg-[#232323] hover:bg-red-500/20 text-red-400 rounded-full p-2" title="Delete"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {selectedEntity === 'content' && (
              <div className="bg-[#232323] rounded-xl shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-6"><Flag className="w-6 h-6 text-[#ff6b6b]" /> Flagged Content</h2>
                {/* Inline Add/Edit Song Form */}
                <form onSubmit={handleSongFormSubmit} className="flex gap-4 mb-6 items-end">
              <div>
                    <label className="block text-gray-300 mb-1">Title</label>
                    <input name="title" value={songForm.title} onChange={handleSongFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
                </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Artist</label>
                    <input name="artist" value={songForm.artist || 'Unknown Artist'} onChange={handleSongFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Uploader</label>
                    <input name="uploader" value={songForm.uploader || 'Unknown Artist'} onChange={handleSongFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" name="isPublic" checked={songForm.isPublic} onChange={handleSongFormChange} />
                    <label className="text-gray-300">Public</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" name="isFlagged" checked={songForm.isFlagged} onChange={handleSongFormChange} />
                    <label className="text-gray-300">Flagged</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" name="isApproved" checked={songForm.status === 'approved'} onChange={handleSongFormChange} />
                    <label className="text-gray-300">Approved</label>
                  </div>
                  <button type="submit" className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition">{editSong ? 'Save' : 'Add'}</button>
                  {editSong && (
                    <button type="button" onClick={() => { setEditSong(null); setSongForm({ title: '', artist: '', uploader: '', isPublic: false, isFlagged: false, status: 'pending', isApproved: false }); }} className="px-4 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
                  )}
                </form>
                {/* Songs Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        <th className="text-gray-400 font-medium px-6 py-4">Cover</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Title</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Artist</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Uploader</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Date</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Status</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Plays</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Likes</th>
                        <th className="text-gray-400 font-medium px-6 py-4">File Size</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Play</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Reason</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFlaggedContent.map(song => (
                        <tr key={song.id} className="hover:bg-[#181818] transition">
                          <td className="px-6 py-4">
                            {song.cover_image ? (
                              <img src={song.cover_image} alt="cover" className="w-10 h-10 rounded object-cover" />
                            ) : (
                              <div className="w-10 h-10 bg-gray-700 rounded flex items-center justify-center text-gray-400">
                                <Music className="w-6 h-6" />
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">{song.title}</td>
                          <td className="px-6 py-4">{song.artist || 'Unknown Artist'}</td>
                          <td className="px-6 py-4">{song.uploader || 'Unknown Artist'}</td>
                          <td className="px-6 py-4">{formatDate(song.uploadDate)}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              song.status === 'approved' ? 'bg-green-700 text-green-300' :
                              song.status === 'pending' ? 'bg-yellow-700 text-yellow-300' :
                              'bg-red-700 text-red-300'
                            }`}>
                              {song.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">{song.plays}</td>
                          <td className="px-6 py-4">{song.likes}</td>
                          <td className="px-6 py-4">{song.fileSize ? formatFileSize(song.fileSize) : '-'}</td>
                          <td className="px-6 py-4">
                            {song.audio_file && (
                              <audio controls src={song.audio_file} className="w-24" />
                            )}
                          </td>
                          <td className="px-6 py-4">{song.flag_reason || '-'}</td>
                          <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => handleContentModeration(song.id, 'approve')} className="bg-[#232323] hover:bg-[#1db954]/20 text-[#1db954] rounded-full p-2" title="Approve"><CheckCircle className="w-4 h-4" /></button>
                            <button onClick={() => handleContentModeration(song.id, 'reject')} className="bg-[#232323] hover:bg-yellow-500/20 text-yellow-400 rounded-full p-2" title="Reject"><Ban className="w-4 h-4" /></button>
                            <button onClick={() => openDeleteSong(song)} className="bg-[#232323] hover:bg-red-500/20 text-red-400 rounded-full p-2" title="Delete"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {selectedEntity === 'analytics' && (
              <div className="bg-[#232323] rounded-xl shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="w-6 h-6 text-[#a259ff]" /> Analytics</h2>
                <p className="text-gray-400 mt-4">Coming soon: Detailed analytics and reporting.</p>
              </div>
            )}
            {selectedEntity === 'settings' && (
              <div className="bg-[#232323] rounded-xl shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2"><Settings className="w-6 h-6 text-[#a259ff]" /> Settings</h2>
                <p className="text-gray-400 mt-4">Coming soon: System and user settings.</p>
          </div>
            )}
            {selectedEntity === 'albums' && (
              <div className="bg-[#232323] rounded-xl shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-6"><Database className="w-6 h-6 text-[#a259ff]" /> Albums</h2>
                {/* Inline Add/Edit Album Form */}
                <form onSubmit={handleAlbumFormSubmit} className="flex gap-4 mb-6 items-end flex-wrap" encType="multipart/form-data">
                  <div>
                    <label className="block text-gray-300 mb-1">Title</label>
                    <input name="title" value={albumForm.title} onChange={handleAlbumFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Artist</label>
                    <select name="artist_id" value={albumForm.artist_id} onChange={handleAlbumFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required>
                      <option value="">Select artist</option>
                      {artists.map((artist: ArtistData) => (
                        <option key={artist.id} value={artist.id}>{artist.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Genre</label>
                    <select name="genre_id" value={albumForm.genre_id} onChange={handleAlbumFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none">
                      <option value="">Select genre</option>
                      {genres.map((genre: GenreData) => (
                        <option key={genre.id} value={genre.id}>{genre.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Release Date</label>
                    <input name="release_date" type="date" value={albumForm.release_date} onChange={handleAlbumFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Cover Image</label>
                    <input name="cover_image" type="file" accept="image/*" onChange={e => setAlbumForm(prev => ({ ...prev, cover_image: e.target.files && e.target.files[0] ? e.target.files[0] : '' }))} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Description</label>
                    <textarea name="description" value={albumForm.description} onChange={handleAlbumFormChange} className="px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
                  </div>
                  <button type="submit" className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition">{editAlbum ? 'Save' : 'Add'}</button>
                  {editAlbum && (
                    <button type="button" onClick={() => { setEditAlbum(null); setAlbumForm({ title: '', artist: '', artist_id: '', cover_image: '', release_date: '', genre: '', genre_id: '', description: '' }); }} className="px-4 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
                  )}
                </form>
                {/* Albums Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        <th className="text-gray-400 font-medium px-6 py-4">Cover</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Title</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Artist</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Genre</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Release Date</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Tracks</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Duration</th>
                        <th className="text-gray-400 font-medium px-6 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAlbums.map(album => (
                        <tr key={album.id} className="hover:bg-[#181818] transition">
                          <td className="px-6 py-4">
                            {album.cover_image ? (
                              <img
                                src={album.cover_image.startsWith('http') ? album.cover_image : `http://localhost:8000/${album.cover_image}`}
                                alt="cover"
                                className="w-10 h-10 rounded object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gray-700 rounded flex items-center justify-center text-gray-400">
                                <Database className="w-6 h-6" />
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">{album.title}</td>
                          <td className="px-6 py-4">{album.artist || 'Unknown Artist'}</td>
                          <td className="px-6 py-4">{album.genre}</td>
                          <td className="px-6 py-4">{album.release_date}</td>
                          <td className="px-6 py-4">{album.total_tracks ?? '-'}</td>
                          <td className="px-6 py-4">{album.duration ? formatFileSize(album.duration) : '-'}</td>
                          <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => openEditAlbum(album)} className="bg-[#232323] hover:bg-[#a259ff]/20 text-[#a259ff] rounded-full p-2"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => openDeleteAlbum(album)} className="bg-[#232323] hover:bg-red-500/20 text-red-400 rounded-full p-2"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* '+ Add Album' button */}
                <div className="flex justify-end mb-4">
                  <button
                    onClick={openAddAlbum}
                    className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition"
                  >
                    + Add Album
                  </button>
                </div>
              </div>
            )}
        </main>
      </div>
      </div>
      {/* User Modal */}
      {/* Delete User Modal */}
      <Modal open={showUserModal} onClose={() => { setShowUserModal(false); setUserModalMode(null); setEditUser(null); }} title={userModalMode === 'delete' ? 'Delete User?' : (editUser ? 'Edit User' : 'Add User')}>
        {userModalMode === 'delete' ? (
          <>
            <div className="text-gray-200 mb-6">Are you sure you want to delete <span className="font-bold text-red-400">{editUser?.username}</span>? This action cannot be undone.</div>
            <div className="flex justify-end gap-3">
              <button onClick={() => { setShowUserModal(false); setUserModalMode(null); setEditUser(null); }} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
              <button onClick={handleDeleteUserInline} className="px-5 py-2 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all">Delete</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleUserFormSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-1">Username</label>
              <input name="username" value={userForm.username} onChange={handleUserFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Email</label>
              <input name="email" type="email" value={userForm.email} onChange={handleUserFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
            </div>
            {userModalMode === 'add' && (
              <>
                <div>
                  <label className="block text-gray-300 mb-1">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={userForm.password}
                    onChange={handleUserFormChange}
                    placeholder="Password"
                    required
                    className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    name="password_confirm"
                    value={userForm.password_confirm}
                    onChange={handleUserFormChange}
                    placeholder="Confirm Password"
                    required
                    className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none"
                  />
                </div>
              </>
            )}
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-gray-300">
                <input type="checkbox" name="isStaff" checked={userForm.isStaff} onChange={handleUserFormChange} /> Staff
              </label>
              <label className="flex items-center gap-2 text-gray-300">
                <input type="checkbox" name="isSuperuser" checked={userForm.isSuperuser} onChange={handleUserFormChange} /> Superuser
              </label>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button type="button" onClick={() => { setShowUserModal(false); setUserModalMode(null); setEditUser(null); }} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[#a259ff] text-white font-bold hover:bg-[#b47aff] transition-all">{editUser ? 'Save' : 'Add'}</button>
            </div>
          </form>
        )}
      </Modal>
      {/* Delete Artist Modal */}
      <Modal open={!!showDeleteArtist} onClose={() => setShowDeleteArtist(null)} title="Delete Artist?">
        <div className="text-gray-200 mb-6">Are you sure you want to delete <span className="font-bold text-red-400">{showDeleteArtist?.name}</span>? This action cannot be undone.</div>
        <div className="flex justify-end gap-3">
          <button onClick={() => setShowDeleteArtist(null)} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
          <button onClick={() => handleDeleteArtistInline()} className="px-5 py-2 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all">Delete</button>
        </div>
      </Modal>
      {/* Artist Modal */}
      <Modal open={showArtistModal} onClose={() => { setShowArtistModal(false); setArtistModalMode(null); setEditArtist(null); }} title={artistModalMode === 'delete' ? 'Delete Artist?' : (editArtist ? 'Edit Artist' : 'Add Artist')}>
        {artistModalMode === 'delete' ? (
          <>
            <div className="text-gray-200 mb-6">Are you sure you want to delete <span className="font-bold text-red-400">{editArtist?.name}</span>? This action cannot be undone.</div>
            <div className="flex justify-end gap-3">
              <button onClick={() => { setShowArtistModal(false); setArtistModalMode(null); setEditArtist(null); }} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
              <button onClick={handleDeleteArtistInline} className="px-5 py-2 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all">Delete</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleArtistFormSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-1">Name</label>
              <input name="name" value={artistForm.name} onChange={handleArtistFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Bio</label>
              <input name="bio" value={artistForm.bio} onChange={handleArtistFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-gray-300">
                <input type="checkbox" name="verified" checked={artistForm.verified} onChange={handleArtistFormChange} /> Verified
              </label>
            </div>
            <div className="flex justify-end gap-3">
              <button type="submit" className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition">{editArtist ? 'Save' : 'Add'}</button>
              {editArtist && (
                <button type="button" onClick={() => { setEditArtist(null); setArtistForm({ name: '', bio: '', verified: false }); setShowArtistModal(false); setArtistModalMode(null); }} className="px-4 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
              )}
            </div>
          </form>
        )}
      </Modal>
      {/* Song Modal */}
      <Modal open={showSongModal} onClose={() => { setShowSongModal(false); setSongModalMode(null); setEditSong(null); }} title={songModalMode === 'delete' ? 'Delete Song?' : (editSong ? 'Edit Song' : 'Add Song')}>
        {songModalMode === 'delete' ? (
          <>
            <div className="text-gray-200 mb-6">Are you sure you want to delete <span className="font-bold text-red-400">{editSong?.title}</span>? This action cannot be undone.</div>
            <div className="flex justify-end gap-3">
              <button onClick={() => { setShowSongModal(false); setSongModalMode(null); setEditSong(null); }} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
              <button onClick={handleDeleteSongInline} className="px-5 py-2 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all">Delete</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSongFormSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-1">Title</label>
              <input name="title" value={songForm.title} onChange={handleSongFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Artist</label>
              <input name="artist" value={songForm.artist || 'Unknown Artist'} onChange={handleSongFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Uploader</label>
              <input name="uploader" value={songForm.uploader || 'Unknown Artist'} onChange={handleSongFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isPublic" checked={songForm.isPublic} onChange={handleSongFormChange} />
              <label className="text-gray-300">Public</label>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isFlagged" checked={songForm.isFlagged} onChange={handleSongFormChange} />
              <label className="text-gray-300">Flagged</label>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isApproved" checked={songForm.status === 'approved'} onChange={handleSongFormChange} />
              <label className="text-gray-300">Approved</label>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button type="button" onClick={() => { setShowSongModal(false); setSongModalMode(null); setEditSong(null); }} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[#a259ff] text-white font-bold hover:bg-[#b47aff] transition-all">{editSong ? 'Save' : 'Add'}</button>
            </div>
          </form>
        )}
      </Modal>
      {/* Album Modal */}
      <Modal open={showAlbumModal} onClose={() => { setShowAlbumModal(false); setAlbumModalMode(null); setEditAlbum(null); }} title={albumModalMode === 'delete' ? 'Delete Album?' : (editAlbum ? 'Edit Album' : 'Add Album')}>
        {albumModalMode === 'delete' ? (
          <>
            <div className="text-gray-200 mb-6">Are you sure you want to delete <span className="font-bold text-red-400">{editAlbum?.title}</span>? This action cannot be undone.</div>
            <div className="flex justify-end gap-3">
              <button onClick={() => { setShowAlbumModal(false); setAlbumModalMode(null); setEditAlbum(null); }} className="px-5 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
              <button onClick={handleDeleteAlbumInline} className="px-5 py-2 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all">Delete</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleAlbumFormSubmit} className="space-y-4" encType="multipart/form-data">
            <div>
              <label className="block text-gray-300 mb-1">Title</label>
              <input name="title" value={albumForm.title} onChange={handleAlbumFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Artist</label>
              <select name="artist_id" value={albumForm.artist_id} onChange={handleAlbumFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" required>
                <option value="">Select artist</option>
                {artists.map((artist: ArtistData) => (
                  <option key={artist.id} value={artist.id}>{artist.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Genre</label>
              <select name="genre_id" value={albumForm.genre_id} onChange={handleAlbumFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none">
                <option value="">Select genre</option>
                {genres.map((genre: GenreData) => (
                  <option key={genre.id} value={genre.id}>{genre.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Release Date</label>
              <input name="release_date" type="date" value={albumForm.release_date} onChange={handleAlbumFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Cover Image</label>
              <input name="cover_image" type="file" accept="image/*" onChange={e => setAlbumForm(prev => ({ ...prev, cover_image: e.target.files && e.target.files[0] ? e.target.files[0] : '' }))} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Description</label>
              <textarea name="description" value={albumForm.description} onChange={handleAlbumFormChange} className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-blue-400 outline-none" />
            </div>
            <div className="flex justify-end gap-3">
              <button type="submit" className="bg-[#a259ff] hover:bg-[#b47aff] text-white px-6 py-2 rounded-lg font-bold shadow transition">{editAlbum ? 'Save' : 'Add'}</button>
              <button type="button" onClick={() => { setEditAlbum(null); setShowAlbumModal(false); setAlbumModalMode(null); setAlbumForm({ title: '', artist: '', artist_id: '', cover_image: '', release_date: '', genre: '', genre_id: '', description: '' }); }} className="px-4 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition-all">Cancel</button>
            </div>
          </form>
        )}
      </Modal>
    </Fragment>
  );
} 