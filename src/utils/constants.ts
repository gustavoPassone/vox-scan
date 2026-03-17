export const CONSTANTS = {
  POINT_RADIUS: 15, // Slightly smaller for better UX
  CLICK_RADIUS: 40,
  LINE_WIDTH: 3,
  COLORS: {
    FILL: "rgba(128, 128, 128, 0.4)",
    STROKE: "rgba(0, 150, 255, 0.9)",
    DRAG: "rgba(255, 0, 0, 0.9)",
  },
  MAX_MB: 50,
  LOUPE: { SIZE: 140, ZOOM: 3 },
};

export interface Point {
  x: number;
  y: number;
}
