export declare class LinkDto {
    type: 'whatsapp' | 'instagram' | 'telegram' | 'x' | 'email';
    value: string;
}
export declare class TribeDto {
    name: string;
    description?: string;
    color?: string;
}
export declare class ProjectDto {
    title: string;
    description?: string;
    url?: string;
    color?: string;
}
export declare class InterestDto {
    name: string;
    category?: string;
    color?: string;
}
export declare class UpdatePublicProfileDto {
    links?: LinkDto[];
    tribes?: TribeDto[];
    projects?: ProjectDto[];
    interests?: InterestDto[];
}
export declare class PublicProfileResponseDto {
    id: string;
    name: string;
    displayName?: string;
    username: string;
    email: string;
    profilePicture?: string;
    bio?: string;
    jobTitle?: string;
    links: LinkDto[];
    tribes: TribeDto[];
    projects: ProjectDto[];
    interests: InterestDto[];
    createdAt: Date;
    updatedAt: Date;
}
