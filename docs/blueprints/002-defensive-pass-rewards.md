# Blueprint 002: Reward good defensive position on passes

## Problem

A defender only intercepted when he was almost on the landing spot and closer than the receiver. Jumping a route, undercutting a throw or blanketing a receiver earned nothing.

## Plan

1. Picks in flight: while the ball is low enough to reach (under 2.7 yards, after the first 0.18 s), any defender within 0.75 yards of the ball, or 1.3 when diving, gets one try per throw: intercept (50% for a human, 1.2x the difficulty rate for the computer, +15% when diving) or tip it away (35%).
2. Wider contest at the catch point: a defender within 1.3 yards of the spot (1.1 on lobs, +0.2 for a human) and no more than 0.25 yards farther than the receiver can intercept or break it up (40%).
3. Tight coverage: a defender within 2.4 yards of the spot cuts the catch chance to 50 to 85% depending on distance, and an incompletion in tight coverage reads BROKEN UP.
4. XP: 8 for a breakup or tip, 4 for tight coverage on an incompletion.
5. The landing ring turns red when a defender is within 1.5 yards of it, so the defense can see it's in position.

## Done when

- Undercutting a throw over the middle can produce a pick or a tip.
- A full solo game runs with no errors.
