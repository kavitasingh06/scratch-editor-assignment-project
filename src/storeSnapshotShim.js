import { useStore } from "./store";

export default function storeSnapshotShim() {
  // This file exists to allow requiring a snapshot in run code; but we actually use store methods directly.
  const s = useStore();
  return s;
}