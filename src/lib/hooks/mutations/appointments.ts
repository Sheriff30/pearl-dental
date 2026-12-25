'use client';

import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';

import { appointmentsHandler } from '@api/handlers/appointments';
import type { DayOffChange, HoursChange, StatusChange } from '@api/handlers/desk';
import { deskHandler } from '@api/handlers/desk';

/** Won or lost, a booking means the free times on screen are out of date. */
const refresh = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: [appointmentsHandler.getFreeSlots.queryKey] }),
    queryClient.invalidateQueries({ queryKey: [appointmentsHandler.getMine.queryKey] }),
  ]);

export function useBookMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: appointmentsHandler.book.request, onSettled: () => refresh(queryClient) });
}

export function useCancelMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: appointmentsHandler.cancel.request, onSettled: () => refresh(queryClient) });
}

export function useMoveMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: appointmentsHandler.move.request, onSettled: () => refresh(queryClient) });
}

export function useDeskMutations(mode: 'live' | 'demo') {
  const queryClient = useQueryClient();
  const onSettled = () => queryClient.invalidateQueries({ queryKey: ['desk', mode] });

  return {
    setStatus: useMutation({ mutationFn: (change: StatusChange) => deskHandler[mode].setStatus(change), onSettled }),
    setHours: useMutation({ mutationFn: (change: HoursChange) => deskHandler[mode].setHours(change), onSettled }),
    setDayOff: useMutation({ mutationFn: (change: DayOffChange) => deskHandler[mode].setDayOff(change), onSettled }),
  };
}
