<script setup>
import { ref } from 'vue';

const count = ref(0);
</script>

<template>
  <div class="click-counter">
    <div @click="count++">
      <slot />
    </div>
    <output aria-live="polite">Clicks: {{ count }}</output>
  </div>
</template>

<style scoped>
.click-counter {
  display: flex;
  align-items: center;
  gap: 1em;
}
output {
  font: 0.875rem sans-serif;
}
</style>
