import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { connect } from './config/index.js'; // database connectivity
import routes from './routes/index.js'
import { apiError, apiErrorHandler } from './utils/index.js'
import { compressionMiddleware } from './middleware/index.js';
import { initializeSoceketConnection } from './utils/socket.io.js';
import Referral from './modules/referral/model.js';
const app = express();
const port = process.env.PORT || 4000;

dotenv.config();
app.use(express.json());
app.use(compressionMiddleware())
app.use(cors());
routes(app)

app.use(({ next }) => next(new apiError(404, 'Not found', 'server')))
app.use(apiErrorHandler)

async function connectServer() {
    try {
        connect();
        const server = app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
        initializeSoceketConnection(server)

    } catch (err) {
        console.error('Error starting server:', err?.message);
    }
}

connectServer();
