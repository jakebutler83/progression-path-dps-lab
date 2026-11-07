/** @jest-environment jsdom */
import React from 'react';
import {
  jest, describe, test, expect, beforeEach, afterEach, beforeAll, afterAll,
} from '@jest/globals';
import { act } from 'react-dom/test-utils';
import { createRoot, Root } from 'react-dom/client';
import ProgressionBridge from '@/app/components/ProgressionBridge';
import RootStore, { RootStoreContext } from '@/state/RootStore';

let mockStore:RootStore;
const payload = {
  schema: 'progression-path-dps/v1',
  character: {
    name: 'Example',
    skills: {
      Attack: 75, Strength: 75, Defence: 75, Hitpoints: 75, Ranged: 75, Magic: 75, Prayer: 75, Mining: 75, Herblore: 75, Farming: 75,
    },
  },
  loadout: { slots: {} },
  target: { name: '' },
  source: { kind: 'runelite-snapshot-worn', snapshotUpdatedAt: '2026-10-16T02:00:00Z' },
};

describe('companion import bridge', () => {
  const channel = 'a'.repeat(32);
  const parent = { postMessage: jest.fn<(message:{ type:string;requestId:string }, origin:string)=>void>() };
  const environment = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean };
  beforeAll(() => { environment.IS_REACT_ACT_ENVIRONMENT = true; });
  afterAll(() => { delete environment.IS_REACT_ACT_ENVIRONMENT; });
  let root: Root;
  let host: HTMLDivElement;
  const statuses: { state: string; message: string }[] = [];
  const onStatus = (event: Event) => statuses.push((event as CustomEvent).detail);
  const reply = (data: Record<string, unknown>, origin = window.location.origin, source: unknown = parent) => act(() => {
    window.dispatchEvent(new MessageEvent('message', { data: { channel, ...data, ...(data.type === 'pp-dps-import' ? { payload } : {}) }, origin, source: source as Window }));
  });
  const request = () => {
    act(() => { window.dispatchEvent(new Event('pp-request-character-import')); });
    return [...parent.postMessage.mock.calls].reverse().find((call) => call[0].type === 'pp-dps-request-character')![0].requestId;
  };
  beforeEach(() => {
    jest.useFakeTimers(); statuses.length = 0; mockStore = new RootStore();
    Object.defineProperty(window, 'parent', { value: parent, configurable: true });
    window.history.replaceState({}, '', `/?channel=${channel}`);
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    window.addEventListener('pp-companion-import-status', onStatus);
    act(() => root.render(<RootStoreContext.Provider value={mockStore}><ProgressionBridge /></RootStoreContext.Provider>));
  });
  afterEach(() => {
    act(() => root.unmount()); host.remove(); jest.useRealTimers();
    window.removeEventListener('pp-companion-import-status', onStatus);
    Object.defineProperty(window, 'parent', { value: window, configurable: true });
  });
  test.each(['https://localhost', 'capacitor://localhost', 'null'])('accepts the bound native parent origin %s', (origin) => {
    const requestId = request(); expect(statuses.at(-1)?.state).toBe('loading');
    reply({ type: 'pp-dps-import', requestId, payload: {} }, origin);
    expect(mockStore.loadouts.currentLoadout.name).toBe('Example · synced gear');
    expect(statuses.at(-1)?.message).toContain('last synced worn gear');
    expect(statuses.at(-1)?.message).toContain('Snapshot:');
  });
  test('rejects foreign windows, origins, channels and late request IDs', () => {
    const requestId = request();
    reply({ type: 'pp-dps-import', requestId, payload: {} }, window.location.origin, window);
    reply({ type: 'pp-dps-import', requestId, payload: {} }, 'https://foreign.invalid');
    reply({
      type: 'pp-dps-import', channel: 'b'.repeat(32), requestId, payload: {},
    });
    reply({ type: 'pp-dps-import', requestId: 'c'.repeat(32), payload: {} });
    expect(mockStore.loadouts.loadouts[0].name).toBe('Loadout 1');
    act(() => { jest.advanceTimersByTime(15001); });
    expect(statuses.at(-1)?.state).toBe('error');
    reply({ type: 'pp-dps-import', requestId, payload: {} });
    expect(mockStore.loadouts.loadouts[0].name).toBe('Loadout 1');
  });
  test('keeps failed or switched comparison setups unchanged', () => {
    const requestId = request();
    reply({ type: 'pp-dps-import-failed', requestId, message: 'Sync this character first.' });
    expect(statuses.at(-1)?.message).toContain('Sync this character first.');
    const next = request(); mockStore.loadouts.selectedUuid = 'other';
    reply({ type: 'pp-dps-import', requestId: next, payload: {} });
    expect(mockStore.loadouts.loadouts[0].name).toBe('Loadout 1');
    expect(statuses.at(-1)?.message).toContain('comparison setup changed');
  });
  test('unknown targets cannot replace a setup while keeping an unrelated target', () => {
    const requestId = request();
    act(() => window.dispatchEvent(new MessageEvent('message', {
      source: parent as unknown as Window,
      origin: window.location.origin,
      data: {
        channel, type: 'pp-dps-import', requestId, payload: { ...payload, target: { name: 'Definitely not a real monster' } },
      },
    })));
    expect(mockStore.loadouts.currentLoadout.name).toBe('Loadout 1');
    expect(statuses.at(-1)?.message).toContain('No exact calculator target');
  });
});
