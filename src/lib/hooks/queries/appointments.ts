'use client';

import { useQuery } from '@tanstack/react-query';

import { appointmentsHandler } from '@api/handlers/appointments';
import type { DayQuery } from '@api/handlers/desk';
import { deskHandler } from '@api/handlers/desk';

import type { ServiceId } from '@app-types';

/** Free times go stale as others book: they are asked for again on every visit and once a minute. */
export const useFreeSlotsQuery = (query: { service: ServiceId; from: string; to: string }, enabled = true) =>
  useQuery({
    queryKey: [appointmentsHandler.getFreeSlots.queryKey, query],
    queryFn: () => appointmentsHandler.getFreeSlots.request(query),
    enabled,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

export const useMyAppointmentsQuery = (userId: string) =>
  useQuery({
    queryKey: [appointmentsHandler.getMine.queryKey, userId],
    queryFn: () => appointmentsHandler.getMine.request(userId),
  });

export const useIsStaffQuery = (enabled: boolean) =>
  useQuery({ queryKey: [deskHandler.getIsStaff.queryKey], queryFn: deskHandler.getIsStaff.request, enabled });

/** The clinic's published week, for the address section. */
export const useOpeningHoursQuery = () =>
  useQuery({ queryKey: [deskHandler.getHours.queryKey], queryFn: deskHandler.getHours.request, staleTime: 300_000 });

export type DeskMode = 'live' | 'demo';

export const useDeskDayQuery = (mode: DeskMode, query: DayQuery) =>
  useQuery({
    queryKey: ['desk', mode, 'day', query.day],
    queryFn: () => deskHandler[mode].getDay(query),
    refetchInterval: mode === 'live' ? 30_000 : false,
  });

export const useDeskHoursQuery = (mode: DeskMode) =>
  useQuery({ queryKey: ['desk', mode, 'hours'], queryFn: () => deskHandler[mode].getHours() });

export const useDeskDaysOffQuery = (mode: DeskMode) =>
  useQuery({ queryKey: ['desk', mode, 'days-off'], queryFn: () => deskHandler[mode].getDaysOff() });
