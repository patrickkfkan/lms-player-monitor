import { z } from 'zod';

// --- Track Metadata Schema (Handles local and remote/radio tags) ---
const trackSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    title: z.string().optional(),
    artist: z.string().optional(),
    trackartist: z.string().optional(),
    albumartist: z.string().optional(),
    album: z.string().optional(),
    composer: z.string().optional(),
    work: z.string().optional().nullable(),
    genre: z.string().optional(),
    year: z.string().optional(),
    duration: z.coerce.number().optional().catch(0),
    // Audio Tech
    type: z.string().optional(),
    bitrate: z.string().optional(),
    samplerate: z.coerce.number().optional().catch(undefined),
    samplesize: z.coerce.number().optional().catch(undefined),
    // IDs & URLs
    url: z.string().optional(),
    coverid: z.string().optional(),
    artwork_url: z.string().optional(),
    remote_title: z.string().optional(), // ICY Station Name
    // Misc
    tracknum: z.coerce.number().optional(),
    disc: z.coerce.number().optional().catch(1),
    live_edge: z.coerce.number().optional()
  })
  .transform((data) => ({
    id: data.id,
    title: data.title,
    artist: data.artist,
    trackArtist: data.trackartist,
    albumArtist: data.albumartist,
    composer: data.composer,
    work: data.work,
    album: data.album,
    genre: data.genre,
    year: data.year,
    duration: data.duration,
    audioFormat: data.type,
    bitrate: data.bitrate,
    sampleRate: data.samplerate,
    sampleSize: data.samplesize,
    fileUrl: data.url,
    coverId: data.coverid,
    artworkUrl: data.artwork_url,
    remoteTitle: data.remote_title,
    trackNumber: data.tracknum,
    discNumber: data.disc
  }));

// --- Main Status Schema ---
export const jsonRpcPlayerStatusResponseSchema = z
  .object({
    player_id: z.string(), // Injected by us
    result: z.object({
      // Identity & Connection
      player_name: z.string().optional().catch('Unknown Player'),
      player_connected: z.coerce.number().optional().catch(0),
      player_ip: z.string().optional(),
      power: z.coerce.number().optional().catch(0),
      signalstrength: z.coerce.number().optional().catch(0),

      // Playback State
      mode: z.enum(['play', 'pause', 'stop']).optional().catch('stop'),
      waitingToPlay: z.coerce.number().optional().catch(0),
      remote: z.coerce.number().optional().catch(0), // 1 if streaming
      time: z.coerce.number().optional().catch(0),
      duration: z.coerce.number().optional().catch(0),
      rate: z.coerce.number().optional().catch(1),
      can_seek: z.coerce.number().optional().catch(0),

      // UI/Legacy Title
      current_title: z.string().optional(),

      // Volume
      'mixer volume': z.coerce.number().optional().catch(0),
      digital_volume_control: z.coerce.number().optional().catch(0),
      use_volume_control: z.coerce.number().optional().catch(0),

      // Playlist Settings
      'playlist repeat': z.coerce.number().optional().catch(0),
      'playlist shuffle': z.coerce.number().optional().catch(0),
      'playlist mode': z.string().optional(),
      playlist_tracks: z.coerce.number().optional().catch(0),
      playlist_cur_index: z.coerce.number().optional().catch(0),
      playlist_timestamp: z.number().optional(),

      // Alarms
      alarm_state: z.string().optional().catch('none'),
      alarm_next: z.coerce.number().optional().catch(0),
      alarm_snooze_seconds: z.coerce.number().optional().catch(540),

      // Track Data (Local/Remote)
      remoteMeta: trackSchema.optional(), // Radio metadata object
      playlist_loop: z.array(trackSchema).optional(),

      // Sync
      sync_master: z.string().optional(),
      sync_slaves: z
        .string()
        .optional()
        .transform((val) => (val ? val.split(',') : undefined))
    })
  })
  .transform((val) => {
    const res = val.result;

    // Logic: Prefer remoteMeta if streaming radio, otherwise use first track in loop
    const rawTrack = res.remoteMeta || res.playlist_loop?.[0] || null;

    // Smart Title Logic: prioritize actual song title, fallback to station name
    const bestTitle = rawTrack?.title || res.current_title || null;

    return {
      // Player Info
      playerId: val.player_id,
      name: res.player_name,
      ip: res.player_ip,
      isConnected: res.player_connected === 1,
      isPoweredOn: res.power === 1,
      isStreaming: res.remote === 1,
      isBuffering: res.waitingToPlay === 1,
      signalStrength: res.signalstrength,

      // Transport Info
      status: res.mode,
      currentTime: res.time,
      totalDuration: res.duration || rawTrack?.duration,
      playbackRate: res.rate,
      canSeek: res.can_seek === 1,

      // Audio/Volume
      volume: res['mixer volume'],
      digitalVolumeControl: res.digital_volume_control === 1,
      useVolumeControl: res.use_volume_control === 1,

      // Playlist/Mode
      repeatMode: res['playlist repeat'],
      shuffleMode: res['playlist shuffle'],
      totalTracks: res.playlist_tracks,
      currentIndex: res.playlist_cur_index,
      playlistTimestamp: res.playlist_timestamp,

      // Alarm Info
      alarmState: res.alarm_state,
      nextAlarmTimestamp: res.alarm_next,

      // Comprehensive Track Data
      title: bestTitle,
      track: rawTrack,

      // Sync
      syncMaster: res.sync_master,
      syncSlaves: res.sync_slaves
    };
  });

/**
 * @useDeclaredType
 */
export type PlayerStatus = z.infer<typeof jsonRpcPlayerStatusResponseSchema>;
