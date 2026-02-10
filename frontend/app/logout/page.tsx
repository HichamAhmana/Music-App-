"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Logout() {
  const router = useRouter();

  useEffect(() => {
    // Clear all auth-related data
    localStorage.clear();
    sessionStorage.clear();
    // Clear cookies
    document.cookie = 'sessionid=; Max-Age=0; path=/;';
    document.cookie = 'csrftoken=; Max-Age=0; path=/;';
    // Redirect after a short delay
    const timeout = setTimeout(() => {
      router.push('/');
    }, 1200);
    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-purple-900 to-black">
      <div className="bg-black/70 p-8 rounded-2xl shadow-2xl text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Logging out...</h1>
        <p className="text-lg text-gray-300">You have been logged out. Redirecting to home page.</p>
      </div>
    </div>
  );
} 