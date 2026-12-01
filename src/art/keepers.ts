// The camp keepers, from docs/art/Keepers.dc.html.
import type { CampId } from '../game/types';

export const KEEPERS: Readonly<Record<CampId, string>> = {
  linux:
    '<path d="M20 190 Q14 90 90 88 Q166 90 160 190Z" fill="#4c5866"/>' +
    '<path d="M56 190 Q52 120 90 118 Q128 120 124 190Z" fill="#cfd7dd"/>' +
    '<circle cx="44" cy="24" r="16" fill="#2c3640"/>' +
    '<circle cx="136" cy="24" r="16" fill="#2c3640"/>' +
    '<path d="M34 62 Q36 10 90 10 Q144 10 146 62 Q142 110 90 114 Q38 110 34 62Z" fill="#f4f8fa"/>' +
    '<path d="M50 22 Q68 12 72 40 L70 90 Q52 84 50 22Z M130 22 Q112 12 108 40 L110 90 Q128 84 130 22Z" fill="#2c3640"/>' +
    '<circle cx="62" cy="58" r="5" fill="#fff"/>' +
    '<circle cx="118" cy="58" r="5" fill="#fff"/>' +
    '<ellipse cx="90" cy="88" rx="10" ry="7" fill="#2c3640"/>' +
    '<path d="M78 104 H102" stroke="#2c3640" stroke-width="4"/>',
  network:
    '<path d="M10 210 Q0 100 90 96 Q180 100 170 210Z" fill="#7c6a94"/>' +
    '<path d="M28 80 Q20 12 90 12 Q160 12 152 80 Q150 128 90 130 Q30 128 28 80Z" fill="#9480ad"/>' +
    '<path d="M28 68 L0 54 L24 92Z M152 68 L180 54 L156 92Z" fill="#9480ad"/>' +
    '<circle cx="66" cy="62" r="12" fill="#fff"/>' +
    '<circle cx="114" cy="62" r="12" fill="#fff"/>' +
    '<circle cx="68" cy="64" r="5" fill="#14354a"/>' +
    '<circle cx="112" cy="64" r="5" fill="#14354a"/>' +
    '<path d="M54 100 H126" stroke="#14354a" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M64 100 L72 84 L80 100Z M100 100 L108 84 L116 100Z" fill="#fff"/>' +
    '<rect x="44" y="150" width="92" height="40" rx="6" fill="#ffd27a"/>' +
    '<text x="90" y="178" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="24" fill="#14354a">200 OK</text>',
  mysql:
    '<path d="M34 200 Q24 110 90 106 Q156 110 146 200Z" fill="#8d5f47"/>' +
    '<path d="M60 200 Q56 134 90 132 Q124 134 120 200Z" fill="#e9cfae"/>' +
    '<path d="M146 188 Q196 190 190 150 Q176 164 142 166Z" fill="#7b4f3a"/>' +
    '<circle cx="48" cy="30" r="13" fill="#7b4f3a"/>' +
    '<circle cx="132" cy="30" r="13" fill="#7b4f3a"/>' +
    '<path d="M36 64 Q38 16 90 16 Q142 16 144 64 Q140 118 90 120 Q40 118 36 64Z" fill="#8d5f47"/>' +
    '<ellipse cx="90" cy="90" rx="32" ry="22" fill="#e9cfae"/>' +
    '<circle cx="66" cy="56" r="12" fill="#fff"/>' +
    '<circle cx="114" cy="56" r="12" fill="#fff"/>' +
    '<circle cx="66" cy="58" r="4" fill="#14354a"/>' +
    '<circle cx="114" cy="58" r="4" fill="#14354a"/>' +
    '<ellipse cx="90" cy="80" rx="9" ry="6" fill="#14354a"/>' +
    '<path d="M74 100 q8 -8 16 0 q8 8 16 0" fill="none" stroke="#14354a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M152 34 q10 16 0 22 q-10 -6 0 -22Z" fill="#5fb3d6"/>',
  mongo:
    '<path d="M6 210 Q-6 150 22 120 Q10 70 56 52 Q70 10 108 36 Q160 30 156 84 Q190 120 168 156 Q182 196 166 210Z" fill="#5d8f4e"/>' +
    '<circle cx="40" cy="96" r="14" fill="#77ab63"/>' +
    '<circle cx="134" cy="72" r="18" fill="#77ab63"/>' +
    '<circle cx="120" cy="170" r="16" fill="#77ab63"/>' +
    '<circle cx="48" cy="168" r="12" fill="#77ab63"/>' +
    '<path d="M92 34 Q86 6 70 2 M92 34 Q104 4 124 6" fill="none" stroke="#3f6a38" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="70" cy="114" r="9" fill="#14354a"/>' +
    '<circle cx="112" cy="110" r="13" fill="#14354a"/>' +
    '<circle cx="116" cy="106" r="4" fill="#fff"/>' +
    '<circle cx="73" cy="111" r="3" fill="#fff"/>' +
    '<path d="M74 140 Q92 160 114 138" fill="none" stroke="#14354a" stroke-width="6" stroke-linecap="round"/>',
  postgres:
    '<path d="M40 190 V206 H66 V190Z M130 190 V206 H156 V190Z" fill="#8aa06a"/>' +
    '<path d="M16 192 Q20 92 98 90 Q176 92 180 192Z" fill="#5b4a3a"/>' +
    '<path d="M98 104 L130 128 L120 166 H76 L66 128Z" fill="#7a6550"/>' +
    '<path d="M142 124 Q150 70 190 70 Q226 74 220 110 Q212 138 172 136Z" fill="#a8bd84"/>' +
    '<circle cx="188" cy="98" r="13" fill="#fff" stroke="#14354a" stroke-width="4"/>' +
    '<circle cx="214" cy="98" r="10" fill="#fff" stroke="#14354a" stroke-width="4"/>' +
    '<circle cx="190" cy="99" r="4" fill="#14354a"/>' +
    '<circle cx="215" cy="99" r="3.5" fill="#14354a"/>' +
    '<path d="M188 122 H208" stroke="#14354a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M166 72 L194 56 L222 72 L194 84Z" fill="#14354a"/>',
  valkey:
    '<path d="M100 110 Q40 40 0 50 Q30 96 84 136Z M110 110 Q170 30 214 44 Q186 96 130 134Z" fill="#2c3f5c"/>' +
    '<path d="M66 120 Q72 70 108 70 Q148 72 146 124 Q140 172 106 176 Q70 170 66 120Z" fill="#3a5276"/>' +
    '<path d="M84 130 Q88 108 108 108 Q128 110 126 136 Q122 164 106 166 Q88 160 84 130Z" fill="#e6eef2"/>' +
    '<path d="M90 172 L76 206 L104 182 L130 206 L122 172Z" fill="#2c3f5c"/>' +
    '<circle cx="92" cy="94" r="9" fill="#fff"/>' +
    '<circle cx="122" cy="94" r="9" fill="#fff"/>' +
    '<circle cx="90" cy="92" r="4" fill="#14354a"/>' +
    '<circle cx="125" cy="97" r="4" fill="#14354a"/>' +
    '<path d="M100 104 L116 104 L108 118Z" fill="#f0a63c"/>',
  cloud:
    '<path d="M34 170 Q-4 160 10 122 Q16 92 52 96 Q60 46 112 54 Q150 40 172 82 Q214 78 216 122 Q220 168 176 172Z" fill="#fff"/>' +
    '<path d="M34 170 Q10 164 8 140 Q60 160 120 152 Q180 150 216 130 Q214 168 176 172Z" fill="#cddae2"/>' +
    '<circle cx="92" cy="104" r="7" fill="#14354a"/>' +
    '<circle cx="136" cy="104" r="7" fill="#14354a"/>' +
    '<circle cx="136" cy="104" r="17" fill="none" stroke="#c99a5b" stroke-width="5"/>' +
    '<path d="M150 116 Q160 140 152 160" fill="none" stroke="#c99a5b" stroke-width="3"/>' +
    '<path d="M100 130 Q114 138 128 130" fill="none" stroke="#14354a" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M78 56 H148 V48 H136 V6 H90 V48 H78Z" fill="#14354a"/>' +
    '<rect x="90" y="36" width="46" height="10" fill="#e8663d"/>',
};

