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

function openLogFile(){
    fd=fs.openSync(LOG_FILE,"r");
    const metadata = fs.fstatSync(fd);
    fileSize=metadata.size;
    leftOver="";
}

function readLastNLinesSync(n=10,maxChunk = 64 * 1024){
    const tempd = fs.openSync(LOG_FILE,"r");
    try{

        const metadata = fs.fstatSync(tempd);
        let fileSize = metadata.size;
        let readSize = Math.min(fileSize,maxChunk);
        let position= Math.max(0,fileSize-readSize);
        let allText ="";

        while(true){
            let buffer = Buffer.alloc(readSize);
            fs.readSync(tempd,buffer,0,readSize,position);

            const chunk = buffer.toString("utf-8");
            allText = chunk + allText;

            const lines = allText.split("\n").filter(line => line.trim()!=="");

            if(lines.length >=n || position===0){
                const result = lines.slice(-n).join("\n");
                return result;
            }
            const newReadSize = Math.min(maxChunk,position);
            if(newReadSize==0)  break;
            position = Math.max(0,position-newReadSize);
            readSize = newReadSize;
        }
        const lines = allText.split("\n").filter(line => line.trim()!=="");
        const result = lines.slice(-n).join("\n");
        return result;

    }finally{
        fs.closeSync(tempd);
    }
}

io.on("connection",(socket)=>{
    console.log("user connected successfully: ", socket.id);
    try{
        let last10 = readLastNLinesSync(10);
        if(last10){
            console.log("Sending last 10 files: ",last10.split("\n").length);
            socket.emit("log",last10);
        }
    }catch(error){
        console.log(error);
    }
    socket.on("disconnect",()=>{
        console.log("user disconnected: ",socket.id);
    })
})

function startPolling(io, interval = 200){
    setInterval(()=>{
        try{
        const metadata = fs.fstatSync(fd);
        if(metadata.size > fileSize){
            const toRead = metadata.size - fileSize;
            let offset =0;
            const buffer = Buffer.alloc(Math.min(toRead,1024 * 1024));

            while(offset < toRead){
                const chunkSize = Math.min(buffer.length, toRead-offset);
                const n=fs.readSync(fd,buffer,0,chunkSize,fileSize+offset);
                if (!n) break;
                offset+=n;

                const text=buffer.toString("utf-8");
                const combined=leftOver+text;
                const part = combined.split("\n");

                if(part.length>0) io.emit("log",part.join("\n"));
            }
            fileSize = metadata.size;
        }
    }catch(error){

    }
    },interval);
}

function boot(){
    openLogFile();
    startPolling(io,200);
    server.listen(PORT,()=>{
        console.log(`Server is listening on ${PORT}`);
    })
}

boot();