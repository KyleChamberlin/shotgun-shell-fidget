# 20. Shape every part to print without supports

Date: 2026-12-30

## Status

Accepted

## Context

Kyle wants parts that print without supports: nobody should have to cut them out of a joint.

## Decision

Every part is modelled in the position it prints in. Surfaces lean out no more than about 45 degrees. A ceiling that
cannot be avoided is a short bridge.

## Consequences

- Some shapes have to be split or turned over in use.
- This is a design rule, not a result. Only a print shows that it worked.
