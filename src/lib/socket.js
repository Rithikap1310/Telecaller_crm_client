import { io } from "socket.io-client";

const token = localStorage.getItem("token");

export const socket = io("http://localhost:5001", {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 10
});