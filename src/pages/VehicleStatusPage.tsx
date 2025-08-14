import { useState, useEffect, useRef } from 'react';
import TopBar from '@/components/TopBar';
import Navigation from '@/components/Navigation';
import { Car, Zap, AlertTriangle, TrendingUp, Gauge, Fuel, Battery, Lock, Unlock } from 'lucide-react';
import { Chart, registerables } from 'chart.js';
import 'chartjs-adapter-date-fns';
import { useCarStatus } from '@/context/CarStatusContext';

// Register Chart.js components
Chart.register(...registerables);

const VehicleStatusPage = () => {
  const { carStatus, setCarStatus } = useCarStatus();
  
  // State variables - now synced with CarStatusContext
  const [speed, setSpeed] = useState(carStatus.speed);
  const [rpm, setRpm] = useState(carStatus.rpm);
  const [batteryLevel, setBatteryLevel] = useState(carStatus.batteryLevel);
  const [range, setRange] = useState(carStatus.range);
  const [gear, setGear] = useState(carStatus.gear);
  const [isLocked, setIsLocked] = useState(carStatus.isLocked);
  const [isCharging, setIsCharging] = useState(carStatus.isCharging);
  
  const [acceleration, setAcceleration] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(carStatus.speed);
  const [speedSum, setSpeedSum] = useState(carStatus.speed);
  const [speedReadings, setSpeedReadings] = useState(1);
  const [lastSpeed, setLastSpeed] = useState(carStatus.speed);
  const [speedStatus, setSpeedStatus] = useState('● STEADY');
  const [speedStatusColor, setSpeedStatusColor] = useState('var(--primary-green)');

  // Alert states
  const [speedAlertEnabled, setSpeedAlertEnabled] = useState(false);
  const [speedAlertThreshold, setSpeedAlertThreshold] = useState(120);
  const [rpmAlertEnabled, setRpmAlertEnabled] = useState(false);
  const [rpmAlertThreshold, setRpmAlertThreshold] = useState(6000);
  const [batteryAlertEnabled, setBatteryAlertEnabled] = useState(false);
  const [batteryAlertThreshold, setBatteryAlertThreshold] = useState(15);

  // Custom input values
  const [customAccelValue, setCustomAccelValue] = useState(10);
  const [customBrakeValue, setCustomBrakeValue] = useState(10);

  // Chart refs
  const speedChartRef = useRef<HTMLCanvasElement>(null);
  const rpmChartRef = useRef<HTMLCanvasElement>(null);
  const speedChartInstance = useRef<Chart | null>(null);
  const rpmChartInstance = useRef<Chart | null>(null);

  const MAX_SPEED = 220;
  const MAX_RPM = 8000;
  const MAX_CHART_POINTS = 30;

  // Constants for CSS variables
  const CSS_VARS = {
    bgColor: '#1a1e24',
    panelColor: '#2c313a',
    textColor: '#e0e0e0',
    primaryGreen: '#28a745',
    brightGreen: '#39ff14',
    yellow: '#ffc107',
    red: '#dc3545',
    blue: '#00bfff',
    grey: '#4e5563'
  };

  // Sync local state with CarStatusContext
  useEffect(() => {
    setSpeed(carStatus.speed);
    setRpm(carStatus.rpm);
    setBatteryLevel(carStatus.batteryLevel);
    setRange(carStatus.range);
    setGear(carStatus.gear);
    setIsLocked(carStatus.isLocked);
    setIsCharging(carStatus.isCharging);
  }, [carStatus]);

  // Update CarStatusContext when local state changes
  const updateCarStatus = (updates: Partial<typeof carStatus>) => {
    setCarStatus(prev => ({ ...prev, ...updates }));
  };

  // Initialize charts
  useEffect(() => {
    if (speedChartRef.current && rpmChartRef.current) {
      const chartOptions = {
        maintainAspectRatio: false,
        scales: {
          x: {
            type: 'time' as const,
            time: { 
              unit: 'second' as const, 
              displayFormats: { second: 'H:mm:ss' } 
            },
            ticks: { 
              color: CSS_VARS.grey, 
              maxRotation: 0, 
              minRotation: 0, 
              autoSkip: true, 
              maxTicksLimit: 6 
            },
            grid: { color: CSS_VARS.grey }
          },
          y: {
            beginAtZero: true,
            ticks: { color: CSS_VARS.grey },
            grid: { color: CSS_VARS.grey }
          }
        },
        plugins: {
          legend: { display: false }
        },
        elements: {
          point: { radius: 0 }
        }
      };

      // Speed Chart
      const speedCtx = speedChartRef.current.getContext('2d');
      if (speedCtx) {
        speedChartInstance.current = new Chart(speedCtx, {
          type: 'line',
          data: {
            labels: [],
            datasets: [{
              label: 'Speed',
              data: [],
              borderColor: CSS_VARS.primaryGreen,
              backgroundColor: 'rgba(40, 167, 69, 0.2)',
              borderWidth: 2,
              tension: 0.4,
              fill: true
            }]
          },
          options: { 
            ...chartOptions, 
            scales: { 
              ...chartOptions.scales, 
              y: { 
                ...chartOptions.scales.y, 
                suggestedMax: MAX_SPEED 
              } 
            } 
          }
        });
      }

      // RPM Chart
      const rpmCtx = rpmChartRef.current.getContext('2d');
      if (rpmCtx) {
        rpmChartInstance.current = new Chart(rpmCtx, {
          type: 'line',
          data: {
            labels: [],
            datasets: [{
              label: 'RPM',
              data: [],
              borderColor: CSS_VARS.yellow,
              backgroundColor: 'rgba(255, 193, 7, 0.2)',
              borderWidth: 2,
              tension: 0.4,
              fill: true
            }]
          },
          options: { 
            ...chartOptions, 
            scales: { 
              ...chartOptions.scales, 
              y: { 
                ...chartOptions.scales.y, 
                suggestedMax: MAX_RPM 
              } 
            } 
          }
        });
      }
    }

    // Cleanup charts on unmount
    return () => {
      if (speedChartInstance.current) {
        speedChartInstance.current.destroy();
      }
      if (rpmChartInstance.current) {
        rpmChartInstance.current.destroy();
      }
    };
  }, []);

  // Control functions
  const changeSpeed = (amount: number) => {
    const newSpeed = Math.round(Math.max(0, Math.min(MAX_SPEED, speed + amount)));
    setSpeed(newSpeed);
    updateCarStatus({ speed: newSpeed });
  };

  const customAccel = () => {
    const amount = Math.round(customAccelValue);
    if (!isNaN(amount)) changeSpeed(amount);
  };

  const customBrake = () => {
    const amount = Math.round(customBrakeValue);
    if (!isNaN(amount)) changeSpeed(-amount);
  };

  const emergencyBrake = () => {
    let currentSpeed = speed;
    const brakeInterval = setInterval(() => {
      currentSpeed = Math.round(Math.max(0, currentSpeed - 15));
      if (currentSpeed <= 0) {
        currentSpeed = 0;
        clearInterval(brakeInterval);
      }
      setSpeed(currentSpeed);
      updateCarStatus({ speed: currentSpeed });
    }, 50);
  };

  const refuel = () => {
    setBatteryLevel(100.0);
    updateCarStatus({ batteryLevel: 100.0 });
  };

  // Update charts
  const updateCharts = (newSpeed: number, newRpm: number) => {
    const now = new Date();
    
    const updateChart = (chart: Chart | null, newData: number) => {
      if (chart) {
        chart.data.labels.push(now);
        chart.data.datasets[0].data.push(newData);
        if (chart.data.labels.length > MAX_CHART_POINTS) {
          chart.data.labels.shift();
          chart.data.datasets[0].data.shift();
        }
        chart.update('quiet');
      }
    };

    updateChart(speedChartInstance.current, newSpeed);
    updateChart(rpmChartInstance.current, newRpm);
  };

  // Simulation loop
  useEffect(() => {
    const simulationLoop = () => {
      // Only simulate physics when not charging and not locked
      if (!isCharging && !isLocked) {
        // Simulate realistic physics
        setSpeed(prevSpeed => {
          let newSpeed = prevSpeed;
          if (newSpeed > 0) {
            newSpeed = Math.round(Math.max(0, newSpeed - 0.2)); // Deceleration due to friction/drag
          } else {
            newSpeed = 0;
          }
          updateCarStatus({ speed: newSpeed });
          return newSpeed;
        });

        // Calculate RPM based on speed
        setRpm(prevRpm => {
          let newRpm = (speed > 0) ? 1000 + (speed * speed * 0.8) : 0;
          newRpm = Math.min(MAX_RPM, newRpm);
          // Random jitter for realism
          newRpm += (Math.random() - 0.5) * 100;
          updateCarStatus({ rpm: newRpm });
          return newRpm;
        });

        // Battery consumption
        setBatteryLevel(prevBattery => {
          let newBattery = prevBattery;
          if (speed > 0) {
            newBattery -= 0.01 + (rpm / 50000);
            newBattery = Math.max(0, newBattery);
          }
          updateCarStatus({ batteryLevel: newBattery });
          return newBattery;
        });
      } else {
        // When charging or locked, set speed and RPM to 0
        setSpeed(0);
        setRpm(0);
        updateCarStatus({ speed: 0, rpm: 0 });
      }

      // Calculate acceleration
      setAcceleration(speed - lastSpeed);
      setLastSpeed(speed);

      // Update stats
      if (speed > maxSpeed) setMaxSpeed(speed);
      setSpeedSum(prev => prev + speed);
      setSpeedReadings(prev => prev + 1);

      // Update charts
      updateCharts(speed, rpm);
    };

    const interval = setInterval(simulationLoop, 1000);
    return () => clearInterval(interval);
  }, [speed, rpm, lastSpeed, maxSpeed, isCharging, isLocked]);

  // Update speed status and color
  useEffect(() => {
    if (isCharging || isLocked) {
      setSpeedStatus('● STATIONARY');
      setSpeedStatusColor(CSS_VARS.grey);
    } else if (acceleration > 0.1) {
      setSpeedStatus('● ACCELERATING');
      setSpeedStatusColor(CSS_VARS.primaryGreen);
    } else if (acceleration < -0.1) {
      setSpeedStatus('● BRAKING');
      setSpeedStatusColor(CSS_VARS.yellow);
    } else {
      setSpeedStatus('● STEADY');
      setSpeedStatusColor(CSS_VARS.primaryGreen);
    }
  }, [acceleration, isCharging, isLocked]);

  // Calculate gauge angles
  const speedAngle = (speed / MAX_SPEED) * 240 - 120;
  const rpmAngle = (rpm / MAX_RPM) * 240 - 120;

  return (
    <div className="min-h-screen" style={{ backgroundColor: CSS_VARS.bgColor, color: CSS_VARS.textColor }}>
      <TopBar />
      <Navigation />

      <div className="pt-16 pl-20 p-6">
        {/* Header */}
        <header className="text-center mb-5">
          <h1 className="text-4xl font-bold mb-2" style={{ color: CSS_VARS.blue, textTransform: 'uppercase', letterSpacing: '2px' }}>
            Advanced Vehicle Dashboard
          </h1>
          <p className="text-lg" style={{ color: CSS_VARS.grey }}>
            Real-time speed, RPM, and battery monitoring system
          </p>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-3 gap-5 max-w-7xl mx-auto">
          {/* Speed Panel */}
          <div className="bg-panel rounded-xl p-5 border" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
            <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
              Current Speed
            </h3>
            <div className="relative w-48 h-48 mx-auto mb-4 flex items-center justify-center rounded-full border-2 border-transparent transition-all duration-300"
                 style={{ 
                   borderColor: (speedAlertEnabled && speed >= speedAlertThreshold) ? CSS_VARS.red : 'transparent',
                   boxShadow: (speedAlertEnabled && speed >= speedAlertThreshold) ? `0 0 15px 5px ${CSS_VARS.red}, inset 0 0 15px 3px ${CSS_VARS.red}` : 'none'
                 }}>
              {/* Gauge Background */}
              <div className="absolute inset-0 rounded-full" style={{ backgroundColor: CSS_VARS.bgColor }}></div>
              {/* Speed Needle */}
              <div className="absolute w-1 h-20 rounded-full transition-transform duration-500"
                   style={{ 
                     backgroundColor: CSS_VARS.yellow,
                     transform: `rotate(${speedAngle}deg)`,
                     bottom: '50%',
                     transformOrigin: 'bottom center',
                     boxShadow: `0 0 5px ${CSS_VARS.yellow}`
                   }}></div>
              {/* Center */}
              <div className="absolute w-4 h-4 rounded-full z-10" style={{ backgroundColor: CSS_VARS.yellow }}></div>
              {/* Value Display */}
              <div className="relative z-5 text-center">
                <div className="text-6xl font-bold" style={{ color: CSS_VARS.textColor }}>
                  {Math.round(speed)}
                </div>
                <div className="text-lg" style={{ color: CSS_VARS.grey }}>km/h</div>
                <div className="text-sm mt-1" style={{ color: speedStatusColor }}>
                  {speedStatus}
                </div>
              </div>
            </div>
            {/* Alert Control */}
            <div className="flex items-center justify-center gap-2 p-2 rounded-lg" style={{ backgroundColor: CSS_VARS.bgColor }}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={speedAlertEnabled}
                  onChange={(e) => setSpeedAlertEnabled(e.target.checked)}
                  className="w-4 h-4"
                />
                Alert ≥
              </label>
              <input 
                type="number" 
                value={speedAlertThreshold}
                onChange={(e) => setSpeedAlertThreshold(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded text-center"
                style={{ backgroundColor: CSS_VARS.grey, border: `1px solid ${CSS_VARS.textColor}`, color: CSS_VARS.textColor }}
              />
            </div>
          </div>

          {/* Tachometer Panel */}
          <div className="bg-panel rounded-xl p-5 border" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
            <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
              Tachometer
            </h3>
            <div className="relative w-48 h-48 mx-auto mb-4 flex items-center justify-center rounded-full border-2 border-transparent transition-all duration-300"
                 style={{ 
                   borderColor: (rpmAlertEnabled && rpm >= rpmAlertThreshold) ? CSS_VARS.red : 'transparent',
                   boxShadow: (rpmAlertEnabled && rpm >= rpmAlertThreshold) ? `0 0 15px 5px ${CSS_VARS.red}, inset 0 0 15px 3px ${CSS_VARS.red}` : 'none'
                 }}>
              {/* Gauge Background */}
              <div className="absolute inset-0 rounded-full" style={{ backgroundColor: CSS_VARS.bgColor }}></div>
              {/* RPM Needle */}
              <div className="absolute w-1 h-20 rounded-full transition-transform duration-500"
                   style={{ 
                     backgroundColor: CSS_VARS.yellow,
                     transform: `rotate(${rpmAngle}deg)`,
                     bottom: '50%',
                     transformOrigin: 'bottom center',
                     boxShadow: `0 0 5px ${CSS_VARS.yellow}`
                   }}></div>
              {/* Center */}
              <div className="absolute w-4 h-4 rounded-full z-10" style={{ backgroundColor: CSS_VARS.yellow }}></div>
              {/* Value Display */}
              <div className="relative z-5 text-center">
                <div className="text-5xl font-bold" style={{ color: CSS_VARS.textColor }}>
                  {rpm.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </div>
                <div className="text-lg" style={{ color: CSS_VARS.grey }}>RPM</div>
              </div>
            </div>
            {/* Alert Control */}
            <div className="flex items-center justify-center gap-2 p-2 rounded-lg" style={{ backgroundColor: CSS_VARS.bgColor }}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={rpmAlertEnabled}
                  onChange={(e) => setRpmAlertEnabled(e.target.checked)}
                  className="w-4 h-4"
                />
                Alert ≥
              </label>
              <input 
                type="number" 
                value={rpmAlertThreshold}
                onChange={(e) => setRpmAlertThreshold(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded text-center"
                style={{ backgroundColor: CSS_VARS.grey, border: `1px solid ${CSS_VARS.textColor}`, color: CSS_VARS.textColor }}
              />
            </div>
          </div>

          {/* Vehicle Controls Panel */}
          <div className="bg-panel rounded-xl p-5 border row-span-2" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
            <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
              Vehicle Controls
            </h3>
            
            {/* Control Stats */}
            <div className="flex justify-around text-center mb-5 pb-4 border-b" style={{ borderColor: CSS_VARS.grey }}>
              <div>
                <p className="text-xl font-bold" style={{ color: CSS_VARS.textColor }}>
                  {Math.round(speed)} <span className="text-sm" style={{ color: CSS_VARS.grey }}>km/h</span>
                </p>
                <span className="text-sm" style={{ color: CSS_VARS.grey }}>Speed</span>
              </div>
              <div>
                <p className="text-xl font-bold" style={{ color: CSS_VARS.textColor }}>
                  {rpm.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </p>
                <span className="text-sm" style={{ color: CSS_VARS.grey }}>RPM</span>
              </div>
              <div>
                <p className="text-xl font-bold" style={{ color: CSS_VARS.textColor }}>
                  {batteryLevel.toFixed(1)}%
                </p>
                <span className="text-sm" style={{ color: CSS_VARS.grey }}>Battery</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mb-5">
              <h4 className="mb-3" style={{ color: CSS_VARS.grey }}>Quick Actions</h4>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => changeSpeed(10)}
                  className="py-3 px-4 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                  style={{ backgroundColor: CSS_VARS.primaryGreen, color: 'white' }}
                >
                  +10 km/h
                </button>
                <button 
                  onClick={() => changeSpeed(5)}
                  className="py-3 px-4 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                  style={{ backgroundColor: CSS_VARS.primaryGreen, color: 'white' }}
                >
                  +5 km/h
                </button>
                <button 
                  onClick={() => changeSpeed(-10)}
                  className="py-3 px-4 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                  style={{ backgroundColor: CSS_VARS.yellow, color: '#333' }}
                >
                  -10 km/h
                </button>
                <button 
                  onClick={() => changeSpeed(-20)}
                  className="py-3 px-4 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                  style={{ backgroundColor: CSS_VARS.yellow, color: '#333' }}
                >
                  -20 km/h
                </button>
              </div>
            </div>

            {/* Custom Amount */}
            <div className="mb-5">
              <h4 className="mb-3" style={{ color: CSS_VARS.grey }}>Custom Amount</h4>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={customAccelValue}
                    onChange={(e) => setCustomAccelValue(Number(e.target.value))}
                    placeholder="Accelerate by..."
                    className="flex-1 px-3 py-2 rounded"
                    style={{ backgroundColor: CSS_VARS.bgColor, border: `1px solid ${CSS_VARS.grey}`, color: CSS_VARS.textColor }}
                  />
                  <button 
                    onClick={customAccel}
                    className="py-2 px-4 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                    style={{ backgroundColor: CSS_VARS.primaryGreen, color: 'white' }}
                  >
                    Accelerate
                  </button>
                </div>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={customBrakeValue}
                    onChange={(e) => setCustomBrakeValue(Number(e.target.value))}
                    placeholder="Brake by..."
                    className="flex-1 px-3 py-2 rounded"
                    style={{ backgroundColor: CSS_VARS.bgColor, border: `1px solid ${CSS_VARS.grey}`, color: CSS_VARS.textColor }}
                  />
                  <button 
                    onClick={customBrake}
                    className="py-2 px-4 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                    style={{ backgroundColor: CSS_VARS.yellow, color: '#333' }}
                  >
                    Brake
                  </button>
                </div>
              </div>
            </div>

            {/* Emergency Controls */}
            <div className="mb-5">
              <h4 className="mb-3" style={{ color: CSS_VARS.grey }}>Emergency Controls</h4>
              <button 
                onClick={emergencyBrake}
                className="w-full py-4 text-lg font-bold rounded transition-all duration-300 hover:opacity-80 active:scale-95"
                style={{ backgroundColor: CSS_VARS.red, color: 'white' }}
              >
                ⚠️ EMERGENCY BRAKE
              </button>
              <p className="text-center text-xs mt-2" style={{ color: CSS_VARS.grey }}>
                Emergency brake will rapidly reduce speed to 0 km/h
              </p>
            </div>
          </div>

          {/* Battery Panel (formerly Fuel Panel) */}
          <div className="bg-panel rounded-xl p-5 border" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
            <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
              Battery Level
            </h3>
            <div className="relative w-36 h-36 mx-auto mb-5 flex items-center justify-center rounded-full"
                 style={{ 
                   borderColor: (batteryAlertEnabled && batteryLevel <= batteryAlertThreshold) ? CSS_VARS.red : 'transparent',
                   boxShadow: (batteryAlertEnabled && batteryLevel <= batteryAlertThreshold) ? `0 0 15px 5px ${CSS_VARS.red}, inset 0 0 15px 3px ${CSS_VARS.red}` : 'none'
                 }}>
              {/* Battery Gauge */}
              <div className="w-full h-full rounded-full flex items-center justify-center relative"
                   style={{
                     background: `radial-gradient(closest-side, ${CSS_VARS.panelColor} 79%, transparent 80% 100%), conic-gradient(${CSS_VARS.primaryGreen} ${batteryLevel}%, ${CSS_VARS.grey} 0%)`
                   }}>
                <div className="text-center">
                  <div className="text-4xl font-bold" style={{ color: CSS_VARS.textColor }}>
                    {batteryLevel.toFixed(1)}
                  </div>
                  <div className="text-sm" style={{ color: CSS_VARS.grey }}>%</div>
                </div>
              </div>
            </div>
            {/* Alert Control */}
            <div className="flex items-center justify-center gap-2 p-2 rounded-lg mb-4" style={{ backgroundColor: CSS_VARS.bgColor }}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={batteryAlertEnabled}
                  onChange={(e) => setBatteryAlertEnabled(e.target.checked)}
                  className="w-4 h-4"
                />
                Alert ≤
              </label>
              <input 
                type="number" 
                value={batteryAlertThreshold}
                onChange={(e) => setBatteryAlertThreshold(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded text-center"
                style={{ backgroundColor: CSS_VARS.grey, border: `1px solid ${CSS_VARS.textColor}`, color: CSS_VARS.textColor }}
              />
            </div>
            <button 
              onClick={refuel}
              className="w-4/5 py-3 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
              style={{ backgroundColor: CSS_VARS.blue, color: 'white' }}
            >
              Charge Battery
            </button>
          </div>

          {/* Stats Panel */}
          <div className="bg-panel rounded-xl p-5 border" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
            <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
              Statistics
            </h3>
            <div className="grid grid-cols-2 gap-5 text-center">
              <div>
                <h4 className="text-sm mb-2" style={{ color: CSS_VARS.grey }}>Current Speed</h4>
                <p className="text-2xl font-bold" style={{ color: CSS_VARS.primaryGreen }}>
                  {Math.round(speed)} <span className="text-sm font-normal" style={{ color: CSS_VARS.grey }}>km/h</span>
                </p>
              </div>
              <div>
                <h4 className="text-sm mb-2" style={{ color: CSS_VARS.grey }}>Max Recorded</h4>
                <p className="text-2xl font-bold" style={{ color: CSS_VARS.primaryGreen }}>
                  {Math.round(maxSpeed)} <span className="text-sm font-normal" style={{ color: CSS_VARS.grey }}>km/h</span>
                </p>
              </div>
              <div>
                <h4 className="text-sm mb-2" style={{ color: CSS_VARS.grey }}>Average Speed</h4>
                <p className="text-2xl font-bold" style={{ color: CSS_VARS.primaryGreen }}>
                  {(speedSum / speedReadings).toFixed(1)} <span className="text-sm font-normal" style={{ color: CSS_VARS.grey }}>km/h</span>
                </p>
              </div>
              <div>
                <h4 className="text-sm mb-2" style={{ color: CSS_VARS.grey }}>Acceleration</h4>
                <p className="text-2xl font-bold" style={{ color: CSS_VARS.primaryGreen }}>
                  {acceleration.toFixed(1)} <span className="text-sm font-normal" style={{ color: CSS_VARS.grey }}>km/h/s</span>
                </p>
              </div>
            </div>
          </div>

          {/* Speed Graph Panel */}
          <div className="bg-panel rounded-xl p-5 border col-span-2" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
            <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
              Speed Over Time
            </h3>
            <div className="h-64">
              <canvas ref={speedChartRef}></canvas>
            </div>
          </div>

          {/* RPM Graph Panel */}
          <div className="bg-panel rounded-xl p-5 border" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
            <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
              RPM Over Time
            </h3>
            <div className="h-64">
              <canvas ref={rpmChartRef}></canvas>
            </div>
          </div>
        </div>

        {/* Quick Edit Panel - All the controls from CarStatusWidget */}
        <div className="mt-8 bg-panel rounded-xl p-6 border" style={{ backgroundColor: CSS_VARS.panelColor, borderColor: CSS_VARS.grey }}>
          <h3 className="text-xl font-semibold mb-5 pb-2 border-b" style={{ color: CSS_VARS.blue, borderColor: CSS_VARS.grey }}>
            Quick Edit Controls
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* Speed Control */}
            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: CSS_VARS.grey }}>Speed</label>
              <div className="flex gap-2">
                <button 
                  onClick={() => changeSpeed(5)}
                  className="flex-1 py-2 px-3 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                  style={{ backgroundColor: CSS_VARS.primaryGreen, color: 'white', fontSize: '14px' }}
                >
                  +5
                </button>
                <button 
                  onClick={() => changeSpeed(-5)}
                  className="flex-1 py-2 px-3 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                  style={{ backgroundColor: CSS_VARS.yellow, color: '#333', fontSize: '14px' }}
                >
                  -5
                </button>
              </div>
              <div className="text-center py-2 rounded" style={{ backgroundColor: CSS_VARS.bgColor, border: `1px solid ${CSS_VARS.grey}`, color: CSS_VARS.textColor }}>
                {Math.round(speed)} km/h
              </div>
            </div>

            {/* Range Control */}
            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: CSS_VARS.grey }}>Range</label>
              <input
                type="number"
                min={0}
                max={999}
                value={range}
                onChange={e => {
                  const newRange = Math.max(0, Math.min(999, Number(e.target.value)));
                  setRange(newRange);
                  updateCarStatus({ range: newRange });
                }}
                className="w-full py-2 px-3 rounded text-center"
                style={{ backgroundColor: CSS_VARS.bgColor, border: `1px solid ${CSS_VARS.grey}`, color: CSS_VARS.textColor }}
              />
              <div className="text-center text-sm" style={{ color: CSS_VARS.grey }}>km</div>
            </div>

            {/* Battery Control */}
            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: CSS_VARS.grey }}>Battery</label>
              <input
                type="number"
                min={0}
                max={100}
                value={Math.round(batteryLevel)}
                onChange={e => {
                  const newBattery = Math.max(0, Math.min(100, Number(e.target.value)));
                  setBatteryLevel(newBattery);
                  updateCarStatus({ batteryLevel: newBattery });
                }}
                className="w-full py-2 px-3 rounded text-center"
                style={{ backgroundColor: CSS_VARS.bgColor, border: `1px solid ${CSS_VARS.grey}`, color: CSS_VARS.textColor }}
              />
              <div className="text-center text-sm" style={{ color: CSS_VARS.grey }}>%</div>
            </div>

            {/* Gear Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: CSS_VARS.grey }}>Gear</label>
              <div className="grid grid-cols-2 gap-1">
                {['P','R','N','D'].map(gearOption => (
                  <button
                    key={gearOption}
                    onClick={() => {
                      setGear(gearOption);
                      updateCarStatus({ gear: gearOption });
                    }}
                    className="py-2 px-3 rounded text-sm font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                    style={{
                      backgroundColor: gear === gearOption ? CSS_VARS.blue : CSS_VARS.bgColor,
                      color: gear === gearOption ? 'white' : CSS_VARS.textColor,
                      border: `1px solid ${CSS_VARS.grey}`
                    }}
                  >
                    {gearOption}
                  </button>
                ))}
              </div>
            </div>

            {/* Lock/Unlock */}
            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: CSS_VARS.grey }}>Lock</label>
              <button
                onClick={() => {
                  setIsLocked(!isLocked);
                  updateCarStatus({ isLocked: !isLocked });
                }}
                className="w-full py-2 px-3 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                style={{ 
                  backgroundColor: isLocked ? CSS_VARS.red : CSS_VARS.primaryGreen, 
                  color: 'white' 
                }}
              >
                {isLocked ? <Lock className="w-4 h-4 mx-auto" /> : <Unlock className="w-4 h-4 mx-auto" />}
              </button>
              <div className="text-center text-sm" style={{ color: CSS_VARS.grey }}>
                {isLocked ? 'Locked' : 'Unlocked'}
              </div>
            </div>

            {/* Charging Status */}
            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: CSS_VARS.grey }}>Charging</label>
              <button
                onClick={() => {
                  setIsCharging(!isCharging);
                  updateCarStatus({ isCharging: !isCharging });
                }}
                className="w-full py-2 px-3 rounded font-medium transition-all duration-300 hover:opacity-80 active:scale-95"
                style={{ 
                  backgroundColor: isCharging ? CSS_VARS.primaryGreen : CSS_VARS.bgColor, 
                  color: isCharging ? 'white' : CSS_VARS.textColor,
                  border: `1px solid ${CSS_VARS.grey}`
                }}
              >
                <Zap className="w-4 h-4 mx-auto" />
              </button>
              <div className="text-center text-sm" style={{ color: CSS_VARS.grey }}>
                {isCharging ? 'Charging' : 'Not Charging'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleStatusPage;
