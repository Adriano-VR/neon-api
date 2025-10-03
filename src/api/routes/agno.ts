import { Router, type IRouter } from 'express';
import { agnoToolsController } from '../controllers/agno-tools-controller';

const router: IRouter = Router();

router.get('/tools', agnoToolsController.getAvailableTools);
router.post('/tools/validate', agnoToolsController.validateCustomTool);

export { router as agnoRouter };
