import app from './app.js';
import { env } from './config/env.js';
import { sequelize } from './models/index.js';

async function start() {
  try {
    await sequelize.authenticate();
    app.listen(env.port, () => {
      console.log(`API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
}

start().catch((error) => {
  console.error('Server failed to start', error);
  process.exit(1);
});
