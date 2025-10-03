export declare class QueryParserService {
    parseQuery(query: any): any;
    private isFlatQuery;
    private flatObjectToQueryString;
    private processWhereClause;
    private processIncludeClause;
    private processSelectClause;
    private processOrderByClause;
    private convertStringBooleans;
}
