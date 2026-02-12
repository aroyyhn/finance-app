import express from 'express';
import {
  getFinances,
  createFinance,
  updateFinance,
  deleteFinance,
  getFinanceSummary,
  filterFinance,
  getCategoryStats,
} from '../controllers/financeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { getMonthlyStats } from '../controllers/financeController.js';
import { getFinanceReportByPeriod } from '../controllers/financeController.js';


const router = express.Router();

// ======== SPECIAL ROUTES (harus di atas /:id) ========
router.get('/summary', protect, getFinanceSummary);
router.get('/filter', protect, filterFinance);
router.get('/category-stats', protect, getCategoryStats);
router.get('/monthly-stats', protect, getMonthlyStats);
router.get('/report', protect, getFinanceReportByPeriod);

// ======== CRUD ROUTES ========
router
  .route('/')
  .get(protect, getFinances)
  .post(protect, createFinance);

router
  .route('/:id')
  .put(protect, updateFinance)
  .delete(protect, deleteFinance);

export default router;
