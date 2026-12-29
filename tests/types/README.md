# Type checker

How to run it and how to write types: [CONTRIBUTING.md](../../CONTRIBUTING.md#types).

- `check.mjs` copies the code to a temporary folder without `?v=`, which the compiler cannot follow, checks the working tree and the base commit there, and reports the difference.
- `engine.mjs` turns `@export` and `extern service` in the Blood source into `EngineExports` and `EngineImports`.
- The types of the room messages come from `pipeline/blood/protocol.mjs`.
- `declarations/` holds the types written by hand.

## Numbered readouts

`jogo_numero(h, k)`, `pagina_relato(k, ...)` and `pagina_texto(id, ...)` still take any number. A module generated from the Blood source fits here without a change to the checker, if it is a `.js` file under `game/` that exists when the check runs, with this shape:

```js
/** Numbers the page can ask for. */
export const Readout = /** @type {const} */ ({ ready: 0, drawCalls: 1 });
/** @typedef {typeof Readout[keyof typeof Readout]} ReadoutId */
```

Once the page uses only those names, `engineTypes()` can give `k` the type `ReadoutId`, and a loose number becomes an error.
