import ClickCounterComponent from './ClickCounter.vue';
import BasicFormComponent from './BasicForm.vue';

export const ClickCounter = () => ({
  components: { ClickCounter: ClickCounterComponent },
  template: '<ClickCounter><story /></ClickCounter>',
});
export const BasicForm = () => ({
  components: { BasicForm: BasicFormComponent },
  template: '<BasicForm><story /></BasicForm>',
});
