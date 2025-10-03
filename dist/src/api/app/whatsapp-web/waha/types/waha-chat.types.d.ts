export type ChatType = 'individual' | 'group' | 'broadcast';
export type ChatStatus = 'ACTIVE' | 'archived' | 'muted' | 'pinned';
export interface ChatParticipant {
    id: string;
    name?: string;
    pushName?: string;
    isAdmin?: boolean;
    isSuperAdmin?: boolean;
    joinedAt?: string;
}
export interface ChatInfo {
    id: string;
    name?: string;
    type: ChatType;
    status: ChatStatus;
    participants?: ChatParticipant[];
    unreadCount: number;
    lastMessage?: {
        id: string;
        text?: string;
        timestamp: string;
        fromMe: boolean;
    };
    createdAt: string;
    updatedAt: string;
}
export interface CreateChatRequest {
    sessionId: string;
    chat: {
        type: ChatType;
        participants: string[];
        name?: string;
    };
}
export interface UpdateChatRequest {
    sessionId: string;
    chatId: string;
    updates: {
        name?: string;
        status?: ChatStatus;
    };
}
export interface AddParticipantRequest {
    sessionId: string;
    chatId: string;
    participants: string[];
}
export interface RemoveParticipantRequest {
    sessionId: string;
    chatId: string;
    participants: string[];
}
export interface PromoteParticipantRequest {
    sessionId: string;
    chatId: string;
    participantId: string;
    isAdmin: boolean;
}
export interface ChatInviteInfo {
    inviteCode: string;
    inviteUrl: string;
    expiresAt?: string;
}
export interface CreateInviteRequest {
    sessionId: string;
    chatId: string;
    options?: {
        expiresIn?: number;
        maxUses?: number;
    };
}
export interface JoinChatRequest {
    sessionId: string;
    inviteCode: string;
}
export interface LeaveChatRequest {
    sessionId: string;
    chatId: string;
}
export interface ChatSettings {
    sessionId: string;
    chatId: string;
    settings: {
        muted?: boolean;
        pinned?: boolean;
        archived?: boolean;
        readReceipts?: boolean;
    };
}
export interface ChatSearchRequest {
    sessionId: string;
    query: string;
    options?: {
        limit?: number;
        offset?: number;
        type?: ChatType;
    };
}
export interface ChatSearchResult {
    chats: ChatInfo[];
    total: number;
    hasMore: boolean;
}
export interface ChatStatistics {
    sessionId: string;
    chatId: string;
    stats: {
        totalMessages: number;
        totalParticipants: number;
        messagesToday: number;
        messagesThisWeek: number;
        messagesThisMonth: number;
        lastActivity: string;
    };
}
export interface ChatBackupRequest {
    sessionId: string;
    chatId: string;
    options?: {
        includeMedia?: boolean;
        includeDeleted?: boolean;
        format?: 'json' | 'csv';
    };
}
export interface ChatBackupResult {
    backupId: string;
    downloadUrl: string;
    size: number;
    messageCount: number;
    createdAt: string;
    expiresAt: string;
}
export interface ChatExportRequest {
    sessionId: string;
    chatId: string;
    options?: {
        startDate?: string;
        endDate?: string;
        includeMedia?: boolean;
        format?: 'json' | 'csv' | 'txt';
    };
}
export interface ChatExportResult {
    exportId: string;
    downloadUrl: string;
    size: number;
    messageCount: number;
    createdAt: string;
    expiresAt: string;
}
export interface ChatReaction {
    messageId: string;
    reaction: string;
    count: number;
    users: string[];
}
export interface AddReactionRequest {
    sessionId: string;
    messageId: string;
    reaction: string;
}
export interface RemoveReactionRequest {
    sessionId: string;
    messageId: string;
    reaction: string;
}
export interface ChatPoll {
    id: string;
    question: string;
    options: string[];
    votes: Record<string, number>;
    totalVotes: number;
    isMultipleChoice: boolean;
    expiresAt?: string;
    createdAt: string;
}
export interface CreatePollRequest {
    sessionId: string;
    chatId: string;
    poll: {
        question: string;
        options: string[];
        isMultipleChoice?: boolean;
        expiresIn?: number;
    };
}
export interface VotePollRequest {
    sessionId: string;
    pollId: string;
    optionIndex: number;
}
export interface ChatEvent {
    type: 'message' | 'reaction' | 'poll' | 'participant_added' | 'participant_removed' | 'admin_changed';
    timestamp: string;
    data: any;
}
export interface ChatWebhookConfig {
    sessionId: string;
    chatId: string;
    webhook: {
        url: string;
        events: string[];
        headers?: Record<string, string>;
    };
}
export interface ChatPresence {
    chatId: string;
    participants: {
        id: string;
        presence: 'available' | 'unavailable' | 'composing' | 'recording' | 'paused';
        lastSeen?: string;
    }[];
}
