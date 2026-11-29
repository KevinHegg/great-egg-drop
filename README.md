# The Great Egg Drop

(Called The Great Eggscape until November 2026. It is played at
https://kevinhegg.github.io/great-egg-drop/.)

*The Queen wants an omelette. The Egg King wants his mother.*

A mobile-first physics game. The Egg King falls through the Queen's kitchen by himself: off
shelves, down drops, on to see-saws, past holes that lead to her frying pan. All the player can
do is have a straw bale thrown in: **tap, and a bale lands there a moment later.** Straw is
soft. Nothing else in a kitchen is, bar water.

This is a third try at the game, and so far it is fifteen rooms, one under another: **The
Larder**, **The Scullery**, **The Mill**, **The Buttery**, **The Cistern**, **The Servery**,
**The Cellar**, **The Bakehouse**, **The Pastry**, **The Pantry**, **The Granary**, **The
Breakfast Room**, **The Gun Room**, **The Stillroom** and **The Yard**. They were built to find out whether throwing
bales is fun, how one room hands him on to the next, and whether each room can bring a new
contraption without a new control. The house is one tall building and he falls down through it, but each room is a
short game of its own: at the bottom of a room a hen keeps a **roost**, and once he is on it he
is safe. Whatever happens further down, he starts again from the roost above, mended and with
a fresh stack of bales. The Empress Hen is at the bottom of the last room.

The two earlier games are kept as they were and published beside
this one: the six streets ridden in a cart (branch `streets`, tag `streets-v1`, at `/streets/`)
and the Queen's gauntlet (branch `gauntlet`, tag `gauntlet-v1`, at `/gauntlet/`).

## Play

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:5180](http://127.0.0.1:5180). Add `?auto` to watch the house played
properly, `?room=8` to open it at the eighth room, or `?run` to start the Great Egg Run.

- **Tap** anywhere in the kitchen and a bale is thrown there. It takes about half a second to
  arrive, so tap where he is going to be, not where he is.
- **Press and slide** to see where the bale will go before you let go.
- A few bales a room: from two to six, counted at the bottom left while he is on his way down.
  Nothing is drawn over the top of the room. **R** starts the room again, and so
  does the card at the end of a go; **♪** on a card (or **M**) mutes the sound.
- The button beside it is **the map**: every room of the house in a list, each with its sign
  (one thing that is in it: the cat, the water wheel, the boxing glove), its stars, and an
  arrow at the one he is in. A room he has been got to can be started from there, and **Menu**
  under it is the way out of the kitchen, back to the front card. Nothing is lost by leaving:
  **Continue** on the front card goes back in at the lowest roost he has been got to.
- At the top of a room he sits on a hatch until you let him go, so there is time to look
  the room over first. That is so after every go, and not only the first: a do-over waits
  for **Let him go** as well. While he sits there the camera stands back far enough to show
  **the whole room** above the bar that waits for him, and comes in again when he is let go.
  On a phone it used to show the top of the room and hide the bottom third behind that bar:
  the user, of the towers, "the camera doesn't pan to the bottom quickly enough so that the
  player does not have time to understand the visual challenge". As he falls the camera also
  goes a little ahead of him.
- **How to play** on the front card opens eight cards (nine in a tower), a drawing and a
  line or two each, with arrows, dots and a swipe to go between them (`src/guide.ts`). The
  front card itself says one line of it and no more, and the other houses are folded away
  under **Towers** until they are asked for: the user found it "cluttered and muddled".
- **A phone on its side** cannot show a house that is all height. The game stops where it
  is; the left of the screen says to turn back to portrait, and the right is the same cards.
  It is taken to be on its side when the window is wider than it is tall and no more than
  520 px high, so a desktop window is left alone.

One bale does three jobs:

1. **A cushion.** Whatever he lands on that is straw or sacks does not hurt him. A bale that
   takes a hard landing bursts, and is gone.
2. **A weight.** Dropped on the gold end of a see-saw it throws whoever is sitting on the other
   end. The higher it falls from, the harder the throw: too low and he goes nowhere, too high
   and he meets the far wall.
3. **A stopper.** Dropped in a hole in the floor, or a gap in a shelf, it fills it, and he
   rolls over the top instead of down into the pan.

The Larder has **the kitchen cat** as well, asleep at the far end of the floor with the hole
in it. The see-saw going off wakes her, and she takes a couple of seconds to get up; after
that she pounces on him, and that is the end of him. But a bale that lands on her floor once
she is awake is better than an egg: she has that instead, carries it off and goes back to
sleep on it. Straw that was lying there before she woke is nothing to her, so hers cannot be
thrown in advance; and if the first bale to land is the one meant for the hole, she has that
one, and he is in the pan.

There are **mines** here and there: improvised egg explosion devices. A mine is a red plate
let into a shelf or a floor, with a pennant over it, and it is not hidden. If he rolls on to
it, it goes off under him and that is the end of him. A bale dropped on it sets it off first,
at the cost of the bale: any time will do, so long as he is not near, because the blast
reaches a little way and will crack him and throw him. The Scullery, the Buttery and the
Cistern each have one.

The Scullery has a see-saw that will not wait for him. He crawls across its red cushion and off
the far end into a cage; a bale on its gold end while he is still on the red throws him clear.
Too soon and the plank has gone over before he gets there; too late and he is in the cage.

The Mill has a water wheel in it, and the wheel is dry, and jammed: the end of the shelf he
comes in on is in between its paddles. So he rolls off the shelf into the wheel and sits there.
Lashed under the shelf is one of the Queen's birthday rockets, and its match is on a gold pan
on the wall below it: a bale on that pan and the rocket goes, up through the hatch, and takes
the shelf with it. What the wheel does then depends on the water. A dry wheel is loose on its
axle: it gives under him and lets him down into a pan. A bale on the gold pan of the sluice
lever (a weight again) lets the water in, and a wet wheel, once it is free, turns the other way
and carries him over the top. So: the water first, then the rocket, and the rocket not before
he is off the shelf, or he goes with it. While he sits in the wheel there is time to get ready
for what comes after, though not all day: the hook comes for him there as it does anywhere.

The Buttery has a revolving door in it: a drum with one way in, at the top, and three shutters,
right, bottom and left. It starts turning once he is inside. A bale on the gold pan of its brake
stops it at the next shutter, and that shutter opens. Left is the way to the roost, and it is
barred. The bar is roped to the red board outside the right-hand shutter, and only his own
weight on that board takes it off. So he goes out on the right first, into the seat of a
see-saw in the corner; a bale on its gold end throws him back up through a flap to the top of
the door; and the second time round the brake has to go on as he passes the bottom, so that it
stops at the left. Bottom is the pan. Leave it and the clockwork runs down with him back at the
top, where the hook can reach.

The Cistern is dry. Three shelves bring him to it. A bale in the bottom
of it breaks his fall; then a bale on the gold pan lets the water in, and his bale is a raft.
The water rises to the lowest way out. That is a spout in the left wall, which runs to a pan,
unless a bale has been stood in its mouth; then it is the top of the right wall, and he rolls
off his raft and drops on to the roost. But a raft with nobody on it does not wait
at the top: let the water in before he is aboard and it is over the wall without him. An egg
does not float.

The Servery has a dumbwaiter in the middle of it, hung against a gold pan. Every bale on the
pan hauls the car up a landing, and every bale on the car's roof takes it down one. It is
wanted in three places, one after another. He comes to the shaft at the height of the car's
roof when the car is one landing up: so up it goes, to be his bridge. On the far side he comes
down to the bottom landing, where a gate is shut unless the car is there: so down it comes, to
fetch him. And the way out is from the first landing: so, once he is in it, up again. It will
not start with him half in at a door.

In the Cellar a barrel stands chocked at the top of its run, and he comes down
on the run in front of it. Half way down there is a gap with rails over it: the barrel goes
over on the rails, and he goes down between them into a bucket. A bale on the gold pan lets
the barrel go, and that has to wait until he is in the bucket. It passes over his head; beyond
the gap it rolls over a treadle that throws the bucket up and him out of it, on to the run
behind the barrel; it goes off the end, through the crates on the floor below and into the
pit with the Queen's last pan in it, which it stops. He follows it down at a crawl over a
feather bed, and wants a bale under him when he comes off the end. But not before the barrel
has been by: it flattens straw as readily as it flattens him.

In the Bakehouse, straw burns. There is a tray of embers let into the shelf under the hatch,
and an egg that rolls into it is done; a bale in it is a floor for four seconds, and then it
is ash. The shelf takes him round to a feather bed and on to the lid of a kettle, where he
stops. A bale in the fire-box under it brings it to the boil, and two seconds later the lid
goes, and he with it, across to the hob. That has a tray of embers in it too, and he is across
the room from it for longer than a bale burns: so that one is thrown while he is in the air,
not before.

In the Pastry three jellies stand one below another, and each throws whatever
comes down on it to the next; the last throws him clean over a pie and into the Queen's pan.
A bale sinks into a jelly and stops it. Stop the first or the second and he only rolls off it
on to the next, which costs a bale and nothing else; stop the last and he rolls off it on to
the crust of the pie. A bale on the gold pan opens the pie, and the four and twenty blackbirds
that come out of it carry him back across the room to the roost. Open it before he is
sitting on it and they go without him.

The Pantry has two boxing gloves on springs, each on a wall under the end of a shelf.
Whatever drops in front of one is punched, and then the glove is four seconds winding itself
back. The first puts him on a ledge across the room, which is where he has to go. The second
would put him on the Queen's griddle: a bale let fall in front of it takes the punch, and he
drops past while it winds. On the floor below a hen sits in a nest, and she is painted wood:
it is an egg trap, and the bar comes over on whatever is in it. A bale will do for that too,
and then the bar is his bridge to the roost.

The Granary is the dark room. There is a light switch on the wall under the hatch, and he
knocks it as he drops past: after that all that shows is him, a pool of light round him, the
lamp on the fan, and a bale while it is in the air. So the room is learnt before he is let
go, and bales are thrown from memory. And mice come out in the dark: their eyes gather round
a bale as soon as it is down, and in five seconds they have had it, so no bale can be thrown
long before it is wanted. There is a gap in the loft, over a pan; then the end of the loft,
where a winnowing fan on the far wall blows him across the room and down behind the floor,
unless a bale is standing in its mouth as he drops; then a gap in the floor.

The Breakfast Room has a toaster in the middle of it, and the way goes into it. A bale in the
slot is toast: he lands on it, and three seconds after it went in it pops, and he goes up with
it. With no toast in it he is on the wires. Up in the air he is going nowhere but down again,
unless the fan is blowing: it is clockwork, it hangs from the ceiling, and a bale on its gold
pan is two and a half seconds of wind, which is enough to put him over the dresser. So the
fan is started when the toast is nearly done, not when it goes in. Then a gap in the floor.

The Gun Room has a cannon on the wall with one ball in it, and a bale on its gold pan is the
match. He has two bales, and that is not enough; but a crate hangs in front of the cannon
with three more in it, and the ball goes through the crate. It goes through him as well, if
he has got down in front of it, and through a bale. After that the barrel is empty, and the
way goes into it: the next bale on the pan fires *him* across the room, where the crate was,
at the far wall. A bale stood on the bracket there is what he wants to hit, and it is put
there after the ball has gone by. Then a gap in the floor.

The Stillroom has no shelves. Under the hatch there is a stub and then nothing, down to a pan
as long as the floor. But the wall is tiled, and treacle runs down the tiles from a trough,
starting almost as he is let go: a bale thrown at a tile the treacle has covered sticks
there, leaning down towards the cupboard in the corner, and what lands on it wallows down it
and off the low end. So his way is a stair of stuck bales, laid from the top down as the
treacle gets to each tile, and it runs well ahead of him: the first two stairs can be down
before he is off the stub. A bale thrown at a dry tile falls in the pan. The last stair drops
him in at the cupboard, whose floor is as hard as any: a bale there too.

And the cupboard is a dead end. A plank lies over the way down to the roost, with a keg of
the Queen's cherry brandy under it. High on the right wall is a blasting box, of the kind a
miner has (or a coyote): a red box with a handle to push down, and the handle is a gold pan.
A bale on it drives the plunger home and is gone in a spark; the fuse burns down the wall for three seconds, where it can be
watched; and the bang takes the plank and the keg. It also shakes off every bale stuck to the
wall within reach of it, which is where the last stair goes, and throws any that is loose, the
one in the cupboard included. So the keg is lit first, the top of the stair is laid while the
fuse burns, and the last stair and the cupboard's bale wait for the bang. Left unlit, he sits
on the plank until the hook comes; lit late, he is on the keg when it goes. Six bales, one
more than it takes.

The Yard is the last room, and it is out of doors: the Queen is throwing the kitchen after
him. In three places a pot comes down every four seconds, and they keep time before he is
let go as well as after, so *when* he is let go matters. One place is where he comes down
off the first shelf. One is a gap over a pan: a pot goes through a bale as it would through
him, so the bale that bridges the gap is thrown after a pot and not before. The last is over
a feather bed he is a long time crossing: a bale laid across the two pegs above it is a roof,
for one pot.

- **Only a knock hurts him.** His shell cracks when his velocity changes sharply against
  something hard. Two cracks he can carry; the third, or one great fall, is the end of him.
  Straw is soft wherever it is: in a bale, in a bed on a floor, banked up a wall. So is a
  wheel with the water running on it, and the water in the cistern.
- **The Queen's hook has him if he stops.** It comes down from the top of the house like the
  claw in a fairground machine, and you can see it coming: four seconds of going nowhere, or
  a second and a half in a cage. It waits longer while he sits in a see-saw's seat.
- **Stars**, for each room: get him through; not a crack on him; bales to spare (one in
  each room).

### The Great Egg Run

**The Great Egg Run** on the front card is the same fifteen rooms as one game with a score.
It is locked until he has been got home through the whole house once, with any stars: the
card he comes home on says it has opened and has the button for it. (`?run` opens it without
that, for testing.)
There are fifteen eggs. An egg's cracks stay with it from room to room, and there is one cart
of straw for the house: twenty-two bales, and at each roost the bales still lying whole in the
room are forked back on to it. On a roost he does not stop: he drops straight to the hatch of
the room below and waits there to be let go.

A third crack, the pan, the cat or the hook loses that egg, and the next one starts at the top
of the same room, whole, with the cart as it was there. The cart is never emptier at the top
of a room than that room's own stack of bales (the hen makes it up), so no room has to be
tried with less straw than the ordinary house gives. The run is over at the bottom of the
house or with the fifteenth egg, and is kept if the page is shut: an egg that had been let go
counts as lost.

While a run is under way the map is only for looking at: its rooms start nothing, and beside
Back there is **Give up** (two taps), which ends the run there and scores the rooms it got
through.

- **Score.** A hundred for every room got through. At the bottom of the house, a hundred for
  every egg left and twenty-five for every bale still on the cart. A house got through always beats
  one that was not. The game says so in three places: on the last of the How to play cards, on
  the card for a lost egg (what the run is worth so far, and what the bottom adds), and line
  by line on the last card.
- **More eggs.** An egg that gets to a roost still gilded is another egg in the basket; the
  hen keeps the gold. There are two sieves, so a run can end with seventeen.

Every room is the room it was, and he goes through it the way he always did. Seven of them have
one thing more in them, and nothing else is new:

- **A hamper of straw** (the Scullery, the Bakehouse, the Breakfast Room) hangs on a rope
  where he is thrown through the air, with its three bales standing in the top of it. He goes
  through it without feeling it, and the three bales are yours: the count in the corner
  swells, and says "+3 bales from the hamper". The Gun
  Room's crate is still a crate, and still wants a cannon ball.
- **The gilder's sieve** (the Mill, the Pantry) is a hoop of gold leaf on an arm out of the
  wall, with a gold pan for a lid. A bale on the pan and it sheds; under it he is gilded, and
  the gilt takes his next knock, of any size, and is gone. Gilt he still has on the roost is
  an egg more.
- **A pail of limewash** (the Cistern, the Granary) is the same thing in white: a bale on its
  pan and it pours, and under it one crack is mended.

Played without a fault the house costs fourteen bales more than its hampers give back, and
four more buy all four pails.

## Towers

The kitchen's fifteen rooms are frozen. The question after them was the user's: "A player
masters the current 15 rooms, does the great egg run a couple of times and they are done. We
need more drops ... What about new towers with different themes but the same egg ... Can an
agent play a part in this? Given a set of primitives and a theme?" And, after playing the
first trial of one: "I would rebrand the slow tower as the windy tower ... Windy can have some
other features such as a wind tower pointed up. Maybe a weekly theme can have six or seven
floors plus a great egg run." And of the seven rooms as first made: "The new rooms for the
most part are too simple and boring. Too easy to solve." A dart gun tower is the theme they
named next: asked what a dart gun does, they chose "it shoots the egg along" and "it pops
things in his way". Asked whether to build it or first harden the Long Fall, the Crosswind
and the Toast Rack, they said: "Do all four." Both are done, and both towers have a door on
the front card.

**The Windy Tower** is at `?tower=windy` (and a button under Towers on the front card): seven rooms, in
the kitchen's look, and its own Great Egg Run. A tower is a list of rooms, a law and a run
(`src/sim/towers.ts`). The law here is `gravity: 0.35`, and everything in a room falls by it:
him, the straw, the pots. That is what makes it windy: a fan's push is the same as in the
kitchen, and now it is stronger than the fall.

- **A fan on a wall** blows him across the room: one that never stops wants a bale in its
  mouth, a clockwork one runs for two and a half seconds on a bale.
- **A wind tower** is the tower's own part (`FanDef.up`): a fan on the floor with its mouth
  to the ceiling. Its wind is stronger than the fall, so it throws him back up as far as he
  came down, and he bobs there: safe, going nowhere, with the hook on its way (slowly:
  `HOVER_IDLE`). It holds him over its mouth (`UPDRAUGHT_HOLD`). A bale on its mouth stops it,
  and when it stops the hook's count starts again. A bale that comes down on top of him in its
  mouth pins him there, and then the hook is as quick as anywhere.
- Toast goes eleven metres up, and a jelly's throw is a long slow arc.

Its rooms, in order: the Long Fall, the Crosswind, the Updraught, the Toast Rack, the Trifle,
the Flue and the Empress's Landing (toast, wind and a jelly at once). After "too simple and
boring" six of them were made again, as chains of three or four throws where each wrong move
loses him for a reason of its own:

- **The Long Fall.** He drifts down the height of the room into a gap over a pan. A bale in
  a gap is a bridge, but straw bursts under a fall that long: the gap wants two bales, one on
  the other, and the top one bursts. The gap after it he only rolls to, and one will do. No
  timing: it is the tower's first room, and the law it teaches is used again in the Toast Rack.
- **The Crosswind.** The top fan blows him into a pan, and wants stopping. Then he wallows
  to the foot of a hill with the roost at the top, and the clockwork fan blows him up it: one
  bale of wind gets him most of the way and he rolls down again, a second as the first runs
  out gets him over. (A second bale thrown early waits on the first, and winds when it is used.)
- **The Updraught.** The hatch is over a pan, and the fan at the top of the wall blows him
  clear of it and on to a wind tower: so that fan is wanted, once. The second time he comes up
  into it, it blows him off the tower and down the wall into another pan: a bale in its mouth
  after he has dropped past it. The low fan blows him off the bottom of his bounce into the
  corner, and wants a bale first of all. Then the tower holds him: a bale in the hole is a lid
  on it, and the floor rolls him home.
- **The Toast Rack.** Toast, wind, toast, wind. The roost is on a shelf thirteen yards up.
  Straw under the hatch breaks his fall (toast bursts under a long one) and tips him into a
  toaster; the low fan, wound while he is up, blows him to the far wall, and he comes down in
  straw that tips him into a second toaster three yards higher; toast from that one reaches
  the shelf, where the high fan is. Four throws, each with two seconds or more.
- **The Trifle.** A jelly throws him at a pan. A clockwork fan, wound as he comes down, blows
  him over it to a second jelly against the far wall, which would throw him back: a bale sets
  that one, and a third catches him on the tray below.
- **The Flue.** A wind tower under a hole in a sloping hearth, a toaster at the foot of the
  slope, and a wall between that and the roost. The lid lets him roll, and starts a clock: he
  is on the toaster's wires a second and a half later unless there is toast in it. The toast
  only throws him straight up and back down: the fan at the top of the wall, wound while he is
  up, blows him over.

Only the Empress's Landing is as it was first made. A tower keeps its
own stars (`eggscape:tower:<key>:v1`), and each of its rooms brings its own words
(`LevelDef.words`).

**A tower's Great Egg Run** is the kitchen's with the tower's numbers (`Tower.run`): seven
eggs and a cart of sixteen bales, a hundred a room, and eggs and bales left counted at the
bottom. It opens when the tower has been got through once. It has no hampers or pails yet,
and its score cannot be shared: the challenge pages are the kitchen's.

What makes rooms by an agent possible is **the referee** (`src/sim/referee.ts`): a player with
no script. It is told nothing about a room but its parts. It works out every place a bale
might matter (pans, sockets, jellies, see-saws, fan mouths, wherever he last came to grief),
searches the orders and times of throwing them, and says whether the room can be got through,
with how few bales, and how wide the moment for each throw is. A throw that works only at one
instant is reported as a fluke, not an answer. It found the Larder's and the Mill's intended
four throws and the Pantry's two with no script at all; it got through the Scullery only by a
fluke, so a room it cannot pass is not proved impossible. It is the reason three of the Windy
Tower's rooms were made more than once:
in the first Flue it found a way through with a wall fan and no lid; in the second Updraught,
with one bale in a clockwork fan in the first three seconds; in the third, with the top fan
stopped at once, a fall of fourteen metres and a strip of straw sixteen centimetres wide. What
it still reports and is left in: in the Updraught, a lid thrown in a window of 0.6 s on his
first way down saves the bale for the top fan; in the Trifle, the fan wound in one tenth of a
second gets him home with one bale.

**The Flue it could not pass**: nineteen minutes, fourteen thousand goes, and no way found. Its
search goes one throw at a time towards whatever gets him further, and in the Flue the lid by
itself gets him fried sooner than doing nothing does. So the Flue is held up by other means:
its three throws are in `tests/towers.test.ts`, each has two seconds or more to be made in,
and `scripts/cheap.ts` tried every place a bale might matter, alone and in pairs, on a grid
of times, and found no way through with one bale or with two. The tests now ask of every
room of the tower what the referee asks: each throw of its answer, made three eighths of a
second early or late, still gets him home whole.

### The Dart Gun Tower

`?tower=darts`: six rooms and a Great Egg Run of six eggs, under the kitchen's own gravity.
Its part is the **dart gun** (`LevelDef.darts`), and what it pops, the **balloon**
(`LevelDef.balloons`). No kitchen room and no Windy room has either. The rules, all in
`shoot()` in `src/sim/kitchen.ts`:

- A bale that comes down on a gun's gold pan fires it, and is gone. A gun fires as often as
  there is a bale for its pan. A cord is drawn from each pan to its own gun.
- A dart goes straight, at 13 m/s, until the first wall, floor, bale or other solid thing.
  It pops every balloon it passes. A balloon that was holding a bale lets it go, and it falls
  as a bale: into a gap as a bridge, on to a bracket as a stop, or on to another gun's pan,
  which fires that gun.
- A dart that passes within reach of him picks him up and carries him on its nose: but only
  from where he sits or wallows. One that meets him falling (faster than `DART_CATCH`, 4 m/s)
  goes by. It lets him go where it stops, with no speed, and he falls from there.
- A dart with nobody on it **knocks a loose bale flying**, the way the dart was going and as
  fast (`DART_KNOCK`), and stops there. A dart with him on it only stops at the bale, as it
  always did: that is what a bale on a bracket is for.
- A room can have a bale **lying in it** already (`LevelDef.laid`). It is loose like any
  other, it is not the cart's to take back in a run, and it does not burst however hard he
  lands on it.
- A balloon is soft, and he can sit on one. While he does, or while he is anywhere on a
  gun's line, or on a bale that was lying in the room, or on a see-saw floor that a bale is
  holding over, the hook is as slow as it is on a see-saw's seat (8 s); when the balloon under him is popped its count starts afresh.
- A frying pan can be one that **burns bales** (`PitDef.burns`): a loose bale that falls in
  it is gone, in flame and smoke. No pan in the kitchen is.
- A floor can be a **see-saw** (`LevelDef.tilts`): one plank of straw on a trestle, which
  lies one end down until there is a loose bale on its other half, and then goes over. He
  wallows to whichever end is down. It takes no notice of a bale on its near half, nor of
  one that is only passing.
- A **stove** (`LevelDef.stoves`) has a gold pan. A bale on the pan is gone, and for a
  second and a bit the stove breathes fire across the floor in front of it: any loose bale
  there is alight, and is ash two and a half seconds later. It does not burn him.

The rooms, and what each asks for:

| Room | The idea | Throws |
| --- | --- | --- |
| The Popgun | A dart takes him with it, and a bale on a bracket stops it over the roost | 2 |
| The Balloon Seller | The floor is a see-saw. A balloon on the gun's line stops him short of the gun, out of the dart's reach, and only a dart pops it: but the blue balloon is on the same line, and the bale it holds falls on the far half of the floor and tips it over the gun. A bale on the stove's gold pan burns that bale, the floor comes back with him on it, and the gun takes him to the roost | 3 |
| Pass the Parcel | A bale stops the first dart over a cup; a second gun takes him out of the cup to the roost | 3 |
| One Thing After Another | One bale: the top gun's dart drops a stop on the bracket and a bale on the lower gun's pan, timed for the last of the straw | 1 |
| The High Chair | The whole height of the room. Pop the balloon he sits on, and he lands on a bale lying across a stone cup, above the line of the two guns that face each other across it. Shoot the bale out from under him from the left: it goes to the frying pan on the far wall and burns. (From the right it jams between the cup and the left-hand gun's stand, across the only line that takes him down.) Then the right-hand gun takes him to the stand and lets him go; he comes down on a feather bed at the bottom, on his way to a pan; and the gun at the back of the bed takes him along the floor to the roost | 4 |
| The Birthday Party | Bracket by hand, the top gun timed, and the gun beside the cup | 3 |

These six stand on the long way, not on the referee: their answers are in
`tests/darts.test.ts` (left alone he is lost, the throws get him home whole, each is needed,
each can be made three eighths of a second early or late), `scripts/windows.ts` shows every
timed throw has 3.5 s or more, and `scripts/cheap.ts` finds no way through any of them with
fewer bales than the answer. Three cheap ways it did find were built out: a dart catching
him in mid-air (the reason for `DART_CATCH`), the lower gun of One Thing After Another fired
by hand (its ride popped the stop's balloon for itself: that balloon is now on a long
string, clear of it), and a bare bracket that rolled him into the cup (it now falls to the
wall).

The Balloon Seller was rebuilt after the user played it: "way too simple. You basically fire
the pop gun twice ... the plank at the bottom could be a lever and the blue balloon might
cause it to go up so that the pop gun is firing at the bottom of the plank and can't push
the egg into the nest, and then maybe on the right side you could have one of those fuel
tanks where you need to feed it a bale and that would burn the bale and allow the lever to
fall down, teeter-totter, to the other side ... One more challenge, probably between what is
now the first pop and the last pop." That is the room as it stands. Nothing in it is timed
closely (each throw has nine seconds or more): what it asks is the order, and he has one
bale to spare for a shot wasted on the underside of the floor.

The High Chair has been rebuilt twice after the user played it. First: "too easy. You fire
the top pop gun and then you fire the lower right pop gun and you're done", and what to do
about it: "raise the column that holds the hay bale ... so that you have to shoot that bale
off after the egg lands and if you shoot it from the right pop gun, it blocks the way for the
egg to go to the hen's nest; if you shoot it the other way ... it goes into the frying pan
and just burns, which is fine". That is where the knocked bale and the bale lying in the room
come from. Then, of the room built from that: "all the action takes place on the top half of
the room, and the bottom half is completely empty. Let's lower things and maybe rethink it a
little bit. It's still pretty easy." So it is four throws now and the whole height: the
roost is on the floor, the last gun is at the bottom, the bale does burn, and the last throw
is timed (he is on the bed at the bottom for 4 s, on his way to a pan). The gun that clears
the bale away is the one that would fry him, and the gun that takes him down is the one that
would jam the bale in his way. Shot away before he has landed on it, the bale is no cushion
and the stone cup breaks him. Windows: the knock and the ride down 7.5 s each (the hook's
patience), the last gun 4.25 s. `cheap.ts` finds no way with one bale or two. Nobody has
played this one yet either.

## Sharing

What is shared is a link, and nothing else. A phone's messages show a link as one card: the
page's own picture, playing if it is a film, with the page's name and address under it. That
card is the share card. (A picture sent with a link is a second card, and a line of words a
third: that is what was sent at first, and it was three bubbles.)

- **The invitation** ("Share the game" on the front card, "Share" on the map) is the game's
  own address. Its card: the King tips off the larder shelf, a bale lands on the ledge, and he
  comes down in it. Under it: "The Great Egg Drop".
- **The challenge** ("Share score", beside "Run again" on the card that ends a Great Egg Run
  that scored) is the address of a page for that score, `beat/3325/`. Its card: he rolls into
  the Empress Hen's nest, under "Beat my score". Under it: "Beat 3,325 on the Great Egg Run".

A card under a link can say only what the page at the link says of itself, and this is a site
of plain files, so there is a page for every score a run can end on: every twenty-fifth up to
6,000. `scripts/beat-pages.ts` makes them when the game is built, in `dist/beat/`. Each is the
game itself with other `og:` lines, and not a page that sends the visitor on. The card on a
challenge does not say the score, since one film serves them all: the name under it does.

The game opened as one of those pages (or with `?beat=3325` on its own address, which is how
a score with no page is sent) opens on a card for the challenge instead of the front card.
What that card says depends on who has followed the link:

- **the house not yet finished:** what opens the Great Egg Run (all fifteen rooms, any stars,
  and how many are done), and a button into the kitchen;
- **a run under way:** that run is offered, since it can beat the score as well as a new one;
- **otherwise:** a button that starts the Great Egg Run, and the player's own best.

Each has "To the front door" as well. The score is kept, so the card that ends the next run
says whether it was beaten, and by how much it fell short if not.

Where there is no share sheet (a desktop browser), the link is copied instead.

Each card is a still (`public/share/<kind>.png`, the `og:image`) and a film of three to five
seconds (`<kind>.mp4`, the `og:video`: H.264, 800 by 1000, 300 to 500 KB). Each shows one
small scene with a camera that does not move. To make them again, after a change to a room or
to the cards (`src/share-card.ts`, `src/share-build.ts`, `src/share-mp4.ts`):

```bash
npm run dev                      # in one terminal
npm run share:cards              # in another: plays the scenes in headless Chrome, which encodes them
```

`public/share/card.png` is the wide still, for the places that want one (`twitter:image`). The
address in the `og:` lines of `index.html` and at the foot of the cards (`share-build.ts`) has
to be changed by hand if the game moves, and the cards made again.

## Development

```bash
npm run typecheck
npm test                         # headless: winnable, not by doing nothing, replays exact
npx tsx scripts/kitchen.ts       # one run, event by event; throws as time:x,y
                                 #   npx tsx scripts/kitchen.ts 1.2:2.9,22.8 2:-1.1,18.9 4.8:0,24.2
                                 #   npx tsx scripts/kitchen.ts room=scullery 0.3:1.3,28.5 2.7:-3,24
                                 #   npx tsx scripts/kitchen.ts room=mill 0.3:1.75,30 3:-3.15,27.1 3.4:3.2,21.2 4.5:0.6,19.2
                                 #   npx tsx scripts/kitchen.ts room=buttery 0.3:-0.7,29.5 7:1.7,20.4 14.6:-0.7,29.5
                                 #   npx tsx scripts/kitchen.ts room=cistern 1:0.6,19 2:-0.6,19.5 9.5:-1.5,27.2
                                 #   npx tsx scripts/kitchen.ts room=servery 0.3:2.9,26.2 5.7:0,22 8.4:2.9,26.2
                                 #   npx tsx scripts/kitchen.ts room=cellar 6:3.15,28.6 11:-2.75,18
                                 #   npx tsx scripts/kitchen.ts room=bakehouse 0.5:-0.6,28 7.5:-0.2,23 10.3:0.9,20.5
                                 #   npx tsx scripts/kitchen.ts room=pastry 1:-0.9,20.6 9:3.1,24
                                 #   npx tsx scripts/kitchen.ts room=pantry 1:0.3,15.3 5.5:-2.4,21.05
                                 #   npx tsx scripts/kitchen.ts room=granary 1.2:1,27.1 4.5:3,24.8 8.6:0.6,20.6
                                 #   npx tsx scripts/kitchen.ts room=breakfast 3.4:-0.6,24.5 5.8:1.95,28 9:0.4,20.4
                                 #   npx tsx scripts/kitchen.ts room=gunroom 0.5:-3.1,27 2:3.2,26 7:-3.1,27 10:-0.4,20
                                 #   npx tsx scripts/kitchen.ts room=stillroom 0.3:3.15,26.4 1.7:-1.35,26.9 3.3:-0.45,25.3 4.9:0.45,23.7 6:2,22.6
                                 #   npx tsx scripts/kitchen.ts room=yard wait=2.58 1.3:-0.4,24.2 3.1:-2.35,25.6
                                 #   (wait= runs the yard's sky for that long before he is let go)
npx tsx scripts/referee.ts larder mill        # the referee on kitchen rooms (minutes for the hard ones)
npx tsx scripts/referee.ts tower=windy        # ... on every room of a tower, or tower=windy low-wind
npx tsx scripts/trace.ts windy low-wind 0.3:3,27 6:3.1,19.5   # one go at a tower room, event by event
npx tsx scripts/cheap.ts windy low-flue       # is there a way through a tower room with one bale, or two
npx tsx scripts/windows.ts toy-after "3.2,26@4.5;0;0;9"   # how wide is the moment for a throw (any tower's room)
npx tsx scripts/rooms.ts all     # rooms.html: every room in section, with his path through it
                                 #   npx tsx scripts/rooms.ts run mill pantry   (the Great Egg Run's rooms)
npm run build
npm run check                    # typecheck, tests and build
```

```
src/sim/      rules and physics, headless (Rapier 3D held to one plane, fixed 60 Hz, no DOM,
              no Math.random)
  kitchen.ts    the rooms, the egg, the bales, the see-saws, the water wheel, the revolving
                door, the cistern, the dumbwaiter, the barrel, the mines, the embers and the
                kettle, the jellies and the pie, the toaster, the cannon, the treacle, the
                holes, the hook and the one rule
  pilot.ts      a scripted player for each room, for tests and ?auto
  towers.ts     other houses: a list of rooms, a law and a run (the Windy Tower, under low gravity; the Dart Gun Tower)
  referee.ts    a player with no script: can this room be got through, and how tight is it
src/render/   PlayCanvas view; reads the sim, never writes it
  stage.ts      the kitchen as a doll's house with its front off
src/audio.ts  every sound, synthesised; presentation only
src/main.ts   screens, HUD, the map, touch, the frame loop
```
