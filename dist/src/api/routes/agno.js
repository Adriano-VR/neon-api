"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.agnoRouter = void 0;
const express_1 = require("express");
const agno_tools_controller_1 = require("../controllers/agno-tools-controller");
const router = (0, express_1.Router)();
exports.agnoRouter = router;
router.get('/tools', agno_tools_controller_1.agnoToolsController.getAvailableTools);
router.post('/tools/validate', agno_tools_controller_1.agnoToolsController.validateCustomTool);
//# sourceMappingURL=agno.js.map