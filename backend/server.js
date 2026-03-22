import express from "express";
import cors from "cors";
import { WebSocketServer } from "ws";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import orderRoutes from "./routes/order.routes.js";
import { initWebSocket } from "./services/websocket.service.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/orders", orderRoutes);

const server = app.listen(process.env.PORT, () => {
  console.log("Server running...");
});

// WebSocket
const wss = new WebSocketServer({ server });
initWebSocket(wss);