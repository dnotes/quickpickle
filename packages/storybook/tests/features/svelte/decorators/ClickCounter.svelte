<script>
  /** @type {{ children?: import('svelte').Snippet }} */
  let { children } = $props();

  let count = $state(0);

  /** @param {MouseEvent} e */
  function onclick(e) {
    count++
  }
</script>

<div class="click-counter">
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div {onclick}>
    {@render children?.()}
  </div>
  <output aria-live="polite">Clicks: {count}</output>
</div>

<style>
  .click-counter {
    display: flex;
    align-items: center;
    gap: 1em;
  }
  output {
    font: 0.875rem sans-serif;
  }
</style>
