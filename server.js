const express = require('express');
const {createServer} = require('http');
const path = require('path');
const {Server}= require('socket.io')
const fs = require('fs')

const PORT = 3000;
const LOG_FILE = path.join(__dirname,"app.log")



const app=express();
const server = createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname,"public")));

let fd;
let fileSize=0;
let leftOver="";


io.on("connection",(socket)=>{
    console.log("user connected successfully: ", socket.id);

    socket.on("disconnect",()=>{
        console.log("user disconnected: ",socket.id);
    })
})

function boot(){
    server.listen(PORT,()=>{
        console.log(`Server is listening on ${PORT}`);
    })
}

boot();