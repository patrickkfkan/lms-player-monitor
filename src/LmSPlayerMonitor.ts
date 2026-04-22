import { adapt } from 'cometd-nodejs-client';
import EventEmitter from 'events';
import _ from 'lodash';
import fastq from 'fastq';
import { type LmsPlayerMonitorConfig, type Logger } from './types';
import { Subscriber } from './Subscriber';
import { getErrorMessage, getLogger } from './utils';
import { JsonRpc } from './JsonRpc';
import { type Player } from './schemas/player';
import { type PlayerStatus } from './schemas/player_status';
import { type SyncGroup } from './schemas/sync_group';
import { type Message } from 'cometd';

/**
 * Events emitted by {@link LmsPlayerMonitor} and their
 * corresponding listener method signatures.
 */
export interface LmsPlayerMonitorEvents {
  /**
   * Player status has changed.
   * @param status The current status.
   */
  playerStatus: (status: PlayerStatus) => void;
  /**
   * One or more players have connected to the server.
   * @param players The connected player(s).
   */
  playerConnect: (players: Player[]) => void;
  /**
   * One or more players have disconnected from the server.
   * @param players The disconnected player(s).
   */
  playerDisconnect: (players: Player[]) => void;
  /**
   * Player sync state has changed.
   * @param groups The sync groups.
   */
  playerSync: (groups: SyncGroup[]) => void;
  /**
   * `LmsPlayerMonitor` has connected to the server.
   */
  serverConnect: () => void;
  /**
   * `LmsPlayerMonitor` has disconnected from the server.
   */
  serverDisconnect: () => void;
}

// Initialize the adapter (polyfills browser features like XMLHttpRequest and WebSockets for Node.js)
adapt();

/**
 * The core class for monitoring a Lyrion Music Server for changes
 * in its connected players and their statuses.
 */
export class LmsPlayerMonitor extends EventEmitter {
  #subscriber: Subscriber | null = null;
  #rpc: JsonRpc;
  #config: LmsPlayerMonitorConfig;
  #logger: Logger;
  #lastStatusMsgData: Record<string, any> = {};
  #trackedPlayers: Player[] = [];
  #lastSyncGroups: SyncGroup[] = [];
  #queue: fastq.queueAsPromised<() => Promise<any>, void>;

  constructor(config: LmsPlayerMonitorConfig) {
    super();
    this.#config = config;
    this.#logger = getLogger(config);
    this.#rpc = new JsonRpc(config);
    this.#queue = fastq.promise((fn) => fn(), 1);
  }

