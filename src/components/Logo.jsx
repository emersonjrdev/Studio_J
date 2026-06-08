export default function Logo({ size = 40, showText = false, className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src="/logo-studio-j.png"
        alt="Studio J"
        style={{ height: size }}
        className="w-auto object-contain"
      />
      {showText && (
        <span className="font-display text-lg leading-none text-ink">
          Studio <span className="text-primary italic">J</span>
        </span>
      )}
    </div>
  )
}
