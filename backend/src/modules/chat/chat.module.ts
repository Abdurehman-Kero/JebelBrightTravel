import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller.js';
import { ChatActionsService } from './chat-actions.service.js';
import { ChatService } from './chat.service.js';

/** The Staff Portal's Chat: private messages between the people who work in the portal. */
@Module({ controllers: [ChatController], providers: [ChatService, ChatActionsService] })
export class ChatModule {}
