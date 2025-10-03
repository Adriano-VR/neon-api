import { CreateGroupRequest, CreateGroupResponse, GroupAnnounceRequest, GroupEphemeralRequest, GroupInfo, GroupInviteInfoRequest, GroupInviteInfoResponse, GroupInviteLinkResponse, GroupJoinRequest, GroupLeaveRequest, GroupLockedRequest, GroupNameRequest, GroupPhotoRequest, GroupPhotoResponse, GroupTopicRequest, RemoveGroupPhotoRequest, UpdateGroupParticipantsRequest, WuzapiResponse } from '../types/wuzapi.types';
import { WuzapiGroupService } from './wuzapi-group.service';
export declare class WuzapiGroupController {
    private readonly wuzapiGroupService;
    constructor(wuzapiGroupService: WuzapiGroupService);
    createGroup(userToken: string, groupDto: CreateGroupRequest): Promise<WuzapiResponse<CreateGroupResponse>>;
    listGroups(userToken: string): Promise<WuzapiResponse<{
        Groups: GroupInfo[];
    }>>;
    getGroupInfo(userToken: string, groupJID: string): Promise<WuzapiResponse<GroupInfo>>;
    getGroupInviteLink(userToken: string, groupJID: string, reset?: boolean): Promise<WuzapiResponse<GroupInviteLinkResponse>>;
    setGroupLocked(userToken: string, lockedDto: GroupLockedRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupEphemeral(userToken: string, ephemeralDto: GroupEphemeralRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupPhoto(userToken: string, photoDto: GroupPhotoRequest): Promise<WuzapiResponse<GroupPhotoResponse>>;
    removeGroupPhoto(userToken: string, removeDto: RemoveGroupPhotoRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    leaveGroup(userToken: string, leaveDto: GroupLeaveRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupName(userToken: string, nameDto: GroupNameRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupTopic(userToken: string, topicDto: GroupTopicRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    setGroupAnnounce(userToken: string, announceDto: GroupAnnounceRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    joinGroup(userToken: string, joinDto: GroupJoinRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    getGroupInviteInfo(userToken: string, inviteDto: GroupInviteInfoRequest): Promise<WuzapiResponse<GroupInviteInfoResponse>>;
    updateGroupParticipants(userToken: string, updateDto: UpdateGroupParticipantsRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
}
