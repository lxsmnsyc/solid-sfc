```html
<script>
  let progress = $signal(40);
</script>

<style>
  .bar {
    width: ${progress}%;
    background: royalblue;
  }
</style>

<div class="bar" />
```
