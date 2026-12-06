import { defineParameterType } from 'quickpickle'
defineParameterType({ name: 'fruit', regexp: /apple|pear/, transformer: (s:string) => s.toUpperCase() })
