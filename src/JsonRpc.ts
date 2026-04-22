import { jsonRpcPlayersResponseSchema, type Player } from './schemas/player';
import {
  jsonRpcPlayerStatusResponseSchema,
  type PlayerStatus
} from './schemas/player_status';
import {
  jsonRpcSyncGroupsResponseSchema,
  type SyncGroup
} from './schemas/sync_group';
import { type LmsPlayerMonitorConfig } from './types';
import { getAuthHeader, getErrorMessage, getServerUrl } from './utils';

const DEFAULT_TAGS = 'cdegilopqrstuybhz124AABEGIKNPSTV';

export class JsonRpc {
  #serverUrl: string;
  #authHeader: ReturnType<typeof getAuthHeader>;
  #tags: string;

  constructor(config: LmsPlayerMonitorConfig) {
    this.#serverUrl = getServerUrl(config.server);
    this.#authHeader = getAuthHeader(config.server);
    this.#tags = config.tags ?? DEFAULT_TAGS;
  }

  async getPlayerStatus(playerId: string): Promise<PlayerStatus> {
    const payload = {
      id: 1,
      method: 'slim.request',
      params: [playerId, ['status', '-', '1', `tags:${this.#tags}`]]
    };

    try {
      const response = await fetch(`${this.#serverUrl}/jsonrpc.js`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.#authHeader
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw Error(`${response.status} - ${response.statusText}`);
      }

      const raw = await response.json();
      return jsonRpcPlayerStatusResponseSchema.parse({
        ...raw,
        player_id: playerId
      });
    } catch (error) {
      throw Error(
        `JSON RPC: getPlayerStatus request failed for playerId ${playerId}: ${getErrorMessage(error)}`
      );
    }
  }

  async getPlayers(): Promise<Player[]> {
    const response = await fetch(`${this.#serverUrl}/jsonrpc.js`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.#authHeader
      },
      body: JSON.stringify({
        id: 1,
        method: 'slim.request',
        params: ['', ['players', '0', '999']]
      })
    });
    const raw = await response.json();
    const parsed = jsonRpcPlayersResponseSchema.parse(raw);
    return parsed.result?.players_loop || [];
  }

  async getSyncGroups(): Promise<SyncGroup[]> {
    const response = await fetch(`${this.#serverUrl}/jsonrpc.js`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.#authHeader
      },
      body: JSON.stringify({
        id: 1,
        method: 'slim.request',
        params: ['0', ['syncgroups', '?']]
      })
    });
    const raw = await response.json();
    const parsed = jsonRpcSyncGroupsResponseSchema.parse(raw);
    return parsed.result.syncgroups_loop || [];
  }
}
