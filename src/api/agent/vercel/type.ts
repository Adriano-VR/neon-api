// ============================================================================
// BASE WEBHOOK EVENT INTERFACE
// ============================================================================

export interface BaseWebhookEvent {
    id: string
    type: string
    createdAt: number
    region?: string
}

// ============================================================================
// PAYLOAD INTERFACES
// ============================================================================

export interface User {
    id: string
    username?: string
    email?: string
    avatar?: string
    slug?: string
    uid?: string
}

export interface Team {
    id: string
    name?: string
    slug?: string
    avatar?: string
}

export interface Project {
    id: string
    name?: string
    framework?: string
}

export interface Deployment {
    id: string
    customEnvironmentId?: string | null
    meta?: Record<string, unknown>
    name?: string
    url?: string
    inspectorUrl?: string
    status?: string
    readyState?: string
    target?: string
    type?: string
    createdAt?: number
    ready?: number
    buildingAt?: number
    errorCode?: string
    errorMessage?: string
    errorStep?: string
    errorLink?: string
}

export interface Domain {
    name: string
    apexName?: string
    projectId?: string
    redirect?: string
    redirectStatusCode?: number
    gitBranch?: string
    customEnvironmentId?: string
    updatedAt?: number
    createdAt?: number
    verified?: boolean
    verification?: Array<{
        type: string
        domain: string
        value: string
        reason?: string
    }>
}

export interface Links {
    deployment?: string
    project?: string
}

export interface IntegrationConfiguration {
    id: string
    projectSelection?: string
    projects?: string[]
    scopes?: string[]
}

// ============================================================================
// SPECIFIC PAYLOAD TYPES
// ============================================================================

export interface DeploymentPayload {
    user: User
    team: Team
    project: Project
    alias: string[]
    deployment: Deployment
    links: Links
    name: string
    plan: string
    regions: string[]
    target: string
    type: string
    url: string
}

export interface DomainPayload {
    domain: Domain
}

export interface ProjectPayload {
    project: Project
}

export interface IntegrationConfigurationPayload {
    configuration: IntegrationConfiguration
    projects?: {
        added?: string[]
        removed?: string[]
    }
}

export interface MarketplacePayload {
    invoice?: {
        id: string
        amount: number
        currency: string
        status: string
    }
    member?: {
        id: string
        email: string
        role: string
    }
}

export interface BillingPayload {
    teamId: string
    budgetAmount?: number
    currentSpend?: number
    thresholdPercent?: number
}

// ============================================================================
// SPECIFIC WEBHOOK EVENT TYPES
// ============================================================================

// Deployment Events
export interface DeploymentCreatedEvent extends BaseWebhookEvent {
    type: 'deployment.created'
    payload: DeploymentPayload
}

export interface DeploymentReadyEvent extends BaseWebhookEvent {
    type: 'deployment.ready'
    payload: DeploymentPayload
}

export interface DeploymentSucceededEvent extends BaseWebhookEvent {
    type: 'deployment.succeeded'
    payload: DeploymentPayload
}

export interface DeploymentErrorEvent extends BaseWebhookEvent {
    type: 'deployment.error'
    payload: DeploymentPayload
}

export interface DeploymentCanceledEvent extends BaseWebhookEvent {
    type: 'deployment.canceled'
    payload: DeploymentPayload
}

export interface DeploymentPromotedEvent extends BaseWebhookEvent {
    type: 'deployment.promoted'
    payload: DeploymentPayload
}

export interface DeploymentCleanupEvent extends BaseWebhookEvent {
    type: 'deployment.cleanup'
    payload: DeploymentPayload
}

export interface DeploymentCheckRerequestedEvent extends BaseWebhookEvent {
    type: 'deployment.check-rerequested'
    payload: DeploymentPayload
}

// Domain Events
export interface DomainCreatedEvent extends BaseWebhookEvent {
    type: 'domain.created'
    payload: DomainPayload
}

export interface DomainAutoRenewChangedEvent extends BaseWebhookEvent {
    type: 'domain.auto-renew-changed'
    payload: DomainPayload
}

export interface DomainCertificateAddEvent extends BaseWebhookEvent {
    type: 'domain.certificate-add'
    payload: DomainPayload
}

export interface DomainCertificateAddFailedEvent extends BaseWebhookEvent {
    type: 'domain.certificate-add-failed'
    payload: DomainPayload
}

