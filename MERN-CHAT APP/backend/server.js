require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
const server = http.createServer(app);

const io=new Server(server,{
    cors:{origin:["http://localhost:5173","http://127.0.0.1:5173"],methods:["GET","POST"]}
})

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/messages", require("./routes/messages"));

//socket logic
const userSocketMap={}

io.on("connection",(socket)=>{
    console.log("user connected",socket.id);
    socket.on("userOnline",(username)=>{
        userSocketMap[username]=socket.id;
        io.emit("onlineUsers",Object.keys(userSocketMap));
    })

    //send msg to spec rec
    socket.on("sendMessage",(data)=>{
        const receiverSocketId=userSocketMap[data.receiver];
        if(receiverSocketId){
            io.to(receiverSocketId).emit("receiveMessage",data);
        }
        socket.emit("receiveMessage",data);
    })
    socket.on("disconnect",()=>{
        //rem user from map on disconnect
        for(const[username,id]of Object.entries(userSocketMap)){
            if(id===socket.id){
                delete userSocketMap[username];
                break;
            }
        }
        io.emit("onlineUsers",Object.keys(userSocketMap));
    })
})


mongoose.connect(process.env.MONGO_URI).then(() => server.listen(5000, () => console.log("Server running on port 5000")))
    .catch((err) => console.log(err));
