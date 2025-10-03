"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryParserService = void 0;
const common_1 = require("@nestjs/common");
const qs = require("qs");
let QueryParserService = class QueryParserService {
    parseQuery(query) {
        console.log('🔍 QueryParserService - Query original:', JSON.stringify(query, null, 2));
        let parsedQuery = query;
        if (typeof query === 'string') {
            console.log('🔍 QueryParserService - Query é string, fazendo parse...');
            parsedQuery = qs.parse(query, {
                depth: 10,
                parseArrays: true,
                allowPrototypes: false,
            });
        }
        if (this.isFlatQuery(query)) {
            console.log('🔍 QueryParserService - Query é flat, convertendo...');
            const queryString = this.flatObjectToQueryString(query);
            parsedQuery = qs.parse(queryString, {
                depth: 10,
                parseArrays: true,
                allowPrototypes: false,
            });
        }
        console.log('🔍 QueryParserService - Query parseada:', JSON.stringify(parsedQuery, null, 2));
        const processedQuery = {};
        if (parsedQuery.where) {
            console.log('🔍 QueryParserService - Processando WHERE...');
            processedQuery.where = this.processWhereClause(parsedQuery.where);
        }
        if (parsedQuery.include) {
            console.log('🔍 QueryParserService - Processando INCLUDE...');
            processedQuery.include = this.processIncludeClause(parsedQuery.include);
        }
        if (parsedQuery.select) {
            console.log('🔍 QueryParserService - Processando SELECT...');
            processedQuery.select = this.processSelectClause(parsedQuery.select);
        }
        if (parsedQuery.orderBy) {
            console.log('🔍 QueryParserService - Processando ORDER BY...');
            processedQuery.orderBy = this.processOrderByClause(parsedQuery.orderBy);
        }
        if (parsedQuery.take) {
            const takeValue = parseInt(parsedQuery.take);
            processedQuery.take = isNaN(takeValue) ? undefined : takeValue;
        }
        if (parsedQuery.skip) {
            console.log('🔍 QueryParserService - Processando SKIP...', parsedQuery.skip);
            const skipValue = parseInt(parsedQuery.skip);
            processedQuery.skip = isNaN(skipValue) ? undefined : skipValue;
        }
        const result = Object.assign(Object.assign({}, processedQuery), { getCount: parsedQuery.getCount });
        console.log('🔍 QueryParserService - Query final processada:', JSON.stringify(result, null, 2));
        return result;
    }
    isFlatQuery(query) {
        if (!query || typeof query !== 'object')
            return false;
        const keys = Object.keys(query);
        return keys.some((key) => key.includes('[') && key.includes(']'));
    }
    flatObjectToQueryString(flatObj) {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(flatObj)) {
            if (value !== undefined && value !== null) {
                params.append(key, String(value));
            }
        }
        return params.toString();
    }
    processWhereClause(where) {
        if (!where)
            return undefined;
        if (typeof where === 'object' && !Array.isArray(where)) {
            return this.convertStringBooleans(where);
        }
        return where;
    }
    processIncludeClause(include) {
        if (!include)
            return undefined;
        if (typeof include === 'object' && !Array.isArray(include)) {
            return this.convertStringBooleans(include);
        }
        return include;
    }
    processSelectClause(select) {
        if (!select)
            return undefined;
        if (typeof select === 'object' && !Array.isArray(select)) {
            return this.convertStringBooleans(select);
        }
        return select;
    }
    processOrderByClause(orderBy) {
        if (!orderBy)
            return undefined;
        if (typeof orderBy === 'object') {
            return this.convertStringBooleans(orderBy);
        }
        return orderBy;
    }
    convertStringBooleans(obj) {
        if (obj === null || obj === undefined)
            return obj;
        if (typeof obj === 'string') {
            if (obj === 'true')
                return true;
            if (obj === 'false')
                return false;
            if (obj === 'null')
                return null;
            return obj;
        }
        if (Array.isArray(obj)) {
            return obj.map((item) => this.convertStringBooleans(item));
        }
        if (typeof obj === 'object') {
            const result = {};
            for (const [key, value] of Object.entries(obj)) {
                result[key] = this.convertStringBooleans(value);
            }
            return result;
        }
        return obj;
    }
};
exports.QueryParserService = QueryParserService;
exports.QueryParserService = QueryParserService = __decorate([
    (0, common_1.Injectable)()
], QueryParserService);
//# sourceMappingURL=query-parser.service.js.map