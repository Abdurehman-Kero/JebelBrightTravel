import { z } from 'zod';
import * as vocabulary from './vocabulary.js';

// zod enums for the vocabulary: use them to validate what comes into the API and what the forms send.

export const languageSchema = z.enum(vocabulary.languages);
export const staffLanguageSchema = z.enum(vocabulary.staffLanguages);
export const staffRoleSchema = z.enum(vocabulary.staffRoles);
export const staffAreaSchema = z.enum(vocabulary.staffAreas);
export const contactSourceSchema = z.enum(vocabulary.contactSources);
export const genderSchema = z.enum(vocabulary.genders);
export const serviceKeySchema = z.enum(vocabulary.serviceKeys);
export const saleModeSchema = z.enum(vocabulary.saleModes);
export const publishStatusSchema = z.enum(vocabulary.publishStatuses);
export const departureStatusSchema = z.enum(vocabulary.departureStatuses);
export const roomTypeSchema = z.enum(vocabulary.roomTypes);
export const passengerKindSchema = z.enum(vocabulary.passengerKinds);
export const bookingStageSchema = z.enum(vocabulary.bookingStages);
export const paymentStatusSchema = z.enum(vocabulary.paymentStatuses);
export const lostReasonSchema = z.enum(vocabulary.lostReasons);
export const documentsStateSchema = z.enum(vocabulary.documentsStates);
export const visaStateSchema = z.enum(vocabulary.visaStates);
export const ticketStateSchema = z.enum(vocabulary.ticketStates);
export const quoteStatusSchema = z.enum(vocabulary.quoteStatuses);
export const acceptedViaSchema = z.enum(vocabulary.acceptedVia);
export const paymentMethodSchema = z.enum(vocabulary.paymentMethods);
export const paymentRecordStatusSchema = z.enum(vocabulary.paymentRecordStatuses);
export const refundStatusSchema = z.enum(vocabulary.refundStatuses);
export const timelineTypeSchema = z.enum(vocabulary.timelineTypes);
export const documentTypeSchema = z.enum(vocabulary.documentTypes);
export const documentStatusSchema = z.enum(vocabulary.documentStatuses);

/** An amount of money in whole santim, never negative. */
export const santimSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

/** An ISO calendar date ("2027-01-12"). */
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD');