export interface DomainCertificateDeletedEvent extends BaseWebhookEvent {
    type: 'domain.certificate-deleted'
    payload: DomainPayload
}

export interface DomainCertificateRenewEvent extends BaseWebhookEvent {
    type: 'domain.certificate-renew'
    payload: DomainPayload
}

export interface DomainCertificateRenewFailedEvent extends BaseWebhookEvent {
    type: 'domain.certificate-renew-failed'
    payload: DomainPayload
}

export interface DomainDnsRecordsChangedEvent extends BaseWebhookEvent {
    type: 'domain.dns-records-changed'
    payload: DomainPayload
}

export interface DomainRenewalEvent extends BaseWebhookEvent {
    type: 'domain.renewal'
    payload: DomainPayload
}

export interface DomainRenewalFailedEvent extends BaseWebhookEvent {
    type: 'domain.renewal-failed'
    payload: DomainPayload
}

export interface DomainTransferInCompletedEvent extends BaseWebhookEvent {
    type: 'domain.transfer-in-completed'
    payload: DomainPayload
}

export interface DomainTransferInFailedEvent extends BaseWebhookEvent {
    type: 'domain.transfer-in-failed'
    payload: DomainPayload
}

export interface DomainTransferInStartedEvent extends BaseWebhookEvent {
    type: 'domain.transfer-in-started'
    payload: DomainPayload
}

// Project Events
export interface ProjectCreatedEvent extends BaseWebhookEvent {
    type: 'project.created'
    payload: ProjectPayload
}

export interface ProjectRemovedEvent extends BaseWebhookEvent {
    type: 'project.removed'
    payload: ProjectPayload
}

export interface ProjectDomainCreatedEvent extends BaseWebhookEvent {
    type: 'project.domain-created'
    payload: DomainPayload
}

export interface ProjectDomainDeletedEvent extends BaseWebhookEvent {
    type: 'project.domain-deleted'
    payload: DomainPayload
}

export interface ProjectDomainMovedEvent extends BaseWebhookEvent {
    type: 'project.domain-moved'
    payload: DomainPayload
}

export interface ProjectDomainUnverifiedEvent extends BaseWebhookEvent {
    type: 'project.domain-unverified'
    payload: DomainPayload
}

export interface ProjectDomainUpdatedEvent extends BaseWebhookEvent {
    type: 'project.domain-updated'
    payload: DomainPayload
}

export interface ProjectDomainVerifiedEvent extends BaseWebhookEvent {
    type: 'project.domain-verified'
    payload: DomainPayload
}

// Integration Events
export interface IntegrationConfigurationPermissionUpgradedEvent extends BaseWebhookEvent {
    type: 'integration-configuration.permission-upgraded'
    payload: IntegrationConfigurationPayload
}

export interface IntegrationConfigurationRemovedEvent extends BaseWebhookEvent {
    type: 'integration-configuration.removed'
    payload: IntegrationConfigurationPayload
}

export interface IntegrationConfigurationScopeChangeConfirmedEvent extends BaseWebhookEvent {
    type: 'integration-configuration.scope-change-confirmed'
    payload: IntegrationConfigurationPayload
}

export interface IntegrationResourceProjectConnectedEvent extends BaseWebhookEvent {
    type: 'integration-resource.project-connected'
    payload: {
        resourceId: string
        projectId: string
    }
}

export interface IntegrationResourceProjectDisconnectedEvent extends BaseWebhookEvent {
    type: 'integration-resource.project-disconnected'
    payload: {
        resourceId: string
        projectId: string
    }
}

// Marketplace Events
export interface MarketplaceInvoiceCreatedEvent extends BaseWebhookEvent {
    type: 'marketplace.invoice.created'
    payload: MarketplacePayload
}

export interface MarketplaceInvoiceNotPaidEvent extends BaseWebhookEvent {
    type: 'marketplace.invoice.notpaid'
    payload: MarketplacePayload
}

export interface MarketplaceInvoicePaidEvent extends BaseWebhookEvent {
    type: 'marketplace.invoice.paid'
    payload: MarketplacePayload
}

export interface MarketplaceInvoiceRefundedEvent extends BaseWebhookEvent {
    type: 'marketplace.invoice.refunded'
    payload: MarketplacePayload
}

export interface MarketplaceMemberChangedEvent extends BaseWebhookEvent {
    type: 'marketplace.member.changed'
    payload: MarketplacePayload
}

