import type { BookingStage } from './vocabulary.js';

// The life of a request and then of a booking (docs/plan/04-staff-portal.md, "Statuses"):
//
//   request:  new_request -> price_sent -> (the customer accepts) -> pending_payment   or  lost (a reason is required)
//   booking:  pending_payment -> confirmed (deposit verified) -> in_progress -> ready_to_travel -> traveling -> completed
//   any time before the trip: cancelled (a reason is required)
//
// Documents, visa and tickets are not stages: they are the traveler checklist inside `in_progress`.

export const stageTransitions: Readonly<Record<BookingStage, readonly BookingStage[]>> = {
  new_request: ['price_sent', 'lost', 'cancelled'],
  price_sent: ['pending_payment', 'lost', 'cancelled'],
  pending_payment: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['ready_to_travel', 'cancelled'],
  // Something can change after "ready" (a visa problem, a new traveler): back to in_progress.
  ready_to_travel: ['traveling', 'in_progress', 'cancelled'],
  traveling: ['completed'],
  completed: [],
  // A customer who comes back after a lost request reopens it.
  lost: ['new_request'],
  cancelled: [],
};

/** Whether a request or booking may move from one stage to another. Staying where it is is not a move. */
export function canMoveStage(from: BookingStage, to: BookingStage): boolean {
  return stageTransitions[from].includes(to);
}

/** Stages that need a reason when entered. */
export function stageNeedsReason(stage: BookingStage): stage is 'lost' | 'cancelled' {
  return stage === 'lost' || stage === 'cancelled';
}

/** Nothing more happens in these stages (a lost request can be reopened, so it is closed but not final). */
export function isClosedStage(stage: BookingStage): boolean {
  return stage === 'lost' || stage === 'cancelled' || stage === 'completed';
}

/** Still a request: waiting for a price or for the customer's answer. */
export function isRequestStage(stage: BookingStage): boolean {
  return stage === 'new_request' || stage === 'price_sent';
}

/** Customers see simpler labels than staff (docs/plan/04-staff-portal.md): the key of the label to show. */
export type CustomerStageLabel = 'received' | 'price_sent' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'closed';

export function customerStageLabel(stage: BookingStage): CustomerStageLabel {
  switch (stage) {
    case 'new_request':
      return 'received';
    case 'price_sent':
    case 'pending_payment':
      return 'price_sent';
    case 'confirmed':
      return 'confirmed';
    case 'in_progress':
      return 'preparing';
    case 'ready_to_travel':
    case 'traveling':
      return 'ready';
    case 'completed':
      return 'completed';
    case 'lost':
    case 'cancelled':
      return 'closed';
  }
}
