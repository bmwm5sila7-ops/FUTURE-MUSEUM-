import React from 'react';

interface ExhibitSchematicProps {
  schematicId: string;
  accentHex?: string;
}

/**
 * Custom architectural technical blueprint illustrations for all 15 exhibits,
 * used in the Gallery Catalog cards for crisp zero-404 vector clarity.
 */
export const ExhibitSchematic: React.FC<ExhibitSchematicProps> = ({
  schematicId,
  accentHex = '#1E3A8A',
}) => {
  const stroke = accentHex;
  const muted = '#94A3B8';

  return (
    <svg
      viewBox="0 0 240 150"
      className="w-full h-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle architectural blueprint grid */}
      <defs>
        <pattern id={`grid-${schematicId}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="240" height="150" fill="#F8FAFC" />
      <rect width="240" height="150" fill={`url(#grid-${schematicId})`} />

      {schematicId === 'james-webb' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="120,118 52,96 120,76 188,96" fill="#E2E8F0" fillOpacity="0.6" />
          <polygon points="120,126 58,104 120,86 182,104" stroke={muted} />
          <polygon points="120,30 134,38 134,54 120,62 106,54 106,38" fill="#FEF08A" fillOpacity="0.7" />
          <polygon points="92,46 106,54 106,70 92,78 78,70 78,54" fill="#FEF08A" fillOpacity="0.7" />
          <polygon points="148,46 162,54 162,70 148,78 134,70 134,54" fill="#FEF08A" fillOpacity="0.7" />
          <line x1="120" y1="30" x2="120" y2="16" />
          <line x1="92" y1="78" x2="120" y2="16" stroke={muted} />
          <line x1="148" y1="78" x2="120" y2="16" stroke={muted} />
          <circle cx="120" cy="16" r="4" fill={stroke} />
        </g>
      )}

      {schematicId === 'saturn-system' && (
        <g stroke={stroke} strokeWidth="1.6">
          <circle cx="120" cy="75" r="28" fill="#E2E8F0" fillOpacity="0.7" />
          <ellipse cx="120" cy="75" rx="76" ry="20" transform="rotate(-18 120 75)" />
          <ellipse cx="120" cy="75" rx="62" ry="15" transform="rotate(-18 120 75)" stroke={muted} />
          <circle cx="188" cy="48" r="5" fill={stroke} />
          <circle cx="62" cy="98" r="3" fill={muted} />
        </g>
      )}

      {schematicId === 'mars-rover' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <rect x="78" y="62" width="74" height="24" rx="2" fill="#E2E8F0" fillOpacity="0.7" />
          <line x1="138" y1="62" x2="138" y2="34" />
          <rect x="130" y="26" width="20" height="10" rx="2" fill="#FFFFFF" />
          <circle cx="86" cy="106" r="12" fill="#FFFFFF" />
          <circle cx="120" cy="106" r="12" fill="#FFFFFF" />
          <circle cx="154" cy="106" r="12" fill="#FFFFFF" />
          <path d="M86 94 L104 86 L120 94 L138 86 L154 94" stroke={muted} />
          <path d="M152 74 L178 68 L186 86" />
          <circle cx="186" cy="89" r="5" fill={stroke} />
        </g>
      )}

      {schematicId === 'humanoid-atlas' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="120" cy="30" r="11" fill="#FFFFFF" />
          <line x1="114" y1="29" x2="126" y2="29" strokeWidth="2.5" />
          <rect x="102" y="46" width="36" height="36" rx="4" fill="#E2E8F0" fillOpacity="0.7" />
          <path d="M102 52 L84 72 L88 94" />
          <path d="M138 52 L156 72 L152 94" />
          <path d="M110 82 L106 126 L98 128" />
          <path d="M130 82 L134 126 L142 128" />
          <line x1="80" y1="130" x2="160" y2="130" stroke={muted} />
        </g>
      )}

      {schematicId === 'industrial-arm' && (
        <g stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="76" y="114" width="44" height="14" rx="2" fill="#E2E8F0" />
          <path d="M98 114 L82 64 L134 42 L158 68" />
          <circle cx="98" cy="110" r="6" fill="#FFFFFF" />
          <circle cx="82" cy="64" r="7" fill="#FFFFFF" />
          <circle cx="134" cy="42" r="6" fill="#FFFFFF" />
          <path d="M152 72 L158 68 L166 74 M156 80 L158 68 L162 82" />
          <rect x="150" y="106" width="18" height="18" stroke={muted} fill="#DBEAFE" />
        </g>
      )}

      {schematicId === 'quadruped-scout' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="76" y="58" width="88" height="22" rx="4" fill="#E2E8F0" fillOpacity="0.8" />
          <rect x="136" y="42" width="18" height="14" rx="2" fill="#FFFFFF" />
          <path d="M88 80 L76 102 L84 124" />
          <path d="M102 80 L94 102 L102 124" />
          <path d="M140 80 L132 102 L140 124" />
          <path d="M154 80 L148 102 L156 124" />
          <line x1="60" y1="126" x2="180" y2="126" stroke={muted} />
        </g>
      )}

      {schematicId === 'maglev-hyperloop' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M44 82 Q70 52 122 52 L192 52 Q204 52 204 82 Z" fill="#E2E8F0" fillOpacity="0.8" />
          <line x1="74" y1="64" x2="188" y2="64" strokeWidth="3" />
          <line x1="36" y1="98" x2="204" y2="98" stroke={muted} strokeDasharray="6 4" />
          <rect x="36" y="106" width="168" height="14" fill="#CBD5E1" fillOpacity="0.5" />
        </g>
      )}

      {schematicId === 'aero-hypercar' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M40 94 Q54 72 94 64 Q134 56 172 72 L202 84 L198 98 L40 98 Z" fill="#E2E8F0" fillOpacity="0.8" />
          <circle cx="78" cy="98" r="16" fill="#FFFFFF" />
          <circle cx="78" cy="98" r="8" stroke={muted} />
          <circle cx="166" cy="98" r="16" fill="#FFFFFF" />
          <circle cx="166" cy="98" r="8" stroke={muted} />
          <path d="M186 76 L204 64 L208 68" />
        </g>
      )}

      {schematicId === 'evtol-airtaxi' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
          <ellipse cx="120" cy="82" rx="44" ry="18" fill="#E2E8F0" fillOpacity="0.8" />
          <line x1="44" y1="64" x2="196" y2="64" strokeWidth="2.5" />
          <ellipse cx="52" cy="54" rx="18" ry="4" fill="#FFFFFF" />
          <ellipse cx="92" cy="54" rx="18" ry="4" fill="#FFFFFF" />
          <ellipse cx="148" cy="54" rx="18" ry="4" fill="#FFFFFF" />
          <ellipse cx="188" cy="54" rx="18" ry="4" fill="#FFFFFF" />
          <path d="M92 100 L86 114 L154 114 L148 100" stroke={muted} />
        </g>
      )}

      {schematicId === 'quantum-cryostat' && (
        <g stroke={stroke} strokeWidth="1.5">
          <line x1="70" y1="24" x2="170" y2="24" strokeWidth="2.5" />
          <line x1="84" y1="24" x2="84" y2="112" stroke={muted} />
          <line x1="156" y1="24" x2="156" y2="112" stroke={muted} />
          <ellipse cx="120" cy="40" rx="42" ry="7" fill="#FEF08A" fillOpacity="0.7" />
          <ellipse cx="120" cy="58" rx="34" ry="6" fill="#FEF08A" fillOpacity="0.7" />
          <ellipse cx="120" cy="76" rx="26" ry="5" fill="#FEF08A" fillOpacity="0.7" />
          <ellipse cx="120" cy="94" rx="18" ry="4" fill="#FEF08A" fillOpacity="0.7" />
          <rect x="110" y="106" width="20" height="14" fill="#DBEAFE" />
        </g>
      )}

      {schematicId === 'neural-optic-cube' && (
        <g stroke={stroke} strokeWidth="1.5">
          <rect x="78" y="34" width="84" height="84" fill="#DBEAFE" fillOpacity="0.35" />
          <line x1="78" y1="62" x2="162" y2="62" stroke={muted} />
          <line x1="78" y1="90" x2="162" y2="90" stroke={muted} />
          <line x1="106" y1="34" x2="106" y2="118" stroke={muted} />
          <line x1="134" y1="34" x2="134" y2="118" stroke={muted} />
          <circle cx="106" cy="62" r="4" fill={stroke} />
          <circle cx="134" cy="62" r="4" fill={stroke} />
          <circle cx="106" cy="90" r="4" fill={stroke} />
          <circle cx="134" cy="90" r="4" fill={stroke} />
          <circle cx="120" cy="76" r="6" fill="#38BDF8" />
        </g>
      )}

      {schematicId === 'bio-hologram-deck' && (
        <g stroke={stroke} strokeWidth="1.6">
          <rect x="82" y="108" width="76" height="20" rx="3" fill="#E2E8F0" />
          <path d="M100 100 C140 84, 100 66, 140 50 C100 34, 140 24, 100 20" />
          <path d="M140 100 C100 84, 140 66, 100 50 C140 34, 100 24, 140 20" stroke={muted} />
          <line x1="106" y1="88" x2="134" y2="88" stroke={muted} />
          <line x1="106" y1="68" x2="134" y2="68" stroke={muted} />
          <line x1="106" y1="48" x2="134" y2="48" stroke={muted} />
        </g>
      )}

      {schematicId === 'antikythera' && (
        <g stroke={stroke} strokeWidth="1.6">
          <circle cx="106" cy="76" r="34" fill="#FEF3C7" fillOpacity="0.6" />
          <circle cx="106" cy="76" r="22" stroke={muted} strokeDasharray="4 3" />
          <circle cx="150" cy="54" r="18" fill="#E2E8F0" fillOpacity="0.7" />
          <circle cx="148" cy="98" r="14" fill="#E2E8F0" fillOpacity="0.7" />
          <line x1="106" y1="76" x2="130" y2="54" strokeWidth="2.2" />
        </g>
      )}

      {schematicId === 'davinci-ornithopter' && (
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M120 80 Q76 34 32 54 Q66 90 120 84" fill="#FEF3C7" fillOpacity="0.6" />
          <path d="M120 80 Q164 34 208 54 Q174 90 120 84" fill="#FEF3C7" fillOpacity="0.6" />
          <line x1="120" y1="42" x2="120" y2="122" strokeWidth="2" />
          <circle cx="120" cy="84" r="10" fill="#FFFFFF" />
        </g>
      )}

      {schematicId === 'galileo-telescope' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round">
          <line x1="72" y1="86" x2="176" y2="42" strokeWidth="7" stroke="#CBD5E1" />
          <line x1="72" y1="86" x2="176" y2="42" strokeWidth="2" />
          <line x1="124" y1="64" x2="96" y2="126" stroke={muted} />
          <line x1="124" y1="64" x2="124" y2="128" stroke={muted} />
          <line x1="124" y1="64" x2="152" y2="126" stroke={muted} />
          <circle cx="124" cy="64" r="16" stroke={stroke} strokeDasharray="3 3" />
        </g>
      )}
    </svg>
  );
};
