export default function TrainSchematic() {
  return (
    <svg aria-hidden="true" viewBox="0 0 410 176" className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-[36%] text-[hsl(var(--rail-ink))] md:block" preserveAspectRatio="xMaxYMax meet" fill="none">
      <defs>
        <pattern id="rail-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 22V0h22" stroke="currentColor" strokeOpacity=".17" strokeWidth="1" />
        </pattern>
      </defs>
      <path d="M58 0h352v176H58z" fill="url(#rail-grid)" />
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 140h372M66 147h326" strokeOpacity=".47" />
        <path d="M57 129h28m-10-10h14m18-54h44m178 0h48" strokeOpacity=".43" />
        <path d="M387 78H171c-24 0-38 8-51 22l-18 20c-4 5-1 9 6 9h279V78Z" fill="hsl(var(--rail-panel))" strokeOpacity=".8" strokeWidth="1.6" />
        <path d="M107 115h280m-242-30H387m-218 44h43m79 0h43" strokeOpacity=".65" strokeWidth="1.4" />
        <path d="m120 100-9 10h28l16-19c-14 0-27 2-35 9Z" fill="currentColor" fillOpacity=".15" strokeOpacity=".7" strokeWidth="1.4" />
        <path d="M173 93h19v36h-19zm160 0h19v36h-19z" strokeOpacity=".68" strokeWidth="1.4" />
        <path d="M205 93h23v14h-23zm32 0h23v14h-23zm32 0h23v14h-23zm32 0h19v14h-19zm63 0h23v14h-23z" fill="currentColor" fillOpacity=".12" strokeOpacity=".65" strokeWidth="1.4" />
        <path d="M140 129a8 8 0 0 0 16 0m63 0a8 8 0 0 0 16 0m68 0a8 8 0 0 0 16 0m50 0a8 8 0 0 0 16 0" strokeOpacity=".8" strokeWidth="1.5" />
        <path d="M184 58h146M184 53v10m146-10v10" strokeOpacity=".4" strokeDasharray="3 3" />
      </g>
    </svg>
  );
}
