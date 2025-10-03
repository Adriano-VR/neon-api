import { PublicProfileResponseDto } from './dto/public-profile.dto';
import { ProfileService } from './profile.service';
export declare class PublicProfileController {
    private readonly profileService;
    constructor(profileService: ProfileService);
    getProfileBySlug(slug: string): Promise<PublicProfileResponseDto>;
}
