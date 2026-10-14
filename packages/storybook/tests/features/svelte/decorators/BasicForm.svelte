<script>
  /** @type {{ children?: import('svelte').Snippet }} */
  let { children } = $props();

  /** @param {SubmitEvent} e */
  function onsubmit(e) {
    // Keep the story in place instead of navigating the preview iframe.
    e.preventDefault();
  }
</script>

<form class="basic-form" {onsubmit}>
  <label>
    Name
    <input type="text" name="name" />
  </label>
  {@render children?.()}
</form>

<style>
  .basic-form {
    display: flex;
    align-items: center;
    gap: 1em;
    font: 0.875rem sans-serif;
  }
</style>
