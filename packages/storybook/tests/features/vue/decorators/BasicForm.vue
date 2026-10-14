<template>
  <!-- `.prevent` keeps the story in place instead of navigating the preview iframe. -->
  <form class="basic-form" @submit.prevent>
    <label>
      Name
      <input type="text" name="name" />
    </label>
    <slot />
  </form>
</template>

<style scoped>
.basic-form {
  display: flex;
  align-items: center;
  gap: 1em;
  font: 0.875rem sans-serif;
}
</style>
