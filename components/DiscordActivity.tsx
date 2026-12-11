'use client';

import { useState, useEffect, useRef } from 'react';
import { Music, Play, Gamepad2, Code, MessageCircle, ExternalLink, Radio } from 'lucide-react';

interface DiscordUser {
  id: string;
  username: string;
  avatar: string;
  discriminator: string;
  display_name?: string;
  global_name?: string;
}

interface ActivityAsset {
  large_image?: string;
  large_text?: string;
  small_image?: string;
  small_text?: string;
}

interface ActivityTimestamps {
  start?: number;
  end?: number;
}

interface Activity {
  id?: string;
  name: string;
  type: number; // 0: Game/Music, 1: Streaming, 2: Listening, 3: Watching, 4: Custom
  state?: string;
  details?: string;
  application_id?: string;
  timestamps?: ActivityTimestamps;
  assets?: ActivityAsset;
  sync_id?: string;
}

interface SpotifyData {
  track_id: string;
  song: string;
  artist: string;
  album: string;
  album_art_url: string;
  timestamps: {
    start: number;
    end: number;
  };
}

interface LanyardPayload {
  discord_user: DiscordUser;
  discord_status: 'online' | 'idle' | 'dnd' | 'offline';
  activities: Activity[];
  listening_to_spotify?: boolean;
  spotify?: SpotifyData | null;
  active_on_discord_web?: boolean;
  active_on_discord_desktop?: boolean;
  active_on_discord_mobile?: boolean;
}

function resolveAssetUrl(appId?: string, assetId?: string): string {
  if (!assetId) return '';
  if (assetId.startsWith('spotify:')) {
    return `https://i.scdn.co/image/${assetId.replace('spotify:', '')}`;
  }
  if (assetId.startsWith('mp:external/')) {
    return `https://media.discordapp.net/external/${assetId.replace('mp:external/', '')}`;
  }
  if (appId) {
    return `https://cdn.discordapp.com/app-assets/${appId}/${assetId}.png`;
  }
  return '';
}

