export type Attempt = {
  id: string;
  done: boolean;
  remaining: number;
  position: number;
  answers: Record<number, number | null>;
  flags: Record<number, boolean>;
  result?: {
    score: number;
    review: { correct: number; why: string; chosen: number | null }[];
  };
};
