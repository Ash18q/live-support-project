const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e7 });

let agentStatus = "Online"; //

app.use(express.static(__dirname));

io.on('connection', (socket) => {
    // Auto-Welcome
    const welcomeMsg = agentStatus === "Online" 
        ? "Hello! Welcome to Live Support. How can we help you? 😊" 
        : `Agent is ${agentStatus}. Please leave a message.`;
    socket.emit('receive_by_user', { type: 'text', content: welcomeMsg });

    socket.on('update_status', (status) => { agentStatus = status; });

    // Typing Logic
    socket.on('typing', (data) => {
        socket.broadcast.emit('display_typing', data);
    });

    socket.on('send_to_admin', (data) => {
        if (agentStatus === "Online") {
            io.emit('receive_by_admin', data);
        } else {
            socket.emit('receive_by_user', { type: 'text', content: `(System) Agent is ${agentStatus}.` });
        }
    });

    socket.on('send_to_user', (data) => {
        io.emit('receive_by_user', { type: 'text', content: data.content });
    });
});

server.listen(3000, () => { console.log('Server Live: http://localhost:3000'); });