import { Router } from 'express';
import { upload, importCSV } from '../controllers/importController';
import { getDashboard, getDashboardSummary, getFilterOptions } from '../controllers/dashboardController';
import { getDistricts } from '../controllers/districtController';
import { getBlocks } from '../controllers/blockController';
import { getRisks } from '../controllers/riskController';
import { getGrants, getGrantById, getGrantByLabel } from '../controllers/grantController';
import { generateReport } from '../controllers/reportController';
import { getActions } from '../controllers/actionController';

const router = Router();

// Import
router.post('/import-csv', upload.single('file'), importCSV);

// Dashboard
router.get('/dashboard', getDashboard);
router.get('/dashboard/summary', getDashboardSummary);
router.get('/filters', getFilterOptions);

// Districts & Blocks
router.get('/districts', getDistricts);
router.get('/blocks', getBlocks);

// Risk
router.get('/risks', getRisks);

// Grants
router.get('/grants', getGrants);
router.get('/grants/lookup', getGrantByLabel);
router.get('/grants/:id', getGrantById);

// Reports (AI narrative)
router.post('/reports/generate', generateReport);

// Actions
router.get('/actions', getActions);

export default router;
