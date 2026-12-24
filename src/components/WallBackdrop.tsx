import React from 'react';

interface WallBackdropProps {
  pageTheme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const WallBackdrop: React.FC<WallBackdropProps> = ({
  pageTheme,
  onToggleTheme,
}) => {
  const isDark = pageTheme === 'dark';

  return (
    <>
      <div className="wall-plaster" aria-hidden="true" />
      <div className="wall-mottle" aria-hidden="true" />
      <div className="wall-light" aria-hidden="true" />
      <div className="wall-night" aria-hidden="true" />

      <svg
        className="wall-leaves"
        viewBox="0 0 500 450"
        aria-hidden="true"
        fill="currentColor"
      >
        <g className="b1">
          <path d="M520 20Q325.0 45.0 130 190" stroke="currentColor" strokeWidth="5" fill="none" />
          <path transform="translate(497 23) rotate(110)" d="M0 0Q19 -12 38 0Q19 12 0 0" />
          <path transform="translate(474 28) rotate(214)" d="M0 0Q18 -11 36 0Q18 11 0 0" />
          <path transform="translate(451 33) rotate(103)" d="M0 0Q21 -14 43 0Q21 14 0 0" />
          <path transform="translate(428 38) rotate(193)" d="M0 0Q23 -15 46 0Q23 15 0 0" />
          <path transform="translate(405 45) rotate(120)" d="M0 0Q22 -14 44 0Q22 14 0 0" />
          <path transform="translate(382 53) rotate(194)" d="M0 0Q18 -12 36 0Q18 12 0 0" />
          <path transform="translate(359 61) rotate(107)" d="M0 0Q27 -17 54 0Q27 17 0 0" />
          <path transform="translate(336 70) rotate(196)" d="M0 0Q20 -13 39 0Q20 13 0 0" />
          <path transform="translate(314 80) rotate(99)" d="M0 0Q28 -18 57 0Q28 18 0 0" />
          <path transform="translate(291 91) rotate(212)" d="M0 0Q22 -14 44 0Q22 14 0 0" />
          <path transform="translate(268 103) rotate(87)" d="M0 0Q18 -11 35 0Q18 11 0 0" />
          <path transform="translate(245 115) rotate(221)" d="M0 0Q20 -13 41 0Q20 13 0 0" />
          <path transform="translate(222 128) rotate(116)" d="M0 0Q18 -12 37 0Q18 12 0 0" />
          <path transform="translate(199 143) rotate(202)" d="M0 0Q27 -17 54 0Q27 17 0 0" />
          <path transform="translate(176 158) rotate(115)" d="M0 0Q24 -15 48 0Q24 15 0 0" />
          <path transform="translate(153 173) rotate(214)" d="M0 0Q21 -14 43 0Q21 14 0 0" />
          <path transform="translate(130 190) rotate(102)" d="M0 0Q18 -11 36 0Q18 11 0 0" />
        </g>
        <g className="b2">
          <path d="M510 90Q380.0 210.0 250 370" stroke="currentColor" strokeWidth="5" fill="none" />
          <path transform="translate(490 109) rotate(96)" d="M0 0Q19 -12 39 0Q19 12 0 0" />
          <path transform="translate(470 128) rotate(192)" d="M0 0Q22 -14 44 0Q22 14 0 0" />
          <path transform="translate(450 148) rotate(87)" d="M0 0Q24 -15 48 0Q24 15 0 0" />
          <path transform="translate(430 168) rotate(184)" d="M0 0Q21 -13 41 0Q21 13 0 0" />
          <path transform="translate(410 188) rotate(70)" d="M0 0Q25 -16 51 0Q25 16 0 0" />
          <path transform="translate(390 209) rotate(176)" d="M0 0Q24 -15 48 0Q24 15 0 0" />
          <path transform="translate(370 231) rotate(79)" d="M0 0Q28 -18 55 0Q28 18 0 0" />
          <path transform="translate(350 253) rotate(193)" d="M0 0Q20 -13 41 0Q20 13 0 0" />
          <path transform="translate(330 275) rotate(64)" d="M0 0Q18 -12 37 0Q18 12 0 0" />
          <path transform="translate(310 298) rotate(183)" d="M0 0Q26 -17 52 0Q26 17 0 0" />
          <path transform="translate(290 322) rotate(93)" d="M0 0Q23 -15 46 0Q23 15 0 0" />
          <path transform="translate(270 346) rotate(169)" d="M0 0Q25 -16 50 0Q25 16 0 0" />
          <path transform="translate(250 370) rotate(71)" d="M0 0Q24 -15 48 0Q24 15 0 0" />
        </g>
      </svg>

      <button
        type="button"
        className="wall-switch"
        aria-pressed={isDark}
        aria-label={isDark ? 'تشغيل الضوء (الوضع الفاتح)' : 'إطفاء الضوء (الوضع المظلم)'}
        title={isDark ? 'تشغيل الضوء (الوضع الفاتح)' : 'إطفاء الضوء (الوضع المظلم)'}
        onClick={onToggleTheme}
      />
    </>
  );
};
