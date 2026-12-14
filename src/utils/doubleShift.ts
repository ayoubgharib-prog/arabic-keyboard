/**
 * Creates a Double-Shift detector that triggers only on two quick, clean Shift taps
 * without any other key pressed in between (so uppercase letters like H, K, S never trigger it).
 */
export function createDoubleShiftDetector(onTrigger: () => void) {
  let shiftCleanTap = false;
  let shiftDownAt = 0;
  let lastTapAt = 0;

  const handleKeyDown = (key: string, repeat: boolean) => {
    if (key === 'Shift') {
      if (!repeat) {
        shiftCleanTap = true;
        shiftDownAt = Date.now();
      }
      return;
    }
    shiftCleanTap = false;
    lastTapAt = 0;
  };

  const handleKeyUp = (key: string) => {
    if (key !== 'Shift') return;
    const now = Date.now();
    const isCleanTap = shiftCleanTap && now - shiftDownAt <= 280;
    shiftCleanTap = false;

    if (!isCleanTap) {
      lastTapAt = 0;
      return;
    }

    if (lastTapAt > 0 && now - lastTapAt <= 380) {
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
