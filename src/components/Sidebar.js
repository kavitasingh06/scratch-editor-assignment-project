import React from "react";
import { v4 as uuidv4 } from "uuid";

const BlockCard = ({ title, exampleText, onDragStart }) => (
  <div
    draggable
    onDragStart={onDragStart}
    className="m-2 p-3 cursor-grab bg-blue-500 text-white rounded shadow"
  >
    <div className="font-semibold">{title}</div>
    {exampleText && <div className="text-sm opacity-80 mt-1">{exampleText}</div>}
  </div>
);

export default function Sidebar() {
  const makeBlock = (type, params = {}) => {
    return { id: uuidv4(), type, params, children: [] };
  };

  const handleDrag = (e, block) => {
    e.dataTransfer.setData("application/json", JSON.stringify(block));
    // allow drop
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <div className="p-3">
      <h2 className="text-lg font-semibold mb-2">Motion</h2>
      <BlockCard
        title="Move ___ steps"
        exampleText="moves steps"
        onDragStart={(e) => handleDrag(e, makeBlock("MOVE", { steps: 10 }))}
      />
      <BlockCard
        title="Turn ___ degrees"
        exampleText="rotates"
        onDragStart={(e) => handleDrag(e, makeBlock("TURN", { degrees: 15 }))}
      />
      <BlockCard
        title="Go to x:___ y:___"
        exampleText="set position"
        onDragStart={(e) => handleDrag(e, makeBlock("GOTO", { x: 0, y: 0 }))}
      />
      <BlockCard
        title="Repeat ___"
        exampleText="has container"
        onDragStart={(e) => handleDrag(e, makeBlock("REPEAT", { times: 3 }))}
      />

      <h2 className="text-lg font-semibold my-2">Looks</h2>
      <BlockCard
        title="Say ___ for ___ sec"
        exampleText="speech bubble"
        onDragStart={(e) => handleDrag(e, makeBlock("SAY", { text: "Hi", seconds: 2 }))}
      />
      <BlockCard
        title="Think ___ for ___ sec"
        exampleText="thought bubble"
        onDragStart={(e) => handleDrag(e, makeBlock("THINK", { text: "Hmm", seconds: 2 }))}
      />
    </div>
  );
}
