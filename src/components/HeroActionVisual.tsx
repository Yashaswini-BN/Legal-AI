import { SafeImage } from './SafeImage';

export function HeroActionVisual() {
  return (
    <div
      className="rounded-2xl overflow-hidden border shadow-xl"
      style={{
        borderColor: 'var(--border-accent)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="aspect-[16/10] w-full overflow-hidden">
        <SafeImage
          src="/src/assets/images/hero_legal_scales_1797657584021.jpg"
          alt="Brass scales of justice alongside bound legal volumes"
          className="w-full h-full object-cover"
          fallbackTitle="AI-Driven Legal Documents Analysis System"
        />
      </div>

      <div
        className="px-5 py-3.5 border-t flex items-center justify-between gap-4 text-xs"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <span className="font-semibold tracking-wide" style={{ color: 'var(--secondary)' }}>
          English · ಕನ್ನಡ · हिन्दी
        </span>
        <span style={{ color: 'var(--text-muted)' }}>
          Simple summaries &amp; voice chat
        </span>
      </div>
    </div>
  );
}
