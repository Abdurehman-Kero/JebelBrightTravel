import { BadRequestException, NotFoundException } from '@nestjs/common';

/** The two answers the staff services give for a request that cannot be done: the Staff Portal translates the `error` code. */
export const bad = (error: string, message: string): never => {
  throw new BadRequestException({ statusCode: 400, error, message });
};

export const missing = (what: string): never => {
  throw new NotFoundException({ statusCode: 404, error: 'not_found', message: `No such ${what}` });
};
