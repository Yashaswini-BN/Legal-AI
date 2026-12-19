import { useState } from 'react';
import { FileText } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 ${className}`}
        style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
        role="img"
        aria-label={alt}
      >
        <FileText className="w-8 h-8 mb-3 text-[var(--accent)]" strokeWidth={1.5} />
        <span className="text-sm font-medium text-center">{fallbackTitle || 'Legal AI'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
