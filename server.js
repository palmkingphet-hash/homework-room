const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// 🔥 สำคัญสำหรับ cloud (CORS + path fix)
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(express.static("public"));

let rooms = {};

// 🔑 room code
function genCode(){
  return Math.random().toString(36).substring(2,7).toUpperCase();
}

io.on("connection",(socket)=>{

  console.log("user connected");

  socket.on("createRoom",(data,cb)=>{
    const code = genCode();

    rooms[code] = {
      users:[data.name],
      tasks:[]
    };

    socket.join(code);

    cb({code});
  });

  socket.on("joinRoom",(data,cb)=>{
    if(!rooms[data.code]){
      return cb({error:true});
    }

    rooms[data.code].users.push(data.name);
    socket.join(data.code);

    cb({success:true});
  });

  socket.on("addTask",(data)=>{
    if(!rooms[data.code]) return;

    rooms[data.code].tasks.push({
      task:data.task,
      due:data.due
    });

    io.to(data.code).emit("updateRoom",rooms[data.code]);
  });

  socket.on("chat",(data)=>{
    io.to(data.code).emit("chat",data.msg);
  });

});

const PORT = process.env.PORT || 3000;

server.listen(PORT,()=>{
  console.log("running on",PORT);
});