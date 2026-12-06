import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { z } from 'zod';
import { RequiresArea, StaffAccessGuard } from '../auth/staff-access.guard.js';
import type { StaffPrincipal } from '../auth/staff-principal.js';
import { DeparturesContentService } from './departures-content.service.js';
import { PackagesContentService } from './packages-content.service.js';
import { ToursContentService } from './tours-content.service.js';
import {
  departureCreateSchema,
  departureUpdateSchema,
  idSchema,
  levelCreateSchema,
  levelUpdateSchema,
  reorderSchema,
  tourCreateSchema,
  tourPlacesSchema,
  tourUpdateSchema,
} from './website.schemas.js';

type Body<T extends z.ZodType> = z.output<T>;

/**
 * The website's Umrah levels, Umrah departures and tours: the same Website area as `WebsiteAdminController` (the CEO, and staff the CEO
 * gave it to; staff have it by default). Nothing here is public: the website reads the shown part through `/api/public/...`. No price
 * is kept or returned here: prices are internal and live in the price list.
 */
@Controller('staff/admin/website')
@UseGuards(StaffAccessGuard)
@RequiresArea('website')
export class CatalogAdminController {
  constructor(
    private readonly packages: PackagesContentService,
    private readonly tours: ToursContentService,
    private readonly departures: DeparturesContentService,
  ) {}

  // ── Umrah levels ──────────────────────────────────────────────────────────────────────────────────────────────────
  @Get('levels')
  listLevels() {
    return this.packages.listLevels();
  }

  @Post('levels')
  @HttpCode(201)
  createLevel(@CurrentUser() actor: StaffPrincipal, @Body({ schema: levelCreateSchema }) body: Body<typeof levelCreateSchema>) {
    return this.packages.createLevel(actor, body);
  }

  @Post('levels/reorder')
  @HttpCode(204)
  async reorderLevels(@CurrentUser() actor: StaffPrincipal, @Body({ schema: reorderSchema }) body: Body<typeof reorderSchema>) {
    await this.packages.reorderLevels(actor, body.ids);
  }

  @Patch('levels/:id')
  updateLevel(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: levelUpdateSchema }) body: Body<typeof levelUpdateSchema>) {
    return this.packages.updateLevel(actor, id, body);
  }

  @Delete('levels/:id')
  @HttpCode(204)
  async removeLevel(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.packages.removeLevel(actor, id);
  }

  // ── Umrah departures ──────────────────────────────────────────────────────────────────────────────────────────────
  @Get('departures')
  listDepartures() {
    return this.departures.list();
  }

  @Post('departures')
  @HttpCode(201)
  createDeparture(@CurrentUser() actor: StaffPrincipal, @Body({ schema: departureCreateSchema }) body: Body<typeof departureCreateSchema>) {
    return this.departures.create(actor, body);
  }

  @Patch('departures/:id')
  updateDeparture(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: departureUpdateSchema }) body: Body<typeof departureUpdateSchema>) {
    return this.departures.update(actor, id, body);
  }

  @Delete('departures/:id')
  @HttpCode(204)
  async removeDeparture(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.departures.remove(actor, id);
  }

  // ── Tours ─────────────────────────────────────────────────────────────────────────────────────────────────────────
  @Get('tours')
  listTours() {
    return this.tours.list();
  }

  @Post('tours')
  @HttpCode(201)
  createTour(@CurrentUser() actor: StaffPrincipal, @Body({ schema: tourCreateSchema }) body: Body<typeof tourCreateSchema>) {
    return this.tours.create(actor, body);
  }

  @Post('tours/reorder')
  @HttpCode(204)
  async reorderTours(@CurrentUser() actor: StaffPrincipal, @Body({ schema: reorderSchema }) body: Body<typeof reorderSchema>) {
    await this.tours.reorder(actor, body.ids);
  }

  @Patch('tours/:id')
  updateTour(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string, @Body({ schema: tourUpdateSchema }) body: Body<typeof tourUpdateSchema>) {
    return this.tours.update(actor, id, body);
  }

  @Delete('tours/:id')
  @HttpCode(204)
  async removeTour(@CurrentUser() actor: StaffPrincipal, @Param('id', { schema: idSchema }) id: string) {
    await this.tours.remove(actor, id);
  }

  @Get('tour-places')
  getTourPlaces() {
    return this.tours.getPlaces();
  }

  @Put('tour-places')
  saveTourPlaces(@CurrentUser() actor: StaffPrincipal, @Body({ schema: tourPlacesSchema }) body: Body<typeof tourPlacesSchema>) {
    return this.tours.savePlaces(actor, body);
  }
}
