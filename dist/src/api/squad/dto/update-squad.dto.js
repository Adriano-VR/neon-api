"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateSquadDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_squad_dto_1 = require("./create-squad.dto");
class UpdateSquadDto extends (0, swagger_1.PartialType)(create_squad_dto_1.CreateSquadDto) {
}
exports.UpdateSquadDto = UpdateSquadDto;
//# sourceMappingURL=update-squad.dto.js.map