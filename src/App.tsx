import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Trophy } from 'lucide-react';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="h-screen bg-[#050508] text-[#e0e0ff] font-sans flex flex-col relative overflow-hidden w-full">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(60,20,120,0.15),transparent_70%)] pointer-events-none"></div>
      
      {/* Header */}
      <header className="h-16 border-b border-[#2a2a4a] bg-[#0a0a14]/80 flex items-center justify-between px-4 sm:px-8 z-10 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-fuchsia-500 rounded-sm shadow-[0_0_15px_rgba(34,211,238,0.5)] flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-black/20"></div>
          </div>
          <span className="hidden sm:block text-xl font-black tracking-tighter uppercase italic text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400">
            SynthSnake v1.0
          </span>
        </div>
        <div className="flex gap-12 items-center">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-fuchsia-400/60">Current Score</div>
            <div className="text-2xl font-mono leading-none text-fuchsia-300">{score.toString().padStart(6, '0')}</div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col xl:flex-row overflow-hidden p-6 gap-6 z-10 w-full max-w-[1400px] mx-auto items-stretch">
        
        {/* Play Area */}
        <section className="flex-1 bg-[#050508] border border-[#2a2a4a] rounded-2xl relative overflow-hidden flex items-center justify-center shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] h-full min-h-[400px]">
          <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-4">
            <SnakeGame onScoreUpdate={setScore} />
          </div>
          <div className="absolute bottom-4 left-4 text-[10px] uppercase tracking-widest text-white/20 pointer-events-none hidden sm:block">System-Grid-01 // Sector 7G</div>
        </section>
        
        {/* Music Player */}
        <section className="w-full xl:w-80 flex flex-col shrink-0">
          <MusicPlayer />
        </section>

      </main>
    </div>
  );
}
