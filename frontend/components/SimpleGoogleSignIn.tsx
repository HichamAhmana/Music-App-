"use client";

import { useGoogleLogin } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';

interface SimpleGoogleSignInProps {
  onSuccess?: (userData: any) => void;
  onError?: (error: string) => void;
  className?: string;
  children?: React.ReactNode;
}

export default function SimpleGoogleSignIn({
  onSuccess,
  onError,
  className = '',
  children
}: SimpleGoogleSignInProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSuccess = async (response: any) => {
    setIsLoading(true);
    console.log('Google OAuth response:', response);
    
    try {
      // First, get user info from Google
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${response.access_token}`,
        },
      });

      if (!userInfoResponse.ok) {
        throw new Error('Failed to get user info from Google');
      }

      const userInfo = await userInfoResponse.json();
      console.log('Google user info:', userInfo);

      // Now send to our backend
      const backendResponse = await fetch('http://localhost:8000/api/auth/google/callback/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_token: response.access_token,
          user_info: userInfo,
        }),
      });

      console.log('Backend response status:', backendResponse.status);

      if (backendResponse.ok) {
        const data = await backendResponse.json();
        console.log('Backend response data:', data);

        // Store tokens and user data
        localStorage.setItem('authToken', data.access);
        localStorage.setItem('accessToken', data.access);
        localStorage.setItem('refreshToken', data.refresh);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.user.is_artist) {
          localStorage.setItem('artist', JSON.stringify(data.user));
        }

        toast.success('Successfully signed in with Google!');
        
        if (onSuccess) {
          onSuccess(data.user);
        }

        // Redirect based on user type
        setTimeout(() => {
          if (data.user.is_artist) {
            router.push('/ArtistDashboard');
          } else if (data.user.is_staff || data.user.is_superuser) {
            router.push('/admin-dashboard');
          } else {
            router.push('/HomePage');
          }
        }, 1000);
      } else {
        const errorData = await backendResponse.json();
        throw new Error(errorData.error || 'Authentication failed');
      }
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      const errorMessage = error.message || 'Failed to sign in with Google';
      toast.error(errorMessage);
      
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: (error) => {
      console.error('Google login error:', error);
      const errorMessage = 'Failed to sign in with Google';
      toast.error(errorMessage);
      
      if (onError) {
        onError(errorMessage);
      }
    },
    scope: 'email profile',
  });

  return (
    <button
      onClick={() => login()}
      disabled={isLoading}
      className={`flex items-center justify-center space-x-3 bg-white text-gray-900 hover:bg-gray-100 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg ${className}`}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
      ) : (
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      )}
      <span>
        {children || (isLoading ? 'Signing in...' : 'Continue with Google')}
      </span>
    </button>
  );
} 