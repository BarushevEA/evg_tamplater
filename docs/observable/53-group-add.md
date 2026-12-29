# `.add(listener[, errorHandler])`

Add a listener to the group subscription returned by `pipe().group()`.

## Syntax

- Form: `group.add(listener, errorHandler)`.

## Example

No dedicated code example is given in the cited Details range. Usage (1027–1086) registers multiple listeners via separate `.add()` calls — `group.add(...)` for Listener 1, Listener 2 and Listener 3 (1054–1056) — sharing the single pipe-chain execution, so `next(5)` gives `25` to all three with `transformCount = 1` (1058–1064). An optional second argument is a per-listener error handler (1072–1078): listener 1 throws on `x < 0` and its handler receives `(data, err)`. `next(5)` reaches both listeners; `next(-1)` makes listener 1 throw while listener 2 still receives (1084–1085) — a throwing listener does not block other listeners.

## Notes

- README:1132.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits (13 `.add(` hits are non-group receivers).
- No representative — do not invent.
- Usage-only: no §Methods entry — only mentioned inside the `group()` row (README:1132, "added via `.add()`"); outside the 49 §Methods rows.
- Adds a listener to the group subscription returned by `pipe().group()`; multiple listeners are registered via separate `.add()` calls and share the single pipe-chain execution.
- Optional second argument is a per-listener error handler; it receives `(data, err)`.
- A throwing listener does not block other listeners: `next(5)` reaches both listeners; `next(-1)` makes listener 1 throw while listener 2 still receives.
- Return value is not stated in the README / unstated.
