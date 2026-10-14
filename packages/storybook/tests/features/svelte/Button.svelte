<script>
  let {
    primary,
    type = "button",
    children,
    ...rest
  } = $props();
</script>

<button {type} class:primary {...rest}>
  {@render children?.()}
</button>

<style>
  .primary {
    padding: 5px 9px;
    background: slateblue;
    color: white;
  }
</style>