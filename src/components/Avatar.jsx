import { initials } from '../lib/format'

export default function Avatar({ nome, foto, size = 44 }) {
  if (foto) {
    return (
      <img
        src={foto}
        alt={nome}
        style={{ height: size, width: size }}
        className="rounded-full object-cover"
      />
    )
  }
  return (
    <span
      style={{ height: size, width: size, fontSize: size * 0.34 }}
      className="grid shrink-0 place-items-center rounded-full bg-primary font-semibold text-white"
    >
      {initials(nome)}
    </span>
  )
}
