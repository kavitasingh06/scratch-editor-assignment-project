import React, { createContext, useContext, useState, useRef } from "react";
import { v4 as uuidv4 } from "uuid";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  // initial 3 sprites
  const [sprites, setSprites] = useState(() => {
    const make = (name, x, y) => ({
      id: uuidv4(),
      name,
      x,
      y,
      rotation: 0,
      size: 100,
      code: [],
      bubble: null, // {type:'say'|'think', text, until}
    });
    return [make("Sprite1", -80, 60), make("Sprite2", 0, 60), make("Sprite3", 80, 60)];
  });
  const [activeSpriteId, setActiveSpriteId] = useState(sprites[0].id);

  // refs for animation control
  const isRunningRef = useRef(false);

  const updateSprite = (id, patch) => {
    setSprites((s) => s.map((sp) => (sp.id === id ? { ...sp, ...patch } : sp)));
  };

  const setSpriteCode = (id, code) => {
    setSprites((s) => s.map((sp) => (sp.id === id ? { ...sp, code } : sp)));
  };

  const addSprite = (name) => {
    const newSprite = {
      id: uuidv4(),
      name,
      x: Math.floor(Math.random() * 120) - 60,
      y: Math.floor(Math.random() * 60),
      rotation: 0,
      size: 100,
      code: [],
      bubble: null,
    };
    setSprites((s) => [...s, newSprite]);
    setActiveSpriteId(newSprite.id);
  };

  const removeSprite = (id) => {
    setSprites((s) => s.filter((p) => p.id !== id));
    setActiveSpriteId((curr) => {
      if (curr === id) return sprites[0]?.id ?? null;
      return curr;
    });
  };

  return (
    <StoreContext.Provider
      value={{
        sprites,
        activeSpriteId,
        setActiveSpriteId,
        updateSprite,
        setSpriteCode,
        addSprite,
        removeSprite,
        isRunningRef,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
};
