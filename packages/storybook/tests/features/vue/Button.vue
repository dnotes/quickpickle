<script setup>
defineProps({
  primary: Boolean,
  type: { type: String, default: 'button' },
});
</script>

<template>
  <button :type="type" :class="{ primary }">
    <slot />
  </button>
</template>

<style scoped>
.primary {
  padding: 5px 9px;
  background: slateblue;
  color: white;
}
</style>
