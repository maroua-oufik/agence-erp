const NotificationModel = require('../models/notification.model');
const QuoteModel = require('../models/quote.model');
const InvoiceModel = require('../models/invoice.model');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/notifications
const getAll = asyncHandler(async (req, res) => {
  const { onlyUnread } = req.query;
  const notifications = await NotificationModel.findAllForUser(req.user.id, {
    onlyUnread: onlyUnread === 'true',
  });
  res.json({ success: true, data: notifications });
});

// PUT /api/notifications/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  await NotificationModel.markAsRead(req.params.id);
  res.json({ success: true, message: 'Notification marquée comme lue' });
});

// PUT /api/notifications/read-all
const markAllAsRead = asyncHandler(async (req, res) => {
  await NotificationModel.markAllAsRead(req.user.id);
  res.json({ success: true, message: 'Toutes les notifications ont été marquées comme lues' });
});

// Fonction interne utilisée par le job planifié (voir services/scheduler.service.js)
// pour générer les notifications de devis expirés et factures en retard.
const generateSystemNotifications = async () => {
  const expiredQuotes = await QuoteModel.findExpired();
  for (const quote of expiredQuotes) {
    const exists = await NotificationModel.existsForEntity('devis_expire', 'quote', quote.id);
    if (!exists) {
      await NotificationModel.create({
        user_id: null,
        type: 'devis_expire',
        titre: 'Devis expiré',
        message: `Le devis ${quote.numero} (${quote.client_nom}) a expiré.`,
        entite_type: 'quote',
        entite_id: quote.id,
      });
    }
  }

  await InvoiceModel.markOverdue();
  const lateInvoices = await InvoiceModel.findLateUnflagged();
  for (const invoice of lateInvoices) {
    const exists = await NotificationModel.existsForEntity('facture_retard', 'invoice', invoice.id);
    if (!exists) {
      await NotificationModel.create({
        user_id: null,
        type: 'facture_retard',
        titre: 'Facture en retard',
        message: `La facture ${invoice.numero} (${invoice.client_nom}) est en retard de paiement.`,
        entite_type: 'invoice',
        entite_id: invoice.id,
      });
    }
  }
};

module.exports = { getAll, markAsRead, markAllAsRead, generateSystemNotifications };
