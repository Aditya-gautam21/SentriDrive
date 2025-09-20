import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { io } from "socket.io-client";
import MapComponentOpen from "./MapComponent";
// Fix for missing default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Zoom map to fit all markers
const FitBounds = ({ bounds }) => {
    const map = useMap();
    useEffect(() => {
        if (bounds.length > 0) {
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [bounds, map]);
    return null;
};

const MapComponent = ({ locations }) => {
    const defaultCenter = locations.length
        ? [locations[0].lat, locations[0].lon]
        : [20, 0]; // fallback center

    return (
        <div className="mt-4 h-[500px] w-full">
            <MapComponentOpen locations={locations} />
            {/* <MapContainer
                center={defaultCenter}
                zoom={6}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                />
                {locations.map((loc, index) => {
                    // Defensive check for lat/lon validity
                    if (
                        typeof loc.lat !== "number" ||
                        typeof loc.lon !== "number" ||
                        isNaN(loc.lat) ||
                        isNaN(loc.lon)
                    ) {
                        return null; // skip invalid marker
                    }

                    return (
                        <Marker key={index} position={[loc.lat, loc.lon]}>
                            <Popup>
                                <strong>{loc.number}</strong>
                                <br />
                                {loc.location}
                                <br />
                                {loc.date} {loc.time}
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer> */}
        </div>
    );
};

// Dummy MapComponent for illustration
// const MapComponent = ({ locations }) => (
//     <div className="mt-4">
//         <p className="text-gray-700">Map would show these locations:</p>
//         <pre>{JSON.stringify(locations, null, 2)}</pre>
//     </div>
// );

const LicensePlateTable = () => {
    const [data, setData] = useState([]);
    const [search, setSearch] = useState("");
    const [locations, setLocations] = useState([]);

    useEffect(() => {
        const socket = io("http://127.0.0.1:65432");

        socket.on("connect", () => {
            console.log("Connected to server");
        });

        socket.on("license_plate_data", (newData) => {
            try {
                const parsedData = JSON.parse(newData);
                setData((prev) => [...prev, parsedData]);
            } catch (err) {
                console.error("Error parsing license plate data:", err);
            }
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const handleSearch = () => {
        if (search.trim() === "") return;

        const matched = data.filter(
            (item) => item.number.toLowerCase() === search.trim().toLowerCase()
        );

        if (matched.length > 0) {
            setLocations(matched); // set full matched objects
        } else {
            setLocations([]);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6 font-sans text-black">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
                    License Plate Tracker
                </h1>
                <div className="flex flex-col md:flex-row items-start gap-4 mb-8 text-white">
                    <input
                        type="text"
                        placeholder="Enter license plate (e.g. CX15 OGJ)"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring focus:border-blue-300"
                    />
                    <button
                        onClick={handleSearch}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Search
                    </button>
                </div>

                {locations.length > 0 && (
                    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                        <h2 className="text-xl font-semibold text-gray-700 mb-2">
                            Visited Locations:
                        </h2>
                        <ul>
                            {locations.map((loc, index) => (
                                <li key={index}>
                                    Number: {loc.number}, Location:{" "}
                                    {loc.location}, Lat: {loc.lat}, Lon:{" "}
                                    {loc.lon}, Date: {loc.date}, Time:{" "}
                                    {loc.time}
                                </li>
                            ))}
                        </ul>

                        <MapComponent locations={locations} />
                    </div>
                )}

                <div className="bg-white rounded-lg shadow overflow-x-auto">
                    <table className="w-full table-auto">
                        <thead className="bg-gray-200 text-gray-700 text-sm">
                            <tr>
                                <th className="px-4 py-2 text-left">Number</th>
                                <th className="px-4 py-2 text-left">
                                    Location
                                </th>
                                <th className="px-4 py-2 text-left">Date</th>
                                <th className="px-4 py-2 text-left">Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.length > 0 ? (
                                data.map((item, index) => (
                                    <tr
                                        key={index}
                                        className={
                                            index % 2 === 0
                                                ? "bg-gray-50"
                                                : "bg-white"
                                        }
                                    >
                                        <td className="px-4 py-2">
                                            {item.number}
                                        </td>
                                        <td className="px-4 py-2">
                                            {item.location || "N/A"}
                                        </td>
                                        <td className="px-4 py-2">
                                            {item.date}
                                        </td>
                                        <td className="px-4 py-2">
                                            {item.time}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="4"
                                        className="text-center px-4 py-6 text-gray-500"
                                    >
                                        No license plate data available
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default LicensePlateTable;
