export interface GameComponentProps {
  level: number; // 1-10
  race?: boolean; // fixed parameters for the weekly benchmark
  onDone: (result: { score: number; detail?: Record<string, number> }) => void;
}
