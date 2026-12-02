/**
 * The Daftar mark (open book ending in a pen nib) as the leather app-icon tile.
 * One image file serves every theme, so it never needs a Daylight/Lamplight variant.
 * The wordmark is live text in the book face, so it follows the theme's ink.
 */
const SRC = `${import.meta.env.BASE_URL}logo/app-icon.svg`

export function Logo({ size = 40, wordmark = false, className = '' }: { size?: number; wordmark?: boolean; className?: string }) {
  return (
    <span className={`logo ${className}`.trim()}>
      <img src={SRC} width={size} height={size} alt={wordmark ? '' : 'Daftar'} draggable={false} />
      {wordmark && <span className="logo-word">Daftar</span>}
    </span>
  )
}
