import React from "react";
import { useStore } from "../store";
import CatSprite from "./CatSprite";

export default function PreviewArea() {
  const { sprites, activeSpriteId, setActiveSpriteId, addSprite, removeSprite } = useStore();

  return (
    <div className="p-3 flex flex-col h-full">

      {/* ---------- TOP: Stage ---------- */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-lg">Stage</h3>
        <button
          className="px-3 py-1 bg-indigo-600 text-white rounded"
          onClick={() => addSprite(`Sprite${Math.floor(Math.random() * 1000)}`)}
        >
          + Add Sprite
        </button>
      </div>

      <div className="flex-grow bg-white border rounded relative overflow-hidden stage-area">
        {/* Stage container */}
        <div className="absolute inset-0 pointer-events-none">
          {sprites.map((s) => (
            <CatSprite key={s.id} sprite={s} isActive={s.id === activeSpriteId} />
          ))}
        </div>
      </div>

      {/* ---------- BOTTOM: Sprite List ---------- */}
      <div className="mt-4">
        <h4 className="font-medium mb-2">Sprites</h4>

        <div className="space-y-2 max-h-[150px] overflow-auto">
          {sprites.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between bg-gray-100 p-2 rounded shadow"
            >
              <button
                className={`px-3 py-1 rounded ${
                  s.id === activeSpriteId ? "bg-blue-600 text-white" : "bg-white border"
                }`}
                onClick={() => setActiveSpriteId(s.id)}
              >
                {s.name}
              </button>

              <button
                className="px-3 py-1 bg-red-500 text-white rounded"
                onClick={() => removeSprite(s.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
