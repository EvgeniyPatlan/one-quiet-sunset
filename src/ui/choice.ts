import { UI } from '../content/ui';
import { button, el } from './dom';

interface ChoiceProps {
  readonly texts: readonly string[];
  readonly order: readonly number[];
  readonly chosen: number | undefined;
  readonly onChoose: (index: number) => void;
}

export function choiceView({ texts, order, chosen, onChoose }: ChoiceProps): HTMLElement {
  const options = order.map((index) =>
    button({
      label: texts[index] ?? '',
      key: `option-${index}`,
      className: 'option',
      pressed: chosen === index,
      onPress: () => onChoose(index),
    }),
  );
  return el('div', { class: 'options', 'data-zone': 'options', role: 'group', 'aria-label': UI.optionsLabel }, options);
}
