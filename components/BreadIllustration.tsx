export default function BreadIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 320"
      className={className}
      role="img"
      aria-label="Illustration of a scored sourdough loaf on a wooden board"
    >
      <defs>
        <radialGradient id="crustGradient" cx="42%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#d9a25e" />
          <stop offset="60%" stopColor="#b5651d" />
          <stop offset="100%" stopColor="#8a4a15" />
        </radialGradient>
      </defs>

      {/* steam */}
      <path
        d="M165,95 Q152,72 168,52 Q184,32 171,10"
        stroke="#ffffff"
        strokeWidth="5"
        fill="none"
        opacity="0.45"
        strokeLinecap="round"
      />
      <path
        d="M225,95 Q238,72 222,52 Q206,32 219,10"
        stroke="#ffffff"
        strokeWidth="5"
        fill="none"
        opacity="0.35"
        strokeLinecap="round"
      />

      {/* board */}
      <ellipse cx="200" cy="272" rx="155" ry="26" fill="#c99a6a" />
      <ellipse cx="200" cy="266" rx="155" ry="22" fill="#e2b989" />

      {/* loaf shadow */}
      <ellipse cx="200" cy="252" rx="122" ry="16" fill="rgba(60, 35, 15, 0.18)" />

      {/* loaf body */}
      <path
        d="M76,215
           C76,140 130,102 200,102
           C270,102 324,140 324,215
           C324,252 270,258 200,258
           C130,258 76,252 76,215 Z"
        fill="url(#crustGradient)"
      />

      {/* scoring */}
      <path
        d="M132,158 Q200,196 268,158"
        stroke="#5c3417"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M124,190 Q200,224 276,190"
        stroke="#5c3417"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* flour dusting */}
      <g fill="#fdf6ec" opacity="0.65">
        <circle cx="146" cy="132" r="3.5" />
        <circle cx="176" cy="120" r="2.5" />
        <circle cx="214" cy="118" r="3" />
        <circle cx="252" cy="130" r="2.5" />
        <circle cx="200" cy="140" r="2" />
        <circle cx="120" cy="180" r="2" />
        <circle cx="286" cy="178" r="2.5" />
      </g>
    </svg>
  );
}
