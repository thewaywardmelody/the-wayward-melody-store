export enum SwipeDirection {
  LEFT = "left",
  RIGHT = "right",
  UP = "up",
  DOWN = "down",
}

enum SwipeInputType {
  MOUSE = "mouse",
  TOUCH = "touch",
}

const DISABLE_VERTICAL_SWIPE = true;
const DISABLE_HORIZONTAL_SWIPE = false;
const MIN_DIST_NEEDED_FOR_SWIPE = 12;

interface PointerPosition {
  x: number;
  y: number;
  type: SwipeInputType;
}

const getFirstPointer = (event: TouchEvent | MouseEvent): PointerPosition | null => {
  let touches: TouchList | MouseEvent[] = (event as TouchEvent).targetTouches;
  let type = SwipeInputType.TOUCH;
  if (!touches || touches.length <= 0) {
    touches = (event as TouchEvent).changedTouches;
  }
  if (!touches || touches.length <= 0) {
    touches = (event as TouchEvent).touches;
  }
  if (!touches || touches.length <= 0) {
    touches = [event as MouseEvent];
    type = SwipeInputType.MOUSE;
  }
  if (touches.length <= 0) return null;

  const firstTouch = touches[0];
  return { x: firstTouch.clientX, y: firstTouch.clientY, type };
};

export const addSwipeListener = (
  node: HTMLElement,
  onSwipe: (direction: SwipeDirection) => void,
  onClick: () => void,
): void => {
  let xDown = -1;
  let yDown = -1;

  const handlePointerDown = (event: TouchEvent | MouseEvent): void => {
    const pointer = getFirstPointer(event);
    if (!pointer) return;
    xDown = pointer.x;
    yDown = pointer.y;

    // Mouse drags on images start a native drag, which fights the gesture.
    if (pointer.type === SwipeInputType.MOUSE) {
      event.preventDefault();
    }
  };

  const handlePointerUp = (event: TouchEvent | MouseEvent): void => {
    if (xDown < 0 || yDown < 0) return;

    const pointer = getFirstPointer(event);
    if (!pointer) return;

    const xDiff = pointer.x - xDown;
    const yDiff = pointer.y - yDown;
    xDown = -1;
    yDown = -1;

    if (Math.abs(xDiff) + Math.abs(yDiff) < MIN_DIST_NEEDED_FOR_SWIPE) {
      onClick();
      return;
    }

    const horizontalDominant = Math.abs(xDiff) > Math.abs(yDiff);
    if (horizontalDominant && !DISABLE_HORIZONTAL_SWIPE) {
      event.preventDefault();
      event.stopPropagation();
      onSwipe(xDiff > 0 ? SwipeDirection.RIGHT : SwipeDirection.LEFT);
      return;
    }

    if (!horizontalDominant && !DISABLE_VERTICAL_SWIPE) {
      event.preventDefault();
      event.stopPropagation();
      onSwipe(yDiff > 0 ? SwipeDirection.DOWN : SwipeDirection.UP);
    }
  };

  node.addEventListener("touchstart", handlePointerDown, false);
  node.addEventListener("touchend", handlePointerUp, false);
  node.addEventListener("mousedown", handlePointerDown, false);
  node.addEventListener("mouseup", handlePointerUp, false);
};
