/** Drawings shared by the toys and the first screen. Everything faces right. */

export function Bike({ colour }: { colour: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 104 38" className="art-bike">
      <rect x="1" y="14.5" width="20" height="9" rx="4.5" fill="#1c1d27" />
      <rect x="83" y="14.5" width="20" height="9" rx="4.5" fill="#1c1d27" />
      <path
        d="M9 19c0-8 12-11 25-10l30 2c13 0 26 3 30 8-4 5-17 8-30 8l-30 2C21 30 9 27 9 19Z"
        fill={colour}
      />
      <path
        d="M17 19c0-5 8-6.500 17-6l19 1.500c5 .5 5 8.500 0 9L34 25c-9 .5-17-1-17-6Z"
        fill="#22242f"
      />
      <path
        d="M69 3c6 8 6 24 0 32"
        fill="none"
        stroke="#22242f"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="62" cy="4" rx="5" ry="3" fill="#8f94a6" />
      <ellipse cx="62" cy="34" rx="5" ry="3" fill="#8f94a6" />
      <ellipse cx="88" cy="19" rx="3" ry="4.500" fill="#fff4cf" />
    </svg>
  );
}

export function Cart({ colour }: { colour: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 112 64" className="art-cart">
      <path
        d="M96 15h14M96 49h14"
        stroke="#7a5236"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x="18" y="0" width="26" height="64" rx="5" fill="#1c1d27" />
      <rect x="3" y="5" width="95" height="54" rx="7" fill="#fdfdfd" />
      <g fill={colour}>
        <path d="M10 5h9.600v54H10a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7Z" />
        {[36, 56, 76].map((x) => (
          <rect key={x} x={x - 3} y="5" width="11" height="54" />
        ))}
      </g>
      <path d="M3 32h95" stroke="#1c1d27" strokeOpacity=".16" strokeWidth="2" />
    </svg>
  );
}

export function Car({ colour, van }: { colour: string; van?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 168 74">
      <rect x="112" y="0" width="7" height="74" rx="3" fill="#22242f" />
      <rect
        x="2"
        y="4"
        width="164"
        height="66"
        rx={van ? 12 : 22}
        fill={colour}
      />
      <path
        d="M128 12c8 6 11 14 11 25s-3 19-11 25l-14-6c4-12 4-26 0-38l14-6Z"
        fill="#262a3a"
      />
      <path
        d="M22 15c-5 6-6 38 0 44l12-5c-3-10-3-24 0-34l-12-5Z"
        fill="#262a3a"
      />
      <rect
        x="38"
        y="13"
        width="70"
        height="48"
        rx="8"
        fill="#fff"
        fillOpacity={van ? 0.75 : 0.35}
      />
      <path
        d="M160 14v12M160 48v12"
        stroke="#fff4cf"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Person({ shirt }: { shirt: string }) {
  return (
    <svg aria-hidden="true" viewBox="-20 -20 40 40">
      <g fill="#22242f">
        <ellipse className="foot" cx="2" cy="-5.500" rx="7" ry="3.500" />
        <ellipse className="foot foot-b" cx="2" cy="5.500" rx="7" ry="3.500" />
      </g>
      <rect x="-6" y="-14" width="12" height="28" rx="6" fill={shirt} />
      <circle r="7.500" fill="#2b2320" />
      <path
        d="M5.500-4.500a7.500 7.500 0 0 1 0 9A12 12 0 0 0 5.500-4.500Z"
        fill="#d9a27c"
      />
    </svg>
  );
}

/** A rupiah note, simplified. */
export function Note({ value, colour }: { value: string; colour: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 88">
      <rect width="200" height="88" rx="5" fill={colour} />
      <rect
        x="6"
        y="6"
        width="188"
        height="76"
        rx="3"
        fill="#fff"
        fillOpacity=".2"
      />
      <g fill="none" stroke="#fff" strokeOpacity=".5">
        {[10, 17, 24, 31].map((r) => (
          <circle key={r} cx="146" cy="44" r={r} />
        ))}
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <ellipse
            key={a}
            cx="146"
            cy="44"
            rx="34"
            ry="11"
            transform={`rotate(${a} 146 44)`}
          />
        ))}
      </g>
      <text
        x="15"
        y="33"
        fill="#fff"
        fontSize="23"
        fontWeight="800"
        letterSpacing="-.6"
      >
        {value}
      </text>
      <path
        d="M15 52h62M15 61h44"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="3"
      />
    </svg>
  );
}
