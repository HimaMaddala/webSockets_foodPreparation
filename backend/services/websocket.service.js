let clients = new Map(); // userId -> ws

export const initWebSocket = (wss) => {
  wss.on("connection", (ws, req) => {
    console.log("Client connected");

    // Expect userId from query
    const url = new URL(req.url, "http://localhost");
    const userId = url.searchParams.get("userId");

    if (userId) {
      clients.set(userId, ws);
    }

    ws.on("close", () => {
      if (userId) clients.delete(userId);
    });
  });
};

// Send to specific user
export const sendToUser = (userId, data) => {
  const client = clients.get(String(userId));
  if (client) {
    client.send(JSON.stringify(data));
  }
};

// Broadcast (for restaurant UI)
export const broadcast = (data) => {
  clients.forEach(ws => {
    ws.send(JSON.stringify(data));
  });
};