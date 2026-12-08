/**
 * Contact header artwork: the envelope opens, a letter rises out of it and paper planes take off, while the ways to
 * reach us circle around. Plain SVG and CSS rendered on the server, so it is there as soon as the page is; only
 * transform and opacity move (see .cx-* in ui-extra.css), which stays smooth on slow phones.
 */
const ORBIT = [
  // email
  { color: "#15803d", pos: "left-1/2 top-[7%]", d: "M3 6h18v12H3zM3 7l9 6 9-6" },
  // call
  { color: "#d97706", pos: "left-[93%] top-1/2", d: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z" },
  // WhatsApp
  { color: "#16a34a", pos: "left-1/2 top-[93%]", d: "M4 20l1.4-4A8 8 0 1 1 8.2 18.7L4 20zM9 9c0 3.5 2.5 6 6 6l1-1.6-2.2-1-1 1c-1.2-.5-2.2-1.5-2.7-2.7l1-1-1-2.2L9 9z" },
  // visit us
  { color: "#0f766e", pos: "left-[7%] top-1/2", d: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
];

function Plane({ className }: { className: string }) {
  return (
    <g className={className}>
      <path d="M-20 -2 22 -18 8 22 -2 6z" fill="#15803d" />
      <path d="M-2 6 22 -18 -8 1z" fill="#86efac" />
    </g>
  );
}

// The artwork is on the page twice (phone and desktop copies), so it uses no SVG ids: an id would point at the hidden
// copy and the shape would not be painted.
export default function ContactArt() {
  return (
    <div aria-hidden className="cx relative mx-auto aspect-square w-full max-w-[22rem] sm:max-w-[26rem]">
      <span className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.22),rgba(190,242,100,0.1)_60%,transparent)]" />
      <span className="absolute inset-[7%] rounded-full border border-dashed border-[#15803d]/25" />
      <span className="cx-pulse absolute inset-[22%] rounded-full border border-[#22c55e]/50" />
      <span className="cx-pulse absolute inset-[22%] rounded-full border border-[#22c55e]/50" style={{ animationDelay: "2s" }} />

      <div className="cx-float absolute inset-0">
        <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
          <ellipse cx="200" cy="318" rx="96" ry="10" fill="#0a2417" opacity="0.1" />

          {/* inside of the envelope, and the flap once it is open */}
          <rect x="96" y="175" width="208" height="115" rx="12" fill="#14532d" />
          <path className="cx-flap-open" d="M98 177 200 108 302 177z" fill="#166534" stroke="#166534" strokeWidth="4" strokeLinejoin="round" />

          <svg x="0" y="0" width="400" height="288" viewBox="0 0 400 288" overflow="hidden">
            <g className="cx-letter">
              <rect x="116" y="92" width="168" height="170" rx="10" fill="#fff" stroke="#14532d" strokeOpacity="0.12" />
              <text x="200" y="132" textAnchor="middle" fontSize="23" fontWeight="700" fill="#0a2417">
                Let&apos;s talk!
              </text>
              <rect className="cx-line" x="140" y="148" width="120" height="7" rx="3.5" fill="#bbf7d0" style={{ animationDelay: "1.7s" }} />
              <rect className="cx-line" x="140" y="164" width="96" height="7" rx="3.5" fill="#bbf7d0" style={{ animationDelay: "1.85s" }} />
              <rect className="cx-line" x="140" y="180" width="108" height="7" rx="3.5" fill="#fde68a" style={{ animationDelay: "2s" }} />
            </g>
          </svg>

          {/* front pocket */}
          <path d="M96 175 200 242 304 175V278a12 12 0 0 1-12 12H108a12 12 0 0 1-12-12z" fill="#1a9d4b" />
          <path d="M96 175 200 242 100 287q-4-3-4-9z" fill="#22b558" />
          <path d="M304 175 200 242l100 45q4-3 4-9z" fill="#168a42" />
          <path d="M100 287 186 232q14-9 28 0l86 55" fill="none" stroke="#bbf7d0" strokeOpacity="0.55" strokeWidth="2" />
          {/* the flap while it is still closed */}
          <path className="cx-flap-shut" d="M96 177q0-2 4-2h200q4 0 4 2L212 245q-12 8-24 0z" fill="#34c76a" />

          <Plane className="cx-fly" />
          <Plane className="cx-fly cx-fly-2" />

          <g fill="#f59e0b">
            <circle className="cx-twinkle" cx="106" cy="118" r="4" />
            <circle className="cx-twinkle" cx="310" cy="146" r="3" style={{ animationDelay: "0.9s" }} />
            <circle className="cx-twinkle" cx="290" cy="318" r="3.5" style={{ animationDelay: "1.7s" }} />
          </g>
        </svg>
      </div>

      <div className="cx-orbit absolute inset-0">
        {ORBIT.map((o) => (
          <span key={o.color} className={`absolute aspect-square w-[13%] -translate-x-1/2 -translate-y-1/2 ${o.pos}`}>
            <span className="cx-upright grid h-full w-full place-items-center rounded-full border border-[#14532d]/10 bg-white shadow-[0_14px_26px_-14px_rgba(10,36,23,0.55)]">
              <span className="grid h-[74%] w-[74%] place-items-center rounded-full text-white" style={{ background: o.color }}>
                <svg viewBox="0 0 24 24" className="h-[56%] w-[56%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={o.d} />
                </svg>
              </span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