  async start() {
    if (this.#subscriber) {
      return;
    }

    this.#subscriber = new Subscriber(this.#config);

    this.#subscriber.on('serverConnect', () => {
      this.emit('serverConnect');
    });

    this.#subscriber.on('serverDisconnect', () => {
      this.emit('serverDisconnect');
    });

    this.#subscriber.on('playerStatus', ({ playerId, message }) => {
      this.#queue
        .push(() => this.#handlePlayerStatusMessage(playerId, message))
        .catch((error: unknown) => {
          this.#logger.error(
            `Error handling playerStatus message for playerId "${playerId}": ${getErrorMessage(error)}`
          );
        });
    });

    this.#subscriber.on('playerSync', (message) => {
      this.#queue
        .push(() => this.#handlePlayerSyncMessage(message))
        .catch((error: unknown) => {
          this.#logger.error(
            `Error handling playerSync message: ${getErrorMessage(error)}`
          );
        });
    });

    this.#subscriber.on('playerConnection', (message) => {
      this.#queue
        .push(() => this.#handlePlayerConnectionMessage(message))
        .catch((error: unknown) => {
          this.#logger.error(
            `Error handling playerConnection message: ${getErrorMessage(error)}`
          );
        });
    });

    await this.#subscriber.init();
    await this.#subscriber.subscribePlayerConnection();
    await this.#subscriber.subscribePlayerSync();

    const players = await this.#rpc.getPlayers();
    this.#trackedPlayers = players;
    await Promise.all(
      players
        .filter((p) => p.isConnected)
        .map(async (p) => {
          try {
            return await this.#subscriber!.subscribePlayerStatus(p.playerId);
          } catch (error) {
            this.#logger.error(
              `Error subscribing to status events for player Id "${p.playerId}": ${getErrorMessage(error)}`
            );
          }
        })
    );
  }

  async stop() {
    this.#queue.kill();
    try {
      if (this.#subscriber) {
        this.#subscriber.removeAllListeners();
        await this.#subscriber.disconnect();
      }
    } finally {
      this.#lastStatusMsgData = {};
      this.#trackedPlayers = [];
      this.#lastSyncGroups = [];
      this.#subscriber = null;
    }
  }

  async #handlePlayerStatusMessage(playerId: string, message: Message) {
    const lastStatus = this.#lastStatusMsgData[playerId];
    const data = message.data;
    const isConnected = _.get(data, 'player_connected') === 1;
    if (!isConnected) {
      return;
    }
    if (data && !_.isEqual(_.omit(data, 'time'), _.omit(lastStatus, 'time'))) {
      const status = await this.#rpc.getPlayerStatus(playerId);
      if (!status.isConnected) {
        return;
      }
      this.emit('playerStatus', status);
      this.#lastStatusMsgData[playerId] = data;
    }
  }

  async #handlePlayerSyncMessage(message: Message) {
    // message.data can be:
    // [ 'sync', '-' ]  (unsynced)
    // [ 'sync', '<playerId>' ]  (synced with playerId)
    // [ 'playlist', 'sync' ] (ignore - irrelevant for our purpose)
    if (_.get(message, 'data[0]') !== 'sync') {
      return;
    }
    const groups = await this.#rpc.getSyncGroups();
    if (!_.isEqual(groups, this.#lastSyncGroups)) {
      this.emit('playerSync', groups);
      this.#lastSyncGroups = groups;
    }
  }

  async #handlePlayerConnectionMessage(message: Message) {
    /**
     * message.data:
     * ['client', 'new' | 'disconnect' | 'reconnect' | 'forget']
     *
     * We are only interested in 'new' and 'forget' here.
     * These are types that actually result in the player being
     * added or removed from the list.
     *
     * 'disconnect' and 'reconnect' works on existing players and
     * are handled in the playerStatus listener (through observing
     * the 'player_connected' property).
     */
    const type = _.get(message, 'data[1]');
    this.#logger.debug(`Got playerConnection event "${type}"`);
    let pushConnectPlayers: Player[] = [];
    let pushDisconnectPlayers: Player[] = [];
    try {
      const current = await this.#rpc.getPlayers();
      if (type === 'new') {
        // New players are those in the current list but not in the tracked list.
        const newPlayers = current.filter(
          (p) => !this.#trackedPlayers.some((p2) => p2.playerId === p.playerId)
        );
        if (newPlayers.length > 0) {
          pushConnectPlayers = newPlayers;
          this.#trackedPlayers.push(...newPlayers);
        }
      } else if (type === 'forget') {
        // Forgotten players are those in the tracked list but not in the current.
        const forgetPlayers = this.#trackedPlayers.filter(
          (p) => !current.some((p2) => p2.playerId === p.playerId)
        );
        if (forgetPlayers.length > 0) {
          this.#trackedPlayers = this.#trackedPlayers.filter(
            (p) => !forgetPlayers.some((fp) => fp.playerId === p.playerId)
          );
        }
      } else if (type === 'reconnect') {
        // Reconnected players are those in the current list that are also in the tracked list,
        // but with isConnected = true.
        const reconnectedPlayers = current.filter(
          (p) =>
            p.isConnected &&
            this.#trackedPlayers.some(
              (p2) => p2.playerId === p.playerId && !p2.isConnected
            )
        );
        if (reconnectedPlayers.length > 0) {
          pushConnectPlayers = reconnectedPlayers;
          this.#trackedPlayers.forEach((p) => {
            if (reconnectedPlayers.some((rp) => rp.playerId === p.playerId)) {
              p.isConnected = true;
            }
          });
        }
      } else if (type === 'disconnect') {
        // Disconnected players are those in the tracked list that are also in the current,
        // but with isConnected = false.
        const disconnectedPlayers = this.#trackedPlayers.filter(
          (p) =>
            p.isConnected &&
            current.some((p2) => p2.playerId === p.playerId && !p2.isConnected)
        );
        if (disconnectedPlayers.length > 0) {
          pushDisconnectPlayers = disconnectedPlayers;
          this.#trackedPlayers.forEach((p) => {
            if (disconnectedPlayers.some((dp) => dp.playerId === p.playerId)) {
              p.isConnected = false;
            }
          });
        }
      } else {
        this.#logger.warn(`Unknown player connection message type "${type}"`);
        return;
      }

      if (pushConnectPlayers.length > 0) {
        this.emit('playerConnect', pushConnectPlayers);
        await Promise.all(
          pushConnectPlayers.map((p) =>
            this.#subscriber!.subscribePlayerStatus(p.playerId).catch(
              (error: unknown) => {
                this.#logger.error(
                  `Error subscribing to status events for player Id "${p.playerId}": ${getErrorMessage(error)}`
                );
              }
            )
          )
        );
      }
      if (pushDisconnectPlayers.length > 0) {
        this.emit('playerDisconnect', pushDisconnectPlayers);
        await Promise.all(
          pushDisconnectPlayers.map((p) =>
            this.#subscriber!.unsubscribePlayerStatus(p.playerId).catch(
              (error: unknown) => {
                this.#logger.error(
                  `Error unsubscribing from status events for player Id "${p.playerId}": ${getErrorMessage(error)}`
                );
              }
            )
          )
        );
      }
    } catch (error) {
      this.#logger.error(
        `Error handling player connection message: ${getErrorMessage(error)}`
      );
    }
  }

  getPlayerStatus(playerId: string): Promise<PlayerStatus> {
    return this.#rpc.getPlayerStatus(playerId);
  }

  getPlayers(): Promise<Player[]> {
    return this.#rpc.getPlayers();
  }

  emit<E extends keyof LmsPlayerMonitorEvents>(
    eventName: E,
    ...args: Parameters<LmsPlayerMonitorEvents[E]>
  ): boolean {
    return super.emit(eventName, ...args);
  }

  on<E extends keyof LmsPlayerMonitorEvents>(
    eventName: E,
    listener: LmsPlayerMonitorEvents[E]
  ): this {
    return super.on(eventName, listener);
  }

  once<E extends keyof LmsPlayerMonitorEvents>(
    eventName: E,
    listener: LmsPlayerMonitorEvents[E]
  ): this {
    return super.once(eventName, listener);
  }

  off<E extends keyof LmsPlayerMonitorEvents>(
    eventName: E,
    listener: LmsPlayerMonitorEvents[E]
  ): this {
    return super.off(eventName, listener);
  }
}
