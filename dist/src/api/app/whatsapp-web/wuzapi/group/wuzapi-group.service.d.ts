import { WuzapiApiService } from '../services/wuzapi-api.service';
import { CreateGroupRequest, CreateGroupResponse, GroupAnnounceRequest, GroupEphemeralRequest, GroupInfo, GroupInviteInfoRequest, GroupInviteInfoResponse, GroupInviteLinkResponse, GroupJoinRequest, GroupLeaveRequest, GroupLockedRequest, GroupNameRequest, GroupPhotoRequest, GroupPhotoResponse, GroupTopicRequest, RemoveGroupPhotoRequest, UpdateGroupParticipantsRequest, WuzapiResponse } from '../types/wuzapi.types';
export declare class WuzapiGroupService {
    private readonly wuzapiApiService;
    private readonly logger;
    constructor(wuzapiApiService: WuzapiApiService);
    createGroup(userToken: string, groupData: CreateGroupRequest): Promise<WuzapiResponse<CreateGroupResponse>>;
    listGroups(userToken: string): Promise<WuzapiResponse<{
        Groups: GroupInfo[];
    }>>;
    getGroupInfo(userToken: string, groupJID: string): Promise<WuzapiResponse<GroupInfo>>;
    getGroupInviteLink(userToken: string, groupJID: string, reset?: boolean): Promise<WuzapiResponse<GroupInviteLinkResponse>>;
    setGroupLocked(userToken: string, lockedData: GroupLockedRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupEphemeral(userToken: string, ephemeralData: GroupEphemeralRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupPhoto(userToken: string, photoData: GroupPhotoRequest): Promise<WuzapiResponse<GroupPhotoResponse>>;
    removeGroupPhoto(userToken: string, removeData: RemoveGroupPhotoRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    leaveGroup(userToken: string, leaveData: GroupLeaveRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupName(userToken: string, nameData: GroupNameRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupTopic(userToken: string, topicData: GroupTopicRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupAnnounce(userToken: string, announceData: GroupAnnounceRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    joinGroup(userToken: string, joinData: GroupJoinRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    getGroupInviteInfo(userToken: string, inviteData: GroupInviteInfoRequest): Promise<WuzapiResponse<GroupInviteInfoResponse>>;
    updateGroupParticipants(userToken: string, updateData: UpdateGroupParticipantsRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
}
