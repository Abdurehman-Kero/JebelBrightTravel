import { describe, expect, it } from 'vitest';
import type { TravelerChecklist } from './stages.js';
import { bookingSteps, canMoveStage, checklistComplete, customerStageLabel, displayStage, isClosedStage, isRequestStage, preparationStep, stageNeedsReason, stageTransitions } from './stages.js';
import { bookingStages } from './vocabulary.js';

describe('booking stages', () => {
  it('has a rule for every stage and only moves to real stages', () => {
    expect(Object.keys(stageTransitions).sort()).toEqual([...bookingStages].sort());
    for (const [from, targets] of Object.entries(stageTransitions)) {
      for (const to of targets) {
        expect(bookingStages as readonly string[], `${from} -> ${to}`).toContain(to);
        expect(to).not.toBe(from);
      }
    }
  });

  it('follows the plan: request, price, acceptance, deposit, preparation, trip', () => {
    const path = ['new_request', 'price_sent', 'pending_payment', 'confirmed', 'in_progress', 'ready_to_travel', 'traveling', 'completed'] as const;
    for (let i = 0; i < path.length - 1; i++) expect(canMoveStage(path[i]!, path[i + 1]!), `${path[i]} -> ${path[i + 1]}`).toBe(true);
  });

  it('does not allow skipping the price, the deposit or the trip', () => {
    expect(canMoveStage('new_request', 'pending_payment')).toBe(false);
    expect(canMoveStage('price_sent', 'confirmed')).toBe(false);
    expect(canMoveStage('pending_payment', 'in_progress')).toBe(false);
    expect(canMoveStage('in_progress', 'completed')).toBe(false);
    expect(canMoveStage('confirmed', 'new_request')).toBe(false);
  });

  it('lets a lost request be reopened and a ready booking go back, but nothing leaves completed or cancelled', () => {
    expect(canMoveStage('lost', 'new_request')).toBe(true);
    expect(canMoveStage('ready_to_travel', 'in_progress')).toBe(true);
    expect(stageTransitions.completed).toEqual([]);
    expect(stageTransitions.cancelled).toEqual([]);
  });

  it('allows cancelling any time before the trip starts, and not after', () => {
    for (const stage of ['new_request', 'price_sent', 'pending_payment', 'confirmed', 'in_progress', 'ready_to_travel'] as const) {
      expect(canMoveStage(stage, 'cancelled'), stage).toBe(true);
    }
    expect(canMoveStage('traveling', 'cancelled')).toBe(false);
  });

  it('asks for a reason only when a request is lost or a booking cancelled', () => {
    expect(bookingStages.filter(stageNeedsReason)).toEqual(['lost', 'cancelled']);
  });

  it('tells requests from bookings and open from closed', () => {
    expect(bookingStages.filter(isRequestStage)).toEqual(['new_request', 'price_sent']);
    expect(bookingStages.filter(isClosedStage)).toEqual(['completed', 'lost', 'cancelled']);
  });

  it('shows customers the simpler labels of the plan', () => {
    expect(customerStageLabel('new_request')).toBe('received');
    expect(customerStageLabel('pending_payment')).toBe('price_sent');
    expect(customerStageLabel('in_progress')).toBe('preparing');
    expect(customerStageLabel('traveling')).toBe('ready');
    expect(customerStageLabel('lost')).toBe('closed');
    expect(new Set(bookingStages.map(customerStageLabel))).toEqual(new Set(['received', 'price_sent', 'confirmed', 'preparing', 'ready', 'completed', 'closed']));
  });
});

describe('what a booking is shown as', () => {
  const done = { documentsState: 'verified', visaState: 'approved', ticketState: 'issued' } as const;
  it('maps each real stage to a step, and splits the preparation by the checklist', () => {
    expect(bookingSteps).toHaveLength(8);
    expect(['new_request', 'price_sent', 'pending_payment', 'confirmed', 'ready_to_travel'].map((s) => displayStage(s as never))).toEqual(['request', 'priced', 'accepted', 'deposit', 'ready']);
    expect(['traveling', 'completed', 'lost', 'cancelled'].map((s) => displayStage(s as never))).toEqual(['traveling', 'completed', 'lost', 'cancelled']);
    expect(displayStage('in_progress', [{ ...done, documentsState: 'received' }, done])).toBe('documents');
    expect(displayStage('in_progress', [done, { ...done, visaState: 'submitted' }])).toBe('visa');
    expect(displayStage('in_progress', [done, { ...done, ticketState: 'pending' }])).toBe('tickets');
    expect(displayStage('in_progress', [done])).toBe('tickets');
    expect(displayStage('in_progress')).toBe('tickets');
  });

  it('puts documents before visas before tickets, and needs all three for everyone to be complete', () => {
    expect(preparationStep([{ documentsState: 'missing', visaState: 'preparing', ticketState: 'pending' }])).toBe('documents');
    expect(preparationStep([{ documentsState: 'verified', visaState: 'rejected', ticketState: 'pending' }])).toBe('visa');
    expect(checklistComplete([])).toBe(true);
    expect(checklistComplete([done, { ...done, visaState: 'not_needed', ticketState: 'not_needed' }])).toBe(true);
    const bads: Partial<TravelerChecklist>[] = [{ documentsState: 'received' }, { visaState: 'preparing' }, { visaState: 'submitted' }, { visaState: 'rejected' }, { ticketState: 'pending' }];
    for (const bad of bads) expect(checklistComplete([done, { ...done, ...bad }]), JSON.stringify(bad)).toBe(false);
  });
});
