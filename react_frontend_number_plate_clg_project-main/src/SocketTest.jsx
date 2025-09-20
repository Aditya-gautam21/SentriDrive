import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

function SocketTest() {
  const [plates, setPlates] = useState([]);

  useEffect(() => {
    const socket = io("http://127.0.0.1:65432");

    socket.on("connect", () => {
      console.log("Connected to server");
    });

    socket.on("license_plate_data", (data) => {
      console.log("Received license plate data:", data);
      setPlates(data); // Update the state with the received data
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div>
      <h1>Detected License Plates</h1>
      <ul>
        {plates.map((plate, index) => (
          <li key={index}>
            {plate.number} - {plate.location} ({plate.date} {plate.time})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SocketTest;
