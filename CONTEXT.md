# Sharjah bus finder

Helps one person get between two places in and around Sharjah by walking and taking the bus.

## Language

### Stops

**Confirmed stop**:
A bus stop whose real position is known, even if the buses that use it are not all confirmed.
_Avoid_: Mapped stop, real stop

**Estimated stop**:
A point on a route where the bus passes but the exact stop is not known. Shown to the rider as "approximate spot".
_Avoid_: Fake stop, virtual stop

**Boarding stop**:
The stop where a trip tells the rider to get on. It is not always the closest stop.
_Avoid_: Nearest stop

**Closer stop**:
A confirmed stop clearly nearer to the rider than the boarding stop, but not used by the trip. The rider is told why.

### Trips

**Trip**:
One complete way from start to destination: walks and rides, with times.
_Avoid_: Route, journey

**Route**:
A numbered bus line with a fixed path, such as Route 8.
_Avoid_: Trip

**Ride**:
One part of a trip spent on a single bus or metro line.
_Avoid_: Leg

**Change**:
Getting off one ride to take another. Walking at either end is not a change.
_Avoid_: Transfer, connection

**Main answer**:
The one trip shown first: the simplest trip, unless each extra change saves at least 10 minutes.
_Avoid_: Best route, fastest trip

**Other options**:
All other trips, hidden until the rider asks for them.
