import { useState, useEffect } from 'react';
import { Thermometer, Snowflake, Sun, Fan, AlertTriangle, Plus, Minus, Power } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ACState {
  isOn: boolean;
  mode: 'cooling' | 'heating' | 'fan';
  temperature: number;
  fanSpeed: number;
  isMalfunctioning: boolean;
}

const TemperatureWidget = () => {
  const { toast } = useToast();
  const [acState, setAcState] = useState<ACState>({
    isOn: false,
    mode: 'cooling',
    temperature: 22,
    fanSpeed: 2,
    isMalfunctioning: false
  });
  const [currentTemp, setCurrentTemp] = useState(24);

  // Simulate temperature changes and check for alerts
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate slight temperature variations
      setCurrentTemp(prev => {
        const variation = (Math.random() - 0.5) * 2; // ±1 degree variation
        return Math.max(15, Math.min(35, prev + variation));
      });

      // Check for temperature alerts
      if (currentTemp > 30 && acState.isOn) {
        toast({
          title: "High Temperature Alert",
          description: "Vehicle temperature is high. Consider increasing AC cooling.",
          variant: "destructive",
        });
      } else if (currentTemp < 10 && acState.isOn) {
        toast({
          title: "Low Temperature Alert",
          description: "Vehicle temperature is low. Consider switching to heating mode.",
          variant: "destructive",
        });
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [currentTemp, acState.isOn, toast]);

  // Simulate AC malfunction (random chance)
  useEffect(() => {
    const malfunctionCheck = setInterval(() => {
      if (Math.random() < 0.05 && acState.isOn) { // 5% chance when AC is on
        setAcState(prev => ({ ...prev, isMalfunctioning: true }));
        toast({
          title: "AC System Alert",
          description: "AC system malfunction detected. Please check system status.",
          variant: "destructive",
        });
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(malfunctionCheck);
  }, [acState.isOn, toast]);

  const toggleAC = () => {
    setAcState(prev => ({ ...prev, isOn: !prev.isOn }));
    toast({
      title: `AC ${!acState.isOn ? 'Turned On' : 'Turned Off'}`,
      description: `Climate control system ${!acState.isOn ? 'activated' : 'deactivated'}.`,
    });
  };

  const changeMode = (mode: 'cooling' | 'heating' | 'fan') => {
    setAcState(prev => ({ ...prev, mode }));
    toast({
      title: "Mode Changed",
      description: `Switched to ${mode} mode.`,
    });
  };

  const adjustTemperature = (direction: 'up' | 'down') => {
    setAcState(prev => ({
      ...prev,
      temperature: direction === 'up' 
        ? Math.min(30, prev.temperature + 1)
        : Math.max(16, prev.temperature - 1)
    }));
  };

  const adjustFanSpeed = () => {
    setAcState(prev => ({
      ...prev,
      fanSpeed: prev.fanSpeed >= 3 ? 1 : prev.fanSpeed + 1
    }));
  };

  const fixMalfunction = () => {
    setAcState(prev => ({ ...prev, isMalfunctioning: false }));
    toast({
      title: "System Fixed",
      description: "AC system malfunction resolved.",
    });
  };

  const getModeIcon = () => {
    switch (acState.mode) {
      case 'cooling': return <Snowflake className="w-4 h-4 text-blue-500" />;
      case 'heating': return <Sun className="w-4 h-4 text-orange-500" />;
      case 'fan': return <Fan className="w-4 h-4 text-gray-500" />;
      default: return <Fan className="w-4 h-4" />;
    }
  };

  return (
    <div className="widget-card p-6 relative">
      {/* Alert indicator */}
      {acState.isMalfunctioning && (
        <div className="absolute top-2 right-2">
          <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Climate Control</h3>
        <Thermometer className="w-5 h-5 text-accent" />
      </div>

      {/* Current Temperature Display */}
      <div className="text-center mb-4">
        <div className="text-3xl font-bold text-foreground mb-1">
          {currentTemp.toFixed(1)}°C
        </div>
        <div className="text-xs text-muted-foreground">
          Current Temperature
        </div>
      </div>

      {/* AC Status and Controls */}
      <div className="space-y-3">
        {/* AC Power Status */}
        <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
          <div className="flex items-center space-x-2">
            <Power className={`w-4 h-4 ${acState.isOn ? 'text-green-500' : 'text-gray-400'}`} />
            <span className="text-sm font-medium">
              AC {acState.isOn ? 'ON' : 'OFF'}
            </span>
          </div>
          <button
            onClick={toggleAC}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
              acState.isOn 
                ? 'bg-green-500 text-white hover:bg-green-600' 
                : 'bg-gray-500 text-white hover:bg-gray-600'
            }`}
          >
            {acState.isOn ? 'Off' : 'On'}
          </button>
        </div>

        {/* Temperature Controls */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Target: {acState.temperature}°C</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => adjustTemperature('down')}
              className="w-6 h-6 rounded-full bg-secondary hover:bg-accent/20 flex items-center justify-center transition-colors"
            >
              <Minus className="w-3 h-3 text-muted-foreground" />
            </button>
            <button
              onClick={() => adjustTemperature('up')}
              className="w-6 h-6 rounded-full bg-secondary hover:bg-accent/20 flex items-center justify-center transition-colors"
            >
              <Plus className="w-3 h-3 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="grid grid-cols-3 gap-1">
          {[
            { mode: 'cooling' as const, label: 'Cool', icon: <Snowflake className="w-3 h-3" /> },
            { mode: 'heating' as const, label: 'Heat', icon: <Sun className="w-3 h-3" /> },
            { mode: 'fan' as const, label: 'Fan', icon: <Fan className="w-3 h-3" /> }
          ].map(({ mode, label, icon }) => (
            <button
              key={mode}
              onClick={() => changeMode(mode)}
              className={`p-1 rounded text-xs font-medium transition-colors ${
                acState.mode === mode
                  ? 'bg-accent text-accent-foreground'
                  : 'bg-secondary hover:bg-accent/20 text-muted-foreground'
              }`}
            >
              <div className="flex flex-col items-center space-y-0.5">
                {icon}
                <span className="text-xs">{label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Fan Speed */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Fan Speed</span>
          <button
            onClick={adjustFanSpeed}
            className="flex items-center space-x-1 px-2 py-1 bg-secondary hover:bg-accent/20 rounded text-xs transition-colors"
          >
            <Fan className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {acState.fanSpeed === 1 ? 'Low' : acState.fanSpeed === 2 ? 'Med' : 'High'}
            </span>
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              setAcState(prev => ({ ...prev, temperature: 22, mode: 'cooling' }));
              toast({
                title: "Auto Mode",
                description: "Set to optimal cooling temperature.",
              });
            }}
            className="p-1 bg-secondary hover:bg-accent/20 rounded text-xs transition-colors"
          >
            Auto Cool
          </button>
          <button
            onClick={() => {
              setAcState(prev => ({ ...prev, temperature: 24, mode: 'heating' }));
              toast({
                title: "Auto Mode",
                description: "Set to optimal heating temperature.",
              });
            }}
            className="p-1 bg-secondary hover:bg-accent/20 rounded text-xs transition-colors"
          >
            Auto Heat
          </button>
        </div>
      </div>

      {/* Malfunction Alert */}
      {acState.isMalfunctioning && (
        <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
          <div className="flex items-center space-x-2 mb-1">
            <AlertTriangle className="w-3 h-3 text-red-500" />
            <span className="text-xs font-medium text-red-500">System Alert</span>
          </div>
          <p className="text-xs text-red-400 mb-2">
            AC system malfunction detected.
          </p>
          <button
            onClick={fixMalfunction}
            className="w-full px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors"
          >
            Acknowledge & Reset
          </button>
        </div>
      )}
    </div>
  );
};

export default TemperatureWidget;
