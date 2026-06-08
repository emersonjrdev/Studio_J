const paths = {
  home: (
    <>
      <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5H9.5V20H5a1 1 0 0 1-1-1v-8.5Z" />
      <path d="M9 20v-6.5h6V20" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5" />
      <path d="M16 8.5a2.5 2.5 0 1 1 0 5" />
      <path d="M19 19c0-2.5-1.7-4-4-4.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
      <path d="M8 14h2M12 14h2M8 17h2" />
    </>
  ),
  flask: (
    <>
      <path d="M10 3h4" />
      <path d="M11 3v4.5L7.5 16a4.5 4.5 0 0 0 4 6.5 4.5 4.5 0 0 0 4-6.5L13 7.5V3" />
      <path d="M8.5 14h7" />
    </>
  ),
  bag: (
    <>
      <path d="M7 9V7a5 5 0 0 1 10 0v2" />
      <path d="M5 9h14l-1.2 11H6.2L5 9Z" />
      <path d="M10 13v4M14 13v4" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <path d="M3 11h18" />
      <circle cx="16" cy="14" r="1.5" />
      <path d="M7 7V5.5A1.5 1.5 0 0 1 8.5 4h7A1.5 1.5 0 0 1 17 5.5V7" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M14 12H4M14 12l-3-3M14 12l-3 3" />
    </>
  ),
}

export default function NavIcon({ name, active = false, size = 20, className = '' }) {
  const content = paths[name]
  if (!content) return null

  return (
    <span
      className={`grid place-items-center rounded-xl transition-all duration-200 ${
        active
          ? 'h-8 w-8 bg-primary-light text-primary shadow-[0_2px_8px_rgba(233,30,140,0.18)]'
          : 'h-7 w-7 text-current'
      } ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={active ? 2.1 : 1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {content}
      </svg>
    </span>
  )
}
