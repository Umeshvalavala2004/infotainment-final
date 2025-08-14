import { useEffect, useState } from 'react';
import { useCarStatus } from '@/context/CarStatusContext';
import { Battery, Lock, Unlock, Zap, Gauge } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import carSideView from '@/assets/car-side-view.png';
import carlogo from '@/assets/car-logo.png'
import battery from '@/assets/battery.png'


const CarStatusWidget = () => {
  const { carStatus, setCarStatus } = useCarStatus();
  const [showSpeedControls, setShowSpeedControls] = useState(false);
  const [maxSpeed, setMaxSpeed] = useState(carStatus.speed);
  const [speedSum, setSpeedSum] = useState(carStatus.speed);
  const [speedReadings, setSpeedReadings] = useState(1);
  const navigate = useNavigate();

  const gearOptions = ['P', 'R', 'N', 'D'];
  
  // Handle speed change
  const handleSpeedChange = (delta: number) => {
    const newSpeed = Math.round(Math.max(0, Math.min(220, carStatus.speed + delta)));
    setCarStatus(prev => ({ ...prev, speed: newSpeed }));
    
    // Update max speed and average
    if (newSpeed > maxSpeed) {
      setMaxSpeed(newSpeed);
    }
    setSpeedSum(prev => prev + newSpeed);
    setSpeedReadings(prev => prev + 1);
  };

  // Update max speed and average when carStatus.speed changes
  useEffect(() => {
    if (carStatus.speed > maxSpeed) {
      setMaxSpeed(carStatus.speed);
    }
    setSpeedSum(prev => prev + carStatus.speed);
    setSpeedReadings(prev => prev + 1);
  }, [carStatus.speed]);

  // Alert logic
  const isLowBattery = carStatus.batteryLevel < 20;
  const isLowRange = carStatus.range < 40;

  return (
    <div
  className={`widget-card p-6 cursor-pointer col-span-2 text-foreground${isLowBattery || isLowRange ? ' ring-2 ring-automotive-red' : ''}`}
      tabIndex={0}
      onClick={() => setShowSpeedControls(v => !v)}
      style={{ position: 'relative' }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Vehicle Status</h3>
        <div className="flex items-center space-x-2">
          <div className="pulse-dot"></div>
          <span className="text-xs text-success font-medium">LIVE</span>
        </div>
      </div>
  <div className="grid grid-cols-3 gap-6">
        {/* Car Visual */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative">
            <img 
              src={carlogo} 
              alt="Car" 
              className="w-32 h-16 object-contain filter brightness-110"
            />
            {carStatus.isCharging && (
              <Zap className="absolute -top-2 -right-2 w-4 h-4 text-automotive-orange animate-pulse" />
            )}
          </div>
          <div className="mt-2 flex items-center space-x-2">
            <button 
              onClick={() => setCarStatus(prev => ({ ...prev, isLocked: !prev.isLocked }))}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                carStatus.isLocked 
                  ? 'bg-automotive-red/20 text-automotive-red' 
                  : 'bg-automotive-green/20 text-automotive-green'
              }`}
            >
              {carStatus.isLocked ? (
                <Lock className="w-4 h-4" />
              ) : (
                <Unlock className="w-4 h-4" />
              )}
            </button>
            <span className="text-xs text-muted-foreground">
              {carStatus.isLocked ? 'Locked' : 'Unlocked'}
            </span>
          </div>
        </div>

        {/* Speed and Gear */}
        <div className="text-center">
          <div className="text-4xl font-bold text-foreground glow-text mb-2">
            {Math.round(carStatus.speed)}
          </div>
          <div className="text-sm text-muted-foreground mb-4">km/h</div>
          
          <div className="flex justify-center space-x-1">
            {gearOptions.map((gear) => (
              <button
                key={gear}
                onClick={() => setCarStatus(prev => ({ ...prev, gear }))}
                className={`w-8 h-8 rounded-lg text-sm font-semibold transition-all ${
                  carStatus.gear === gear
                    ? 'bg-accent text-accent-foreground shadow-glow'
                    : 'bg-secondary text-muted-foreground hover:bg-accent/20'
                }`}
              >
                {gear}
              </button>
            ))}
          </div>
        </div>

        {/* Battery and Range */}
        <div className="space-y-4">
          {/* Battery */}
          <div className="flex items-center space-x-3">
            <Battery className={`w-5 h-5 ${
              carStatus.batteryLevel > 50 
                ? 'text-automotive-green' 
                : carStatus.batteryLevel > 20 
                  ? 'text-automotive-orange' 
                  : 'text-automotive-red'
            }`} />
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Battery</span>
                <span className="text-foreground font-medium">{Math.round(carStatus.batteryLevel)}%</span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    carStatus.batteryLevel > 50 
                      ? 'bg-automotive-green' 
                      : carStatus.batteryLevel > 20 
                        ? 'bg-automotive-orange' 
                        : 'bg-automotive-red'
                  }`}
                  style={{ width: `${carStatus.batteryLevel}%` }}
                />
              </div>
            </div>
          </div>

          {/* Range */}
          <div className="text-center p-3 bg-secondary/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">{carStatus.range}</div>
            <div className="text-xs text-muted-foreground">km range</div>
          </div>
        </div>
      </div>
      {/* Quick Edit Controls - Now moved to Vehicle Status page */}
      {showSpeedControls && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 50,
            background: '#181b20',
            border: '1px solid #4e5563',
            borderRadius: 14,
            padding: 24,
            boxShadow: '0 4px 16px #0006',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            minWidth: 400,
            maxWidth: '90vw'
          }}
          onClick={e => e.stopPropagation()}
        >
          <h3 className="text-xl font-semibold mb-4" style={{ color: '#e0e0e0' }}>
            Vehicle Status Controls
          </h3>
          <p className="text-sm text-center mb-4" style={{ color: '#4e5563' }}>
            All quick edit controls have been moved to the Advanced Dashboard
          </p>
          
          <div className="flex gap-3 w-full">
            <button
              style={{ background: '#00bfff', color: 'white', border: 'none', borderRadius: 8, padding: '12px 20px', fontSize: 14, cursor: 'pointer', fontWeight: 600, flex: 1 }}
              onClick={() => { window.location.href = '/vehicle-speed-test'; }}
            >
              Vehicle Speed Test
            </button>
            <button
              style={{ background: '#28a745', color: 'white', border: 'none', borderRadius: 8, padding: '12px 20px', fontSize: 14, cursor: 'pointer', fontWeight: 600, flex: 1 }}
              onClick={() => navigate('/vehicle-status')}
            >
              <Gauge className="w-4 h-4 inline mr-2" />
              Advanced Dashboard
            </button>
          </div>
          
          <button
            style={{ background: '#4e5563', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 14, cursor: 'pointer', width: '100%' }}
            onClick={() => setShowSpeedControls(false)}
          >
            Close
          </button>
        </div>
      )}
    {/* Notification Alert at bottom */}
    {(isLowBattery || isLowRange) && (
      <div className="mt-6 p-3 rounded-lg bg-automotive-red/20 border border-automotive-red text-automotive-red text-center font-semibold animate-pulse">
        {isLowBattery && (
          <div className="flex items-center justify-center gap-2">
        <img
          src={battery}
          alt="Low Battery"
          style={{ width: 28, height: 28 }}
        />
        <span>Battery is low ({Math.round(carStatus.batteryLevel)}%)</span>
          </div>
        )}
        {isLowRange && <div>⚠️ Fuel/Range is low ({carStatus.range} km left)</div>}
      </div>
    )}
  </div>
  );
};

export default CarStatusWidget;