// src/utils/orderEmitter.ts
import { io } from "../index";

export const emitOrderEvent = (
  type: "created" | "updated" | "deleted",
  order: any
) => {
  io.emit("order_event", { type, order });
};
