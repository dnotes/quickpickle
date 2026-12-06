import { h } from 'vue';
import ClickCounterComponent from './ClickCounter.vue';
import BasicFormComponent from './BasicForm.vue';

// Render functions, rather than templates, so Vue doesn't compile templates in the browser.
// Each decorator wraps the story in its component's default slot.
const wrapIn = (Wrapper) => (storyFn) => {
  const Story = storyFn();
  return { render: () => h(Wrapper, null, { default: () => h(Story) }) };
};

export const ClickCounter = wrapIn(ClickCounterComponent);
export const BasicForm = wrapIn(BasicFormComponent);
