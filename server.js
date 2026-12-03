import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';


const PORT = 3001;


const server = http.createServer((req, res) => {
  fs.readFile('./public/index.html', (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Error loading page');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(data);
  });
});


const wss = new WebSocketServer({ server });


function broadcast(message) {
  const data = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}


wss.on('connection', (socket, req) => {
  const username = new URL(req.url, 'http://localhost').searchParams.get('username');


  broadcast({ type: 'system', text: username + ' joined' });


  socket.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      broadcast({ type: 'chat', username: msg.username, text: msg.text });
    } catch (err) {
      console.error('Invalid message', err);
    }
  });


  socket.on('close', () => {
    broadcast({ type: 'system', text: username + ' left' });
  });
});


server.listen(PORT, () => {
  console.log('Chat server running at http://localhost:3001');
});
