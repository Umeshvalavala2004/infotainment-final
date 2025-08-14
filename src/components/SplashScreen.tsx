import { useEffect, useState } from 'react';
import fordlogo from '@/assets/fordlogo.png'; // Your logo

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [showQuote, setShowQuote] = useState(false);

  useEffect(() => {
    const quoteTimer = setTimeout(() => setShowQuote(true), 800);
    const completeTimer = setTimeout(onComplete, 3500);

    return () => {
      clearTimeout(quoteTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-black via-neutral-900 to-black">
      <div className="text-center space-y-10 animate-fade-in">
        
        {/* Logo */}
        <div className="animate-scale-up">
          <img
            src={fordlogo}
            alt="Car Logo"
            className="w-48 h-48 mx-auto drop-shadow-[0_0_20px_rgba(0,170,255,0.7)]"
          />
        </div>

        {/* Tagline */}
        <div
          className={`transition-all duration-1000 ${
            showQuote ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          <h1 className="text-3xl font-extrabold text-white mb-2 drop-shadow-lg">
            Precision in Every Drive
          </h1>
          <p className="text-lg text-gray-300 italic">
            "Power. Elegance. Innovation."
          </p>
        </div>

        {/* Loading Indicator */}
        <div className="flex justify-center mt-8">
          <div className="relative w-40 h-1 bg-gray-700 rounded-full overflow-hidden">
            <div className="absolute left-0 top-0 w-full h-full bg-cyan-400 animate-loading-bar"></div>
          </div>
        </div>
      </div>

      {/* Extra background animation (light glow sweep) */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent animate-sweep"></div>

      <style>{`
        @keyframes scale-up {
          0% {
            transform: scale(0.8);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-up {
          animation: scale-up 1.2s ease-out forwards;
        }
        @keyframes loading-bar {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-loading-bar {
          animation: loading-bar 1.5s ease-in-out infinite;
        }
        @keyframes sweep {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        .animate-sweep {
          animation: sweep 4s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
