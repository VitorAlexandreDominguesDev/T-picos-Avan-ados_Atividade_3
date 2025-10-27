const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = 3000;


app.use(express.static("public"));

let totalUsers = 0;

const rooms  = {}; // { nomerooms : quantidade de usuarios} 

// Conecção de um novo usuario 

io.on("connection", (socket) => {
    totalUsers++;
    console.log(`Usuario conectado ${socket.id}. Total: ${totalUsers}`);

    //Entrando em uma room
    socket.on("joinRoom", (roomName) => {
        socket.join(roomName);
        rooms[roomName] = (rooms[roomName] || 0) + 1;
        console.log(`Usuario entrou na room ${roomName}`);
        emitDashboard();
    });

    // Saindo de uma room 
    socket.on("disconnecting", () => {
        for (const roomName of socket.rooms) {
            if (roomName !== socket.id) {
                rooms[roomName] = Math.max((rooms[roomName] || 1) - 1, 0);
                if (rooms[roomName] === 0) delete rooms[roomName];
            }
        }
        emitDashboard();
    });

    socket.on("disconnect", () =>{
        totalUsers--;
        console.log(`Usuario desconectado. Total: ${totalUsers}`);
    });
});


function emitDashboard() {
    const mostPopularRoom =
        Object.entries(rooms).length > 0
            ? Object.entries(rooms).sort((a, b) => b[1] - a[1])[0]
            : ["Nenhuma room", 0];

    io.emit("dashboardData", {
        totalUsers,
        mostPopularRoom: {
            name: mostPopularRoom[0],
            count: mostPopularRoom[1],
        },
        rooms,
    });
}

setInterval(emitDashboard, 1000);

server.listen(PORT,() => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`)
});