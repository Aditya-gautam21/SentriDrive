// // MapComponent.jsx
import React from "react";

import {
    Circle,
    FeatureGroup,
    LayerGroup,
    MapContainer,
    Marker,
    Popup,
    Rectangle,
    TileLayer,
} from "react-leaflet";

const MapComponentOpen = ({ locations }) => {
  // Calculate map dimensions
  const mapWidth = 600;
  const mapHeight = 400;

  // Map boundaries (approximate Delhi NCR region)
  const mapBounds = {
    minLat: 28.4, maxLat: 29.8,
    minLng: 76.8, maxLng: 77.8
  };

  // Convert geo coordinates to pixel positions
  const coordToPixel = (lat, lon) => {
    if (lat === undefined || lon === undefined) return null;
    const x = ((lon - mapBounds.minLng) / (mapBounds.maxLng - mapBounds.minLng)) * mapWidth;
    const y = mapHeight - ((lat - mapBounds.minLat) / (mapBounds.maxLat - mapBounds.minLat)) * mapHeight;
    return { x, y };
  };

  return (
    <div className="border rounded-lg overflow-hidden bg-gray-100 relative" style={{ height: "400px", width: "100%" }}>
      <div className="absolute inset-0 p-4 flex items-center justify-center">
        <div className="relative" style={{ width: mapWidth, height: mapHeight }}>
          {/* Simple map background */}
          <div className="absolute inset-0 bg-blue-50 border border-gray-300"></div>

          {/* Grid lines */}
          {[0.2, 0.4, 0.6, 0.8].map((pos, i) => (
            <React.Fragment key={i}>
              <div className="absolute bg-gray-200" style={{
                left: `${pos * 100}%`, top: 0, width: '1px', height: '100%'
              }}></div>
              <div className="absolute bg-gray-200" style={{
                left: 0, top: `${pos * 100}%`, width: '100%', height: '1px'
              }}></div>
            </React.Fragment>
          ))}

          {/* Location markers */}
          {locations.map((item, idx) => {
            const position = coordToPixel(item.lat, item.lon);
            if (!position) return null;

            return (
              <div
                key={idx}
                className="absolute w-3 h-3 bg-red-500 rounded-full transform -translate-x-1/2 -translate-y-1/2"
                style={{ left: position.x, top: position.y }}
                title={item.location}
              >
                <div className="absolute top-3 left-1/2 transform -translate-x-1/2 bg-white px-1 text-xs rounded shadow">
                  {item.location} - {item.number}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="absolute bottom-2 right-2 text-xs text-gray-500">Dummy Map (Not actual mapping service)</div>
    </div>
  );
};

export default MapComponentOpen;

// const MapComponentOpen = ({ locations }) => {
//     const center = [51.505, -0.09];
//     const rectangle = [
//         [51.49, -0.08],
//         [51.5, -0.06],
//     ];

//     const fillBlueOptions = { fillColor: "blue" };
//     const fillRedOptions = { fillColor: "red" };
//     const greenOptions = { color: "green", fillColor: "green" };
//     const purpleOptions = { color: "purple" };

//     render (
//         <MapContainer
//             center={[51.505, -0.09]}
//             zoom={13}
//             scrollWheelZoom={false}
//         >
//             <TileLayer
//                 attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
//                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//             />
//             <Marker position={[51.505, -0.09]}>
//                 <Popup>
//                     A pretty CSS3 popup. <br /> Easily customizable.
//                 </Popup>
//             </Marker>
//         </MapContainer>
//     );
// };

// export default MapComponentOpen;
