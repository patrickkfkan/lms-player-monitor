import { z } from 'zod';

// Schema for an individual player
const playerSchema = z
  .object({
    playerid: z.string(),
    ip: z.string().optional(),
    name: z.string(),
    model: z.string(),
    modelname: z.string().optional(),
    power: z.number().optional(),
    isplaying: z.number().optional(),
    connected: z.number().optional()
  })
  .transform((data) => ({
    playerId: data.playerid,
    ip: data.ip,
    name: data.name,
    model: data.model,
    modelName: data.modelname,
    isPoweredOn: data.power === 1,
    isPlaying: data.isplaying === 1,
    isConnected: data.connected === 1
  }));

// Schema for the full JSON-RPC response
export const jsonRpcPlayersResponseSchema = z.object({
  result: z
    .object({
      count: z.number().optional(),
      players_loop: z.array(playerSchema).optional().default([])
    })
    .optional()
});

/**
 * @useDeclaredType
 */
export type Player = z.infer<typeof playerSchema>;
