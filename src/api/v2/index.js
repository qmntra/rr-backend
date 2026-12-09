import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

//! Router declarations
const router = Router();

//! Routes
router.get('/', (req, res) => ApiResponseUtils.sendResult(res, 200, { status: true, message: 'This is API v2.' }, null));

export default router;
