import express from 'express';
import { io } from 'socket.io-client';

type User = { name: string; cards: { name: string; id: string }[] };

const socket = io('http://localhost:3000', { withCredentials: true });

socket.on('newUser', (...args) => {
  console.log(...args);
});

socket.on('allUsers', (allUsers: User[]) => {
  console.log(allUsers.map(({ name }) => name));
});

socket.on('message', (message) => {
  console.log(message);
});

socket.on('zonesPerUser', (message) => {
  console.log(message);
});
const app = express();
app.use(express.json());
app.post('/api/cards', (req, res) => {
  const {
    body: { event },
  } = req;
  socket.emit(event, '', (response: any) => {
    console.log('got response', response);
  });

  res.sendStatus(200);
});

const startListening = (port = 3001) => {
  app
    .listen(port, () => console.log(`Listening on ${port}`))
    .on('error', (error: any) => {
      if (error.code === 'EADDRINUSE' && port < 65535) {
        startListening(port + 1);
      }
    });
};

startListening();
