const { generateSystemNotifications } = require('../controllers/notification.controller');

// Exécute la génération de notifications (devis expirés, factures en retard)
// au démarrage puis toutes les heures.
function startScheduler() {
  generateSystemNotifications().catch((err) =>
    console.error('Erreur lors de la génération des notifications :', err.message)
  );

  setInterval(() => {
    generateSystemNotifications().catch((err) =>
      console.error('Erreur lors de la génération des notifications :', err.message)
    );
  }, 60 * 60 * 1000); // toutes les heures
}

module.exports = { startScheduler };
