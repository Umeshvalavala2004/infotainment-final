import { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useVolume } from "@/context/VolumeContext";
import {
  Monitor,
  Moon,
  Sun,
  Volume2,
  Wifi,
  Bluetooth,
  Bell,
  Lock,
  User,
  Car,
  Globe,
  Loader2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ChevronRight,
  Shield,
  Smartphone,
  Settings as SettingsIcon,
  Palette,
  Speaker,
  Network,
  Eye,
  Languages,
  RefreshCw,
  Zap,
  Crown,
  Car as CarIcon,
} from "lucide-react";
import TopBar from "@/components/TopBar";
import Navigation from "@/components/Navigation";

const SettingsPage = () => {
  const { theme, setTheme } = useTheme();
  const { volume, setVolume, brightness, setBrightness } = useVolume();
  const defaultSettings = {
    notifications: true,
    bluetooth: true,
    wifi: true,
    autoLock: true,
    voiceControl: true,
    mapVoice: true,
    phoneSync: true,
    language: "en",
  };
  const [settings, setSettings] = useState(defaultSettings);
  const [updateStatus, setUpdateStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [profile, setProfile] = useState({ name: "John Driver", membership: "Premium Member" });
  const [vehicle, setVehicle] = useState({ model: "Tesla Model S", year: 2024 });
  const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);

  const updateSetting = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckUpdates = () => {
    setUpdateStatus("loading");
    setTimeout(() => {
      const success = Math.random() > 0.3;
      setUpdateStatus(success ? "success" : "error");
      setTimeout(() => setUpdateStatus("idle"), 2000);
    }, 1500);
  };

  const resetDefaults = () => {
    setSettings(defaultSettings);
    setTheme("dark");
    setVolume(50);
    setBrightness(100);
  };

  const settingSections = [
    {
      title: "Display & Theme",
      icon: Monitor,
      items: [
        {
          id: "theme",
          label: "Theme",
          type: "theme-toggle",
          value: theme,
        },
        {
          id: "brightness",
          label: "Brightness",
          type: "brightness-slider",
          value: brightness,
          min: 20,
          max: 100,
        },
      ],
    },
    {
      title: "Audio & Voice",
      icon: Volume2,
      items: [
        {
          id: "volume",
          label: "Master Volume",
          type: "volume-slider",
          value: volume,
          min: 0,
          max: 100,
        },
        {
          id: "voiceControl",
          label: "Voice Control",
          type: "toggle",
          value: settings.voiceControl,
        },
        {
          id: "mapVoice",
          label: "Navigation Voice",
          type: "toggle",
          value: settings.mapVoice,
        },
      ],
    },
    {
      title: "Connectivity",
      icon: Wifi,
      items: [
        {
          id: "wifi",
          label: "Wi-Fi",
          type: "toggle",
          value: settings.wifi,
        },
        {
          id: "bluetooth",
          label: "Bluetooth",
          type: "toggle",
          value: settings.bluetooth,
        },
        {
          id: "phoneSync",
          label: "Phone Sync",
          type: "toggle",
          value: settings.phoneSync,
        },
      ],
    },
    {
      title: "Privacy & Security",
      icon: Lock,
      items: [
        {
          id: "autoLock",
          label: "Auto Lock",
          type: "toggle",
          value: settings.autoLock,
        },
        {
          id: "notifications",
          label: "Notifications",
          type: "toggle",
          value: settings.notifications,
        },
      ],
    },
    {
      title: "Language & Region",
      icon: Globe,
      items: [
        {
          id: "language",
          label: "Language",
          type: "select",
          value: settings.language,
          options: [
            { value: "en", label: "English" },
            { value: "es", label: "Spanish" },
            { value: "fr", label: "French" },
            { value: "de", label: "German" },
          ],
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />
      <Navigation />

      <main className="pt-16 pl-20 p-6">
        <div className="max-w-7xl mx-auto animate-fade-in">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-accent rounded-xl">
                <SettingsIcon className="w-8 h-8 text-accent-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Settings
                </h1>
                <p className="text-muted-foreground">Customize your driving experience</p>
              </div>
            </div>
            <button 
              onClick={resetDefaults} 
              className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4 inline mr-2" />
              Reset to Defaults
            </button>
          </div>

          <div className="grid grid-cols-12 gap-8">
            {/* Settings */}
            <div className="col-span-8 space-y-6">
              {settingSections.map((section) => {
                const SectionIcon = section.icon;
                return (
                  <div key={section.title} className="widget-card p-6">
                    <div className="flex items-center mb-6">
                      <div className="p-3 bg-accent rounded-lg mr-4">
                        <SectionIcon className="w-6 h-6 text-accent-foreground" />
                      </div>
                      <h2 className="text-xl font-semibold text-foreground">{section.title}</h2>
                    </div>
                    <div className="space-y-4">
                      {section.items.map((item) => (
                        <div key={item.id} className="flex justify-between items-center py-4 px-4 bg-muted/50 rounded-lg hover:bg-muted/80 transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-accent rounded-full"></div>
                            <label className="text-sm font-medium text-foreground">{item.label}</label>
                          </div>
                          
                          {item.type === "toggle" && (
                            <div className="relative">
                              <input
                                type="checkbox"
                                checked={item.value}
                                onChange={() => updateSetting(item.id, !item.value)}
                                className="sr-only"
                                id={item.id}
                              />
                              <label
                                htmlFor={item.id}
                                className={`block w-14 h-8 rounded-full transition-colors duration-300 cursor-pointer ${
                                  item.value ? 'bg-accent' : 'bg-muted'
                                }`}
                              >
                                <div className={`w-6 h-6 bg-background rounded-full transition-transform duration-300 transform ${
                                  item.value ? 'translate-x-6' : 'translate-x-1'
                                } mt-1`}></div>
                              </label>
                            </div>
                          )}
                          
                          {item.type === "slider" && (
                            <div className="flex items-center space-x-4 w-48">
                              <input
                                type="range"
                                min={item.min}
                                max={item.max}
                                value={item.value}
                                onChange={(e) => updateSetting(item.id, Number(e.target.value))}
                                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                              />
                              <span className="text-sm font-semibold text-accent min-w-[3rem]">{item.value}%</span>
                            </div>
                          )}

                          {item.type === "brightness-slider" && (
                            <div className="flex items-center space-x-4 w-48">
                              <input
                                type="range"
                                min={item.min}
                                max={item.max}
                                value={brightness}
                                onChange={(e) => setBrightness(Number(e.target.value))}
                                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                              />
                              <span className="text-sm font-semibold text-accent min-w-[3rem]">{brightness}%</span>
                            </div>
                          )}
                          
                          {item.type === "theme-toggle" && (
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setTheme("light")}
                                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                                  theme === "light" 
                                    ? "bg-accent text-accent-foreground" 
                                    : "bg-secondary hover:bg-secondary/80 text-secondary-foreground"
                                }`}
                              >
                                <Sun className="w-4 h-4" /> 
                                <span>Light</span>
                              </button>
                              <button
                                onClick={() => setTheme("dark")}
                                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                                  theme === "dark" 
                                    ? "bg-accent text-accent-foreground" 
                                    : "bg-secondary hover:bg-secondary/80 text-secondary-foreground"
                                }`}
                              >
                                <Moon className="w-4 h-4" /> 
                                <span>Dark</span>
                              </button>
                            </div>
                          )}
                          
                          {item.type === "volume-slider" && (
                            <div className="flex items-center space-x-3 w-56">
                              <Volume2 className="w-5 h-5 text-accent" />
                              <input
                                type="range"
                                min={item.min}
                                max={item.max}
                                value={volume}
                                onChange={(e) => setVolume(Number(e.target.value))}
                                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                              />
                              <span className="text-sm font-semibold text-accent min-w-[3rem]">{volume}%</span>
                            </div>
                          )}

                          {item.type === "select" && (
                            <select
                              value={item.value}
                              onChange={(e) => updateSetting(item.id, e.target.value)}
                              className="bg-muted border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                            >
                              {item.options?.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Profile & System Info */}
            <div className="col-span-4 space-y-6">
              {/* Profile Card */}
              <div className="widget-card p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{profile.name}</h3>
                    <div className="flex items-center space-x-2">
                      <Crown className="w-4 h-4 text-accent" />
                      <span className="text-sm text-muted-foreground">{profile.membership}</span>
                    </div>
                  </div>
                </div>
                <button
                  className="w-full btn-automotive"
                  onClick={() => setShowProfileModal(true)}
                >
                  <User className="w-4 h-4 inline mr-2" />
                  Edit Profile
                </button>
              </div>

              {/* Vehicle Card */}
              <div className="widget-card p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
                    <CarIcon className="w-8 h-8 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Vehicle</h3>
                    <p className="text-sm text-muted-foreground">{vehicle.model}</p>
                    <p className="text-sm text-muted-foreground">{vehicle.year}</p>
                  </div>
                </div>
                <button
                  className="w-full btn-automotive"
                  onClick={() => setShowVehicleModal(true)}
                >
                  <Car className="w-4 h-4 inline mr-2" />
                  Edit Vehicle
                </button>
              </div>

              {/* System Updates Card */}
              <div className="widget-card p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center">
                    <Zap className="w-8 h-8 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">System</h3>
                    <p className="text-sm text-muted-foreground">Keep your system updated</p>
                  </div>
                </div>
                <button
                  onClick={handleCheckUpdates}
                  className="w-full btn-automotive flex items-center justify-center"
                >
                  {updateStatus === "loading" && <Loader2 className="animate-spin w-4 h-4 mr-2" />}
                  {updateStatus === "success" && <CheckCircle className="w-4 h-4 mr-2" />}
                  {updateStatus === "error" && <XCircle className="w-4 h-4 mr-2" />}
                  {updateStatus === "idle" ? "Check for Updates" : updateStatus === "loading" ? "Checking..." : updateStatus === "success" ? "Updated" : "Error"}
                </button>
              </div>

              {/* Emergency Card */}
              <div className="widget-card p-6 border border-red-500/20">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Emergency</h3>
                    <p className="text-sm text-muted-foreground">Quick emergency access</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEmergencyConfirm(true)}
                  className="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" /> 
                  Emergency Call
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-accent rounded-lg">
                <User className="w-6 h-6 text-accent-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Edit Profile</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Name</label>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Membership</label>
                <input
                  value={profile.membership}
                  onChange={(e) => setProfile((p) => ({ ...p, membership: e.target.value }))}
                  className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors"
                  placeholder="Enter membership type"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button 
                className="flex-1 btn-automotive" 
                onClick={() => setShowProfileModal(false)}
              >
                Save Changes
              </button>
              <button 
                className="flex-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-4 py-3 rounded-lg font-medium transition-colors" 
                onClick={() => setShowProfileModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle Modal */}
      {showVehicleModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-accent rounded-lg">
                <CarIcon className="w-6 h-6 text-accent-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Edit Vehicle</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Model</label>
                <input
                  value={vehicle.model}
                  onChange={(e) => setVehicle((v) => ({ ...v, model: e.target.value }))}
                  className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors"
                  placeholder="Enter vehicle model"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Year</label>
                <input
                  type="number"
                  value={vehicle.year}
                  onChange={(e) => setVehicle((v) => ({ ...v, year: Number(e.target.value) }))}
                  className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors"
                  placeholder="Enter vehicle year"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button 
                className="flex-1 btn-automotive" 
                onClick={() => setShowVehicleModal(false)}
              >
                Save Changes
              </button>
              <button 
                className="flex-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-4 py-3 rounded-lg font-medium transition-colors" 
                onClick={() => setShowVehicleModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Confirmation Modal */}
      {showEmergencyConfirm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-card border border-red-500/50 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-red-500 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Confirm Emergency Call</h2>
            </div>
            <p className="text-muted-foreground mb-6">Are you sure you want to make an emergency call? This will immediately contact emergency services.</p>
            <div className="flex space-x-3">
              <button 
                className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-lg font-medium transition-colors" 
                onClick={() => setShowEmergencyConfirm(false)}
              >
                Yes, Call Emergency
              </button>
              <button 
                className="flex-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-4 py-3 rounded-lg font-medium transition-colors" 
                onClick={() => setShowEmergencyConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
