import connectDB from './config/db.js';
import { environmentVariables } from './config/env.js';
import express from 'express';
import cors from 'cors';
import corsOptions from './middleware/cors.js';
import cookieParser from 'cookie-parser';
import auth from './routes/auth.routes.js';

// destructuring environment variables
const { port, db_uri, node_env } = environmentVariables;


const app = express();

// Middleware
app.use(express.json({limit: '10mb'}));
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.static('public')); // Serves the frontend

// Routes
app.get('/', (req, res) => {
      console.log("/home");
      res.send(`<h1>SureLink API is live.</h1><h2>${new Date()}</h2>`);
      res.end();
})
app.use('/api/auth/', auth);

// Start server
app.listen(port, function() {
      connectDB(db_uri);
      console.log(`Server started on http://localhost:${port}.\nOn ${new Date()}`);
      console.log("Node ENV: " + node_env);
})