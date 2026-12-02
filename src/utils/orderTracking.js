// Seconds after payment when each stage starts. Sped up for the demo.
export const TRACKING_STAGES = [
  { id: "confirmed", label: "Order confirmed", emoji: "🧾", startsAt: 0 },
  { id: "preparing", label: "Preparing your food", emoji: "👩‍🍳", startsAt: 5 },
  { id: "onTheWay", label: "On its way", emoji: "🛵", startsAt: 12 },
  { id: "delivered", label: "Delivered", emoji: "🎉", startsAt: 22 },
];

export function currentStageIndex(placedAt, now) {
  const elapsed = (now - placedAt) / 1000;
  const index = TRACKING_STAGES.findLastIndex((stage) => elapsed >= stage.startsAt);
  return Math.max(index, 0);
}
