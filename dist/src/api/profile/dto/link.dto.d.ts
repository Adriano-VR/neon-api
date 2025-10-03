export declare enum LinkType {
    WHATSAPP = "whatsapp",
    INSTAGRAM = "instagram",
    TELEGRAM = "telegram",
    X = "x",
    EMAIL = "email"
}
export declare class CreateLinkDto {
    type: LinkType;
    value: string;
    isActive?: boolean;
}
export declare class UpdateLinkDto {
    type?: LinkType;
    value?: string;
    isActive?: boolean;
}
export declare class LinkResponseDto {
    id: string;
    type: LinkType;
    value: string;
    isActive: boolean;
    profileId: string;
    createdAt: Date;
    updatedAt: Date;
}
