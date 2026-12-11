import { Router } from 'express';
import { createReport } from '../controllers/report.controller';
import { reportRateLimiter } from '../middleware/rate-limit.middleware';
import { validateBody } from '../middleware/validation.middleware';
import { reportInputSchema } from '../services/report.service';

const router = Router();

// Write-only endpoint: no public GET endpoint is exposed for report records.
router.post('/', reportRateLimiter, validateBody(reportInputSchema), createReport);

export default router;
