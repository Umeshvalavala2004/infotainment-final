import React, { createContext, useContext, useState } from "react";

export interface CarStatus {
  speed: number;
  rpm: number;
  gear: string;
  batteryLevel: number;
  fuel: number;
  range: number;
  isLocked: boolean;
  isCharging: boolean;
}

interface CarStatusContextType {
  carStatus: CarStatus;
  setCarStatus: React.Dispatch<React.SetStateAction<CarStatus>>;
}

const defaultStatus: CarStatus = {
  speed: 90,
  rpm: 3365,
  gear: 'P',
  batteryLevel: 85,
  fuel: 61.8,
  range: 420,
  isLocked: true,
  isCharging: false
};

const CarStatusContext = createContext<CarStatusContextType | undefined>(undefined);

export const CarStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [carStatus, setCarStatus] = useState<CarStatus>(defaultStatus);
  return (
    <CarStatusContext.Provider value={{ carStatus, setCarStatus }}>
      {children}
    </CarStatusContext.Provider>
  );
};

export function useCarStatus() {
  const context = useContext(CarStatusContext);
  if (!context) throw new Error("useCarStatus must be used within a CarStatusProvider");
  return context;
}
