import { Body, Controller, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { z } from 'zod';
import { AdminOnly, StaffAccessGuard } from './staff-access.guard.js';
import { staffCreateSchema, staffUpdateSchema } from './staff-admin.js';
import { StaffInvitations } from './staff-invitations.service.js';
import type { StaffPrincipal } from './staff-principal.js';

const idSchema = z.uuid();

/**
 * Adding people and choosing what each of them can open. Admins only (`@AdminOnly()`): a staff member who calls these gets
 * 403 `admin_only`. The same rules serve the `npm run staff` command (`StaffAdmin`).
 */
@Controller('staff/admin')
@UseGuards(StaffAccessGuard)
@AdminOnly()
export class StaffAdminController {
  constructor(private readonly invitations: StaffInvitations) {}

  /** Everyone, oldest first, with what they may open and whether they have chosen a password yet. */
  @Get('staff')
  list() {
    return this.invitations.list();
  }

  /**
   * Adds a person (name, email, `staff` or `admin`, the areas switched on for them, the language of their email) and sends
   * them a link to choose their own password. The answer has the link too, for sending by hand.
   */
  @Post('staff')
  @HttpCode(201)
  add(@CurrentUser() actor: StaffPrincipal, @Body({ schema: staffCreateSchema }) body: z.input<typeof staffCreateSchema>) {
    return this.invitations.add(actor, body);
  }

  /** Changes a person's name, language, role, areas or active flag. Rights apply at once. */
  @Patch('staff/:id')
  update(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: staffUpdateSchema }) body: z.input<typeof staffUpdateSchema>) {
    return this.invitations.update(actor, id, body);
  }

  /** A new link (the old ones stop working): for a lost message, an expired link, or a forgotten password. */
  @Post('staff/:id/invite')
  @HttpCode(200)
  resend(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    return this.invitations.resend(actor, id);
  }
}
