import type { SessionRecord } from '@nestjs/authentication';
import type { StaffArea, StaffLanguage, StaffRole } from '@jebel/shared';

/** Who is signed in to the Staff Portal: what every staff route may read through `@CurrentUser()`. */
export interface StaffPrincipal {
  id: string;
  name: string;
  email: string;
  /** `admin` = the CEO (everything); `staff` = everyone else (see `adminAreas` in @jebel/shared). */
  role: StaffRole;
  /** The choosable areas an admin switched on for this person (an admin opens everything whatever this says). */
  areas: StaffArea[];
  language: StaffLanguage;
}

// Types `@CurrentUser()` and `AuthenticationContext` for the whole API.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: StaffPrincipal;
    session: SessionRecord;
  }
}
