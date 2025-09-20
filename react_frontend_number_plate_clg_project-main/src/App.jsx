import { useState } from "react";
import "./App.css";
import { Paper, Text } from "@mantine/core";
import LandingPage from "./LandingPage";
import NumberPlateLogs from "./NumberPlateLogs";
import SocketTest from "./SocketTest";

function App() {
    return (
        <>
            {/* <SocketTest /> */}
            <NumberPlateLogs />
            {/* <LandingPage /> */}
        </>
    );
}

export default App;
