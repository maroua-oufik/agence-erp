const app = require('./app');
const { port } = require('./config/config');
const { testConnection } = require('./config/db');
const { startScheduler } = require('./services/scheduler.service');

(async () => {
  await testConnection();
  startScheduler();

  app.listen(port, () => {
    console.log(`🚀 Serveur API démarré sur http://localhost:${port}`);
  });
})();
