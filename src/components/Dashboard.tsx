import WeatherWidget from './widgets/WeatherWidget';
import MusicWidget from './widgets/MusicWidget';
import CarStatusWidget from './widgets/CarStatusWidget';
import RecentCallsWidget from './widgets/RecentCallsWidget';
import MapPreviewWidget from './widgets/MapPreviewWidget';
import { useNavigate } from 'react-router-dom';
import { Gauge } from 'lucide-react';
import { useCarStatus } from '@/context/CarStatusContext';
import fordlogo from '@/assets/fordlogo.png'; // Your logo
import spotifylogo from '@/assets/spotify.png'; // Your logo

const Dashboard = () => {
  const navigate = useNavigate();
  const { carStatus } = useCarStatus();

  return (
  <main className="pt-16 pl-20 p-6 min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto">
        {/* Dashboard Grid */}
        <div className="grid grid-cols-4 gap-6 animate-fade-in">
          
          {/* Row 1 */}
          <WeatherWidget />
          <MusicWidget />
          <RecentCallsWidget />

          {/* Quick Actions */}
          <div className="widget-card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full btn-automotive">Start Engine</button>
              <button className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg px-4 py-2 transition-colors">
                Climate Control
              </button>
              <button 
                onClick={() => navigate('/vehicle-status')}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg px-4 py-2 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Gauge className="w-4 h-4" />
                Vehicle Status
              </button>
              <button className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg px-4 py-2 transition-colors">
                Find My Car
              </button>
            </div>
          </div>

          {/* Row 2 - Car Status */}
          <CarStatusWidget />

          {/* Speed Statistics
          <div className="widget-card p-6 col-span-2">
            <h3 className="text-lg font-semibold text-foreground mb-4">Speed Statistics</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-accent mb-2">
                  {Math.round(Math.max(90, carStatus?.speed || 0))}
                </div>
                <div className="text-sm text-muted-foreground">Max Recorded Speed (km/h)</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent mb-2">
                  {Math.round((90 + (carStatus?.speed || 0)) / 2)}
                </div>
                <div className="text-sm text-muted-foreground">Average Speed (km/h)</div>
              </div>
            </div>
          </div> */}

          {/* Notifications */}
          <div className="widget-card p-6 col-span-2">
            <h3 className="text-lg font-semibold text-foreground mb-4">Notifications</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">

              {/* Notification 1 */}
              <div className="flex items-start</span> space-x-3 p-3 bg-automotive-blue/10 rounded-lg border border-automot</svg>ive-blue/20 relative">
               <img src={fordlogo} alt="Update" className="w-16 h-10 rounded mt-2 object-cover" />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-foreground">Ford  Motors</span>
                    <span className="w-2 h-2 bg-automotive-blue rounded-full"></span>
                  </div>
                  <p className="text-sm font-medium text-foreground mt-1">Software Update Available</p>
                  <p className="text-xs text-muted-foreground">Infotainment system v2.1.4 is ready to install</p>
                  
                </div>
                {/* <button className="ml-2 text-automotive-green hover:text-green-700" title="Mark as read/delete">
                  <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 10l4 4 6-8" />
                  </svg>
                </button> */}
              </div>

              {/* Notification 2 */}
              <div className="flex items-start space-x-3 p-3 bg-automotive-orange/10 rounded-lg border border-automotive-orange/20 relative">
                <img src={spotifylogo} alt="Company 2" className="w-8 h-8 rounded-full object-cover mt-1" />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-foreground">AutoCare</span>
                    <span className="w-2 h-2 bg-automotive-orange rounded-full"></span>
                  </div>
                  <p className="text-sm font-medium text-foreground mt-1">Maintenance Reminder</p>
                  <p className="text-xs text-muted-foreground">Next service due in 500 km</p>
               
                </div>
                <button className="ml-2 text-automotive-green hover:text-green-700" title="Mark as read/delete">
                  <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 10l4 4 6-8" />
                  </svg>
                </button>
              </div>

              {/* Notification 3 */}
              <div className="flex items-start space-x-3 p-3 bg-automotive-green/10 rounded-lg border border-automotive-green/20 relative">
               <img src="https://cdn-icons-gif.flaticon.com/17904/17904922.gif" alt="Update" className="w-16 h-10 rounded mt-2 object-cover" />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-foreground">Goodyear</span>
                    <span className="w-2 h-2 bg-automotive-green rounded-full"></span>
                  </div>
                  <p className="text-sm font-medium text-foreground mt-1">Tire Pressure Normal</p>
                  <p className="text-xs text-muted-foreground">All tires are within recommended pressure</p>
                 
                </div>
                <button className="ml-2 text-automotive-green hover:text-green-700" title="Mark as read/delete">
                  <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 10l4 4 6-8" />
                  </svg>
                </button>
              </div>

              {/* Notification 4 */}
              <div className="flex items-start space-x-3 p-3 bg-automotive-purple/10 rounded-lg border border-automotive-purple/20 relative">
                <img src="https://cdn-icons-png.flaticon.com/128/18747/18747647.png" alt="Company 4" className="w-8 h-8 rounded-full object-cover mt-1" />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-foreground">Bluetooth Inc.</span>
                    <span className="w-2 h-2 bg-automotive-purple rounded-full"></span>
                  </div>
                  <p className="text-sm font-medium text-foreground mt-1">Bluetooth Connected</p>
                  <p className="text-xs text-muted-foreground">Phone paired successfully</p>
                  {/* <img src="/assets/bluetooth-img.png" alt="Bluetooth" className="w-16 h-10 rounded mt-2 object-cover" /> */}
                </div>
                <button className="ml-2 text-automotive-green hover:text-green-700" title="Mark as read/delete">
                  <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 10l4 4 6-8" />
                  </svg>
                </button>
              </div>

              {/* Notification 5 */}
              <div className="flex items-start space-x-3 p-3 bg-automotive-red/10 rounded-lg border border-automotive-red/20 relative">
                <img src="https://cdn-icons-gif.flaticon.com/18818/18818420.gif" alt="Company 5" className="w-8 h-8 rounded-full object-cover mt-1" />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-foreground">FuelX</span>
                    <span className="w-2 h-2 bg-automotive-red rounded-full"></span>
                  </div>
                  <p className="text-sm font-medium text-foreground mt-1">Low Fuel Warning</p>
                  <p className="text-xs text-muted-foreground">Refuel soon. 40 km range left</p>
                  {/* <img src="/assets/fuel-img.png" alt="Fuel" className="w-16 h-10 rounded mt-2 object-cover" /> */}
                </div>
                <button className="ml-2 text-automotive-green hover:text-green-700" title="Mark as read/delete">
                  <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                    <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 10l4 4 6-8" />
                  </svg>
                </button>
              </div>

            </div>
          </div>

          {/* Row 3 - Map Preview */}
          <MapPreviewWidget />

          {/* System Stats */}
          <div className="widget-card p-6 col-span-2">
            <h3 className="text-lg font-semibold text-foreground mb-4">System Status</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-automotive-green">98%</div>
                <div className="text-xs text-muted-foreground">System Health</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-automotive-blue">4.2GB</div>
                <div className="text-xs text-muted-foreground">Storage Free</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-automotive-orange">35°C</div>
                <div className="text-xs text-muted-foreground">CPU Temp</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-automotive-purple">12V</div>
                <div className="text-xs text-muted-foreground">System Voltage</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
};

export default Dashboard;
