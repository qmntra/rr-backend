import { Router } from 'express';

import v1Routes from '../api/v1/index.js';
import v2Routes from '../api/v2/index.js';

//! Router declarations
const router = Router();

router.use('/v1', v1Routes);
router.use('/v2', v2Routes);

//* Backward-compatible alias for existing clients.
router.use('/', v1Routes);

export default router;
