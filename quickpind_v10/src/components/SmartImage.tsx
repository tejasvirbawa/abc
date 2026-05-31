import { useState, useEffect, useRef } from 'react';

// Category-specific color backgrounds (never show cart icon)
const CAT_BG: Record<string, { bg: string; emoji: string }> = {
  'Produce':       { bg: '#e8f5e9', emoji: '🥦' },
  'Grocery':       { bg: '#fff8e1', emoji: '🌾' },
  'Dairy & Eggs':  { bg: '#e3f2fd', emoji: '🥛' },
  'Beverages':     { bg: '#f3e5f5', emoji: '🥤' },
  'Snacks':        { bg: '#fff3e0', emoji: '🍿' },
  'Personal Care': { bg: '#fce4ec', emoji: '🧴' },
  'Pharmacy':      { bg: '#e8eaf6', emoji: '💊' },
  'Food':          { bg: '#fff8e1', emoji: '🍛' },
  'Fast Food':     { bg: '#fbe9e7', emoji: '🍔' },
  'Sports':        { bg: '#e1f5fe', emoji: '⚽' },
  'Pet Care':      { bg: '#e0f2f1', emoji: '🐾' },
  'Cleaning':      { bg: '#e1f5fe', emoji: '🧹' },
  'Electronics':   { bg: '#ede7f6', emoji: '📱' },
  'default':       { bg: '#f5f5f5', emoji: '📦' },
};

// Proxy Unsplash through weserv for CORS + resize
function toDisplayUrl(src: string, w = 320): string {
  if (!src) return '';
  if (src.startsWith('/') || src.includes('firebasestorage')) return src;
  if (src.includes('unsplash.com')) {
    // Use weserv proxy which handles CORS properly
    return `https://images.weserv.nl/?url=${encodeURIComponent(src)}&w=${w}&h=${w}&fit=cover&output=webp&q=80`;
  }
  return src;
}

interface Props {
  src?: string | null;
  alt: string;
  category?: string;
  className?: string;
  fit?: 'cover' | 'contain';
  size?: number;
}

export function SmartImage({ src, alt, category, className = '', fit = 'contain', size = 300 }: Props) {
  const cat = CAT_BG[category || ''] || CAT_BG.default;
  const [status, setStatus] = useState<'loading' | 'ok' | 'err'>('loading');
  const [displaySrc, setDisplaySrc] = useState('');
  const triedDirect = useRef(false);

  useEffect(() => {
    triedDirect.current = false;
    if (!src || src.trim() === '' || src.includes('default-product')) {
      setStatus('err');
      return;
    }
    setStatus('loading');
    setDisplaySrc(toDisplayUrl(src, size));
  }, [src, size]);

  const onLoad = () => setStatus('ok');
  const onError = () => {
    // If proxy failed, try original URL directly once
    if (!triedDirect.current && displaySrc !== src && src) {
      triedDirect.current = true;
      setDisplaySrc(src);
    } else {
      setStatus('err');
    }
  };

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: cat.bg }}>
      {/* Shimmer while loading */}
      {status === 'loading' && (
        <div className="absolute inset-0 shimmer" />
      )}

      {/* Actual image */}
      {status !== 'err' && displaySrc && (
        <img
          src={displaySrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={onLoad}
          onError={onError}
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: fit,
            padding: fit === 'contain' ? '8px' : 0,
            opacity: status === 'ok' ? 1 : 0,
            transition: 'opacity 0.2s ease',
          }}
        />
      )}

      {/* Category emoji fallback — never a shopping cart */}
      {status === 'err' && (
        <div className="absolute inset-0 flex items-center justify-center" style={{ background: cat.bg }}>
          <span style={{ fontSize: '36px', lineHeight: 1 }}>{cat.emoji}</span>
        </div>
      )}
    </div>
  );
}

export function ProductImage(p: Props) { return <SmartImage {...p} fit="contain" />; }
export function CoverImage(p: Props)   { return <SmartImage {...p} fit="cover"   />; }