export const MARMOT =
  '<path d="M22 212 Q12 110 90 106 Q168 110 158 212Z" fill="#a67c52"/>' +
  '<path d="M54 212 Q50 140 90 138 Q130 140 126 212Z" fill="#e3c79c"/>' +
  '<circle cx="46" cy="34" r="12" fill="#8a6340"/>' +
  '<circle cx="134" cy="34" r="12" fill="#8a6340"/>' +
  '<path d="M34 70 Q36 20 90 20 Q144 20 146 70 Q142 122 90 124 Q38 122 34 70Z" fill="#a67c52"/>' +
  '<path d="M54 56 H80 M100 56 H126" stroke="#f4f8fa" stroke-width="9" stroke-linecap="round"/>' +
  '<circle cx="68" cy="74" r="6" fill="#14354a"/>' +
  '<circle cx="112" cy="74" r="6" fill="#14354a"/>' +
  '<ellipse cx="90" cy="88" rx="10" ry="7" fill="#14354a"/>' +
  '<rect x="83" y="98" width="6" height="12" fill="#fff"/>' +
  '<rect x="91" y="98" width="6" height="12" fill="#fff"/>' +
  '<rect x="118" y="160" width="62" height="46" rx="6" fill="#f0c65a"/>' +
  '<path d="M118 174 H180 M118 192 H180" stroke="#b98a2c" stroke-width="5"/>';
