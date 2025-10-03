import { CreateProfileDto, UpdateProfileDto, ProfileResponseDto } from './dto/profile.dto';
import { UpdatePublicProfileDto, PublicProfileResponseDto } from './dto/public-profile.dto';
import { CreateLinkDto, UpdateLinkDto, LinkResponseDto } from './dto/link.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../../common/services/upload.service';
export declare class ProfileService {
    private readonly prisma;
    private readonly uploadService;
    constructor(prisma: PrismaService, uploadService: UploadService);
    createProfile(createProfileDto: CreateProfileDto, userId: string): Promise<ProfileResponseDto>;
    getAllProfiles(page?: number, limit?: number, search?: string): Promise<{
        profiles: ProfileResponseDto[];
        total: number;
        page: number;
        limit: number;
    }>;
    getProfileByUserId(userId: string): Promise<ProfileResponseDto>;
    getProfileById(id: string): Promise<ProfileResponseDto>;
    getProfileByUsername(username: string): Promise<PublicProfileResponseDto>;
    updateProfileByUserId(userId: string, updateProfileDto: UpdateProfileDto): Promise<ProfileResponseDto>;
    updatePublicProfileByUserId(userId: string, updatePublicProfileDto: UpdatePublicProfileDto): Promise<PublicProfileResponseDto>;
    updateProfile(id: string, updateProfileDto: UpdateProfileDto): Promise<ProfileResponseDto>;
    deleteProfileByUserId(userId: string): Promise<void>;
    deleteProfile(id: string): Promise<void>;
    getProfileStatsByUserId(userId: string): Promise<any>;
    getProfileStats(profileId: string): Promise<any>;
    updateProfilePictureByUserId(userId: string, profilePictureUrl: string): Promise<ProfileResponseDto>;
    updateSelectedWorkspaceByUserId(userId: string, workspaceId: string): Promise<ProfileResponseDto>;
    updateProfilePicture(id: string, profilePictureUrl: string): Promise<ProfileResponseDto>;
    createLinkByUserId(userId: string, createLinkDto: CreateLinkDto): Promise<LinkResponseDto>;
    getLinksByUserId(userId: string): Promise<LinkResponseDto[]>;
    updateLinkById(linkId: string, updateLinkDto: UpdateLinkDto): Promise<LinkResponseDto>;
    deleteLinkById(linkId: string): Promise<void>;
    private mapToResponseDto;
    private mapToPublicProfileResponseDto;
    private deleteOldProfilePicture;
    private mapToLinkResponseDto;
    private generateUniqueUsername;
}
