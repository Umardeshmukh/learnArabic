import React, { useEffect, useState } from 'react';

export type OwlMood = 'happy' | 'excited' | 'clipboard' | 'encouraging' | 'celebrate';

interface MascotOwlProps {
  mood?: OwlMood;
  size?: number;
  className?: string;
}

export const MascotOwl: React.FC<MascotOwlProps> = ({
  mood = 'happy',
  size = 110,
  className = '',
}) => {
  const isStarry = mood === 'excited' || mood === 'celebrate';
  const isClipboard = mood === 'clipboard';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle ground shadow */}
      <ellipse cx="60" cy="108" rx="34" ry="8" fill="#E5E5E5" />

      {/* Feet */}
      <ellipse cx="45" cy="101" rx="9" ry="5" fill="#FF9600" />
      <ellipse cx="75" cy="101" rx="9" ry="5" fill="#FF9600" />

      {/* Wings */}
      <path
        d={mood === 'celebrate' ? 'M14 52 C8 34, 24 30, 32 48 Z' : 'M15 62 C9 72, 20 84, 30 74 Z'}
        fill="#4CB302"
      />
      <path
        d={mood === 'celebrate' ? 'M106 52 C112 34, 96 30, 88 48 Z' : 'M105 62 C111 72, 100 84, 90 74 Z'}
        fill="#4CB302"
      />

      {/* Body */}
      <path
        d="M24 54 C24 25, 36 16, 46 24 L60 28 L74 24 C84 16, 96 25, 96 54 C96 86, 82 100, 60 100 C38 100, 24 86, 24 54 Z"
        fill="#58CC02"
      />

      {/* Lighter head mask / belly */}
      <ellipse cx="60" cy="76" rx="24" ry="18" fill="#89E219" opacity="0.45" />
      <path d="M48 76 Q53 81 58 76" stroke="#46A302" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M62 76 Q67 81 72 76" stroke="#46A302" strokeWidth="2.5" strokeLinecap="round" />

      {/* Eye patches */}
      <circle cx="44" cy="48" r="15" fill="#FFFFFF" />
      <circle cx="76" cy="48" r="15" fill="#FFFFFF" />

      {/* Pupils */}
      {isStarry ? (
        <>
          <circle cx="45" cy="48" r="9" fill="#3C3C3C" />
          <circle cx="75" cy="48" r="9" fill="#3C3C3C" />
          <path d="M45 42 L46.8 46.2 L51 48 L46.8 49.8 L45 54 L43.2 49.8 L39 48 L43.2 46.2 Z" fill="#FFFFFF" />
          <path d="M75 42 L76.8 46.2 L81 48 L76.8 49.8 L75 54 L73.2 49.8 L69 48 L73.2 46.2 Z" fill="#FFFFFF" />
        </>
      ) : mood === 'encouraging' ? (
        <>
          <path d="M37 49 Q44 41 51 49" stroke="#3C3C3C" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M69 49 Q76 41 83 49" stroke="#3C3C3C" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="46" cy="48" r="7.5" fill="#3C3C3C" />
          <circle cx="74" cy="48" r="7.5" fill="#3C3C3C" />
          <circle cx="48.5" cy="45.5" r="2.6" fill="#FFFFFF" />
          <circle cx="76.5" cy="45.5" r="2.6" fill="#FFFFFF" />
        </>
      )}

      {/* Beak */}
      <path d="M54 55 Q60 51 66 55 L60 66 Z" fill="#FFC800" />
      <path d="M56 59 Q60 63 64 59" stroke="#EA7000" strokeWidth="1.6" strokeLinecap="round" />

      {/* Small Scholar Cap or Clipboard */}
      {isClipboard && (
        <g transform="translate(82, 58) rotate(12)">
          <rect x="0" y="0" width="22" height="28" rx="3" fill="#CD7900" />
          <rect x="3" y="4" width="16" height="21" rx="1.5" fill="#FFFFFF" />
          <rect x="6" y="-2" width="10" height="5" rx="1.5" fill="#AFAFAF" />
        </g>
      )}
    </svg>
  );
};

interface SpeechBubbleProps {
  text: string;
  subText?: string;
  dir?: 'ltr' | 'rtl';
  typing?: boolean;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  text,
  subText,
  dir = 'ltr',
  typing = true,
}) => {
  const [shown, setShown] = useState(typing ? '' : text);

  useEffect(() => {
    if (!typing) {
      setShown(text);
      return;
    }
    setShown('');
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setShown(text.slice(0, idx));
      if (idx >= text.length) {
        window.clearInterval(timer);
      }
    }, 18);
    return () => window.clearInterval(timer);
  }, [text, typing]);

  return (
    <div className="relative rounded-2xl border-2 border-[#E5E5E5] bg-white px-5 py-3.5 shadow-[0_2px_0_#E5E5E5]">
      <div
        className="absolute -left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#E5E5E5] bg-white"
        aria-hidden="true"
      />
      <p
        dir={dir}
        lang={dir === 'rtl' ? 'ur' : 'en'}
        className={`relative z-10 text-base font-bold text-[#4B4B4B] ${dir === 'rtl' ? 'urdu-text text-right' : ''}`}
      >
        {shown}
      </p>
      {subText && (
        <p
          dir="rtl"
          lang="ur"
          className="urdu-text relative z-10 mt-1 text-sm text-[#777777]"
        >
          {subText}
        </p>
      )}
    </div>
  );
};
