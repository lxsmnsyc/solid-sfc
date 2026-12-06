```tsx
import { createSignal as _createSignal, createMemo as _createMemo, Show as _Show } from 'solid-js';

export default function Counter() {
  let [count, setCount] = _createSignal(0);
  const doubled = _createMemo(() => count() * 2);

  return (
    <>
      <button onClick={() => (setCount(current => current += 1))}>
        {count()} × 2 = {doubled()}
      </button>

      <_Show when={count() > 4}>
        <p>That is a lot of clicks.</p>
      </_Show>
    </>
  );
}
```
