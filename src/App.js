import React from "react";
import { StoreProvider } from "./store";
import Sidebar from "./components/Sidebar";
import MidArea from "./components/MidArea";
import PreviewArea from "./components/PreviewArea";

function App() {
  return (
    <StoreProvider>
      <div className="min-h-screen bg-slate-50">
        <header className="p-3 bg-purple-600 text-white flex items-center justify-between">
          <h1 className="text-xl font-semibold">Scratch Mit</h1>
        </header>
        <main className="flex h-[calc(100vh-64px)]">
          <div className="w-1/4 border-r bg-white">
            <Sidebar />
          </div>
          <div className="w-1/2 bg-gray-50 overflow-auto">
            <MidArea />
          </div>
          <div className="w-1/4 border-l bg-white">
            <PreviewArea />
          </div>
        </main>
      </div>
    </StoreProvider>
  );
}

export default App;
