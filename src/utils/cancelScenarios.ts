import { IOrder } from "../models/order.model";

// Utility type
interface CancelScenario {
    warningMessage: string;
    feeCharge: number;
    feedback?: "a" | "b" | "c";
}

export const getCancelScenario = (
    status: IOrder["status"],
    elapsedMinutes: number,
    order: IOrder
): CancelScenario => {
    switch (status) {
        case "new":
            return { warningMessage: "Canceling will not charge you any fee.", feeCharge: 0, feedback: "a" };
        case "confirmed":
            return elapsedMinutes <= 5
                ? { warningMessage: "Canceling now will charge a small fee because driver already booked.", feeCharge: order.deliveryFee / 2, feedback: "b" }
                : { warningMessage: "Canceling now will still charge a fee (driver already engaged).", feeCharge: 3, feedback: "c" };
        case "in-progress":
            return elapsedMinutes <= 5
                ? { warningMessage: "Canceling now will charge a higher fee because driver is on the way.", feeCharge: 5, feedback: "b" }
                : { warningMessage: "Canceling now will still charge a fee (driver close to delivery).", feeCharge: 7, feedback: "c" };
        case "delivered":
            return { warningMessage: "Order already delivered. Canceling will not affect delivery but still logs a fee.", feeCharge: 10, feedback: "c" };
        default:
            return { warningMessage: "Unknown order status.", feeCharge: 0 };
    }
};