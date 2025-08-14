import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Search, Route, Clock, Fuel } from 'lucide-react';
import TopBar from '@/components/TopBar';
import NavigationComponent from '@/components/Navigation';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const MapsPage = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const quickMarkerRef = useRef<L.Marker | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoute, setSelectedRoute] = useState<'fastest' | 'shortest' | 'scenic'>('fastest');

  const nearbyPlaces = [
    { id: 1, name: 'Gas Station', distance: '0.8 km', type: 'fuel', icon: Fuel, coords: [51.505, -0.09] },
    { id: 2, name: 'Coffee Shop', distance: '1.2 km', type: 'food', icon: MapPin, coords: [51.507, -0.088] },
    { id: 3, name: 'Parking Garage', distance: '2.1 km', type: 'parking', icon: MapPin, coords: [51.508, -0.1] },
    { id: 4, name: 'Hospital', distance: '3.5 km', type: 'medical', icon: MapPin, coords: [51.51, -0.085] },
  ];

  const routeOptions = [
    { id: 'fastest', label: 'Fastest Route', time: '18 min', distance: '12.5 km', traffic: 'Light' },
    { id: 'shortest', label: 'Shortest Route', time: '22 min', distance: '10.8 km', traffic: 'Moderate' },
    { id: 'scenic', label: 'Scenic Route', time: '28 min', distance: '15.2 km', traffic: 'Light' },
  ];

  useEffect(() => {
    if (mapRef.current && !leafletMap.current) {
      leafletMap.current = L.map(mapRef.current).setView([51.505, -0.09], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(leafletMap.current);

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          const { latitude, longitude } = pos.coords;
          leafletMap.current?.setView([latitude, longitude], 14);
          L.marker([latitude, longitude])
            .addTo(leafletMap.current!)
            .bindPopup('You are here')
            .openPopup();
        });
      }

      nearbyPlaces.forEach((place) => {
        const IconMarker = L.divIcon({
          className: 'custom-icon',
          html: `<div style="background:#ff5722;border-radius:50%;width:20px;height:20px;"></div>`,
        });
        L.marker(place.coords as [number, number], { icon: IconMarker })
          .addTo(leafletMap.current!)
          .bindPopup(place.name);
      });
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
    );
    const data = await res.json();
    if (data.length > 0) {
      const { lat, lon } = data[0];
      leafletMap.current?.setView([parseFloat(lat), parseFloat(lon)], 14);
      L.marker([parseFloat(lat), parseFloat(lon)])
        .addTo(leafletMap.current!)
        .bindPopup(searchQuery)
        .openPopup();
    }
  };

  const goToLocation = (coords: [number, number], label: string) => {
    if (!leafletMap.current) return;

    leafletMap.current.flyTo(coords, 15, { duration: 1.2 });

    if (quickMarkerRef.current) {
      leafletMap.current.removeLayer(quickMarkerRef.current);
    }

    quickMarkerRef.current = L.marker(coords)
      .addTo(leafletMap.current)
      .bindPopup(label)
      .openPopup();
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <NavigationComponent />

      <main className="pt-16 pl-20 p-6">
        <div className="max-w-7xl mx-auto animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-foreground glow-text">Maps & Navigation</h1>

            <form className="relative w-96" onSubmit={handleSearch}>
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destinations..."
                className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-accent outline-none transition-colors"
              />
            </form>
          </div>

          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8">
              <div className="glass-card p-0 rounded-xl h-[600px]">
                <div ref={mapRef} className="w-full h-full rounded-lg overflow-hidden"></div>
              </div>
            </div>

            <div className="col-span-4 space-y-6">
              <div className="glass-card p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-foreground mb-4">Route Options</h3>
                <div className="space-y-3">
                  {routeOptions.map((route) => (
                    <button
                      key={route.id}
                      onClick={() => setSelectedRoute(route.id as any)}
                      className={`w-full p-4 rounded-lg transition-all text-left ${
                        selectedRoute === route.id
                          ? 'bg-accent/20 border border-accent/50'
                          : 'bg-secondary hover:bg-accent/10'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-foreground">{route.label}</span>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{route.time}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{route.distance}</span>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            route.traffic === 'Light'
                              ? 'bg-automotive-green/20 text-automotive-green'
                              : route.traffic === 'Moderate'
                              ? 'bg-automotive-orange/20 text-automotive-orange'
                              : 'bg-automotive-red/20 text-automotive-red'
                          }`}
                        >
                          {route.traffic} traffic
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                <button className="w-full btn-automotive mt-4">
                  <Navigation className="w-4 h-4 mr-2" />
                  Start Navigation
                </button>
              </div>

              <div className="glass-card p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-foreground mb-4">Nearby</h3>
                <div className="space-y-3">
                  {nearbyPlaces.map((place) => {
                    const Icon = place.icon;
                    return (
                      <div
                        key={place.id}
                        className="flex items-center space-x-3 p-3 bg-card rounded-lg hover:bg-card/80 transition-colors cursor-pointer"
                        onClick={() => leafletMap.current?.setView(place.coords as [number, number], 15)}
                      >
                        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-foreground">{place.name}</p>
                          <p className="text-sm text-muted-foreground">{place.distance}</p>
                        </div>
                        <button className="w-8 h-8 rounded-full bg-secondary hover:bg-accent/20 flex items-center justify-center transition-colors">
                          <Route className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="glass-card p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button
                    className="w-full btn-automotive"
                    onClick={() => goToLocation([17.4576412614159, 78.35187818101468], 'Home')}
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Home
                  </button>

                  <button
                    className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg px-4 py-2 transition-colors"
                    onClick={() => goToLocation([17.44838770263863, 78.37523477024492], 'Work')}
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Work
                  </button>

                  <button
                    className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg px-4 py-2 transition-colors"
                    onClick={() => goToLocation([13.067439, 80.237617], 'Gas Station')}
                  >
                    <Fuel className="w-4 h-4 mr-2" />
                    Find Gas Station
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MapsPage;
