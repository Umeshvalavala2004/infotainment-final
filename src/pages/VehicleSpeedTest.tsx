import React, { useEffect, useRef, useState } from "react";
import Chart from "chart.js/auto";
import { useCarStatus } from "../context/CarStatusContext";
const MAX_SPEED = 220;
const MAX_RPM = 8000;
const MAX_CHART_POINTS = 30;

const VehicleSpeedTest: React.FC = () => {
  const { carStatus, setCarStatus } = useCarStatus();
  const [acceleration, setAcceleration] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(carStatus.speed);
  const [speedSum, setSpeedSum] = useState(carStatus.speed);
  const [speedReadings, setSpeedReadings] = useState(1);
  const [lastSpeed, setLastSpeed] = useState(carStatus.speed);
  const [speedAlert, setSpeedAlert] = useState(false);
  const [speedAlertThreshold, setSpeedAlertThreshold] = useState(120);
  const [rpmAlert, setRpmAlert] = useState(false);
  const [rpmAlertThreshold, setRpmAlertThreshold] = useState(6000);
  const [fuelAlert, setFuelAlert] = useState(false);
  const [fuelAlertThreshold, setFuelAlertThreshold] = useState(15);

  const speedChartRef = useRef<HTMLCanvasElement>(null);
  const rpmChartRef = useRef<HTMLCanvasElement>(null);
  const speedChartInstance = useRef<Chart | null>(null);
  const rpmChartInstance = useRef<Chart | null>(null);

  const formatNumber = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d });

  useEffect(() => {
    if (speedChartRef.current && !speedChartInstance.current) {
      speedChartInstance.current = new Chart(speedChartRef.current, {
        type: "line",
        data: { labels: [], datasets: [{ label: "Speed", data: [], borderColor: "#28a745", backgroundColor: "rgba(40,167,69,0.2)", borderWidth: 2, tension: 0.4, fill: true }] },
        options: {
          maintainAspectRatio: false,
          scales: {
            x: { type: "time", time: { unit: "second" }, ticks: { color: "#4e5563" }, grid: { color: "#4e5563" } },
            y: { beginAtZero: true, suggestedMax: MAX_SPEED, ticks: { color: "#4e5563" }, grid: { color: "#4e5563" } }
          },
          plugins: { legend: { display: false } },
          elements: { point: { radius: 0 } }
        }
      });
    }
    if (rpmChartRef.current && !rpmChartInstance.current) {
      rpmChartInstance.current = new Chart(rpmChartRef.current, {
        type: "line",
        data: { labels: [], datasets: [{ label: "RPM", data: [], borderColor: "#ffc107", backgroundColor: "rgba(255,193,7,0.2)", borderWidth: 2, tension: 0.4, fill: true }] },
        options: {
          maintainAspectRatio: false,
          scales: {
            x: { type: "time", time: { unit: "second" }, ticks: { color: "#4e5563" }, grid: { color: "#4e5563" } },
            y: { beginAtZero: true, suggestedMax: MAX_RPM, ticks: { color: "#4e5563" }, grid: { color: "#4e5563" } }
          },
          plugins: { legend: { display: false } },
          elements: { point: { radius: 0 } }
        }
      });
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCarStatus(prev => {
        let nextSpeed = Math.max(0, prev.speed - 0.2);
        let nextRpm = nextSpeed > 0 ? 1000 + nextSpeed * nextSpeed * 0.8 : 0;
        nextRpm = Math.min(MAX_RPM, nextRpm + (Math.random() - 0.5) * 100);
        let nextFuel = nextSpeed > 0 ? prev.batteryLevel - (0.01 + nextRpm / 50000) : prev.batteryLevel;
        nextFuel = Math.max(0, nextFuel);
        setLastSpeed(prev.speed);
        setAcceleration(nextSpeed - prev.speed);
        setSpeedSum((sum) => sum + nextSpeed);
        setSpeedReadings((r) => r + 1);
        if (nextSpeed > maxSpeed) setMaxSpeed(nextSpeed);
        return {
          ...prev,
          speed: nextSpeed,
          batteryLevel: nextFuel,
        };
      });
      const now = new Date();
      if (speedChartInstance.current) {
        const chart = speedChartInstance.current;
        chart.data.labels!.push(now as any);
        chart.data.datasets[0].data.push(carStatus.speed);
        if (chart.data.labels!.length > MAX_CHART_POINTS) {
          chart.data.labels!.shift();
          chart.data.datasets[0].data.shift();
        }
        chart.update();
      }
      if (rpmChartInstance.current) {
        const chart = rpmChartInstance.current;
        chart.data.labels!.push(now as any);
        chart.data.datasets[0].data.push(carStatus.speed > 0 ? 1000 + carStatus.speed * carStatus.speed * 0.8 : 0);
        if (chart.data.labels!.length > MAX_CHART_POINTS) {
          chart.data.labels!.shift();
          chart.data.datasets[0].data.shift();
        }
        chart.update();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [carStatus.speed, setCarStatus]);

  const changeSpeed = (amount: number) => setCarStatus(prev => ({ ...prev, speed: Math.max(0, Math.min(MAX_SPEED, prev.speed + amount)) }));
  const customAccel = (amount: number) => changeSpeed(amount);
  const customBrake = (amount: number) => changeSpeed(-amount);
  const emergencyBrake = () => {
    let brake = setInterval(() => {
      setCarStatus(prev => {
        if (prev.speed <= 0) {
          clearInterval(brake);
          return { ...prev, speed: 0 };
        }
        return { ...prev, speed: Math.max(0, prev.speed - 15) };
      });
    }, 50);
  };
  const refuel = () => setCarStatus(prev => ({ ...prev, batteryLevel: 100.0 }));

  const status = acceleration > 0.1 ? "● ACCELERATING" : acceleration < -0.1 ? "● BRAKING" : "● STEADY";
  const statusColor = acceleration > 0.1 ? "#28a745" : acceleration < -0.1 ? "#ffc107" : "#28a745";
  const speedBlink = speedAlert && carStatus.speed >= speedAlertThreshold;
  const rpmBlink = rpmAlert && (carStatus.speed > 0 ? 1000 + carStatus.speed * carStatus.speed * 0.8 : 0) >= rpmAlertThreshold;
  const fuelBlink = fuelAlert && carStatus.batteryLevel <= fuelAlertThreshold;
  const rpm = carStatus.speed > 0 ? 1000 + carStatus.speed * carStatus.speed * 0.8 : 0;

  return (
    <div className="min-h-screen bg-background text-foreground p-5">
      <header className="text-center mb-5">
        <h1 className="text-3xl font-bold uppercase tracking-wide text-accent">Advanced Vehicle Dashboard</h1>
        <p className="text-base text-muted-foreground mt-2">Real-time speed, RPM, and fuel monitoring system</p>
      </header>
      <div className="grid grid-cols-3 gap-5 max-w-screen-xl mx-auto">
        {/* Speed Panel */}
        <div className="bg-card rounded-xl p-5 border border-border flex flex-col items-center">
          <h3 className="text-accent border-b border-border pb-2 mb-5 text-lg font-semibold">Current Speed</h3>
          <div className={`gauge-container${speedBlink ? " blinking" : ""}`} style={{ position: "relative", width: 200, height: 200, marginBottom: 15, borderRadius: "50%", border: speedBlink ? "2px solid #dc3545" : "2px solid transparent", boxShadow: speedBlink ? "0 0 15px 5px #dc3545, inset 0 0 15px 3px #dc3545" : undefined, transition: "box-shadow 0.3s, border-color 0.3s" }}>
            <svg width="200" height="200" style={{ position: "absolute", top: 0, left: 0 }}>
              <circle cx="100" cy="100" r="95" fill="none" stroke="#2c313a" strokeWidth="10" />
              {[...Array(8)].map((_, i) => {
                const angle = (i * 30 + 30) * (Math.PI / 180);
                const x1 = 100 + 95 * Math.cos(angle);
                const y1 = 100 + 95 * Math.sin(angle);
                const x2 = 100 + 85 * Math.cos(angle);
                const y2 = 100 + 85 * Math.sin(angle);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4e5563" strokeWidth={2} />;
              })}
            </svg>
            <div style={{ position: "absolute", width: 2, height: 80, background: "#ffc107", bottom: "50%", left: "calc(50% - 1px)", transformOrigin: "bottom center", transform: `rotate(${(carStatus.speed / MAX_SPEED) * 240 - 120}deg)`, borderRadius: 2, boxShadow: "0 0 5px #ffc107" }} />
            <div style={{ position: "absolute", width: 15, height: 15, background: "#ffc107", borderRadius: "50%", left: 92.5, top: 92.5, zIndex: 10 }} />
            <div id="speed-readout" style={{ position: "absolute", width: "100%", top: 110, textAlign: "center", zIndex: 5 }}>
              <span className="value text-4xl font-bold text-foreground">{formatNumber(carStatus.speed)}</span>
              <div className="unit text-lg">km/h</div>
              <div className="status text-sm mt-1" style={{ color: statusColor }}>{status}</div>
            </div>
          </div>
          <div className="alert-control flex items-center justify-center gap-3 p-3 bg-background rounded-lg w-11/12 mt-auto">
            <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
              <input type="checkbox" checked={speedAlert} onChange={e => setSpeedAlert(e.target.checked)} /> Alert ≥
            </label>
            <input type="number" value={speedAlertThreshold} onChange={e => setSpeedAlertThreshold(Number(e.target.value))} style={{ width: 60, padding: 5, background: "#4e5563", border: "1px solid #e0e0e0", color: "#e0e0e0", borderRadius: 4, textAlign: "center" }} />
          </div>
        </div>
        {/* Tachometer Panel */}
        <div className="bg-card rounded-xl p-5 border border-border flex flex-col items-center">
          <h3 className="text-accent border-b border-border pb-2 mb-5 text-lg font-semibold">Tachometer</h3>
          <div className={`gauge-container${rpmBlink ? " blinking" : ""}`} style={{ position: "relative", width: 200, height: 200, marginBottom: 15, borderRadius: "50%", border: rpmBlink ? "2px solid #dc3545" : "2px solid transparent", boxShadow: rpmBlink ? "0 0 15px 5px #dc3545, inset 0 0 15px 3px #dc3545" : undefined, transition: "box-shadow 0.3s, border-color 0.3s" }}>
            <svg width="200" height="200" style={{ position: "absolute", top: 0, left: 0 }}>
              <circle cx="100" cy="100" r="95" fill="none" stroke="#2c313a" strokeWidth="10" />
              {[...Array(8)].map((_, i) => {
                const angle = (i * 30 + 30) * (Math.PI / 180);
                const x1 = 100 + 95 * Math.cos(angle);
                const y1 = 100 + 95 * Math.sin(angle);
                const x2 = 100 + 85 * Math.cos(angle);
                const y2 = 100 + 85 * Math.sin(angle);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4e5563" strokeWidth={2} />;
              })}
            </svg>
            <div style={{ position: "absolute", width: 2, height: 80, background: "#ffc107", bottom: "50%", left: "calc(50% - 1px)", transformOrigin: "bottom center", transform: `rotate(${(rpm / MAX_RPM) * 240 - 120}deg)`, borderRadius: 2, boxShadow: "0 0 5px #ffc107" }} />
            <div style={{ position: "absolute", width: 15, height: 15, background: "#ffc107", borderRadius: "50%", left: 92.5, top: 92.5, zIndex: 10 }} />
            <div className="gauge-value-display" style={{ position: "absolute", width: "100%", top: 110, textAlign: "center", zIndex: 5 }}>
              <span id="rpm-readout" className="value text-3xl font-bold text-foreground">{formatNumber(rpm)}</span>
                <span className="unit text-sm text-muted-foreground">RPM</span>
            </div>
          </div>
          <div className="alert-control flex items-center justify-center gap-3 p-3 bg-background rounded-lg w-11/12 mt-auto">
            <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
              <input type="checkbox" checked={rpmAlert} onChange={e => setRpmAlert(e.target.checked)} /> Alert ≥
            </label>
            <input type="number" value={rpmAlertThreshold} onChange={e => setRpmAlertThreshold(Number(e.target.value))} style={{ width: 60, padding: 5, background: "#4e5563", border: "1px solid #e0e0e0", color: "#e0e0e0", borderRadius: 4, textAlign: "center" }} />
          </div>
        </div>
        {/* Vehicle Controls Panel */}
        <div className="bg-card rounded-xl p-5 border border-border flex flex-col" style={{ gridColumn: "3", gridRow: "1 / 3" }}>
          <h3 className="text-accent border-b border-border pb-2 mb-5 text-lg font-semibold">Vehicle Controls</h3>
          <div className="control-stats flex justify-around text-center mb-5 pb-4 border-b border-border">
            <div className="control-stats-item"><p>{formatNumber(carStatus.speed)} <span className="unit">km/h</span></p><span>Speed</span></div>
            <div className="control-stats-item"><p>{formatNumber(rpm)}</p><span>RPM</span></div>
            <div className="control-stats-item"><p>{carStatus.batteryLevel.toFixed(1)}%</p><span>Fuel</span></div>
          </div>
          <div className="control-section mb-5">
            <h4 className="text-muted-foreground mt-0 mb-2">Quick Actions</h4>
            <div className="quick-actions grid grid-cols-2 gap-3">
              <button className="btn-automotive" onClick={() => changeSpeed(10)}>+10 km/h</button>
              <button className="btn-automotive" onClick={() => changeSpeed(5)}>+5 km/h</button>
              <button className="btn-automotive bg-warning text-warning-foreground" onClick={() => changeSpeed(-10)}>-10 km/h</button>
              <button className="btn-automotive bg-warning text-warning-foreground" onClick={() => changeSpeed(-20)}>-20 km/h</button>
            </div>
          </div>
          <div className="control-section mb-5">
            <h4 className="text-muted-foreground mt-0 mb-2">Custom Amount</h4>
            <div className="custom-amount flex gap-3">
              <input type="number" defaultValue={10} id="custom-accel" placeholder="Accelerate by..." className="flex-grow p-3 bg-background border border-border text-foreground rounded text-base" />
              <button className="btn-automotive" onClick={() => customAccel(Number((document.getElementById('custom-accel') as HTMLInputElement)?.value || 0))}>Accelerate</button>
            </div>
            <div className="custom-amount flex gap-3 mt-3">
              <input type="number" defaultValue={10} id="custom-brake" placeholder="Brake by..." className="flex-grow p-3 bg-background border border-border text-foreground rounded text-base" />
              <button className="btn-automotive bg-warning text-warning-foreground" onClick={() => customBrake(Number((document.getElementById('custom-brake') as HTMLInputElement)?.value || 0))}>Brake</button>
            </div>
          </div>
          <div className="control-section mt-auto">
            <h4 className="text-muted-foreground mt-0 mb-2">Emergency Controls</h4>
            <button id="btn-emergency" className="btn-automotive bg-destructive text-destructive-foreground w-full p-4 text-lg font-bold rounded" onClick={emergencyBrake}>&#9888; EMERGENCY BRAKE</button>
            <p className="text-center text-xs text-muted-foreground mt-2">Emergency brake will rapidly reduce speed to 0 km/h</p>
          </div>
        </div>
        {/* Fuel Panel */}
        <div className="bg-card rounded-xl p-5 border border-border flex flex-col items-center">
          <h3 className="text-accent border-b border-border pb-2 mb-5 text-lg font-semibold">Fuel Level</h3>
          <div className={`gauge-container${fuelBlink ? " blinking" : ""}`} style={{ position: "relative", width: 200, height: 200, marginBottom: 15, borderRadius: "50%", border: fuelBlink ? "2px solid #dc3545" : "2px solid transparent", boxShadow: fuelBlink ? "0 0 15px 5px #dc3545, inset 0 0 15px 3px #dc3545" : undefined, transition: "box-shadow 0.3s, border-color 0.3s", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="150" height="150" style={{ position: "absolute", top: 25, left: 25 }}>
              <circle cx="75" cy="75" r="70" fill="none" stroke="#4e5563" strokeWidth="10" />
              <circle cx="75" cy="75" r="70" fill="none" stroke="#28a745" strokeWidth="10" strokeDasharray={`${(carStatus.batteryLevel / 100) * 440} 440`} strokeLinecap="round" />
            </svg>
            <div className="gauge-value-display" style={{ zIndex: 5, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span id="fuel-readout" className="text-2xl font-bold">{carStatus.batteryLevel.toFixed(1)}</span>
              <span id="fuel-unit" className="text-xs text-muted-foreground">%</span>
            </div>
          </div>
          <div className="alert-control flex items-center justify-center gap-3 p-3 bg-background rounded-lg w-11/12 mt-auto">
            <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
              <input type="checkbox" checked={fuelAlert} onChange={e => setFuelAlert(e.target.checked)} /> Alert ≤
            </label>
            <input type="number" value={fuelAlertThreshold} onChange={e => setFuelAlertThreshold(Number(e.target.value))} style={{ width: 60, padding: 5, background: "#4e5563", border: "1px solid #e0e0e0", color: "#e0e0e0", borderRadius: 4, textAlign: "center" }} />
          </div>
          <button id="btn-refuel" className="btn-automotive w-4/5 mt-auto p-3 rounded" onClick={refuel}>Refuel Tank</button>
        </div>
        {/* Stats Panel */}
        <div className="bg-card rounded-xl p-5 border border-border flex flex-col items-center">
          <h3 className="text-accent border-b border-border pb-2 mb-5 text-lg font-semibold">Statistics</h3>
          <div className="stats-grid grid grid-cols-2 gap-5 text-center">
            <div className="stat-item"><h4 style={{ color: "#4e5563", margin: 0, marginBottom: 5, fontWeight: "normal", fontSize: "0.9em" }}>Current Speed</h4><p>{formatNumber(carStatus.speed)} <span className="unit">km/h</span></p></div>
            <div className="stat-item"><h4 style={{ color: "#4e5563", margin: 0, marginBottom: 5, fontWeight: "normal", fontSize: "0.9em" }}>Max Recorded</h4><p>{formatNumber(maxSpeed)} <span className="unit">km/h</span></p></div>
            <div className="stat-item"><h4 style={{ color: "#4e5563", margin: 0, marginBottom: 5, fontWeight: "normal", fontSize: "0.9em" }}>Average Speed</h4><p>{formatNumber(speedSum / speedReadings, 1)} <span className="unit">km/h</span></p></div>
            <div className="stat-item"><h4 style={{ color: "#4e5563", margin: 0, marginBottom: 5, fontWeight: "normal", fontSize: "0.9em" }}>Acceleration</h4><p>{acceleration.toFixed(1)} <span className="unit">km/h/s</span></p></div>
          </div>
        </div>
        {/* Speed Graph Panel */}
        <div className="bg-card rounded-xl p-5 border border-border flex flex-col items-center col-span-2">
          <h3 className="text-accent border-b border-border pb-2 mb-5 text-lg font-semibold">Speed Over Time</h3>
          <div className="graph-container" style={{ width: "100%", height: 200, position: "relative" }}>
            <canvas ref={speedChartRef} style={{ width: "100%", height: 200 }} />
          </div>
        </div>
        {/* RPM Graph Panel */}
        <div className="bg-card rounded-xl p-5 border border-border flex flex-col items-center col-span-1">
          <h3 className="text-accent border-b border-border pb-2 mb-5 text-lg font-semibold">RPM Over Time</h3>
          <div className="graph-container" style={{ width: "100%", height: 200, position: "relative" }}>
            <canvas ref={rpmChartRef} style={{ width: "100%", height: 200 }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleSpeedTest;


