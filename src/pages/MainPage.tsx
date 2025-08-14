import { useState, useEffect } from 'react';
import TopBar from '@/components/TopBar';
import Navigation from '@/components/Navigation';
import Dashboard from '@/components/Dashboard';
import SplashScreen from '@/components/SplashScreen';

const MainPage = () => {
  const [showSplash, setShowSplash] = useState(() => {
    // Only show splash screen if it hasn't been shown before in this session
    return !sessionStorage.getItem('splashShown');
  });

  const handleSplashComplete = () => {
    setShowSplash(false);
    // Mark splash as shown for this session
    sessionStorage.setItem('splashShown', 'true');
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Navigation />
      <Dashboard />
    </div>
  );
};

export default MainPage;