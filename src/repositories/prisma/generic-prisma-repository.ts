import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ModelQuery } from 'src/types/infTypes';
import { PrismaService } from '../../prisma/prisma.service';
import { PrismaGenericRepository } from '../generic-repositorie-methods';

type DefaultInclude<T extends Prisma.ModelName> = ModelQuery<T> extends { include?: infer I } ? I : never;

@Injectable()
export class GenericPrismaRepository<
  T,
  Q extends Prisma.ModelName,
> extends PrismaGenericRepository<T, Q> {
  protected entityName: Prisma.ModelName;
  protected defaultInclude?: DefaultInclude<Q>;
  protected prisma: PrismaService;

  constructor(
    entityName: Prisma.ModelName,
    prisma: PrismaService,
    defaultInclude?: DefaultInclude<Q>,
  ) {
    super();
    this.entityName = entityName;
    this.prisma = prisma;
    this.defaultInclude = defaultInclude;
  }
}
