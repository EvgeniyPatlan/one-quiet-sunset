import type { CommandCheck } from './commands';

export type LevelType = 'Quick' | 'Fix' | 'Write' | 'Build' | 'Detective' | 'Order' | 'Panic';

export type CampId = 'linux' | 'network' | 'mysql' | 'mongo' | 'postgres' | 'valkey' | 'cloud';

/** One row of a SQL result, as text. */
export type Row = readonly (string | null)[];

/** An option without a disaster is the right answer. */
export interface ChoiceOption {
  readonly text: string;
  readonly disaster?: string;
}

export type Answer =
  | { readonly kind: 'choice'; readonly options: readonly ChoiceOption[] }
  | {
      readonly kind: 'pieces';
      readonly accepted: readonly (readonly string[])[];
      readonly decoys: readonly string[];
      readonly disaster: string;
    }
  /** Steps are listed in the right order. */
  | { readonly kind: 'order'; readonly steps: readonly string[]; readonly disaster: string }
  | {
      readonly kind: 'match';
      readonly pairs: readonly (readonly [left: string, right: string])[];
      readonly disaster: string;
    }
  | { readonly kind: 'command'; readonly check: CommandCheck; readonly reference: string; readonly disaster: string }
  | {
      readonly kind: 'sql';
      readonly reference: string;
      readonly rows: readonly Row[];
      /** The right rows shown by another column, which deserves a nudge, not a disaster. */
      readonly almost?: readonly Row[];
      readonly disaster: string;
    };

export interface Level {
  readonly id: string;
  readonly camp: CampId;
  readonly name: string;
  readonly type: LevelType;
  readonly scene: string;
  readonly code?: string;
  readonly task: string;
  readonly answer: Answer;
  readonly reason?: string;
  readonly hay: readonly [string, string];
  readonly success: string;
}
