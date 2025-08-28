// src/utils/orderEmitter.ts
import { io } from "../index";

export const emitEvent = (
  resource: string,
  type: "created" | "updated" | "deleted",
  order: any
) => {
  io.emit(`${resource}_event`, { type, order });
};
