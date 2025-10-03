import { Prisma } from '@prisma/client';

// Tipo genérico baseado no nome do modelo
export type ModelQuery<T extends Prisma.ModelName> = T extends 'Agent'
  ? Prisma.AgentFindManyArgs & { getCount?: boolean }
  : T extends 'Workspace'
  ? Prisma.WorkspaceFindManyArgs & { getCount?: boolean }
  : T extends 'Profile'
  ? Prisma.ProfileFindManyArgs & { getCount?: boolean }
  : T extends 'Flow'
  ? Prisma.FlowFindManyArgs & { getCount?: boolean }
  : T extends 'Project'
  ? Prisma.ProjectFindManyArgs & { getCount?: boolean }
  : T extends 'ProjectStage'
  ? Prisma.ProjectStageFindManyArgs & { getCount?: boolean }
  : T extends 'Tag'
  ? Prisma.TagFindManyArgs & { getCount?: boolean }
  : T extends 'Contact'
  ? Prisma.ContactFindManyArgs & { getCount?: boolean }
  : T extends 'RawContact'
  ? Prisma.RawContactFindManyArgs & { getCount?: boolean }
  : T extends 'Thread'
  ? Prisma.ThreadFindManyArgs & { getCount?: boolean }
  : T extends 'Dialog'
  ? Prisma.DialogFindManyArgs & { getCount?: boolean }
  : T extends 'Credential'
  ? Prisma.CredentialFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'VectorStorage'
  ? Prisma.StorageFindManyArgs & { getCount?: boolean }
  : T extends 'VectorFile'
  ? Prisma.VectorFileFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'File'
  ? Prisma.FileFindManyArgs & { getCount?: boolean }
  : T extends 'FileChunk'
  ? Prisma.FileChunkFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'Tool'
  ? Prisma.ToolFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'Notification'
  ? Prisma.NotificationFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'Model'
  ? Prisma.ModelFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'Provider'
  ? Prisma.ProviderFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'RawContact'
  ? Prisma.RawContactFindManyArgs & {
    getCount?: boolean;
  }
  : T extends 'Event'
  ? Prisma.EventFindManyArgs & {
    getCount?: boolean;
  }
  : Prisma.AgentFindManyArgs & { getCount?: boolean };

// Alias para ProviderQuery
export type ProviderQuery<T extends Prisma.ModelName = 'Provider'> =
  ModelQuery<T>;
