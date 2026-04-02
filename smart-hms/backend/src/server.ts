import app from './app';
import { env } from './config/env';
import { logger } from './utils/logger';

const PORT = env.PORT;

app.listen(PORT, () => {
  logger.info(`🏥 Smart HMS Backend running on http://localhost:${PORT}`);
  logger.info(`📋 Environment: ${env.NODE_ENV}`);
  logger.info(`🤖 AI Service URL: ${env.AI_SERVICE_URL}`);
});
