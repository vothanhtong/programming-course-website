import React, { useMemo } from 'react';
import { getImageUrl } from '../../../utils';

interface Props {
  url: string;
  title: string;
  /** Gọi khi video MP4 phát hết (YouTube/Vimeo nhúng iframe nên không bắt được) */
  onEnded?: () => void;
}

type Source =
  | { kind: 'youtube'; src: string }
  | { kind: 'vimeo'; src: string }
  | { kind: 'file'; src: string }
  | { kind: 'none' };

export const parseVideoUrl = (raw: string): Source => {
  const url = (raw || '').trim();
  if (!url) return { kind: 'none' };

  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  if (yt) return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1` };

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) return { kind: 'vimeo', src: `https://player.vimeo.com/video/${vimeo[1]}` };

  return { kind: 'file', src: getImageUrl(url) };
};

const VideoPlayer: React.FC<Props> = ({ url, title, onEnded }) => {
  const source = useMemo(() => parseVideoUrl(url), [url]);

  return (
    <div className="relative w-full aspect-video bg-black rounded-none lg:rounded-2xl overflow-hidden shadow-2xl">
      {source.kind === 'none' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 p-6">
          <div className="text-5xl mb-3">🎬</div>
          <p className="font-semibold text-slate-200">Bài học này chưa có video</p>
          <p className="text-sm mt-1">Hãy đọc nội dung và tài liệu đính kèm bên dưới.</p>
        </div>
      )}
      {(source.kind === 'youtube' || source.kind === 'vimeo') && (
        <iframe
          key={source.src}
          src={source.src}
          title={title}
          className="absolute inset-0 w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      )}
      {source.kind === 'file' && (
        <video
          key={source.src}
          src={source.src}
          title={title}
          controls
          controlsList="nodownload"
          playsInline
          onEnded={onEnded}
          className="absolute inset-0 w-full h-full"
        />
      )}
    </div>
  );
};

export default VideoPlayer;
