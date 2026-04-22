import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

export const TRACKS = [
  {
    title: 'Neon Drift (AI Gen)',
    artist: 'SynthAI',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=200&h=200'
  },
  {
    title: 'Cyberpulse (AI Gen)',
    artist: 'Neural Beats',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&q=80&w=200&h=200'
  },
  {
    title: 'Holo-Vibe (AI Gen)',
    artist: 'Algorithm',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=200&h=200'
  }
];

export default function MusicPlayer() {
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIdx];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => {
        // Auto-play might be disabled by browser initially
        setIsPlaying(false);
      });
    }
  }, [currentTrackIdx]); // only when track changes

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const nextTrack = () => {
    setCurrentTrackIdx((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const prevTrack = () => {
    setCurrentTrackIdx((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    nextTrack();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - bounds.left) / bounds.width;
      audioRef.current.currentTime = percent * audioRef.current.duration;
      setProgress(percent * 100);
    }
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return "0:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-4 h-full w-full max-w-sm xl:max-w-none">
      <audio 
        ref={audioRef} 
        src={currentTrack.src} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Track List (Neural Audio Feed style) */}
      <div className="p-4 bg-[#101020]/60 border border-[#2a2a4a] rounded-xl">
        <h3 className="text-[10px] uppercase tracking-widest text-cyan-400 mb-4 font-bold">Neural Audio Feed</h3>
        <div className="space-y-3">
          {TRACKS.map((track, idx) => {
            const isActive = idx === currentTrackIdx;
            return (
              <div 
                key={idx} 
                onClick={() => setCurrentTrackIdx(idx)}
                className={`p-3 rounded-r flex gap-3 items-center transition-colors cursor-pointer border-l-2 ${isActive ? 'bg-cyan-400/10 border-cyan-400' : 'hover:bg-white/5 border-transparent'}`}
              >
                <div className={`w-10 h-10 bg-[#050508] border rounded flex items-center justify-center overflow-hidden shrink-0 ${isActive ? 'border-cyan-400/30' : 'border-white/10'}`}>
                  {isActive && isPlaying ? (
                    <div className="flex gap-0.5 items-end h-4">
                      <div className="w-1 h-3 bg-cyan-400 animate-[bounce_1s_infinite]"></div>
                      <div className="w-1 h-4 bg-cyan-400 animate-[bounce_1.2s_infinite]"></div>
                      <div className="w-1 h-2 bg-cyan-400 animate-[bounce_0.8s_infinite]"></div>
                    </div>
                  ) : (
                    <img src={track.cover} className="w-full h-full object-cover opacity-50" alt="" />
                  )}
                </div>
                <div className="flex-1 overflow-hidden text-left">
                  <div className="text-xs font-bold truncate text-white">{track.title}</div>
                  <div className={`text-[10px] uppercase truncate ${isActive ? 'text-cyan-400/60' : 'text-white/40'}`}>{track.artist}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Player Area */}
      <div className="p-6 bg-[#101020]/60 border border-[#2a2a4a] rounded-xl flex-1 flex flex-col items-center justify-center text-center">
        {/* Album Art Cover / Vinyl */}
        <div className={`w-32 h-32 rounded-full border-2 border-fuchsia-500/30 flex items-center justify-center p-2 mb-4 shrink-0 transition-transform duration-1000 ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`}>
          <div className="w-full h-full rounded-full border border-fuchsia-500 flex items-center justify-center bg-gradient-to-br from-fuchsia-600/20 to-transparent relative overflow-hidden">
            <img src={currentTrack.cover} alt="album art" className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay" />
            {isPlaying ? (
              <div className="w-8 h-8 rounded-full bg-dark-bg border border-fuchsia-500/50 z-10"></div>
            ) : (
              <svg className="w-8 h-8 text-fuchsia-400 fill-current z-10" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            )}
          </div>
        </div>

        {/* Track Info */}
        <h4 className="font-bold text-sm mb-1 text-white">{currentTrack.title}</h4>
        <p className="text-xs text-white/40 mb-6 uppercase tracking-widest">{currentTrack.artist}</p>

        {/* Progress Bar */}
        <div 
          className="w-full bg-white/5 h-1 rounded-full mb-2 cursor-pointer relative"
          onClick={handleProgressClick}
        >
          <div 
            className="bg-fuchsia-500 h-full shadow-[0_0_8px_#f5d] rounded-full pointer-events-none transition-all ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="w-full flex justify-between text-[9px] font-mono text-white/30 mb-8">
          <span>{audioRef.current ? formatTime(audioRef.current.currentTime) : "0:00"}</span>
          <span>{audioRef.current ? formatTime(audioRef.current.duration) : "0:00"}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6 mb-8">
          <button onClick={prevTrack} className="text-white/60 hover:text-white rounded-full transition-all">
            <SkipBack size={20} />
          </button>
          
          <button 
            onClick={togglePlay} 
            className="w-12 h-12 flex items-center justify-center bg-white text-black rounded-full shadow-lg shadow-white/10 hover:bg-cyan-400 transition-colors"
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} className="translate-x-[2px]" />}
          </button>

          <button onClick={nextTrack} className="text-white/60 hover:text-white rounded-full transition-all">
            <SkipForward size={20} />
          </button>
        </div>

        {/* Volume */}
        <div className="w-full flex items-center gap-3 text-white/40">
          <button onClick={() => setIsMuted(!isMuted)} className="hover:text-cyan-400 transition-colors">
            {isMuted || volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <input 
            type="range" 
            min="0" max="1" step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setIsMuted(false);
              setVolume(parseFloat(e.target.value));
            }}
            className="flex-1 accent-cyan-400 h-1 bg-white/10 rounded-full appearance-none outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:rounded-full cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
