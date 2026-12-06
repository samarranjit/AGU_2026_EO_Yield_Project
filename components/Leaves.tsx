/** Shared SVG: a soybean trifoliate, drawn as three ovate leaflets. */
export default function LeafDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="leaf-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7A9B86" />
          <stop offset="55%" stopColor="#5E8070" />
          <stop offset="100%" stopColor="#3F6554" />
        </linearGradient>
        <linearGradient id="leaf-fill-lite" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A8C0B0" />
          <stop offset="100%" stopColor="#6E937F" />
        </linearGradient>
        <path
          id="leaflet"
          d="M0 0 C-7 -6 -22 -26 -17 -56 C-13 -74 -5 -84 0 -88 C5 -84 13 -74 17 -56 C22 -26 7 -6 0 0 Z"
        />
        <g id="tri">
          <path d="M0 2 L0 -22" stroke="#1E4636" strokeWidth="2.4" strokeLinecap="round" />
          <g transform="translate(0 -22)">
            <g transform="rotate(-58) scale(0.78)">
              <use href="#leaflet" fill="url(#leaf-fill-lite)" />
              <path d="M0 -2 L0 -72" stroke="#4A6F5C" strokeWidth="1.15" opacity="0.7" />
            </g>
            <g transform="rotate(58) scale(0.78)">
              <use href="#leaflet" fill="url(#leaf-fill-lite)" />
              <path d="M0 -2 L0 -72" stroke="#4A6F5C" strokeWidth="1.15" opacity="0.7" />
            </g>
            <use href="#leaflet" fill="url(#leaf-fill)" />
            <path d="M0 -2 L0 -78" stroke="#2F5344" strokeWidth="1.35" opacity="0.75" />
          </g>
        </g>
        <g id="tri-far">
          <use href="#tri" fillOpacity="1" />
        </g>
      </defs>
    </svg>
  );
}
