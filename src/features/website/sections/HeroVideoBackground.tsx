'use client';

import { useEffect, useRef } from 'react';

const sources = [
  '/Video/HeroVideo/web/DJI_20251031153325_0286_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031153656_0294_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031153919_0295_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031154721_0304_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031155419_0315_D.mp4',
];

export function HeroVideoBackground() {
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const videos = videoRefs.current.filter((video): video is HTMLVideoElement => video !== null);
    if (videos.length !== sources.length) return;

    let activeIndex = 0;
    let disposed = false;
    const play = (index: number) => {
      if (disposed) return;
      activeIndex = index;
      const video = videos[index];
      videos.forEach((item, itemIndex) => {
        if (itemIndex === index) item.dataset.active = 'true';
        else delete item.dataset.active;
      });
      video.currentTime = 0;
      video.play().catch(() => {});
    };
    const listeners = videos.map((video, index) => {
      const listener = () => {
        if (index === activeIndex) play((index + 1) % videos.length);
      };
      video.addEventListener('ended', listener);
      return listener;
    });

    play(0);
    return () => {
      disposed = true;
      videos.forEach((video, index) => {
        video.removeEventListener('ended', listeners[index]);
        video.pause();
      });
    };
  }, []);

  return (
    <div aria-hidden="true" className="nh-video-bg">
      {sources.map((src, index) => (
        <video
          key={src}
          ref={(node) => { videoRefs.current[index] = node; }}
          data-active={index === 0 ? 'true' : undefined}
          muted
          playsInline
          preload="metadata"
          tabIndex={-1}
        >
          <source src={src} type="video/mp4" />
        </video>
      ))}
    </div>
  );
}
