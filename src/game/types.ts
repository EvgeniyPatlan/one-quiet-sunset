export type LevelType = 'Quick' | 'Fix' | 'Write' | 'Build' | 'Detective' | 'Order' | 'Panic';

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
    };

export interface Level {
  readonly id: string;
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
