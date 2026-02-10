'use client';
import React, { useEffect, useState } from 'react';
import { Geist } from 'next/font/google';
import { Music } from 'lucide-react';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });

interface FloatingElement {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  rotation: number;
}

export default function AboutPage() {
  const [floatingElements, setFloatingElements] = useState<FloatingElement[]>([]);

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
    <div className={`min-h-screen bg-gradient-to-br from-black via-[#a259ff] to-[#232323] relative overflow-hidden flex flex-col items-center justify-center text-white animate-fadeIn ${geist.variable}`}> 
      {/* Moving Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-[#a259ff] to-[#232323] z-0">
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
              className="bg-gradient-to-r from-blue-400/60 to-purple-500/80 rounded-full backdrop-blur-md border border-white/10"
              style={{
                width: element.size,
                height: element.size,
                boxShadow: '0 0 32px 8px #a78bfa44',
              }}
            >
              <Music className="w-1/2 h-1/2 text-white/30 m-auto mt-1/4" />
            </div>
          </div>
        ))}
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
      <div className="text-center mt-24 max-w-3xl mx-auto z-10 relative font-sans">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-gradient-to-r from-[#a259ff] to-blue-400 bg-clip-text text-transparent drop-shadow-lg">About MusicFlow</h1>
        <p className="text-2xl md:text-3xl mb-8 text-white/90 font-semibold animate-fadeInUp">A modern music platform for artists and listeners. Our mission is to revolutionize the way music is shared, discovered, and experienced by building a bridge between creators and fans, powered by technology and a passion for sound.</p>
        {/* App Summary with animated border */}
        <div className="relative bg-black/40 rounded-3xl p-10 shadow-2xl mb-14 border-2 border-transparent bg-clip-padding before:absolute before:inset-0 before:rounded-3xl before:border-4 before:border-gradient-to-r before:from-[#a259ff] before:via-blue-400 before:to-blue-400 before:animate-borderGlow before:z-[-1]">
          <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-[#a259ff] to-purple-500 bg-clip-text text-transparent text-left">
            What is MusicFlow?
          </h2>
          <p className="text-base text-white/90 mb-2 leading-relaxed text-left">
            <span className="font-semibold text-purple-300">MusicFlow</span> is a modern music platform and creative ecosystem. Artists can upload, manage, and showcase their music, albums, and profiles. Listeners can discover trending tracks, explore genres, and connect with creators. The platform is intuitive, visually refined, and interactive—making music discovery seamless and enjoyable.
          </p>
          <p className="text-base text-white/80 leading-relaxed mb-2 text-left">
            We believe music is a universal language that transcends borders and cultures. MusicFlow empowers independent artists, giving them a voice and helping them reach new audiences. For listeners, it’s a gateway to curated playlists, personalized recommendations, and a vibrant community of music lovers.
          </p>
        </div>
      </div>
    </div>
  );
} 