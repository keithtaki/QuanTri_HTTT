export interface paths {
    "/api/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["HealthController_health"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AuthController_login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AuthController_me"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AuthController_logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["UsersController_list"];
        put?: never;
        post: operations["UsersController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["UsersController_update"];
        trace?: never;
    };
    "/api/organization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["OrganizationController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organization/departments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["OrganizationController_createDepartment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organization/departments/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["OrganizationController_updateDepartment"];
        trace?: never;
    };
    "/api/organization/teams": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["OrganizationController_createTeam"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organization/teams/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["OrganizationController_updateTeam"];
        trace?: never;
    };
    "/api/catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/admin": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogController_adminList"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/services": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["CatalogController_createService"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/services/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["CatalogController_updateService"];
        trace?: never;
    };
    "/api/catalog/root-causes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["CatalogController_createCause"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/catalog/root-causes/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["CatalogController_updateCause"];
        trace?: never;
    };
    "/api/tickets/{id}/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["TicketsController_options"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets/{id}/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["TicketsController_act"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["TicketsController_list"];
        put?: never;
        post: operations["TicketsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["TicketsController_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets/{id}/conversation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["TicketConversationController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets/{id}/comments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["TicketConversationController_comment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets/{id}/attachments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["TicketConversationController_upload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets/{id}/attachments/{attachmentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["TicketConversationController_download"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sla/policies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SlaController_list"];
        put?: never;
        post: operations["SlaController_save"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tickets/{id}/feedback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["FeedbackController_list"];
        put?: never;
        post: operations["FeedbackController_save"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/reports/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["ReportsController_options"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["ReportsController_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/reports/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["ReportsController_export"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        LoginDto: {
            email: string;
            password: string;
        };
        UserDto: {
            id: string;
            name: string;
            email: string;
            roles: ("USER" | "TECHNICIAN" | "MANAGER" | "ADMIN")[];
        };
        SessionDto: {
            user: components["schemas"]["UserDto"];
            csrfToken: string;
        };
        MessageDto: {
            message: string;
        };
        AdminUserDto: {
            id: string;
            name: string;
            email: string;
            roles: ("USER" | "TECHNICIAN" | "MANAGER" | "ADMIN")[];
            active: boolean;
            departmentId: string | null;
            teamIds: string[];
        };
        CreateUserDto: {
            email: string;
            name: string;
            password: string;
            roles: ("USER" | "TECHNICIAN" | "MANAGER" | "ADMIN")[];
            active?: boolean;
            departmentId?: string | null;
            teamIds?: string[];
        };
        UpdateUserDto: {
            email?: string;
            name?: string;
            password?: string;
            roles?: ("USER" | "TECHNICIAN" | "MANAGER" | "ADMIN")[];
            active?: boolean;
            departmentId?: string | null;
            teamIds?: string[];
        };
        NamedDto: {
            id: string;
            name: string;
            active: boolean;
        };
        OrganizationDto: {
            departments: components["schemas"]["NamedDto"][];
            teams: components["schemas"]["NamedDto"][];
        };
        NamedInputDto: {
            name: string;
            active?: boolean;
        };
        ServiceDto: {
            id: string;
            name: string;
            active: boolean;
            description: string;
            teamId: string;
            teamName: string;
        };
        CatalogDto: {
            services: components["schemas"]["ServiceDto"][];
            rootCauses: components["schemas"]["NamedDto"][];
        };
        ServiceInputDto: {
            name: string;
            active?: boolean;
            description?: string;
            teamId: string;
        };
        OperatorOptionDto: {
            id: string;
            name: string;
        };
        WorkflowOptionsDto: {
            operators: components["schemas"]["OperatorOptionDto"][];
            teams: components["schemas"]["OperatorOptionDto"][];
        };
        WorkflowDto: {
            version: number;
            /** @enum {string} */
            action: "ACCEPT" | "CLOSE" | "REOPEN" | "APPLY_SLA" | "CLASSIFY" | "ASSIGN" | "START" | "WAIT" | "RESOLVE" | "CANCEL";
            teamId?: string;
            assigneeId?: string;
            serviceId?: string;
            /** @enum {string} */
            type?: "INCIDENT" | "SERVICE_REQUEST";
            impact?: number;
            urgency?: number;
            rootCauseId?: string;
            note?: string;
        };
        Object: Record<string, never>;
        SlaClockDto: {
            policy: string;
            calendar: string;
            warningPercent: number;
            responseStatus: string;
            resolutionStatus: string;
            responseElapsedMinutes: number;
            resolutionElapsedMinutes: number;
            responseRemainingMinutes: number;
            resolutionRemainingMinutes: number;
            responseDueAt: string;
            resolutionDueAt: string | null;
            responseBreachedAt: string | null;
            resolutionBreachedAt: string | null;
            paused: boolean;
        };
        TicketEventDto: {
            id: string;
            actorName: string;
            action: string;
            detail: string;
            createdAt: string;
        };
        TicketDto: {
            reopenCount: number;
            sla: components["schemas"]["SlaClockDto"];
            id: string;
            code: string;
            title: string;
            description: string;
            /** @enum {string} */
            type: "INCIDENT" | "SERVICE_REQUEST";
            /** @enum {string} */
            status: "NEW" | "ACCEPTED" | "ASSIGNED" | "IN_PROGRESS" | "WAITING_USER" | "RESOLVED" | "CLOSED" | "CANCELLED";
            /** @enum {string} */
            priority: "P1" | "P2" | "P3" | "P4";
            impact: number;
            urgency: number;
            serviceId: string;
            serviceName: string;
            teamId: string;
            teamName: string;
            requesterId: string;
            requesterName: string;
            assigneeId: string | null;
            assigneeName: string | null;
            version: number;
            createdAt: string;
            updatedAt: string;
            responseTargetMinutes: number;
            resolutionTargetMinutes: number;
            resolution: string | null;
            rootCauseName: string | null;
            canOperate: boolean;
            events: components["schemas"]["TicketEventDto"][];
        };
        TicketListDto: {
            items: components["schemas"]["TicketDto"][];
            total: number;
            page: number;
            pageSize: number;
        };
        CreateTicketDto: {
            requestId: string;
            title: string;
            description: string;
            serviceId: string;
            /** @enum {string} */
            type: "INCIDENT" | "SERVICE_REQUEST";
            impact: number;
            urgency: number;
        };
        CommentDto: {
            id: string;
            actorName: string;
            body: string;
            internal: boolean;
            createdAt: string;
        };
        AttachmentDto: {
            id: string;
            actorName: string;
            filename: string;
            size: number;
            internal: boolean;
            createdAt: string;
        };
        ConversationDto: {
            comments: components["schemas"]["CommentDto"][];
            attachments: components["schemas"]["AttachmentDto"][];
        };
        CommentInputDto: {
            version: number;
            /** @default false */
            internal: boolean;
            body: string;
        };
        SlaPolicyDto: {
            serviceId?: string;
            /** @enum {string} */
            priority: "P1" | "P2" | "P3" | "P4";
            responseMinutes: number;
            resolutionMinutes: number;
            warningPercent: number;
            reason: string;
            id: string;
            scopeKey: string;
            version: number;
            createdAt: string;
        };
        SlaPolicyInputDto: {
            serviceId?: string;
            /** @enum {string} */
            priority: "P1" | "P2" | "P3" | "P4";
            responseMinutes: number;
            resolutionMinutes: number;
            warningPercent: number;
            reason: string;
        };
        FeedbackDto: {
            id: string;
            rating: number;
            comment: string;
            cycle: number;
            revision: number;
            current: boolean;
            createdAt: string;
        };
        FeedbackInputDto: {
            version: number;
            rating: number;
            comment: string;
        };
        ReportOptionDto: {
            id: string;
            name: string;
        };
        ReportOptionsDto: {
            teams: components["schemas"]["ReportOptionDto"][];
            departments: components["schemas"]["ReportOptionDto"][];
            services: components["schemas"]["ReportOptionDto"][];
        };
        ReportGroupDto: {
            name: string;
            count: number;
        };
        ReportDto: {
            asOf: string;
            created: number;
            incidents: number;
            requests: number;
            completed: number;
            backlog: number;
            averageResponseMinutes: number | null;
            responded: number;
            unansweredCreated: number;
            averageResolutionMinutes: number | null;
            averageCalendarMinutes: number | null;
            slaMet: number;
            slaMetPercent: number | null;
            ratings: number;
            averageRating: number | null;
            csatPercent: number | null;
            ratingCoveragePercent: number | null;
            reopened: number;
            reopenEligible: number;
            reopenPercent: number | null;
            services: components["schemas"]["ReportGroupDto"][];
            teams: components["schemas"]["ReportGroupDto"][];
            departments: components["schemas"]["ReportGroupDto"][];
            priorities: components["schemas"]["ReportGroupDto"][];
            trend: components["schemas"]["ReportGroupDto"][];
            causes: components["schemas"]["ReportGroupDto"][];
            workload: components["schemas"]["ReportGroupDto"][];
            backlogAge: components["schemas"]["ReportGroupDto"][];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    HealthController_health: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthController_login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionDto"];
                };
            };
        };
    };
    AuthController_me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionDto"];
                };
            };
        };
    };
    AuthController_logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MessageDto"];
                };
            };
        };
    };
    UsersController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminUserDto"][];
                };
            };
        };
    };
    UsersController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUserDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminUserDto"];
                };
            };
        };
    };
    UsersController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUserDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminUserDto"];
                };
            };
        };
    };
    OrganizationController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizationDto"];
                };
            };
        };
    };
    OrganizationController_createDepartment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NamedInputDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NamedDto"];
                };
            };
        };
    };
    OrganizationController_updateDepartment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NamedInputDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NamedDto"];
                };
            };
        };
    };
    OrganizationController_createTeam: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NamedInputDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NamedDto"];
                };
            };
        };
    };
    OrganizationController_updateTeam: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NamedInputDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NamedDto"];
                };
            };
        };
    };
    CatalogController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CatalogDto"];
                };
            };
        };
    };
    CatalogController_adminList: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CatalogDto"];
                };
            };
        };
    };
    CatalogController_createService: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ServiceInputDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDto"];
                };
            };
        };
    };
    CatalogController_updateService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ServiceInputDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDto"];
                };
            };
        };
    };
    CatalogController_createCause: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NamedInputDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NamedDto"];
                };
            };
        };
    };
    CatalogController_updateCause: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NamedInputDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NamedDto"];
                };
            };
        };
    };
    TicketsController_options: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WorkflowOptionsDto"];
                };
            };
        };
    };
    TicketsController_act: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WorkflowDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TicketsController_list: {
        parameters: {
            query?: {
                sla?: "warning" | "overdue" | "paused";
                search?: string;
                status?: "NEW" | "ACCEPTED" | "ASSIGNED" | "IN_PROGRESS" | "WAITING_USER" | "RESOLVED" | "CLOSED" | "CANCELLED";
                priority?: "P1" | "P2" | "P3" | "P4";
                type?: "INCIDENT" | "SERVICE_REQUEST";
                serviceId?: string;
                assignment?: "all" | "me" | "unassigned";
                from?: string;
                to?: string;
                page?: number;
                pageSize?: components["schemas"]["Object"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TicketListDto"];
                };
            };
        };
    };
    TicketsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTicketDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TicketDto"];
                };
            };
        };
    };
    TicketsController_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TicketDto"];
                };
            };
        };
    };
    TicketConversationController_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConversationDto"];
                };
            };
        };
    };
    TicketConversationController_comment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CommentInputDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TicketConversationController_upload: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                    version: number;
                    internal?: boolean;
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TicketConversationController_download: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                attachmentId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SlaController_list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SlaPolicyDto"][];
                };
            };
        };
    };
    SlaController_save: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SlaPolicyInputDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    FeedbackController_list: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeedbackDto"][];
                };
            };
        };
    };
    FeedbackController_save: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FeedbackInputDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ReportsController_options: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReportOptionsDto"];
                };
            };
        };
    };
    ReportsController_summary: {
        parameters: {
            query: {
                from: string;
                to: string;
                serviceId?: string;
                teamId?: string;
                departmentId?: string;
                priority?: "P1" | "P2" | "P3" | "P4";
                type?: "INCIDENT" | "SERVICE_REQUEST";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReportDto"];
                };
            };
        };
    };
    ReportsController_export: {
        parameters: {
            query: {
                from: string;
                to: string;
                serviceId?: string;
                teamId?: string;
                departmentId?: string;
                priority?: "P1" | "P2" | "P3" | "P4";
                type?: "INCIDENT" | "SERVICE_REQUEST";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
