import { createContext, useContext, useState, ReactNode } from "react";

interface CarStatus {
  speed: number;
  gear: string;
  batteryLevel: number;
  range: number;
  isLocked: boolean;
  isCharging: boolean;
}

interface CarContextType {
  carStatus: CarStatus;
  setCarStatus: React.Dispatch<React.SetStateAction<CarStatus>>;
}

const CarContext = createContext<CarContextType | undefined>(undefined);

export const CarProvider = ({ children }: { children: ReactNode }) => {
  const [carStatus, setCarStatus] = useState<CarStatus>({
    speed: 0,
    gear: "P",
    batteryLevel: 85,
    range: 420,
    isLocked: true,
    isCharging: false,
  });

  return (
    <CarContext.Provider value={{ carStatus, setCarStatus }}>
      {children}
    </CarContext.Provider>
  );
};

export const useCar = () => {
  const context = useContext(CarContext);
  if (!context) throw new Error("useCar must be used within CarProvider");
  return context;
};
