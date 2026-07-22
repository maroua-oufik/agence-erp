const ClientModel = require('../models/client.model');
const QuoteModel = require('../models/quote.model');
const InvoiceModel = require('../models/invoice.model');
const ProjectModel = require('../models/project.model');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard/stats
const getStats = asyncHandler(async (req, res) => {
  const [clients, quotes, invoices, projects, chiffreAffaires] = await Promise.all([
    ClientModel.count(),
    QuoteModel.count(),
    InvoiceModel.count(),
    ProjectModel.count(),
    InvoiceModel.sumChiffreAffaires(),
  ]);

  res.json({
    success: true,
    data: {
      nombreClients: clients,
      nombreDevis: quotes,
      nombreFactures: invoices,
      nombreProjets: projects,
      chiffreAffaires,
    },
  });
});

// GET /api/dashboard/charts
const getCharts = asyncHandler(async (req, res) => {
  const [quotesMonthly, invoicesMonthly, quotesByStatut, projectsByStatut] = await Promise.all([
    QuoteModel.monthlyEvolution(),
    InvoiceModel.monthlyEvolution(),
    QuoteModel.countByStatut(),
    ProjectModel.countByStatut(),
  ]);

  res.json({
    success: true,
    data: {
      evolutionDevis: quotesMonthly,
      evolutionFactures: invoicesMonthly,
      devisParStatut: quotesByStatut,
      projetsParStatut: projectsByStatut,
    },
  });
});

module.exports = { getStats, getCharts };
