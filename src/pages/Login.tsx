import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Activity, Lock } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('SYSTEM INITIALIZATION');
  const [authStage, setAuthStage] = useState(0); // 0: Init, 1: Auth, 2: Success

  useEffect(() => {
    // Simulate system boot sequence
    const timers = [
      setTimeout(() => setStatus('LOADING CORE MODULES...'), 1000),
      setTimeout(() => setStatus('CONNECTING TO LOCAL INTELLIGENCE...'), 2000),
      setTimeout(() => {
        setStatus('IDENTITY VERIFICATION REQUIRED');
        setAuthStage(1);
      }, 3500)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleAuth = () => {
    setStatus('ANALYZING BIOMETRIC SIGNATURE...');
    setTimeout(() => {
      setStatus('ACCESS GRANTED. WELCOME, OPERATOR.');
      setAuthStage(2);
      setTimeout(() => navigate('/dashboard'), 1500);
    }, 2000);
  };

  return (
    <div className="h-screen w-screen bg-[#0a0a0a] text-[#00d4ff] font-mono flex flex-col items-center justify-center overflow-hidden relative">
      {/* Background Grid */}
      <div className="absolute inset-0 grid grid-cols-[repeat(20,minmax(0,1fr))] grid-rows-[repeat(20,minmax(0,1fr))] opacity-10 pointer-events-none">
        {Array.from({ length: 400 }).map((_, i) => (
          <div key={i} className="border-[0.5px] border-[#00d4ff]"></div>
        ))}
      </div>

      <div className="z-10 flex flex-col items-center space-y-8">
        {/* Logo / Core */}
        <div className="relative">
          <div className="w-32 h-32 rounded-full border-4 border-[#00d4ff] flex items-center justify-center animate-pulse shadow-[0_0_20px_#00d4ff]">
            <Activity size={64} />
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-[#00d4ff] animate-spin-slow opacity-50" style={{ animationDuration: '3s' }}></div>
        </div>

        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-bold tracking-widest text-white">E.L.I.T.H</h1>
          <p className="text-sm tracking-[0.5em] text-gray-400">ELITE LOCAL INTELLIGENCE TACTICAL HUB</p>
        </div>

        {/* Status Box */}
        <div className="w-96 h-12 border border-[#00d4ff] bg-[#00d4ff]/10 flex items-center justify-center text-sm">
          {status}
        </div>

        {/* Auth Interaction */}
        {authStage === 1 && (
          <div className="flex space-x-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <button 
              onClick={handleAuth}
              className="px-8 py-3 bg-transparent border border-[#00d4ff] hover:bg-[#00d4ff]/20 transition-all flex items-center space-x-2 group"
            >
              <Mic className="group-hover:text-white" />
              <span>VOICE AUTH</span>
            </button>
            <button 
              onClick={handleAuth}
              className="px-8 py-3 bg-transparent border border-gray-600 text-gray-400 hover:border-[#00d4ff] hover:text-[#00d4ff] transition-all flex items-center space-x-2"
            >
              <Lock size={18} />
              <span>MANUAL OVERRIDE</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer System Info */}
      <div className="absolute bottom-4 left-4 text-xs text-gray-600">
        SYS.VER: 1.0.0-ALPHA <br />
        CORE: LOCAL INTELLIGENCE [OFFLINE]
      </div>
    </div>
  );
}
