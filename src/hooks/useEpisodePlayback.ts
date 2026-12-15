import { useEffect, useRef, useState } from 'react';
import { errorMessage } from '../lib/format';
import { fetchParts, fetchStream } from '../services/bilibili';
import type { Video, VideoPart } from '../types';

type Playlist = { video: Video; parts: VideoPart[]; index: number };
type Stream = { part: VideoPart; source: Awaited<ReturnType<typeof fetchStream>> };

export function useEpisodePlayback(
  video: Video | undefined,
  allowed: Video[],
  folderId: string,
  session: string,
) {
  const allowedRef = useRef(allowed);
  allowedRef.current = allowed;
  const [playlist, setPlaylist] = useState<Playlist>();
  const [stream, setStream] = useState<Stream>();
  const [error, setError] = useState('');
  const [listRetry, setListRetry] = useState(0);
  const [streamRetry, setStreamRetry] = useState(0);
  const [open, setOpen] = useState(false);

  // Never pair a new favorite with the previous favorite's CID or stream.
  const current = playlist?.video === video ? playlist : undefined;
  const parts = current?.parts ?? [];
  const partIndex = current?.index ?? 0;
  const part = parts[partIndex];
  const source = stream?.part === part ? stream?.source : undefined;
  useEffect(() => {
    setOpen(false);
    setPlaylist(undefined);
    setStream(undefined);
    setError('');
    if (!video) return;
    const controller = new AbortController();
    const { signal } = controller;
    fetchParts(video, allowedRef.current, folderId, session, signal)
      .then((parts) => {
        if (!signal.aborted) setPlaylist({ video, parts, index: 0 });
      })
      .catch((e) => {
        if (!signal.aborted) setError(errorMessage(e));
      });
    return () => controller.abort();
  }, [video, folderId, session, listRetry]);

  useEffect(() => {
    if (!video || !part) return;
    const controller = new AbortController();
    const { signal } = controller;
    setError('');
    fetchStream(video, part.cid, allowedRef.current, folderId, session, signal)
      .then((source) => {
        if (!signal.aborted) setStream({ part, source });
      })
      .catch((e) => {
        if (!signal.aborted) setError(errorMessage(e));
      });
    return () => controller.abort();
  }, [video, part, folderId, session, streamRetry]);

  function retry() {
    setError('');
    setStream(undefined);
    if (part) setStreamRetry((n) => n + 1);
    else setListRetry((n) => n + 1);
  }

  function selectPart(index: number) {
    setOpen(false);
    if (!current || !parts[index]) return;
    if (index === partIndex) {
      if (error) retry();
      return;
    }
    setStream(undefined);
    setError('');
    setPlaylist({ ...current, index });
  }

  const multiple = parts.length > 1;
  return {
    source,
    error,
    retry,
    parts,
    partIndex,
    title: multiple && part ? `P${part.page}  ${part.part}` : (video?.title ?? ''),
    selectPart,
    nextPart: parts[partIndex + 1] ? () => selectPart(partIndex + 1) : undefined,
    pickerOpen: open && multiple,
    openPicker: multiple ? () => setOpen(true) : undefined,
    closePicker: () => setOpen(false),
  };
}
