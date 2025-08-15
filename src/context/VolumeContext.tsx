import React, { createContext, useContext, useState, useEffect } from "react";

interface VolumeContextType {
  volume: number;
  setVolume: (volume: number) => void;
  brightness: number;
  setBrightness: (brightness: number) => void;
}

const VolumeContext = createContext<VolumeContextType | undefined>(undefined);

export const VolumeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [volume, setVolume] = useState<number>(() => {
    const savedVolume = localStorage.getItem("volume");
    return savedVolume ? parseInt(savedVolume, 10) : 50;
  });

  const [brightness, setBrightness] = useState<number>(() => {
    const savedBrightness = localStorage.getItem("brightness");
    return savedBrightness ? parseInt(savedBrightness, 10) : 100;
  });

  useEffect(() => {
    localStorage.setItem("volume", volume.toString());
  }, [volume]);

  useEffect(() => {
    localStorage.setItem("brightness", brightness.toString());
    
    // Apply brightness to CSS custom property
    const root = document.documentElement;
    root.style.setProperty("--brightness", `${brightness / 100}`);
    
    // Apply brightness filter to the entire app
    const appContainer = document.getElementById("root");
    if (appContainer) {
      if (brightness < 100) {
        appContainer.style.filter = `brightness(${brightness / 100})`;
      } else {
        appContainer.style.filter = "none";
      }
    }
  }, [brightness]);

  return (
    <VolumeContext.Provider value={{ volume, setVolume, brightness, setBrightness }}>
      {children}
    </VolumeContext.Provider>
  );
};

export function useVolume() {
  const context = useContext(VolumeContext);
  if (!context) throw new Error("useVolume must be used within a VolumeProvider");
  return context;
}
