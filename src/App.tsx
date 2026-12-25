import { useState } from "react";
import { AddForm } from "./components/AddForm";
import { EquipmentList } from "./components/EquipmentList";
import { loadItems, saveItems } from "./data/store";
import { addItem, borrowItem, listAvailable, removeItem, returnItem } from "./domain/borrowRules";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import type { Equipment } from "./types";

const USER_ID = "ก้อง";

export default function App() {
  const [items, setItems] = useState<Equipment[]>(loadItems);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(true);
  const freeCount = listAvailable(items).length;

  useDocumentTitle(`ว่าง ${freeCount} ชิ้น`);

  function update(next: Equipment[]) {
    setItems(next);
    saveItems(next);
    setMessage("");
  }

  function showError(error: unknown) {
    if (error instanceof Error) setMessage(error.message);
  }

  function handleBorrow(id: number) {
    try {
      update(borrowItem(items, id, USER_ID));
    } catch (error) {
      showError(error);
    }
  }

  function handleReturn(id: number) {
    try {
      update(returnItem(items, id));
    } catch (error) {
      showError(error);
    }
  }

  function handleRemove(id: number) {
    update(removeItem(items, id));
  }

  function handleAdd(name: string): boolean {
    try {
      update(addItem(items, name));
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  }

  return (
    <main>
      <h1>ระบบยืม-คืนอุปกรณ์</h1>
      <p>มีอุปกรณ์ {items.length} รายการ · ว่าง {freeCount}</p>
      {message && <p role="alert">{message}</p>}
      <button onClick={() => setOpen(!open)}>{open ? "ซ่อนฟอร์ม" : "เปิดฟอร์ม"}</button>
      {open && <AddForm onAdd={handleAdd} />}
      <EquipmentList
        items={items}
        onBorrow={handleBorrow}
        onReturn={handleReturn}
        onRemove={handleRemove}
      />
    </main>
  );
}