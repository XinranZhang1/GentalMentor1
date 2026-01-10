import React from "react";
import ChatBox from "./components/ChatBox";

export default function App() {
    return (
        <div className="app-wrapper flex flex-col items-center justify-center h-full w-full">
            <h1 className="text-2xl font-bold mb-4">Gental Mentor</h1>
            <ChatBox />
        </div>
    );
}
