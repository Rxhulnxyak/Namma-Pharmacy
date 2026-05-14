import dotenv from 'dotenv';
dotenv.config();

import { createServer } from 'http';
import { Server } from 'socket.io';
import app from './app';
import { connectDB } from './config/database';
import { initSocket } from './config/socket';
import { setupSocketHandlers } from './sockets/connectionHandler';

import {
  initGemini,
  testGeminiConnection
} from './config/gemini';

const httpServer = createServer(app);

// Wait for database and AI before starting server
export const startServer = async () => {
  await connectDB();

  const geminiOk = await initGemini();
  if (geminiOk) {
    console.log('✅ Gemini AI ready');
  } else {
    console.warn(
      '⚠️  Gemini not ready - ' +
      'check GEMINI_API_KEY in .env'
    );
  }
  
  const PORT = parseInt(process.env.PORT || '5000', 10);

  const listenWithRetry = () => {
    return new Promise<typeof httpServer>((resolve) => {
      const server = httpServer.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
        resolve(httpServer);
      });

      // Use .once to avoid accumulating listeners on retries
      server.once('error', (err: any) => {
        if (err.code === 'EADDRINUSE') {
          console.error(`❌ Port ${PORT} is busy. Retrying in 2 seconds...`);
          setTimeout(() => {
            try {
              server.close();
            } catch (e) {}
            listenWithRetry().then(resolve);
          }, 2000);
        } else {
          console.error('❌ Server error:', err.message);
          process.exit(1);
        }
      });
    });
  };

  // Initialize enterprise socket with server
  initSocket(httpServer);
  setupSocketHandlers();

  return listenWithRetry();
};

