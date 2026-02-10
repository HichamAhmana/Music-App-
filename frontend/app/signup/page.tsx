"use client";
// pages/signup.tsx
import { useState, FormEvent, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, Music, Eye, EyeOff } from 'lucide-react';
import SimpleGoogleSignIn from '@/components/SimpleGoogleSignIn';
import { authFetch } from "../authFetch";

interface SignUpData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  first_name: string;
  last_name: string;
  bio: string;
  is_artist: boolean;
  artist_name: string;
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

export default function SignUp() {
  const [formData, setFormData] = useState<SignUpData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    bio: '',
    is_artist: false,
    artist_name: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [floatingElements, setFloatingElements] = useState<FloatingElement[]>([]);
  
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
  };

  const validateForm = (): boolean => {
    if (!formData.username.trim()) {
      setError('Username is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8000/api/users/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          password_confirm: formData.confirmPassword,
          first_name: formData.first_name,
          last_name: formData.last_name,
          bio: formData.bio,
          is_artist: formData.is_artist,
          artist_name: formData.artist_name,
        }),
      });

      const data = await response.json();

      if (response.ok && !data.detail) {
        setSuccess('Account created successfully! Redirecting...');
        // Try to log in the user and check onboarding status
        try {
          const loginRes = await fetch('http://localhost:8000/api/token/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: formData.email, password: formData.password }),
          });
          const loginData = await loginRes.json();
          if (loginRes.ok && loginData.access) {
            localStorage.setItem('authToken', loginData.access);
            localStorage.setItem('accessToken', loginData.access);
            localStorage.setItem('refreshToken', loginData.refresh);
            // Fetch user profile to check onboarding status
            const userRes = await authFetch('http://localhost:8000/api/users/me/', {
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${loginData.access}` },
            });
            const user = await userRes.json();
            if (user.has_completed_onboarding) {
              router.push('/HomePage');
            } else {
              router.push('/onboarding');
            }
            return;
          }
        } catch {
          // Ignore login error, fallback to login page
        }
        // Fallback: redirect to login
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        setError(data.detail || data.message || 'Sign up failed. Please try again.');
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize floating elements
  useEffect(() => {
    const elements = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 40 + 20,
      speed: Math.random() * 0.5 + 0.2,
      opacity: Math.random() * 0.2 + 0.2,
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

  return (
    <>
      <Head>
        <title>Sign Up - MusicFlow</title>
        <meta name="description" content="Create your MusicFlow account" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-black relative overflow-hidden flex items-center justify-center p-4">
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
                filter: 'drop-shadow(0 0 12px #7f5fff66) drop-shadow(0 0 24px #a78bfa44)',
                zIndex: 1,
              }}
            >
              <div
                className="bg-gradient-to-r from-blue-400/60 to-purple-500/80 rounded-full backdrop-blur-md border border-white/10"
                style={{
                  width: element.size,
                  height: element.size,
                  boxShadow: '0 0 16px 4px #a78bfa33',
                }}
              >
                <Music className="w-1/2 h-1/2 text-white/30 m-auto mt-1/4" />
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
        <div className="w-full max-w-sm z-10 flex flex-col items-center text-center">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl max-w-sm w-full relative animate-fadeIn flex flex-col items-center" style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)' }}>
            <div className="flex flex-col items-center text-center w-full mb-2">
              <Music className="w-12 h-12 text-blue-400 mb-4 animate-bounce" />
              <h1 className="text-3xl font-bold text-white mb-2">Sign Up for MusicFlow</h1>
              <p className="text-lg text-gray-300 mb-6">Create your account to enjoy full access to songs, genres, and more!</p>
            </div>
            <div className="w-full flex-1 flex flex-col justify-center items-center">
              <form onSubmit={handleSubmit} className="space-y-5 w-full mx-auto">
                {/* Username Field */}
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Username"
                  />
                </div>
                {/* First Name Field */}
                <div className="relative">
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    value={formData.first_name}
                    onChange={handleChange}
                    className="w-full pl-4 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="First Name (optional)"
                  />
                </div>
                {/* Last Name Field */}
                <div className="relative">
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    value={formData.last_name}
                    onChange={handleChange}
                    className="w-full pl-4 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Last Name (optional)"
                  />
                </div>
                {/* Bio Field */}
                <div className="relative">
                  <textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    className="w-full pl-4 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Bio (optional)"
                    rows={2}
                  />
                </div>
                {/* Artist Checkbox */}
                <div className="flex items-center gap-3 mb-2">
                  <input
                    id="is_artist"
                    name="is_artist"
                    type="checkbox"
                    checked={formData.is_artist}
                    onChange={handleChange}
                    className="appearance-none h-5 w-5 border-2 border-blue-400 rounded-md checked:bg-blue-500 checked:border-blue-500 focus:ring-2 focus:ring-blue-400 transition-all duration-150 cursor-pointer"
                    style={{ boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)' }}
                  />
                  <label htmlFor="is_artist" className="text-gray-300 cursor-pointer select-none text-base">Register as Artist</label>
                </div>
                {/* Artist Name Field (only if is_artist) */}
                {formData.is_artist && (
                  <div className="relative">
                    <input
                      id="artist_name"
                      name="artist_name"
                      type="text"
                      value={formData.artist_name}
                      onChange={handleChange}
                      className="w-full pl-4 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Artist Name (optional)"
                    />
                  </div>
                )}
                {/* Email Field */}
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Email Address"
                  />
                </div>
                {/* Password Field */}
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-12 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {/* Confirm Password Field */}
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-10 pr-12 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Confirm Password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {/* Error Message */}
                {error && <div className="text-red-500 text-sm text-center">{error}</div>}
                {/* Success Message */}
                {success && <div className="text-green-500 text-sm text-center">{success}</div>}
                {/* Sign Up Button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-lg mb-2"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing up...' : 'Sign Up'}
                </button>
                {/* Google Sign-In Button */}
                <div className="mt-2">
                  <SimpleGoogleSignIn
                    className="w-full"
                  >
                    Sign up with Google
                  </SimpleGoogleSignIn>
                </div>
                {/* Log In Link */}
                <Link
                  href="/login"
                  className="w-full border border-white/20 text-white py-3 rounded-xl font-semibold text-lg hover:bg-white/10 transition-all transform hover:scale-105 block text-center"
                >
                  Log In
                </Link>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}