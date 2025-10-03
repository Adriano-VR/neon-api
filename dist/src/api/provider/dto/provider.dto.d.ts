export declare class CreateProviderDto {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    color: string;
    settings?: Record<string, any>;
}
export declare class UpdateProviderDto {
    name?: string;
    slug?: string;
    description?: string;
    icon?: string;
    color?: string;
    settings?: Record<string, any>;
}
