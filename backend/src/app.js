import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import authRouter from './modules/auth/auth.routes.js';
import cartRouter from './modules/cart/cart.routes.js';
import userProfileRouter from './modules/users/user.profile.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { attachAuthUser } from './middleware/auth/attachAuthUser.js';
import { requestId } from './middleware/requestId.js';
import productsRouter from './routes/products.js';
import ordersRouter from './routes/orders.js';
import aiRouter from './routes/ai.js';

const app = express();
const configuredCorsOrigins = env.corsOrigin
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

morgan.token('request-id', (req) => req.requestId || '-');

app.use(requestId);
app.use(
  helmet({
    crossOriginResourcePolicy: false
  })
);
app.use(
  cors({
    origin: configuredCorsOrigins.length === 1 ? configuredCorsOrigins[0] : configuredCorsOrigins,
    credentials: true
  })
);
app.use(cookieParser());
app.use(attachAuthUser);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(':method :url :status :response-time ms req_id=:request-id'));

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api', productsRouter);
app.use('/api', authRouter);
app.use('/api', userProfileRouter);
app.use('/api', cartRouter);
app.use('/api', ordersRouter);
app.use('/api', aiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
