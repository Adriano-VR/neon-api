import { z } from 'zod';
export declare const UpdateFlowSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    workflowId: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    definition: z.ZodOptional<z.ZodObject<{
        nodes: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodString;
            position: z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                y: number;
                x: number;
            }, {
                y: number;
                x: number;
            }>;
            data: z.ZodRecord<z.ZodString, z.ZodAny>;
            style: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            className: z.ZodOptional<z.ZodString>;
            targetPosition: z.ZodOptional<z.ZodEnum<["top", "right", "bottom", "left"]>>;
            sourcePosition: z.ZodOptional<z.ZodEnum<["top", "right", "bottom", "left"]>>;
            hidden: z.ZodOptional<z.ZodBoolean>;
            selected: z.ZodOptional<z.ZodBoolean>;
            dragging: z.ZodOptional<z.ZodBoolean>;
            draggable: z.ZodOptional<z.ZodBoolean>;
            selectable: z.ZodOptional<z.ZodBoolean>;
            deletable: z.ZodOptional<z.ZodBoolean>;
            focusable: z.ZodOptional<z.ZodBoolean>;
            connectable: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }, {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }>, "many">;
        edges: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            source: z.ZodString;
            target: z.ZodString;
            type: z.ZodOptional<z.ZodString>;
            label: z.ZodOptional<z.ZodString>;
            labelStyle: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            labelShowBg: z.ZodOptional<z.ZodBoolean>;
            labelBgStyle: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            labelBgPadding: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            labelBgBorderRadius: z.ZodOptional<z.ZodNumber>;
            style: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            animated: z.ZodOptional<z.ZodBoolean>;
            hidden: z.ZodOptional<z.ZodBoolean>;
            selected: z.ZodOptional<z.ZodBoolean>;
            updatable: z.ZodOptional<z.ZodBoolean>;
            deletable: z.ZodOptional<z.ZodBoolean>;
            focusable: z.ZodOptional<z.ZodBoolean>;
            data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            className: z.ZodOptional<z.ZodString>;
            interactionWidth: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }, {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }>, "many">;
        viewport: z.ZodOptional<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoom: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            y: number;
            zoom: number;
            x: number;
        }, {
            y: number;
            zoom: number;
            x: number;
        }>>;
        metadata: z.ZodOptional<z.ZodObject<{
            name: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            version: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodString>;
            createdAt: z.ZodOptional<z.ZodString>;
            updatedAt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        }, {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        }>>;
        settings: z.ZodOptional<z.ZodObject<{
            autoLayout: z.ZodOptional<z.ZodBoolean>;
            snapToGrid: z.ZodOptional<z.ZodBoolean>;
            gridSize: z.ZodOptional<z.ZodNumber>;
            minZoom: z.ZodOptional<z.ZodNumber>;
            maxZoom: z.ZodOptional<z.ZodNumber>;
            defaultZoom: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        }, {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        edges: {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }[];
        nodes: {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }[];
        metadata?: {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        } | undefined;
        settings?: {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        } | undefined;
        viewport?: {
            y: number;
            zoom: number;
            x: number;
        } | undefined;
    }, {
        edges: {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }[];
        nodes: {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }[];
        metadata?: {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        } | undefined;
        settings?: {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        } | undefined;
        viewport?: {
            y: number;
            zoom: number;
            x: number;
        } | undefined;
    }>>;
    storage: z.ZodOptional<z.ZodObject<{
        type: z.ZodEnum<["sqlite", "postgres", "mysql", "memory"]>;
        tableName: z.ZodOptional<z.ZodString>;
        dbFile: z.ZodOptional<z.ZodString>;
        connectionString: z.ZodOptional<z.ZodString>;
        mode: z.ZodDefault<z.ZodOptional<z.ZodEnum<["workflow_v2", "workflow_v1"]>>>;
    }, "strip", z.ZodTypeAny, {
        type: "memory" | "sqlite" | "postgres" | "mysql";
        mode: "workflow_v2" | "workflow_v1";
        tableName?: string | undefined;
        dbFile?: string | undefined;
        connectionString?: string | undefined;
    }, {
        type: "memory" | "sqlite" | "postgres" | "mysql";
        mode?: "workflow_v2" | "workflow_v1" | undefined;
        tableName?: string | undefined;
        dbFile?: string | undefined;
        connectionString?: string | undefined;
    }>>;
    session: z.ZodOptional<z.ZodObject<{
        sessionId: z.ZodOptional<z.ZodString>;
        sessionName: z.ZodOptional<z.ZodString>;
        userId: z.ZodOptional<z.ZodString>;
        workflowSessionId: z.ZodOptional<z.ZodString>;
        workflowSessionState: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        debugMode: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        stream: z.ZodOptional<z.ZodBoolean>;
        streamIntermediateSteps: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        storeEvents: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        eventsToSkip: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        debugMode: boolean;
        storeEvents: boolean;
        streamIntermediateSteps: boolean;
        sessionId?: string | undefined;
        eventsToSkip?: string[] | undefined;
        stream?: boolean | undefined;
        userId?: string | undefined;
        sessionName?: string | undefined;
        workflowSessionId?: string | undefined;
        workflowSessionState?: Record<string, any> | undefined;
    }, {
        sessionId?: string | undefined;
        debugMode?: boolean | undefined;
        eventsToSkip?: string[] | undefined;
        storeEvents?: boolean | undefined;
        stream?: boolean | undefined;
        streamIntermediateSteps?: boolean | undefined;
        userId?: string | undefined;
        sessionName?: string | undefined;
        workflowSessionId?: string | undefined;
        workflowSessionState?: Record<string, any> | undefined;
    }>>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "PENDING", "DRAFT"]>>;
    debugMode: z.ZodOptional<z.ZodBoolean>;
    stream: z.ZodOptional<z.ZodBoolean>;
    streamIntermediateSteps: z.ZodOptional<z.ZodBoolean>;
    storeEvents: z.ZodOptional<z.ZodBoolean>;
    eventsToSkip: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "passthrough", z.ZodTypeAny, z.objectOutputType<{
    name: z.ZodOptional<z.ZodString>;
    workflowId: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    definition: z.ZodOptional<z.ZodObject<{
        nodes: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodString;
            position: z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                y: number;
                x: number;
            }, {
                y: number;
                x: number;
            }>;
            data: z.ZodRecord<z.ZodString, z.ZodAny>;
            style: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            className: z.ZodOptional<z.ZodString>;
            targetPosition: z.ZodOptional<z.ZodEnum<["top", "right", "bottom", "left"]>>;
            sourcePosition: z.ZodOptional<z.ZodEnum<["top", "right", "bottom", "left"]>>;
            hidden: z.ZodOptional<z.ZodBoolean>;
            selected: z.ZodOptional<z.ZodBoolean>;
            dragging: z.ZodOptional<z.ZodBoolean>;
            draggable: z.ZodOptional<z.ZodBoolean>;
            selectable: z.ZodOptional<z.ZodBoolean>;
            deletable: z.ZodOptional<z.ZodBoolean>;
            focusable: z.ZodOptional<z.ZodBoolean>;
            connectable: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }, {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }>, "many">;
        edges: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            source: z.ZodString;
            target: z.ZodString;
            type: z.ZodOptional<z.ZodString>;
            label: z.ZodOptional<z.ZodString>;
            labelStyle: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            labelShowBg: z.ZodOptional<z.ZodBoolean>;
            labelBgStyle: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            labelBgPadding: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            labelBgBorderRadius: z.ZodOptional<z.ZodNumber>;
            style: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            animated: z.ZodOptional<z.ZodBoolean>;
            hidden: z.ZodOptional<z.ZodBoolean>;
            selected: z.ZodOptional<z.ZodBoolean>;
            updatable: z.ZodOptional<z.ZodBoolean>;
            deletable: z.ZodOptional<z.ZodBoolean>;
            focusable: z.ZodOptional<z.ZodBoolean>;
            data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            className: z.ZodOptional<z.ZodString>;
            interactionWidth: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }, {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }>, "many">;
        viewport: z.ZodOptional<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoom: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            y: number;
            zoom: number;
            x: number;
        }, {
            y: number;
            zoom: number;
            x: number;
        }>>;
        metadata: z.ZodOptional<z.ZodObject<{
            name: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            version: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodString>;
            createdAt: z.ZodOptional<z.ZodString>;
            updatedAt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        }, {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        }>>;
        settings: z.ZodOptional<z.ZodObject<{
            autoLayout: z.ZodOptional<z.ZodBoolean>;
            snapToGrid: z.ZodOptional<z.ZodBoolean>;
            gridSize: z.ZodOptional<z.ZodNumber>;
            minZoom: z.ZodOptional<z.ZodNumber>;
            maxZoom: z.ZodOptional<z.ZodNumber>;
            defaultZoom: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        }, {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        edges: {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }[];
        nodes: {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }[];
        metadata?: {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        } | undefined;
        settings?: {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        } | undefined;
        viewport?: {
            y: number;
            zoom: number;
            x: number;
        } | undefined;
    }, {
        edges: {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }[];
        nodes: {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }[];
        metadata?: {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        } | undefined;
        settings?: {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        } | undefined;
        viewport?: {
            y: number;
            zoom: number;
            x: number;
        } | undefined;
    }>>;
    storage: z.ZodOptional<z.ZodObject<{
        type: z.ZodEnum<["sqlite", "postgres", "mysql", "memory"]>;
        tableName: z.ZodOptional<z.ZodString>;
        dbFile: z.ZodOptional<z.ZodString>;
        connectionString: z.ZodOptional<z.ZodString>;
        mode: z.ZodDefault<z.ZodOptional<z.ZodEnum<["workflow_v2", "workflow_v1"]>>>;
    }, "strip", z.ZodTypeAny, {
        type: "memory" | "sqlite" | "postgres" | "mysql";
        mode: "workflow_v2" | "workflow_v1";
        tableName?: string | undefined;
        dbFile?: string | undefined;
        connectionString?: string | undefined;
    }, {
        type: "memory" | "sqlite" | "postgres" | "mysql";
        mode?: "workflow_v2" | "workflow_v1" | undefined;
        tableName?: string | undefined;
        dbFile?: string | undefined;
        connectionString?: string | undefined;
    }>>;
    session: z.ZodOptional<z.ZodObject<{
        sessionId: z.ZodOptional<z.ZodString>;
        sessionName: z.ZodOptional<z.ZodString>;
        userId: z.ZodOptional<z.ZodString>;
        workflowSessionId: z.ZodOptional<z.ZodString>;
        workflowSessionState: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        debugMode: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        stream: z.ZodOptional<z.ZodBoolean>;
        streamIntermediateSteps: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        storeEvents: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        eventsToSkip: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        debugMode: boolean;
        storeEvents: boolean;
        streamIntermediateSteps: boolean;
        sessionId?: string | undefined;
        eventsToSkip?: string[] | undefined;
        stream?: boolean | undefined;
        userId?: string | undefined;
        sessionName?: string | undefined;
        workflowSessionId?: string | undefined;
        workflowSessionState?: Record<string, any> | undefined;
    }, {
        sessionId?: string | undefined;
        debugMode?: boolean | undefined;
        eventsToSkip?: string[] | undefined;
        storeEvents?: boolean | undefined;
        stream?: boolean | undefined;
        streamIntermediateSteps?: boolean | undefined;
        userId?: string | undefined;
        sessionName?: string | undefined;
        workflowSessionId?: string | undefined;
        workflowSessionState?: Record<string, any> | undefined;
    }>>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "PENDING", "DRAFT"]>>;
    debugMode: z.ZodOptional<z.ZodBoolean>;
    stream: z.ZodOptional<z.ZodBoolean>;
    streamIntermediateSteps: z.ZodOptional<z.ZodBoolean>;
    storeEvents: z.ZodOptional<z.ZodBoolean>;
    eventsToSkip: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, z.ZodTypeAny, "passthrough">, z.objectInputType<{
    name: z.ZodOptional<z.ZodString>;
    workflowId: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    definition: z.ZodOptional<z.ZodObject<{
        nodes: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodString;
            position: z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                y: number;
                x: number;
            }, {
                y: number;
                x: number;
            }>;
            data: z.ZodRecord<z.ZodString, z.ZodAny>;
            style: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            className: z.ZodOptional<z.ZodString>;
            targetPosition: z.ZodOptional<z.ZodEnum<["top", "right", "bottom", "left"]>>;
            sourcePosition: z.ZodOptional<z.ZodEnum<["top", "right", "bottom", "left"]>>;
            hidden: z.ZodOptional<z.ZodBoolean>;
            selected: z.ZodOptional<z.ZodBoolean>;
            dragging: z.ZodOptional<z.ZodBoolean>;
            draggable: z.ZodOptional<z.ZodBoolean>;
            selectable: z.ZodOptional<z.ZodBoolean>;
            deletable: z.ZodOptional<z.ZodBoolean>;
            focusable: z.ZodOptional<z.ZodBoolean>;
            connectable: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }, {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }>, "many">;
        edges: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            source: z.ZodString;
            target: z.ZodString;
            type: z.ZodOptional<z.ZodString>;
            label: z.ZodOptional<z.ZodString>;
            labelStyle: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            labelShowBg: z.ZodOptional<z.ZodBoolean>;
            labelBgStyle: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            labelBgPadding: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            labelBgBorderRadius: z.ZodOptional<z.ZodNumber>;
            style: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            animated: z.ZodOptional<z.ZodBoolean>;
            hidden: z.ZodOptional<z.ZodBoolean>;
            selected: z.ZodOptional<z.ZodBoolean>;
            updatable: z.ZodOptional<z.ZodBoolean>;
            deletable: z.ZodOptional<z.ZodBoolean>;
            focusable: z.ZodOptional<z.ZodBoolean>;
            data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
            className: z.ZodOptional<z.ZodString>;
            interactionWidth: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }, {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }>, "many">;
        viewport: z.ZodOptional<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoom: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            y: number;
            zoom: number;
            x: number;
        }, {
            y: number;
            zoom: number;
            x: number;
        }>>;
        metadata: z.ZodOptional<z.ZodObject<{
            name: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            version: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodString>;
            createdAt: z.ZodOptional<z.ZodString>;
            updatedAt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        }, {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        }>>;
        settings: z.ZodOptional<z.ZodObject<{
            autoLayout: z.ZodOptional<z.ZodBoolean>;
            snapToGrid: z.ZodOptional<z.ZodBoolean>;
            gridSize: z.ZodOptional<z.ZodNumber>;
            minZoom: z.ZodOptional<z.ZodNumber>;
            maxZoom: z.ZodOptional<z.ZodNumber>;
            defaultZoom: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        }, {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        edges: {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }[];
        nodes: {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }[];
        metadata?: {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        } | undefined;
        settings?: {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        } | undefined;
        viewport?: {
            y: number;
            zoom: number;
            x: number;
        } | undefined;
    }, {
        edges: {
            id: string;
            source: string;
            target: string;
            type?: string | undefined;
            data?: Record<string, any> | undefined;
            style?: Record<string, any> | undefined;
            label?: string | undefined;
            className?: string | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            labelStyle?: Record<string, any> | undefined;
            labelShowBg?: boolean | undefined;
            labelBgStyle?: Record<string, any> | undefined;
            labelBgPadding?: number[] | undefined;
            labelBgBorderRadius?: number | undefined;
            animated?: boolean | undefined;
            updatable?: boolean | undefined;
            interactionWidth?: number | undefined;
        }[];
        nodes: {
            id: string;
            type: string;
            data: Record<string, any>;
            position: {
                y: number;
                x: number;
            };
            style?: Record<string, any> | undefined;
            className?: string | undefined;
            targetPosition?: "top" | "right" | "bottom" | "left" | undefined;
            sourcePosition?: "top" | "right" | "bottom" | "left" | undefined;
            hidden?: boolean | undefined;
            selected?: boolean | undefined;
            dragging?: boolean | undefined;
            draggable?: boolean | undefined;
            selectable?: boolean | undefined;
            deletable?: boolean | undefined;
            focusable?: boolean | undefined;
            connectable?: boolean | undefined;
        }[];
        metadata?: {
            name?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            description?: string | undefined;
            version?: string | undefined;
            author?: string | undefined;
        } | undefined;
        settings?: {
            autoLayout?: boolean | undefined;
            snapToGrid?: boolean | undefined;
            gridSize?: number | undefined;
            minZoom?: number | undefined;
            maxZoom?: number | undefined;
            defaultZoom?: number | undefined;
        } | undefined;
        viewport?: {
            y: number;
            zoom: number;
            x: number;
        } | undefined;
    }>>;
    storage: z.ZodOptional<z.ZodObject<{
        type: z.ZodEnum<["sqlite", "postgres", "mysql", "memory"]>;
        tableName: z.ZodOptional<z.ZodString>;
        dbFile: z.ZodOptional<z.ZodString>;
        connectionString: z.ZodOptional<z.ZodString>;
        mode: z.ZodDefault<z.ZodOptional<z.ZodEnum<["workflow_v2", "workflow_v1"]>>>;
    }, "strip", z.ZodTypeAny, {
        type: "memory" | "sqlite" | "postgres" | "mysql";
        mode: "workflow_v2" | "workflow_v1";
        tableName?: string | undefined;
        dbFile?: string | undefined;
        connectionString?: string | undefined;
    }, {
        type: "memory" | "sqlite" | "postgres" | "mysql";
        mode?: "workflow_v2" | "workflow_v1" | undefined;
        tableName?: string | undefined;
        dbFile?: string | undefined;
        connectionString?: string | undefined;
    }>>;
    session: z.ZodOptional<z.ZodObject<{
        sessionId: z.ZodOptional<z.ZodString>;
        sessionName: z.ZodOptional<z.ZodString>;
        userId: z.ZodOptional<z.ZodString>;
        workflowSessionId: z.ZodOptional<z.ZodString>;
        workflowSessionState: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        debugMode: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        stream: z.ZodOptional<z.ZodBoolean>;
        streamIntermediateSteps: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        storeEvents: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        eventsToSkip: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        debugMode: boolean;
        storeEvents: boolean;
        streamIntermediateSteps: boolean;
        sessionId?: string | undefined;
        eventsToSkip?: string[] | undefined;
        stream?: boolean | undefined;
        userId?: string | undefined;
        sessionName?: string | undefined;
        workflowSessionId?: string | undefined;
        workflowSessionState?: Record<string, any> | undefined;
    }, {
        sessionId?: string | undefined;
        debugMode?: boolean | undefined;
        eventsToSkip?: string[] | undefined;
        storeEvents?: boolean | undefined;
        stream?: boolean | undefined;
        streamIntermediateSteps?: boolean | undefined;
        userId?: string | undefined;
        sessionName?: string | undefined;
        workflowSessionId?: string | undefined;
        workflowSessionState?: Record<string, any> | undefined;
    }>>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "PENDING", "DRAFT"]>>;
    debugMode: z.ZodOptional<z.ZodBoolean>;
    stream: z.ZodOptional<z.ZodBoolean>;
    streamIntermediateSteps: z.ZodOptional<z.ZodBoolean>;
    storeEvents: z.ZodOptional<z.ZodBoolean>;
    eventsToSkip: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, z.ZodTypeAny, "passthrough">>;
export type UpdateFlowType = z.infer<typeof UpdateFlowSchema>;
