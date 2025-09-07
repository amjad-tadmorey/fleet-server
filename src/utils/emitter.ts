// src/utils/orderEmitter.ts
import { io } from "../index";

export const emitEvent = (
  resource: string,
  type: "created" | "updated" | "deleted",
  data: any
) => {
  io.emit(`${resource}_event`, { type, data });
  console.log(`${resource}_event`);
  console.log(type);

};