function formatDuration(ms: number): string {
  if (isNaN(ms) || ms < 0) return '00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export default function DiscordActivity({ discordId = '582206666431266816' }: { discordId?: string }) {
  const [data, setData] = useState<LanyardPayload | null>(null);
  const [errorState, setErrorState] = useState<boolean>(false);
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initial HTTP Fetch
  useEffect(() => {
    let isMounted = true;
    const fetchInitial = async () => {
      try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`);
        if (!res.ok) throw new Error('HTTP error');
        const json = await res.json();
        if (json.success && isMounted) {
          setData(json.data);
          setErrorState(false);
        }
      } catch {
        if (isMounted) setErrorState(true);
      }
    };
    fetchInitial();
    return () => {
      isMounted = false;
    };
  }, [discordId]);

  // Real-time WebSocket connection
  useEffect(() => {
    let ws: WebSocket | null = null;
    let heartbeatInterval: NodeJS.Timeout | null = null;
    let reconnectTimeout: NodeJS.Timeout | null = null;

    const connect = () => {
      try {
        ws = new WebSocket('wss://api.lanyard.rest/socket');

        ws.onopen = () => {
          ws?.send(
            JSON.stringify({
              op: 2,
              d: { subscribe_to_id: discordId },
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.op === 1) {
              const interval = payload.d.heartbeat_interval;
              if (heartbeatInterval) clearInterval(heartbeatInterval);
              heartbeatInterval = setInterval(() => {
                if (ws?.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({ op: 3 }));
                }
              }, interval);
            } else if (payload.op === 0) {
              if (payload.t === 'INIT_STATE' || payload.t === 'PRESENCE_UPDATE') {
                const userPresence = payload.d[discordId] || payload.d;
                setData(userPresence);
                setErrorState(false);
              }
            }
          } catch {
            // Ignore malformed socket frames
          }
        };

        ws.onclose = () => {
          if (heartbeatInterval) clearInterval(heartbeatInterval);
          reconnectTimeout = setTimeout(connect, 5000);
        };

        ws.onerror = () => {
          ws?.close();
        };
      } catch {
        setErrorState(true);
      }
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (heartbeatInterval) clearInterval(heartbeatInterval);
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, [discordId]);

  const activities = data?.activities || [];

  const watchingYouTube = activities.find(
    (a) =>
      a.type === 3 ||
      (a.name.toLowerCase().includes('youtube') && !a.name.toLowerCase().includes('music'))
  );

  const spotify = data?.spotify;
  const isListeningSpotify = Boolean(data?.listening_to_spotify && spotify);
  const ytMusicActivity = activities.find(
    (a) =>
      a.name.toLowerCase() === 'youtube music' ||
      (a.type === 2 && !a.name.toLowerCase().includes('spotify'))
  );

  const activeApp = activities.find(
    (a) =>
      a.type === 0 &&
      a.name.toLowerCase() !== 'youtube music' &&
      !a.name.toLowerCase().includes('spotify')
  );

  const customStatus = activities.find((a) => a.type === 4);

  const activeMusicTimestamp =
    spotify?.timestamps ||
    ytMusicActivity?.timestamps ||
    watchingYouTube?.timestamps;

  const totalDuration =
    activeMusicTimestamp?.start && activeMusicTimestamp?.end
      ? activeMusicTimestamp.end - activeMusicTimestamp.start
      : 0;

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (activeMusicTimestamp?.start && activeMusicTimestamp?.end) {
      const start = activeMusicTimestamp.start;
      const end = activeMusicTimestamp.end;
      const duration = end - start;

      const update = () => {
        const now = Date.now();
        const elapsed = Math.max(0, Math.min(duration, now - start));
        setCurrentProgress(elapsed);
      };

      timerRef.current = setInterval(update, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeMusicTimestamp?.start, activeMusicTimestamp?.end]);

  if (!data) {
    return (
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-4 text-xs font-mono text-slate-600 dark:text-slate-300 flex items-center justify-between shadow-sm">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-slate-500" aria-hidden="true" />
          <span>
            {errorState
              ? 'Discord presence unavailable right now. Reconnecting...'
              : 'Connecting to Discord activity feed...'}
          </span>
        </span>
        <Radio className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
      </div>
    );
  }

  const { discord_user, discord_status } = data;
  const avatarUrl = discord_user.avatar
    ? `https://cdn.discordapp.com/avatars/${discord_user.id}/${discord_user.avatar}.webp?size=128`
    : `https://cdn.discordapp.com/embed/avatars/0.png`;

  const statusStyles: Record<string, { label: string; badge: string; dot: string }> = {
    online: {
      label: 'Online',
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-700/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/40',
      dot: 'bg-emerald-500'
    },
    idle: {
      label: 'Idle',
      badge: 'bg-amber-50 text-amber-800 border-amber-700/30 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40',
      dot: 'bg-amber-500'
    },
    dnd: {
      label: 'Do Not Disturb',
      badge: 'bg-rose-50 text-rose-800 border-rose-700/30 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/40',
      dot: 'bg-rose-500'
    },
    offline: {
      label: 'Offline',
      badge: 'bg-slate-100 text-slate-700 border-slate-400 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600',
      dot: 'bg-slate-500'
    }
  };

  const statusInfo = statusStyles[discord_status] || statusStyles.offline;

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm transition-colors duration-200">
      {/* Header: Discord Identity & Live Status */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <img
              src={avatarUrl}
              alt={`${discord_user.username} Discord avatar`}
              width={40}
              height={40}
              className="w-10 h-10 rounded-full border border-slate-300 dark:border-slate-700 object-cover"
            />
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${statusInfo.dot}`}
              title={statusInfo.label}
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                {discord_user.display_name || discord_user.global_name || discord_user.username}
              </span>
              <span
                className={`text-[11px] font-mono px-2 py-0.5 rounded border font-medium ${statusInfo.badge}`}
              >
                {statusInfo.label}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono truncate">
              @{discord_user.username}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-300 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
          <span>Lanyard API</span>
        </div>
      </div>

      {/* Custom Status */}
      {customStatus?.state && (
        <div className="mt-3 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <MessageCircle className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" aria-hidden="true" />
          <span className="truncate font-sans">{customStatus.state}</span>
        </div>
      )}

      {/* Active Rich Presence Feed */}
      <div className="mt-3 space-y-3">
        {/* 1. Spotify Listening */}
        {isListeningSpotify && spotify && (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-mono text-emerald-700 dark:text-emerald-400 mb-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <Music className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Listening on Spotify</span>
              </span>
              <a
                href={`https://open.spotify.com/track/${spotify.track_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                aria-label={`Open ${spotify.song} on Spotify`}
                title="Open on Spotify"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="flex items-center gap-3">
              {spotify.album_art_url && (
                <img
                  src={spotify.album_art_url}
                  alt={`${spotify.album} cover`}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{spotify.song}</p>
                <p className="text-xs text-slate-700 dark:text-slate-300 truncate">{spotify.artist}</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{spotify.album}</p>
              </div>
            </div>

            {totalDuration > 0 && (
              <div className="mt-2.5">
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-700 dark:bg-emerald-500 h-full transition-all duration-1000 ease-linear rounded-full"
                    style={{ width: `${Math.min(100, (currentProgress / totalDuration) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                  <span>{formatDuration(currentProgress)}</span>
                  <span>{formatDuration(totalDuration)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. YouTube Music Listening */}
        {!isListeningSpotify && ytMusicActivity && (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 hover:border-rose-700 dark:hover:border-rose-500 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-mono text-rose-700 dark:text-rose-400 mb-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <Music className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Listening on YouTube Music</span>
              </span>
              <a
                href={`https://music.youtube.com/search?q=${encodeURIComponent(
                  `${ytMusicActivity.details || ''} ${ytMusicActivity.state || ''}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                aria-label="Search track on YouTube Music"
                title="Search on YouTube Music"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="flex items-center gap-3">
              {ytMusicActivity.assets?.large_image && (
                <img
                  src={resolveAssetUrl(ytMusicActivity.application_id, ytMusicActivity.assets.large_image)}
                  alt="YouTube Music artwork"
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {ytMusicActivity.details || ytMusicActivity.name}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 truncate">
                  {ytMusicActivity.state || 'YouTube Music'}
                </p>
                {ytMusicActivity.assets?.large_text && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                    {ytMusicActivity.assets.large_text}
                  </p>
                )}
              </div>
            </div>

            {totalDuration > 0 && (
              <div className="mt-2.5">
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-rose-700 dark:bg-rose-500 h-full transition-all duration-1000 ease-linear rounded-full"
                    style={{ width: `${Math.min(100, (currentProgress / totalDuration) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                  <span>{formatDuration(currentProgress)}</span>
                  <span>{formatDuration(totalDuration)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. YouTube Watching */}
        {watchingYouTube && (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 hover:border-rose-700 dark:hover:border-rose-500 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-mono text-rose-700 dark:text-rose-400 mb-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Watching on YouTube</span>
              </span>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${watchingYouTube.details || watchingYouTube.name}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                aria-label="Search video on YouTube"
                title="Search on YouTube"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="flex items-center gap-3">
              {watchingYouTube.assets?.large_image && (
                <img
                  src={resolveAssetUrl(watchingYouTube.application_id, watchingYouTube.assets.large_image)}
                  alt="YouTube video thumbnail"
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {watchingYouTube.details || watchingYouTube.name}
                </p>
                {watchingYouTube.state && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{watchingYouTube.state}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. Coding / Application / Game Activity */}
        {activeApp && (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 mb-1.5 font-semibold">
              {activeApp.name.toLowerCase().includes('code') || activeApp.name.toLowerCase().includes('studio') ? (
                <Code className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="uppercase">
                {activeApp.name.toLowerCase().includes('code') ? 'Editor Session' : 'Active Session'}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{activeApp.name}</p>
            {activeApp.details && (
              <p className="text-xs text-slate-700 dark:text-slate-300 truncate">{activeApp.details}</p>
            )}
            {activeApp.state && (
              <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{activeApp.state}</p>
            )}
          </div>
        )}

        {/* 5. Honest Idle State */}
        {!isListeningSpotify && !ytMusicActivity && !watchingYouTube && !activeApp && (
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-600 dark:text-slate-400">
            <p className="font-mono">No active media, YouTube stream, or coding session right now.</p>
          </div>
        )}
      </div>

      {/* Platform Presence Footer */}
      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400">
        <span>Active Discord Clients</span>
        <div className="flex items-center gap-2 font-semibold">
          <span className={data.active_on_discord_desktop ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}>
            Desktop
          </span>
          <span aria-hidden="true">·</span>
          <span className={data.active_on_discord_mobile ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}>
            Mobile
          </span>
          <span aria-hidden="true">·</span>
          <span className={data.active_on_discord_web ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}>
            Web
          </span>
        </div>
      </div>
    </div>
  );
}
