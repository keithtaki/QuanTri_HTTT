import { Priority } from '@prisma/client';
const matrix: Priority[][] = [
  [Priority.P1, Priority.P2, Priority.P3],
  [Priority.P2, Priority.P3, Priority.P3],
  [Priority.P3, Priority.P3, Priority.P4],
];
export const priorityFor = (impact: number, urgency: number): Priority =>
  matrix[impact - 1][urgency - 1];
export const initialTargets: Record<Priority, { response: number; resolution: number }> = {
  P1: { response: 15, resolution: 240 },
  P2: { response: 60, resolution: 480 },
  P3: { response: 240, resolution: 1440 },
  P4: { response: 480, resolution: 2880 },
};
