"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Music, 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  ArrowLeft,
  Crown,
  Plus,
  X,
  Camera
} from 'lucide-react';
import { authFetch } from '../authFetch';

interface VerificationForm {
  artist_name: string;
  bio: string;
  genre: string;
  location: string;
  website: string;
  social_links: {
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
  contact_email: string;
  phone_number: string;
  profile_picture: File | null;
  cover_image: File | null;
  sample_tracks: File[];
  portfolio_links: string[];
  experience_description: string;
  verification_reason: string;
}

export default function ArtistVerificationPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState<VerificationForm>({
    artist_name: '',
    bio: '',
    genre: '',
    location: '',
    website: '',
    social_links: {},
    contact_email: '',
    phone_number: '',
    profile_picture: null,
    cover_image: null,
    sample_tracks: [],
    portfolio_links: [''],
    experience_description: '',
    verification_reason: ''
  });

  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (!token) {
      router.push('/login');
      return;
    }
  }, [router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'profile' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'profile') {
        setForm(prev => ({ ...prev, profile_picture: file }));
        const reader = new FileReader();
        reader.onload = (e) => setProfilePreview(e.target?.result as string);
        reader.readAsDataURL(file);
      } else {
        setForm(prev => ({ ...prev, cover_image: file }));
        const reader = new FileReader();
        reader.onload = (e) => setCoverPreview(e.target?.result as string);
        reader.readAsDataURL(file);
      }
    }
  };

  const handleTrackUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setForm(prev => ({ ...prev, sample_tracks: [...prev.sample_tracks, ...files] }));
  };

  const removeTrack = (index: number) => {
    setForm(prev => ({ 
      ...prev, 
      sample_tracks: prev.sample_tracks.filter((_, i) => i !== index) 
    }));
  };

  const addPortfolioLink = () => {
    setForm(prev => ({ 
      ...prev, 
      portfolio_links: [...prev.portfolio_links, ''] 
    }));
  };

  const updatePortfolioLink = (index: number, value: string) => {
    setForm(prev => ({
      ...prev,
      portfolio_links: prev.portfolio_links.map((link, i) => i === index ? value : link)
    }));
  };

  const removePortfolioLink = (index: number) => {
    setForm(prev => ({
      ...prev,
      portfolio_links: prev.portfolio_links.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('artist_name', form.artist_name);
      formData.append('bio', form.bio);
      formData.append('genre', form.genre);
      formData.append('location', form.location);
      formData.append('website', form.website);
      formData.append('contact_email', form.contact_email);
      formData.append('phone_number', form.phone_number);
      formData.append('experience_description', form.experience_description);
      formData.append('verification_reason', form.verification_reason);
      
      if (form.profile_picture) {
        formData.append('profile_picture', form.profile_picture);
      }
      if (form.cover_image) {
        formData.append('cover_image', form.cover_image);
      }
      
      form.sample_tracks.forEach((track) => {
        formData.append(`sample_tracks`, track);
      });
      
      formData.append('social_links', JSON.stringify(form.social_links));
      formData.append('portfolio_links', JSON.stringify(form.portfolio_links.filter(link => link.trim())));

      const response = await authFetch('http://localhost:8000/api/artists/verification/', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        setSuccess('Your verification request has been submitted successfully! We will review your application and get back to you within 3-5 business days.');
        setTimeout(() => {
          router.push('/HomePage');
        }, 3000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to submit verification request');
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'Failed to submit verification request');
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: 1, title: 'Basic Information', icon: <User className="w-5 h-5" /> },
    { id: 2, title: 'Music & Portfolio', icon: <Music className="w-5 h-5" /> },
    { id: 3, title: 'Contact & Social', icon: <Crown className="w-5 h-5" /> },
    { id: 4, title: 'Review & Submit', icon: <CheckCircle className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-900/20 to-black">
      {/* Header */}
      <header className="bg-black/40 backdrop-blur-xl border-b border-white/10 p-6 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => router.push('/HomePage')}
              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300 hover:scale-105 border border-white/5"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-white">Artist Verification</h1>
          </div>
          <div className="flex items-center space-x-2 text-purple-400">
            <Crown className="w-5 h-5" />
            <span className="text-sm font-medium">Become a Verified Artist</span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center space-x-3 ${
                  currentStep >= step.id ? 'text-purple-400' : 'text-gray-500'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                    currentStep >= step.id 
                      ? 'border-purple-400 bg-purple-400/20' 
                      : 'border-gray-600 bg-gray-800'
                  }`}>
                    {currentStep > step.id ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <span className="hidden md:block font-medium">{step.title}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    currentStep > step.id ? 'bg-purple-400' : 'bg-gray-600'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl text-green-300 flex items-center space-x-3">
            <CheckCircle className="w-5 h-5" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 flex items-center space-x-3">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Steps */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Basic Information</h2>
                <p className="text-gray-400">Tell us about yourself and your music</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Artist Name *</label>
                  <input
                    type="text"
                    value={form.artist_name}
                    onChange={(e) => setForm(prev => ({ ...prev, artist_name: e.target.value }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="Your artist name"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Genre *</label>
                  <select
                    value={form.genre}
                    onChange={(e) => setForm(prev => ({ ...prev, genre: e.target.value }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                  >
                    <option value="">Select genre</option>
                    <option value="pop">Pop</option>
                    <option value="rock">Rock</option>
                    <option value="hip-hop">Hip Hop</option>
                    <option value="electronic">Electronic</option>
                    <option value="jazz">Jazz</option>
                    <option value="classical">Classical</option>
                    <option value="country">Country</option>
                    <option value="r&b">R&B</option>
                    <option value="indie">Indie</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="City, Country"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Website</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm(prev => ({ ...prev, website: e.target.value }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="https://your-website.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">Bio *</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm(prev => ({ ...prev, bio: e.target.value }))}
                  rows={4}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none"
                  placeholder="Tell us about your music, style, and what makes you unique..."
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setCurrentStep(2)}
                  disabled={!form.artist_name || !form.genre || !form.bio}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Music & Portfolio</h2>
                <p className="text-gray-400">Share your music and showcase your work</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Profile Picture</label>
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center overflow-hidden">
                      {profilePreview ? (
                        <img src={profilePreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10 text-white" />
                      )}
                    </div>
                    <label className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-center cursor-pointer hover:bg-white/20 transition-colors">
                      <Camera className="w-4 h-4 inline mr-2" />
                      Choose Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageChange(e, 'profile')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Cover Image</label>
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center overflow-hidden">
                      {coverPreview ? (
                        <img src={coverPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <Music className="w-10 h-10 text-white" />
                      )}
                    </div>
                    <label className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-center cursor-pointer hover:bg-white/20 transition-colors">
                      <Camera className="w-4 h-4 inline mr-2" />
                      Choose Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageChange(e, 'cover')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">Sample Tracks (MP3, WAV)</label>
                <div className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-400 mb-2">Upload your best tracks (max 5 files)</p>
                  <label className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg cursor-pointer transition-colors">
                    Choose Files
                    <input
                      type="file"
                      accept="audio/*"
                      multiple
                      onChange={handleTrackUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.sample_tracks.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {form.sample_tracks.map((track, index) => (
                      <div key={index} className="flex items-center justify-between bg-white/5 rounded-lg p-3">
                        <span className="text-white text-sm">{track.name}</span>
                        <button
                          onClick={() => removeTrack(index)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Contact & Social</h2>
                <p className="text-gray-400">How can we reach you and where can we find you online?</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Contact Email *</label>
                  <input
                    type="email"
                    value={form.contact_email}
                    onChange={(e) => setForm(prev => ({ ...prev, contact_email: e.target.value }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="your-email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={form.phone_number}
                    onChange={(e) => setForm(prev => ({ ...prev, phone_number: e.target.value }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Instagram</label>
                  <input
                    type="text"
                    value={form.social_links.instagram || ''}
                    onChange={(e) => setForm(prev => ({ 
                      ...prev, 
                      social_links: { ...prev.social_links, instagram: e.target.value }
                    }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="@yourusername"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Twitter</label>
                  <input
                    type="text"
                    value={form.social_links.twitter || ''}
                    onChange={(e) => setForm(prev => ({ 
                      ...prev, 
                      social_links: { ...prev.social_links, twitter: e.target.value }
                    }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="@yourusername"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">YouTube</label>
                  <input
                    type="text"
                    value={form.social_links.youtube || ''}
                    onChange={(e) => setForm(prev => ({ 
                      ...prev, 
                      social_links: { ...prev.social_links, youtube: e.target.value }
                    }))}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    placeholder="Channel URL"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">Portfolio Links</label>
                <div className="space-y-3">
                  {form.portfolio_links.map((link, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <input
                        type="url"
                        value={link}
                        onChange={(e) => updatePortfolioLink(index, e.target.value)}
                        className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                        placeholder="https://example.com"
                      />
                      {form.portfolio_links.length > 1 && (
                        <button
                          onClick={() => removePortfolioLink(index)}
                          className="p-3 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-xl transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={addPortfolioLink}
                    className="flex items-center space-x-2 text-purple-400 hover:text-purple-300"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Portfolio Link</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentStep(4)}
                  disabled={!form.contact_email}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Review & Submit</h2>
                <p className="text-gray-400">Review your information and submit your verification request</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Music Experience *</label>
                  <textarea
                    value={form.experience_description}
                    onChange={(e) => setForm(prev => ({ ...prev, experience_description: e.target.value }))}
                    rows={4}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none"
                    placeholder="Describe your music experience, achievements, and why you should be verified..."
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">Why Verification? *</label>
                  <textarea
                    value={form.verification_reason}
                    onChange={(e) => setForm(prev => ({ ...prev, verification_reason: e.target.value }))}
                    rows={4}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none"
                    placeholder="Explain why you need verification and how it will help your music career..."
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="bg-white/5 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Application Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Artist Name:</span>
                    <span className="text-white ml-2">{form.artist_name}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Genre:</span>
                    <span className="text-white ml-2">{form.genre}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Location:</span>
                    <span className="text-white ml-2">{form.location || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Contact Email:</span>
                    <span className="text-white ml-2">{form.contact_email}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Sample Tracks:</span>
                    <span className="text-white ml-2">{form.sample_tracks.length} files</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Portfolio Links:</span>
                    <span className="text-white ml-2">{form.portfolio_links.filter(link => link.trim()).length} links</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !form.experience_description || !form.verification_reason}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Submit Application</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 