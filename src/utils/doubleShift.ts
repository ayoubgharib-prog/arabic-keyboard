/**
 * Creates a Double-Shift detector that triggers only on two clean Shift taps
 * without any other key or modifier (Ctrl/Alt/Meta) pressed in between.
 */
export function createDoubleShiftDetector(onTrigger: () => void) {
  let shiftCleanTap = false;
  let shiftDownAt = 0;
  let lastTapAt = 0;

  const MAX_TAP_DURATION_MS = 500;
  const MAX_DOUBLE_TAP_GAP_MS = 650;

  const isShiftKey = (key: string, code?: string) =>
    key === 'Shift' || code === 'ShiftLeft' || code === 'ShiftRight';

  const handleKeyDown = (
    key: string,
    repeat: boolean,
    code?: string,
    hasOtherModifier?: boolean
  ) => {
    if (hasOtherModifier) {
      shiftCleanTap = false;
      lastTapAt = 0;
      return;
    }
    if (isShiftKey(key, code)) {
      if (!repeat) {
        shiftCleanTap = true;
        shiftDownAt = Date.now();
      }
      return;
    }
    shiftCleanTap = false;
    lastTapAt = 0;
  };

  const handleKeyUp = (key: string, code?: string, hasOtherModifier?: boolean) => {
    if (hasOtherModifier) {
      shiftCleanTap = false;
      lastTapAt = 0;
      return;
    }
    if (!isShiftKey(key, code)) return;
    const now = Date.now();
    const isCleanTap = shiftCleanTap && now - shiftDownAt <= MAX_TAP_DURATION_MS;
    shiftCleanTap = false;

    if (!isCleanTap) {
      lastTapAt = 0;
      return;
    }

    if (lastTapAt > 0 && now - lastTapAt <= MAX_DOUBLE_TAP_GAP_MS) {
      lastTapAt = 0;
      onTrigger();
    } else {
      lastTapAt = now;
    }
  };

  const reset = () => {
    shiftCleanTap = false;
    shiftDownAt = 0;
    lastTapAt = 0;
  };

  return { handleKeyDown, handleKeyUp, reset };
}
