"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSocketModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const events_gateway_1 = require("./events.gateway");
const websocket_demo_controller_1 = require("./examples/websocket-demo.controller");
const ws_exception_filter_1 = require("./filters/ws-exception.filter");
const ws_auth_guard_1 = require("./guards/ws-auth.guard");
const websocket_service_1 = require("./websocket.service");
let WebSocketModule = class WebSocketModule {
};
exports.WebSocketModule = WebSocketModule;
exports.WebSocketModule = WebSocketModule = __decorate([
    (0, common_1.Module)({
        imports: [
            jwt_1.JwtModule,
        ],
        controllers: [
            websocket_demo_controller_1.WebSocketDemoController,
        ],
        providers: [
            events_gateway_1.EventsGateway,
            websocket_service_1.WebSocketService,
            ws_exception_filter_1.WsExceptionFilter,
            ws_auth_guard_1.WsAuthGuard,
        ],
        exports: [
            events_gateway_1.EventsGateway,
            websocket_service_1.WebSocketService,
        ],
    })
], WebSocketModule);
//# sourceMappingURL=websocket.module.js.map