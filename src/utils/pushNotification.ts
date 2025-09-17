export async function sendPushNotification(to: string, title: string, body: string) {
    if (!to) return;

    const message = {
        to,
        sound: "default",
        title,
        body,
    };

    const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Accept-encoding": "gzip, deflate",
            "Content-Type": "application/json",
        },
        body: JSON.stringify(message),
    });

    return await response.json();
}
