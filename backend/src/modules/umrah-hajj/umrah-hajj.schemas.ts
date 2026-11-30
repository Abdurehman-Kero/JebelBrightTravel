import { z } from 'zod';

export const departuresQuerySchema = z.object({ scope: z.enum(['upcoming', 'past']).default('upcoming') });

const note = z.string().trim().max(500).transform((value) => (value === '' ? null : value)).nullable();

/** The operational details of a departure that staff keep up to date: who leads the group and the flights (free text: the airline systems are not connected). */
export const departureOpsSchema = z
  .object({
    groupLeaderName: z.string().trim().max(120).transform((value) => (value === '' ? null : value)).nullable(),
    groupLeaderPhone: z.string().trim().max(30).transform((value) => (value === '' ? null : value)).nullable(),
    outbound: note,
    inbound: note,
    flightNotes: note,
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to change' });

export const departureIdSchema = z.uuid();