// Rolling Release Events
export interface ProjectRollingReleaseApprovedEvent extends BaseWebhookEvent {
    type: 'project.rolling-release.approved'
    payload: ProjectPayload
}

export interface ProjectRollingReleaseCompletedEvent extends BaseWebhookEvent {
    type: 'project.rolling-release.completed'
    payload: ProjectPayload
}

export interface ProjectRollingReleaseAbortedEvent extends BaseWebhookEvent {
    type: 'project.rolling-release.aborted'
    payload: ProjectPayload
}

export interface ProjectRollingReleaseStartedEvent extends BaseWebhookEvent {
    type: 'project.rolling-release.started'
    payload: ProjectPayload
}

// ============================================================================
// UNION TYPES
// ============================================================================

export type VercelWebhookEvent =
    // Deployment Events
    | DeploymentCreatedEvent
    | DeploymentReadyEvent
    | DeploymentSucceededEvent
    | DeploymentErrorEvent
    | DeploymentCanceledEvent
    | DeploymentPromotedEvent
    | DeploymentCleanupEvent
    | DeploymentCheckRerequestedEvent
    // Domain Events
    | DomainCreatedEvent
    | DomainAutoRenewChangedEvent
    | DomainCertificateAddEvent
    | DomainCertificateAddFailedEvent
    | DomainCertificateDeletedEvent
    | DomainCertificateRenewEvent
    | DomainCertificateRenewFailedEvent
    | DomainDnsRecordsChangedEvent
    | DomainRenewalEvent
    | DomainRenewalFailedEvent
    | DomainTransferInCompletedEvent
    | DomainTransferInFailedEvent
    | DomainTransferInStartedEvent
    // Project Events
    | ProjectCreatedEvent
    | ProjectRemovedEvent
    | ProjectDomainCreatedEvent
    | ProjectDomainDeletedEvent
    | ProjectDomainMovedEvent
    | ProjectDomainUnverifiedEvent
    | ProjectDomainUpdatedEvent
    | ProjectDomainVerifiedEvent
    // Integration Events
    | IntegrationConfigurationPermissionUpgradedEvent
    | IntegrationConfigurationRemovedEvent
    | IntegrationConfigurationScopeChangeConfirmedEvent
    | IntegrationResourceProjectConnectedEvent
    | IntegrationResourceProjectDisconnectedEvent
    // Marketplace Events
    | MarketplaceInvoiceCreatedEvent
    | MarketplaceInvoiceNotPaidEvent
    | MarketplaceInvoicePaidEvent
    | MarketplaceInvoiceRefundedEvent
    | MarketplaceMemberChangedEvent
    // Rolling Release Events
    | ProjectRollingReleaseApprovedEvent
    | ProjectRollingReleaseCompletedEvent
    | ProjectRollingReleaseAbortedEvent
    | ProjectRollingReleaseStartedEvent

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type DeploymentWebhookEvent =
    | DeploymentCreatedEvent
    | DeploymentReadyEvent
    | DeploymentSucceededEvent
    | DeploymentErrorEvent
    | DeploymentCanceledEvent
    | DeploymentPromotedEvent
    | DeploymentCleanupEvent
    | DeploymentCheckRerequestedEvent

export type DomainWebhookEvent =
    | DomainCreatedEvent
    | DomainAutoRenewChangedEvent
    | DomainCertificateAddEvent
    | DomainCertificateAddFailedEvent
    | DomainCertificateDeletedEvent
    | DomainCertificateRenewEvent
    | DomainCertificateRenewFailedEvent
    | DomainDnsRecordsChangedEvent
    | DomainRenewalEvent
    | DomainRenewalFailedEvent
    | DomainTransferInCompletedEvent
    | DomainTransferInFailedEvent
    | DomainTransferInStartedEvent

export type ProjectWebhookEvent =
    | ProjectCreatedEvent
    | ProjectRemovedEvent
    | ProjectDomainCreatedEvent
    | ProjectDomainDeletedEvent
    | ProjectDomainMovedEvent
    | ProjectDomainUnverifiedEvent
    | ProjectDomainUpdatedEvent
    | ProjectDomainVerifiedEvent

// ============================================================================
// LEGACY COMPATIBILITY
// ============================================================================

/**
 * @deprecated Use VercelWebhookEvent or DeploymentWebhookEvent instead
 * Mantido para compatibilidade com código existente
 */
export type DeploymentVercelEvent = DeploymentCreatedEvent
