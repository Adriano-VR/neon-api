import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { QueryParserService } from '../../query-parser/query-parser.service';
import { AgentVoltService } from '../../services/agent-volt.service';
import { GoogleCloudSchedulerService } from '../../services/google-cloud-scheduler.service';
import { ChatModule } from '../chat/chat.module';
import { TaskWorkerService } from './task-worker.service';
import { TaskController } from './task.controller';
import { GCloudTaskController } from './gcloud-task.controller';
import { GCloudTaskService } from './gcloud-task.service';
import { TaskService } from './task.service';

@Module({
  imports: [PrismaModule, ChatModule],
  controllers: [GCloudTaskController, TaskController],
  providers: [
    TaskService, 
    TaskWorkerService, 
    GCloudTaskService,
    QueryParserService, 
    AgentVoltService,
    GoogleCloudSchedulerService,
  ],
  exports: [TaskService, TaskWorkerService, GoogleCloudSchedulerService],
})
export class TaskModule { }
