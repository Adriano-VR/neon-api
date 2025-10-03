import { CreateLinkDto, LinkResponseDto, UpdateLinkDto } from './dto/link.dto';
import { CreateProfileDto, ProfileResponseDto, ProfileStatsDto, UpdateProfileDto } from './dto/profile.dto';
import { PublicProfileResponseDto, UpdatePublicProfileDto } from './dto/public-profile.dto';
import { ProfileService } from './profile.service';
export declare class ProfileController {
    private readonly profileService;
    constructor(profileService: ProfileService);
    createProfile(createProfileDto: CreateProfileDto, req: any): Promise<ProfileResponseDto>;
    getAllProfiles(page?: number, limit?: number, search?: string): Promise<{
        profiles: ProfileResponseDto[];
        total: number;
        page: number;
        limit: number;
    }>;
    getMyProfile(req: any): Promise<ProfileResponseDto>;
    getProfileById(id: string): Promise<ProfileResponseDto>;
    updateMyProfile(updateProfileDto: UpdateProfileDto, req: any): Promise<ProfileResponseDto>;
    updateMyPublicProfile(updatePublicProfileDto: UpdatePublicProfileDto, req: any): Promise<PublicProfileResponseDto>;
    updateMyProfilePicture(body: {
        profilePictureUrl: string;
    }, req: any): Promise<ProfileResponseDto>;
    updateMySelectedWorkspace(body: {
        workspaceId: string;
    }, req: any): Promise<ProfileResponseDto>;
    updateProfile(id: string, updateProfileDto: UpdateProfileDto): Promise<ProfileResponseDto>;
    deleteMyProfile(req: any): Promise<{
        message: string;
    }>;
    deleteProfile(id: string): Promise<{
        message: string;
    }>;
    getProfileByUsername(username: string): Promise<PublicProfileResponseDto>;
    getMyProfileStats(req: any): Promise<ProfileStatsDto>;
    createLink(req: any, createLinkDto: CreateLinkDto): Promise<LinkResponseDto>;
    getLinks(req: any): Promise<LinkResponseDto[]>;
    updateLink(id: string, updateLinkDto: UpdateLinkDto): Promise<LinkResponseDto>;
    deleteLink(id: string): Promise<void>;
}
