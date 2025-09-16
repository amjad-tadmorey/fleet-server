import { Expo } from "expo-server-sdk";

// create a single Expo instance
const expo = new Expo();

type PushPayload = {
    to: string;
    title?: string;
    body?: string;
    sound?: string | null;
    data?: any;
};

export async function sendPushMessages(messages: PushPayload[]) {
    // filter invalid tokens early
    const validMessages = messages.filter(m => Expo.isExpoPushToken(m.to));
    if (!validMessages.length) {
        return { success: false, reason: "no valid expo tokens" };
    }

    // chunk & send
    const chunks = expo.chunkPushNotifications(validMessages as any);
    const tickets: any[] = [];

    for (const chunk of chunks) {
        try {
            const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
            tickets.push(...ticketChunk);
        } catch (err) {
            console.error("Error sending push chunk:", err);
        }
    }

    // collect ticket IDs for receipts
    const ticketIds = tickets
        .map((t: any) => t && (t as any).id)
        .filter(Boolean);

    // optionally fetch receipts (best-effort)
    const receipts: any = {};
    if (ticketIds.length) {
        const receiptIdChunks = expo.chunkPushNotificationReceiptIds(ticketIds);
        for (const receiptChunk of receiptIdChunks) {
            try {
                const chunkReceipts = await expo.getPushNotificationReceiptsAsync(receiptChunk);
                Object.assign(receipts, chunkReceipts);
            } catch (err) {
                console.error("Error fetching receipts:", err);
            }
        }
    }

    return { success: true, tickets, ticketIds, receipts };
}
