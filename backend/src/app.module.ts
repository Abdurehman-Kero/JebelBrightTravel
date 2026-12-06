import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { MailModule, LogMailTransport, SmtpTransport } from '@nestjs/mail';
import { LocalDisk, S3Disk, StorageModule } from '@nestjs/storage';
import { resolve } from 'node:path';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CacheControlInterceptor } from './common/cache-control.interceptor.js';
import { validateEnv, type Env } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CustomersModule } from './modules/customers/customers.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { BookingsModule } from './modules/bookings/bookings.module.js';
import { DocumentsModule } from './modules/documents/documents.module.js';
import { ChatModule } from './modules/chat/chat.module.js';
import { InboxModule } from './modules/inbox/inbox.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { RequestsModule } from './modules/requests/requests.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { UmrahHajjModule } from './modules/umrah-hajj/umrah-hajj.module.js';
import { WebsiteModule } from './modules/website/website.module.js';
import { mailSender } from './modules/auth/mail-sender.js';
import { BrevoTransport } from './common/mail/brevo-transport.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnv }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => [
        {
          ttl: config.get('THROTTLE_TTL_MS', { infer: true }),
          limit: config.get('THROTTLE_LIMIT', { infer: true }),
        },
      ],
    }),
    // Emails to staff (invitations). With SMTP_URL they go out through that server; without it (development) nothing is sent
    // and StaffInvitations shows the link instead. Only the transport is chosen here; the sender is MAIL_FROM.
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const smtp = config.get('SMTP_URL', { infer: true });
        const brevo = config.get('BREVO_API_KEY', { infer: true });
        const from = config.get('MAIL_FROM', { infer: true });
        // Brevo's web API first (it works where SMTP ports are blocked), then SMTP, else nothing is sent (development).
        if (brevo) return { transport: new BrevoTransport(brevo), from };
        return { transport: smtp ? new SmtpTransport({ url: smtp, pool: true }) : new LogMailTransport(), ...mailSender(smtp, from) };
      },
    }),
    // Two disks. "photos": pictures staff upload to the website (public, reached through /api/public/media). "documents": customers' passports,
    // photos and receipts (private, reached only through the signed-in staff API). On the server's own folder (development, or a server with a
    // persistent volume) or in S3-compatible buckets, chosen by STORAGE_DRIVER.
    StorageModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        if (config.get('STORAGE_DRIVER', { infer: true }) === 's3') {
          const endpoint = config.get('S3_ENDPOINT', { infer: true });
          return {
            default: 'photos',
            disks: {
              photos: new S3Disk({ bucket: config.get('S3_BUCKET', { infer: true })!, region: config.get('S3_REGION', { infer: true })!, ...(endpoint ? { endpoint, forcePathStyle: true } : {}) }),
              documents: new S3Disk({ bucket: config.get('S3_PRIVATE_BUCKET', { infer: true })!, region: config.get('S3_REGION', { infer: true })!, ...(endpoint ? { endpoint, forcePathStyle: true } : {}) }),
            },
          };
        }
        const root = resolve(config.get('STORAGE_ROOT', { infer: true }) ?? './storage');
        return { default: 'photos', disks: { photos: new LocalDisk({ root: resolve(root, 'photos') }), documents: new LocalDisk({ root: resolve(root, 'documents') }) } };
      },
    }),
    DatabaseModule,
    AuthModule,
    WebsiteModule,
    // The back office: the areas of the Staff Portal that work on the booking tables.
    CustomersModule,
    UmrahHajjModule,
    PaymentsModule,
    ReportsModule,
    // The public "Ask for your price" form: requests that land in the Staff Portal's Inbox.
    RequestsModule,
    InboxModule,
    // Private one-to-one messages between the people who work in the portal.
    ChatModule,
    BookingsModule,
    DocumentsModule,
    HealthModule,
    // Feature modules (tours, destinations, enquiries, ...) are added here as they are planned.
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: CacheControlInterceptor },
  ],
})
export class AppModule {}
