# `.isDestroyed`

Read-only field showing the kill state of the observer. Returns
`boolean`.

## Syntax

- Form: `observable$.isDestroyed`.
- A read-only field, not a method call; it takes no arguments.

## Example

No example is given in the source. This is a `§Methods`-only entry.

## Notes

- README:1106.
- Implemented: true. Recommended: true.
- Marking: `used-outside-apps`; 1 hit on `Observable` (other 8 are
  local flags).
- Representative: `libs/TickGenerator/AbstractGenerator.ts:10`.
- Read-only field showing whether the observable has been destroyed.
