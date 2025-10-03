/**
 * Tipos e interfaces para WebSocket
 */

export interface WebSocketMessage {
    event: string;
    data: any;
    timestamp: string;
    clientId?: string;
}

export interface ChatMessage {
    id?: string;
    content: string;
    senderId: string;
    senderName?: string;
    threadId?: string;
    room: string;
    type: 'text' | 'image' | 'file' | 'audio' | 'video';
    metadata?: Record<string, any>;
}

export interface NotificationData {
    type: 'info' | 'success' | 'warning' | 'error';
    title: string;
    message: string;
    actionUrl?: string;
    userId?: string;
    workspaceId?: string;
}

export interface TypingStatus {
    room: string;
    userId: string;
    userName?: string;
    isTyping: boolean;
}

export interface RoomData {
    room: string;
    clientId: string;
    userId?: string;
    userName?: string;
}

export interface AgentStatusUpdate {
    agentId: string;
    status: 'online' | 'offline' | 'busy' | 'processing';
    data?: Record<string, any>;
}

export interface TaskUpdate {
    taskId: string;
    status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
    progress?: number;
    data?: Record<string, any>;
}

export interface ThreadUpdate {
    threadId: string;
    type: 'message' | 'status' | 'member_added' | 'member_removed' | 'settings_changed';
    data: Record<string, any>;
}

export interface ConnectionStats {
    connectedClients: number;
    rooms: number;
    timestamp: string;
}

export interface CustomEventPayload {
    target: 'all' | 'client' | 'room';
    targetId?: string;
    event: string;
    data: any;
}

export interface WebSocketResponse<T = any> {
    event: string;
    data: T;
    timestamp: string;
    status?: 'success' | 'error' | 'info';
}

export interface BulkDataItem {
    id: string | number;
    message: string;
    data?: Record<string, any>;
}

export interface ErrorResponse {
    status: 'error';
    message: string;
    code?: string;
    timestamp: string;
}