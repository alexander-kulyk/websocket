export interface User {
  id: string;
  name: string;
  emoji: string;
  joinedAt: Date;
}

export interface ReactionCounts {
  thumbsUp: number;
  heart: number;
  celebration: number;
}

export interface DrawingPoint {
  x: number;
  y: number;
  color: string;
  lineWidth: number;
  timestamp: number;
}