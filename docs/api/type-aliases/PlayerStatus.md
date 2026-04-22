[**lms-player-monitor**](../README.md)

***

[lms-player-monitor](../README.md) / PlayerStatus

# Type Alias: PlayerStatus

> **PlayerStatus** = `object`

Defined in: schemas/player\_status.ts:166

## Properties

### alarmState

> **alarmState**: `string` \| `undefined` = `res.alarm_state`

Defined in: schemas/player\_status.ts:150

***

### canSeek

> **canSeek**: `boolean`

Defined in: schemas/player\_status.ts:135

***

### currentIndex

> **currentIndex**: `number` \| `undefined` = `res.playlist_cur_index`

Defined in: schemas/player\_status.ts:146

***

### currentTime

> **currentTime**: `number` \| `undefined` = `res.time`

Defined in: schemas/player\_status.ts:132

***

### digitalVolumeControl

> **digitalVolumeControl**: `boolean`

Defined in: schemas/player\_status.ts:139

***

### ip

> **ip**: `string` \| `undefined` = `res.player_ip`

Defined in: schemas/player\_status.ts:123

***

### isBuffering

> **isBuffering**: `boolean`

Defined in: schemas/player\_status.ts:127

***

### isConnected

> **isConnected**: `boolean`

Defined in: schemas/player\_status.ts:124

***

### isPoweredOn

> **isPoweredOn**: `boolean`

Defined in: schemas/player\_status.ts:125

***

### isStreaming

> **isStreaming**: `boolean`

Defined in: schemas/player\_status.ts:126

***

### name

> **name**: `string` \| `undefined` = `res.player_name`

Defined in: schemas/player\_status.ts:122

***

### nextAlarmTimestamp

> **nextAlarmTimestamp**: `number` \| `undefined` = `res.alarm_next`

Defined in: schemas/player\_status.ts:151

***

### playbackRate

> **playbackRate**: `number` \| `undefined` = `res.rate`

Defined in: schemas/player\_status.ts:134

***

### playerId

> **playerId**: `string` = `val.player_id`

Defined in: schemas/player\_status.ts:121

***

### playlistTimestamp

> **playlistTimestamp**: `number` \| `undefined` = `res.playlist_timestamp`

Defined in: schemas/player\_status.ts:147

***

### repeatMode

> **repeatMode**: `number` \| `undefined`

Defined in: schemas/player\_status.ts:143

***

### shuffleMode

> **shuffleMode**: `number` \| `undefined`

Defined in: schemas/player\_status.ts:144

***

### signalStrength

> **signalStrength**: `number` \| `undefined` = `res.signalstrength`

Defined in: schemas/player\_status.ts:128

***

### status

> **status**: `"pause"` \| `"play"` \| `"stop"` \| `undefined` = `res.mode`

Defined in: schemas/player\_status.ts:131

***

### syncMaster

> **syncMaster**: `string` \| `undefined` = `res.sync_master`

Defined in: schemas/player\_status.ts:158

***

### syncSlaves

> **syncSlaves**: `string`[] \| `undefined` = `res.sync_slaves`

Defined in: schemas/player\_status.ts:159

***

### title

> **title**: `string` \| `null` = `bestTitle`

Defined in: schemas/player\_status.ts:154

***

### totalDuration

> **totalDuration**: `number` \| `undefined`

Defined in: schemas/player\_status.ts:133

***

### totalTracks

> **totalTracks**: `number` \| `undefined` = `res.playlist_tracks`

Defined in: schemas/player\_status.ts:145

***

### track

> **track**: \{ `album`: `string` \| `undefined`; `albumArtist`: `string` \| `undefined`; `artist`: `string` \| `undefined`; `artworkUrl`: `string` \| `undefined`; `audioFormat`: `string` \| `undefined`; `bitrate`: `string` \| `undefined`; `composer`: `string` \| `undefined`; `coverId`: `string` \| `undefined`; `discNumber`: `number` \| `undefined`; `duration`: `number` \| `undefined`; `fileUrl`: `string` \| `undefined`; `genre`: `string` \| `undefined`; `id`: `string` \| `number` \| `undefined`; `remoteTitle`: `string` \| `undefined`; `sampleRate`: `number` \| `undefined`; `sampleSize`: `number` \| `undefined`; `title`: `string` \| `undefined`; `trackArtist`: `string` \| `undefined`; `trackNumber`: `number` \| `undefined`; `work`: `string` \| `null` \| `undefined`; `year`: `string` \| `undefined`; \} \| `null` = `rawTrack`

Defined in: schemas/player\_status.ts:155

***

### useVolumeControl

> **useVolumeControl**: `boolean`

Defined in: schemas/player\_status.ts:140

***

### volume

> **volume**: `number` \| `undefined`

Defined in: schemas/player\_status.ts:138
