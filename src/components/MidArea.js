import React, { useCallback, useState } from "react";
import { useStore } from "../store";

function BlockRow({ block, onChangeParam, onDelete, onAddChild }) {
  return (
    <div className="bg-white p-2 m-2 rounded shadow">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-medium mr-2">{block.type}</span>
          {block.type === "MOVE" && (
            <>
              <input
                type="number"
                className="w-20 border p-1 ml-2"
                value={block.params.steps}
                onChange={(e) => onChangeParam("steps", Number(e.target.value))}
              />
              <span className="ml-2">steps</span>
            </>
          )}
          {block.type === "TURN" && (
            <>
              <input
                type="number"
                className="w-20 border p-1 ml-2"
                value={block.params.degrees}
                onChange={(e) => onChangeParam("degrees", Number(e.target.value))}
              />
              <span className="ml-2">deg</span>
            </>
          )}
          {block.type === "GOTO" && (
            <>
              x:
              <input
                type="number"
                className="w-16 border p-1 ml-1"
                value={block.params.x}
                onChange={(e) => onChangeParam("x", Number(e.target.value))}
              />
              y:
              <input
                type="number"
                className="w-16 border p-1 ml-1"
                value={block.params.y}
                onChange={(e) => onChangeParam("y", Number(e.target.value))}
              />
            </>
          )}
          {block.type === "REPEAT" && (
            <>
              times:
              <input
                type="number"
                className="w-16 border p-1 ml-1"
                value={block.params.times}
                onChange={(e) => onChangeParam("times", Number(e.target.value))}
              />
            </>
          )}
          {(block.type === "SAY" || block.type === "THINK") && (
            <>
              <input
                type="text"
                className="w-28 border p-1 ml-2"
                value={block.params.text}
                onChange={(e) => onChangeParam("text", e.target.value)}
              />
              for
              <input
                type="number"
                className="w-16 border p-1 ml-1"
                value={block.params.seconds}
                onChange={(e) => onChangeParam("seconds", Number(e.target.value))}
              />
              sec
            </>
          )}
        </div>
        <div>
          <button className="px-2 py-1 bg-red-500 text-white rounded mr-2" onClick={onDelete}>
            Delete
          </button>
          {block.type === "REPEAT" && (
            <button className="px-2 py-1 bg-green-500 text-white rounded" onClick={onAddChild}>
              Add child
            </button>
          )}
        </div>
      </div>

      {block.children && block.children.length > 0 && (
        <div className="ml-6 mt-2 border-l pl-3">
          {block.children.map((c, i) => (
            <BlockRow
              key={c.id}
              block={c}
              onChangeParam={(k, v) => {
                c.params[k] = v;
              }}
              onDelete={() => {
                block.children.splice(i, 1);
              }}
              onAddChild={() => {
                // nested repeats only if child is repeat
                block.children.push({
                  id: `${Date.now()}-${Math.random()}`,
                  type: "MOVE",
                  params: { steps: 10 },
                  children: [],
                });
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MidArea() {
  const {
    sprites,
    activeSpriteId,
    setActiveSpriteId,
    setSpriteCode,
    setSprites: _unused,
    setSpriteCode: _unused2,
    updateSprite,
    setSpriteCode: updateSpriteCode,
  } = useStore();

  // local copy of code (editing)
  const activeSprite = sprites.find((s) => s.id === activeSpriteId);
  const [refresh, setRefresh] = useState(0);

  const onDrop = (e) => {
    e.preventDefault();
    const data = e.dataTransfer.getData("application/json");
    if (!data) return;
    const block = JSON.parse(data);
    // place at active sprite's code end
    const newCode = [...(activeSprite.code || []), block];
    setSpriteCode(activeSprite.id, newCode);
    setRefresh((r) => r + 1);
  };

  const onDragOver = (e) => e.preventDefault();

  // editing helpers
  const changeParam = (idx, key, value) => {
    const code = JSON.parse(JSON.stringify(activeSprite.code || []));
    code[idx].params[key] = value;
    setSpriteCode(activeSprite.id, code);
    setRefresh((r) => r + 1);
  };

  const deleteBlock = (idx) => {
    const code = JSON.parse(JSON.stringify(activeSprite.code || []));
    code.splice(idx, 1);
    setSpriteCode(activeSprite.id, code);
    setRefresh((r) => r + 1);
  };

  const addChildToRepeat = (idx) => {
    const code = JSON.parse(JSON.stringify(activeSprite.code || []));
    const repeat = code[idx];
    if (!repeat.children) repeat.children = [];
    repeat.children.push({
      id: `${Date.now()}-${Math.random()}`,
      type: "MOVE",
      params: { steps: 10 },
      children: [],
    });
    setSpriteCode(activeSprite.id, code);
    setRefresh((r) => r + 1);
  };

  const {
    sprites: allSprites,
    isRunningRef,
    setSpriteCode: setCode,
    updateSprite: update,
  } = useStore();


  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));


  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const runBlockForSprite = async (sprite, block) => {
    if (!block) return;
    switch (block.type) {
      case "MOVE": {
        const steps = Number(block.params.steps || 10);
        // move in direction sprite.rotation (degrees)
        const rad = (sprite.rotation * Math.PI) / 180;
        // simple step animation
        const frames = 10;
        for (let i = 0; i < frames; i++) {
          if (!isRunningRef.current) return;
          const dx = (Math.cos(rad) * steps) / frames;
          const dy = (Math.sin(rad) * steps) / frames;
          updateSpritePosition(sprite.id, { x: sprite.x + dx, y: sprite.y + dy });
          await sleep(30);
        }
        break;
      }
      case "TURN": {
        const deg = Number(block.params.degrees || 15);
        updateSpritePosition(sprite.id, { rotation: sprite.rotation + deg });
        await sleep(80);
        break;
      }
      case "GOTO": {
        const x = Number(block.params.x || sprite.x);
        const y = Number(block.params.y || sprite.y);
        updateSpritePosition(sprite.id, { x, y });
        await sleep(100);
        break;
      }
      case "SAY":
      case "THINK": {
        const seconds = Number(block.params.seconds || 1);
        // show bubble
        updateBubble(sprite.id, { type: block.type.toLowerCase(), text: block.params.text });
        await sleep(seconds * 1000);
        updateBubble(sprite.id, null);
        break;
      }
      case "REPEAT": {
        const times = Number(block.params.times || 2);
        for (let t = 0; t < times; t++) {
          if (!isRunningRef.current) return;
          if (block.children && block.children.length > 0) {
            for (const child of block.children) {
              if (!isRunningRef.current) return;
              await runBlockForSprite(sprite, child);
            }
          }
        }
        break;
      }
      default:
        break;
    }
  };

  const updateSpritePosition = (id, patch) => {
    console.log("Updating sprite:", id, patch);
    // update both store and local reference (we rely on store)
    const sp = allSprites.find((s) => s.id === id);
    if (!sp) return;
    // update store
    update(sp.id, { ...sp, ...patch });
  };

  const updateBubble = (id, bubble) => {
    update(id, { bubble });
  };

  // collision swap: swap code arrays of two sprites
  const checkCollisionsAndSwap = () => {
    const s = [...allSprites];
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j < s.length; j++) {
        if (dist(s[i], s[j]) < 40) {
          // swap code arrays
          const a = s[i];
          const b = s[j];
          const temp = a.code;
          setCode(a.id, b.code || []);
          setCode(b.id, temp || []);
        }
      }
    }
  };

  // run each sprite's code sequentially but all sprites concurrently
  const runAll = async () => {
      console.log("PLAY CLICKED - ANIMATION STARTING");
    isRunningRef.current = true;
    // shallow copy to operate on snapshot
    const snapshot = JSON.parse(JSON.stringify(allSprites));
    // run each sprite in own async thread
    const runners = snapshot.map(async (snapSp) => {
      // Re-fetch the live sprite object each step to get updated x,y from store
      const originalId = snapSp.id;
      const liveFind = () => {
        const { sprites: s } = require("../storeSnapshotShim")(); // not used; use context instead
        // we'll use store update functions above for movement; we don't need to re-fetch here
        return null;
      };

      const code = snapSp.code || [];
      for (const block of code) {
        if (!isRunningRef.current) return;
        await runBlockForSprite(snapSp, block);
        // after each block check collisions
        checkCollisionsAndSwap();
      }
    });

    await Promise.all(runners);
    isRunningRef.current = false;
  };

  // stop run
  const stopAll = () => {
    isRunningRef.current = false;
  };


  // UI
  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <label className="mr-2">Active Sprite:</label>
          <select
            value={activeSpriteId}
            onChange={(e) => setActiveSpriteId(e.target.value)}
            className="border p-1"
          >
            {sprites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            onClick={runAll}
            className="px-3 py-1 bg-green-600 text-white rounded mr-2"
          >
            Play
          </button>
          <button onClick={stopAll} className="px-3 py-1 bg-red-500 text-white rounded">
            Stop
          </button>
        </div>
      </div>

      <div
        className="h-[70vh] bg-white border rounded p-3 overflow-auto"
        onDrop={onDrop}
        onDragOver={onDragOver}
      >
        <div className="text-sm text-gray-500 mb-2">Drop blocks here (stack order left → right)</div>

        {(activeSprite.code || []).map((block, idx) => (
          <div key={block.id}>
            <BlockRow
              block={block}
              onChangeParam={(k, v) => changeParam(idx, k, v)}
              onDelete={() => deleteBlock(idx)}
              onAddChild={() => addChildToRepeat(idx)}
            />
          </div>
        ))}

        {(activeSprite.code || []).length === 0 && (
          <div className="text-gray-400">Workspace empty — drag blocks from left</div>
        )}
      </div>
    </div>
  );
}
