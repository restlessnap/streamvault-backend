
import React from 'react';

const Hero: React.FC = () => {
  return (
    <div className="text-center space-y-4">
      <div className="inline-block px-3 py-1 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">
        Vercel Inspired Downloader
      </div>
      <h1 className="text-5xl md:text-7xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500">
        Media processing,<br />redefined.
      </h1>
      <p className="text-lg text-zinc-400 max-w-xl mx-auto font-light leading-relaxed">
        Ultra-fast batch downloader for YouTube. Pure quality, no bloat, fully private. 
        Select your resolution, grab your audio, and stay productive.
      </p>
    </div>
  );
};

export default Hero;
