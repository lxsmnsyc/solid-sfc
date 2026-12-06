```html
<script>
  let count = $signal(0);
  const doubled = $memo(count * 2);
</script>

<button onClick=(() => (count += 1))>
  {count} × 2 = {doubled}
</button>

#if (count > 4) {
  <p>That is a lot of clicks.</p>
}
```
