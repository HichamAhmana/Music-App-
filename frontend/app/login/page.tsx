"use client";
// pages/login.tsx
import { useState, FormEvent, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Music, Eye, EyeOff } from 'lucide-react';
import SimpleGoogleSignIn from '@/components/SimpleGoogleSignIn';
import { authFetch } from "../authFetch";

interface LoginData {
  email: string;
  password: string;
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

export default function Login() {
  const [formData, setFormData] = useState<LoginData>({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();
  const [floatingElements, setFloatingElements] = useState<FloatingElement[]>([]);
  const [rememberMe, setRememberMe] = useState(false);

  // On mount, check for token in localStorage or sessionStorage
  useEffect(() => {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setFormData(prev => ({ ...prev, email: rememberedEmail }));
      setRememberMe(true);
    }
    if (token) {
      // Optionally, auto-redirect if already logged in
      // router.push('/HomePage');
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked } = e.target;
    if (name === 'rememberMe') {
      setRememberMe(checked);
      if (!checked) {
        localStorage.removeItem('rememberedEmail');
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const validateForm = (): boolean => {
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!formData.password.trim()) {
      setError('Password is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('http://localhost:8000/api/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });
      const data = await response.json();
      console.log('Login response data:', data);
      if (response.ok && data.access && data.refresh) {
        console.log('About to store tokens:', data.access, data.refresh);
          localStorage.setItem('authToken', data.access);
          localStorage.setItem('accessToken', data.access);
          localStorage.setItem('refreshToken', data.refresh);
          localStorage.setItem('rememberedEmail', formData.email);
        console.log('✅ Login - Tokens stored in localStorage:', {
          authToken: !!localStorage.getItem('authToken'),
          accessToken: !!localStorage.getItem('accessToken'),
          refreshToken: !!localStorage.getItem('refreshToken'),
          tokenValue: data.access.substring(0, 20) + '...'
        });
        // Fetch user profile to check onboarding status
        try {
          const userRes = await authFetch('http://localhost:8000/api/users/me/', {
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${data.access}` },
          });
          const user = await userRes.json();
          if (user.has_completed_onboarding) {
            router.push('/HomePage');
          } else {
            router.push('/onboarding');
          }
        } catch {
          router.push('/HomePage');
        }
      } else {
        setError(data.detail || 'Login failed. Please check your credentials.');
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
        <title>Login - MusicFlow</title>
        <meta name="description" content="Login to your MusicFlow account" />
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
              <h1 className="text-3xl font-bold text-white mb-2">Login to MusicFlow</h1>
              <p className="text-lg text-gray-300 mb-6">Sign in to enjoy full access to songs, genres, and more!</p>
            </div>
            <div className="w-full flex-1 flex flex-col justify-center items-center">
              <form onSubmit={handleSubmit} className="space-y-5 w-full mx-auto">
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
                {/* Remember Me Checkbox */}
                <div className="flex flex-col gap-3">
                  <label className="flex items-center gap-3 text-gray-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={rememberMe}
                      onChange={handleChange}
                      className="appearance-none h-5 w-5 border-2 border-blue-400 rounded-md checked:bg-blue-500 checked:border-blue-500 focus:ring-2 focus:ring-blue-400 transition-all duration-150 cursor-pointer"
                      style={{ boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)' }}
                    />
                    <span className="ml-1 text-base">Remember Me</span>
                  </label>
                  {/* Google Sign-In Button */}
                  <div className="mt-2">
                    <SimpleGoogleSignIn
                      className="w-full"
                    />
                  </div>
                </div>
                {/* Error Message */}
                {error && <div className="text-red-500 text-sm text-center">{error}</div>}
                {/* Success Message */}
                {success && <div className="text-green-500 text-sm text-center">{success}</div>}
                {/* Login Button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-lg mb-2"
                  disabled={isLoading}
                >
                  {isLoading ? 'Logging in...' : 'Log In'}
                </button>
                {/* Sign Up Link */}
                <Link
                  href="/signup"
                  className="w-full border border-white/20 text-white py-3 rounded-xl font-semibold text-lg hover:bg-white/10 transition-all transform hover:scale-105 block text-center"
                >
                  Sign Up
                </Link>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}