import { MapPin, Navigation, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const MapPreviewWidget = () => {
  const navigate = useNavigate();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  const routeInfo = {
    destination: 'Downtown Office',
    distance: '12.5 km',
    eta: '18 min',
    traffic: 'Light traffic'
  };

  useEffect(() => {
    if (mapContainerRef.current && !leafletMapRef.current) {
      leafletMapRef.current = L.map(mapContainerRef.current, {
        center: [51.505, -0.09],
        zoom: 12,
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(leafletMapRef.current);

      L.marker([51.505, -0.09]).addTo(leafletMapRef.current).bindPopup('Preview area');

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          const { latitude, longitude } = pos.coords;
          leafletMapRef.current?.setView([latitude, longitude], 13);
          L.marker([latitude, longitude]).addTo(leafletMapRef.current!).bindPopup('You are near here');
        });
      }
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="widget-card p-6 col-span-2 text-foreground">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Navigation</h3>
        <div className="flex items-center space-x-2">
          <div className="pulse-dot"></div>
          <span className="text-xs text-success font-medium">GPS</span>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        {/* Live Map Preview */}
        <div className="flex-1 h-24 rounded-lg overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>

        {/* Route Info */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Navigation className="w-4 h-4 text-accent" />
            <div>
              <p className="text-sm font-medium text-foreground">
                {routeInfo.destination}
              </p>
              <p className="text-xs text-muted-foreground">
                {routeInfo.distance}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-automotive-orange" />
            <div>
              <p className="text-sm font-medium text-foreground">
                {routeInfo.eta}
              </p>
              <p className="text-xs text-automotive-green">
                {routeInfo.traffic}
              </p>
            </div>
          </div>

          <button className="btn-automotive text-sm px-4 py-2" onClick={() => navigate('/maps')}>
            Navigate
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapPreviewWidget;