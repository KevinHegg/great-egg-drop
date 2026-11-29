# The Great Egg Drop: working rules

The game was The Great Eggscape until the user renamed it on 2026-11-28 ("let's go with the
great egg drop"): it says what happens, and it is the school challenge of cushioning a falling
egg. The repository was renamed `great-egg-drop` the same day, so the game is at
`kevinhegg.github.io/great-egg-drop/` (the build takes its base path from the repository's
name); the old `/eggscape/` address is gone, which the user accepted as the only player so
far. The local folder, the package name and the storage key still say `eggscape`, the last so
that saved games carry over. No domain is registered yet (greateggdrop.com was free that day). The scored mode is still The Great Egg Run.

A mobile-first physics game. The Egg King falls through the Queen's kitchen by himself, and the
player's only move is to tap a place and have a straw bale thrown there. Prototype stage: fifteen
rooms, The Larder, The Scullery, The Mill, The Buttery, The Cistern, The Servery, The Cellar,
The Bakehouse, The Pastry, The Pantry, The Granary, The Breakfast Room, The Gun Room, The
Stillroom and The Yard, built to find out whether that one verb is fun,
how one room hands him on to the next, and whether a room can bring a new contraption without
a new control. The user's verdict on the Larder alone: "This is good."; on the first two
rooms: "These are playing well."; on the first nine: "These all play well."; on the
Stillroom: "a little too fiddly", and once eased "works but is a bit boring" (it has a keg of
cherry brandy now; see its notes below). There is no verdict yet
on the Breakfast Room or the Gun Room.

Two earlier games are frozen and published beside this one. Do not merge them back or change
them in passing; they are kept as they were on purpose.

- `gauntlet` (tag `gauntlet-v1`), at `/gauntlet/`: pick three machines, ride the Queen's gauntlet.
- `streets` (tag `streets-v1`), at `/streets/`: six streets ridden in a cart with a gun, eggs
  and a brake. The user's verdict on it: "like so many different games". That is the thing
  not to do again.

## Core promises

- One input, one rule. The input is a tap that throws a bale; the rule is that only a sharp
  knock against something hard hurts him. Do not add a second control, a second kind of shot
  or a second way of being hurt without the user asking for it.
- He is never steered. He moves by gravity and by what the machine does to him.
- A bale takes `BALE_FLIGHT` to arrive. That delay is where the skill is: lead him.
- One bale, three jobs, and a room should ask for all three: a cushion (soft things waive the
  knock; a landing of `BURST` or more bursts the bale), a weight (a see-saw), and a stopper (a
  hole to the pan). Bales are few (`bales` in `LevelDef`), so one spent on safety is one not
  there later.
- A wrong turn ends in a frying pan (`pits`; one may be `hung` under a gap in a shelf); the
  right way ends in the Empress Hen's nest.
- The house is one tall building, and it plays as a chain of short rooms. The user: "It would
  be harsh to play for a long time in a single long vertical scroller and then have to start
  over. We would need way points." So every room ends on a roost (`ends: "roost"`), which is
  the waypoint, and a failure never costs more than the room it happened in. Each room is a
  `Game` of its own with its own bales, and he arrives mended; nothing carries over but the
  stars. `LEVELS` is the house from the top down: a room is written as if it stood where the
  Larder does and then `lowered` a `STOREY`, so the view can show the house as one and pan
  down it. The room below starts on a hatch under the roost above (`hatch`), and waits for
  the player to let him go.
- Rooms get harder by asking for more in less time and with less to spare (`bales`, `spare`),
  not by new controls. But a thing the player has to do must be seen and must be possible.
  The user, of the Scullery's first gap: "There's very little time to plug the hole,
  especially because you can't see what's going on." It now gives about two seconds, not one.
- Each new room brings a new contraption that the same bale works. The user: "ultimately
  we're gonna need more than just levers that toss the egg through the air", and suggested a
  water wheel that is stuck and a bale that releases the water. The Mill is that: a bale on
  the pan of a sluice lever (`WheelDef.pan`) lets the water in, `RACE` seconds later it is on
  the wheel, and the wheel then turns at `WHEEL_TURN` and carries him over. Dry, the wheel is
  loose on its axle and his own weight turns it the wrong way, into a pan. What building it
  taught:
  - Nothing he could come to rest on may be within reach of a paddle. A shelf beside the
    wheel caught him, and the next paddle came down and pinned him there for good. Now the
    wheel drops him, on to a bed of straw well below it.
  - Paddles are slippery (`setFriction(0.2)`, combined by the lesser). Between two rough ones
    he wedged like a cork and went all the way round into the pan.
  - A paddle sometimes meets him at the lip and carries him clean over the top, so a splash
    board hangs beside the wheel to bring him down on the straw anyway.
  - A wheel with the water on it counts as soft, like straw. He lands in it hard enough to
    crack otherwise, and nobody thinks of water as a knock.
  - The time the wheel has him is time for the player to get ready for what follows. A room
    can use a contraption's own slowness that way.
  - Then the user wanted one more thing in it: "I wonder if we can have the starting plank
    jammed into the wheel so it won't move when the water comes down. Maybe an acme coyote
    style bottle rocket that lights when a bale heats up next to it on the grill and ignite
    it? This may be to contrived." Of four ideas put to them they said "Build number 1!!":
    the rocket, and no grill. `WheelDef.jam` is the shelf he comes in on (it is not in
    `blocks` any more: the wheel owns it), a rocket lashed under it, and a gold pan for the
    rocket's match. A bale on the pan and `unjam()` takes the shelf away at once and lets the
    wheel turn. In the code the Mill's own constant is `WEDGE` and the view's is `Wedge`,
    because `JAM` is the Stillroom's jam pan.
    - What makes it a decision: the shelf is the one he walks in on. Fired while he is on it
      he goes with it (`rocket.rode`, thrown at `ROCKET_TOSS`). Fired with no water on the
      wheel, the freed wheel is a dry wheel, and that is the pan. So water first, then the
      rocket once he is sitting in the wheel.
    - While the shelf has the wheel he can sit in it, so it counts as waiting: the hook
      comes at `SEAT_IDLE`, and firing the rocket starts the hook's count again. Measured:
      he is in the wheel at about 2.6 s; the rocket gets him home whole fired from about 2 s
      to 9 s; the water can go in at any time before the rocket, and a moment (`RACE`) before
      it is better.
    - Five bales, four needed. In the Great Egg Run it costs no more straw than it did: the
      rocket's bale is gone with the match, but the three others are forked back on the cart.
    - Not done, and offered to the user as something for later: the shelf coming down again
      across the hole in the floor.
- When he is caught, it is by the Queen's hook: a wooden claw on a rope that comes down from
  the top of the house, closes on him and hauls him out through the top. The user, of the
  cook that used to walk on: "it takes too long for the cook to come along and the visuals
  are not that compelling", and asked for "those metal hooks that you find at grocery stores
  that children use to try to capture a toy". `game.hook` is how far down it is (0 to 1) and
  the view only draws that, so the player sees it coming. It comes for him after `IDLE`
  seconds of going nowhere (`SEAT_IDLE` in a see-saw's seat, where waiting is the game), or
  `CAGE` seconds in a cage (`cages`), which is a place that means he has been had.
- Timing can be the puzzle. The user: "you need to time the dropping of the bail, so if you
  wait until the egg comes to rest, the egg will run A different direction and end up
  trapped." The Scullery's second see-saw is that (`pass: true`): its cushion has no lip, he
  crosses it at a fixed `CRAWL` and goes off the end into a cage, and a bale on the gold end
  while he is on the cushion throws him clear. What building it taught:
  - Everything about it is a rule, or the window moves about: the crawl is a set speed while
    he is over the cushion (damping gave a different dwell every time), the plank goes over
    at once when a bale touches it (`SNAP`, set once: setting it every step batted him), and
    the throw is one speed (`throw`), not the bale's.
  - The gold arm is longer than a bale, or the bale props itself on the floor beside it.
  - Tap to throw is about 1.2 s, so the window has to open before he is on the cushion and
    still be open a second after: it is two seconds and more, and `npm test` holds it there.
  - Test it with him arriving in more than one way (a cushion bale that burst, one that did
    not): he comes on a fifth of a second apart.
- A hole he must not jump is cut level, with upright sides (`DRAIN`). On a sloping floor he
  cleared an open hole about two times in five after a long fall.
- The Buttery's contraption is a revolving door (`DoorDef`), from the user: "a revolving door
  that lets the egg out in different places depending on some action the user takes". A
  drum, open at the top, with shutters right, bottom and left (`SHUTTER`). It turns at
  `DOOR_TURN` once he is in it; a bale on the brake's pan stops it at the next quarter and
  opens that quarter's shutter. So when the bale lands is where he comes out. The first
  version let him out on the left for one well-timed bale, and the user said: "room four is
  too easy. We need the spinning wheel to be more puzzling." Now the left-hand shutter, the
  way to the roost, is barred (`DoorDef.bar`), and the bar is roped to a red board outside
  the right-hand shutter that only his own weight works. So he goes out on the right, into
  the seat of a see-saw in the corner, is thrown back up through a one-way flap (`FlapDef`)
  on to a shelf that runs down into the top of the door, goes round again, and is let out
  on the left. Three bales (brake, see-saw, brake) and one loop; nothing shorter gets him
  home, and `npm test` holds that. What building it taught:
  - Where the door stops is counted from where the leaves stood when he came in
    (`gate.wound`), not from where they began: the second time round they have already
    been a quarter.
  - Coming back in at the top starts it again: the shutter comes down, the brake comes
    off, and the bale that was on its pan is thrown away (`release`).
  - A see-saw with `throw` set always throws alike, from the middle of its seat, and its
    lip is taken out of his way while it does: coming round behind him it batted him off
    line every time. Switch a collider on a moving body off with its collision groups;
    `setEnabled(false)` left its contacts in place for a step.
  - The plank's weight (a ball on the pivot that touches nothing) still answered shape
    queries, so `free` called every seat beside a pivot taken. They are skipped now.
  - The door is moved, not pushed: a kinematic body turned a set angle each step, stopped
    exactly on a quarter. A free one never stopped where it was meant to.
  - Its leaves are quilted (soft). He drops into it hard enough to crack otherwise.
  - A brake put on before he is in still has to let him out: it stops at the first quarter.
  - With no brake he would ride for ever, so the clockwork runs down after `DOOR_LAPS` with
    him at the top, which is shut below him, and the hook has him.
  - No bale may be thrown into the drum (`free` refuses it).
- The Cistern's contraption is water (`TankDef`). The sluice lets it in and it rises at
  `RISE` to the lowest way out: a spout low in one wall, which runs to a pan, or, with a
  bale stood on end in the spout, the top of the other wall, which is the way to the nest.
  A bale in it floats, by rule: it is held in the middle, carried up with the water, and
  at a way out it leans so that he rolls off. An egg does not float. So: a bale in the dry
  cistern before he drops in (cushion, then raft), a bale in the spout (stopper), and a
  bale on the sluice pan (weight). The catch is the order: a raft with nobody on it does
  not wait at a way out, the water takes it (`WASH`), so the water has to be kept back
  until he is aboard. That stops all three being thrown at once. Three shelves bring him
  to it, which is the time there is to set up. Bales in a cistern do not burst.
- The Servery's contraption is a dumbwaiter (`LiftDef`): a kinematic car that goes where the
  bales send it, one landing up for each bale on its pan and one down for each on its roof,
  at `LIFT_SPEED`. Bales that land on either are made fast (`held`) and never burst. A tap
  anywhere in the shaft is a bale for the roof. Bridge, fetch, up: three bales in an order
  that cannot be thrown at once.
  - The car has its own doors, and rails along its roof, that are shut whenever it is moving
    or not against a way through the shaft. Without them a rising floor rubbed him against
    the corner of an opening and cracked him. They are shut for him alone (collision groups):
    a bale for the roof is wider than the rails are apart.
  - It will not start while he is half in at a door (`astride`), and waits for him.
  - A gate stands across each landing he leaves or comes in by, shut unless the car is there.
    Without the one at the way out, three bales stacked on the roof at the bottom were a
    staircase to it. Random play (three or four bales, hundreds of runs) found that.
- The Cellar's contraption is a barrel (`BarrelDef`): fixed until a bale is on its pan, then a
  free ball that nothing stops. Its rails over the gap are for it alone (collision groups);
  over the treadle it throws whoever is in the bucket, by rule, at `toss`; faster than
  `BARREL_HURT` it flattens him and any bale it touches; the crates are taken out of its way
  as it reaches them; and in the pit it is steered to the middle, fixed, and lidded with
  boards, because a round barrel left a notch he sat in. So: the pan only when he is in the
  bucket, and the cushion under the end of the run only once the barrel has gone by. The
  feather bed beyond the gap (`MatDef`) is what gives time for that; the hint for it is
  said when the crates go, not before, or it is an invitation to have the bale flattened.
- A mine (`MineDef`) is a plate in the face of a shelf with no collider of its own: it is a
  rule, not a body. Him within reach of the plate: broken. A loose bale on it: the bale and
  the mine are both gone, and if he is within `MINE_BLAST` he is cracked and thrown. A tap
  about a mine lays the bale on its plate (`aim`). It is a job that can be done at any time
  before he gets there, so it costs a bale and attention, not timing: a room that gets one
  gets a bale more. What is said about it is said while he sits ready on the hatch (`#brief`),
  twice in a sitting, because once he is let go there is no time to read. The user's idea
  (2026-11-27): "IEDs, improvised egg explosion devices", "don't need to be hidden".
- The Bakehouse's rule is that straw burns (`HearthDef`): a bale whose middle is over a tray
  of embers is alight at once and ash `BURN` seconds later, and until then it is a floor like
  any other bale. An egg on the embers themselves is done. So a bale there has a time it must
  not be thrown before, as well as one it must not be thrown after: the first thing in the
  house that punishes being early. The first tray is reached inside `BURN` seconds, so that
  the lesson is seen before it is paid for; the last is not.
  - The kettle (`KettleDef`) is a seat with a hearth under it. `BOIL` seconds after a bale
    is alight there the lid goes, and whoever is on it is thrown from the middle of it at a
    speed that is always the same (`launch`). Lit before he is on it, it blows at nothing,
    and wants another bale.
- The Pastry's jellies (`JellyDef`) throw him by rule, from the middle of the jelly and
  always alike, so the chain from one to the next cannot drift. A bale that touches one sinks
  in and is gone, and after that the jelly is a feather bed with a lean to it.
  - The low side of each hangs over the next, and between them they roof the nest. Before
    that, a stopped jelly let him fall past the others and straight into the straw of the
    nest: one bale, three stars. Random play found it in a hundred runs.
  - One that throws him three times running with no other in between gives up and sets
    itself: two bales stood on the pie were a wall he came back off for ever.
  - The pie (`PieDef`) is a seat. A bale on its pan takes the crust away and, if he is on
    it, hands him to the blackbirds: `FLOCK` seconds along a spline (`along`) with gravity
    off, over the last jelly, under the one above and down into the nest. An open pie with
    nobody carried is a cage.
- The Larder's cat (`CatDef`) is kinematic and has no collider: she keeps to the back of
  her floor and he goes by in front. A see-saw's throw wakes her (or his coming down on her
  floor). The first bale that lands in her box after that (or up to `CAT_NAP` before, so a
  quick one-two counts) she leaps on, and it is gone; with none, `CAT_STIR` seconds after
  waking she leaps on him, `CAT_LEAP` seconds in the air and coming down where he is, not
  where he was.
  - The user said the Larder was too easy and asked for "another challenge", "maybe
    something new". The cat is that: the Larder's first three bales can be thrown at
    leisure, and hers cannot. It now takes four bales of five, with one to spare.
  - A bale thrown ahead of time is not hers, which is what stops all four going down at the
    start; and she will take the bale out of the hole if that is the first to land.
- The Pantry's gloves (`GloveDef`) punch by rule: whatever is in front of one (`near`..`far`
  out from the wall, at its height) when it is wound is thrown from `from` with `toss`
  (`launch`), and it is `WIND` seconds winding back. A loose bale in front of it takes the
  punch and is gone.
  - Each glove is under the END of a shelf, not along one: he crawls off the end on a feather
    bed, drops in front of the glove and is punched under the shelf. A fed bale is punched in
    the air, so none can be parked there; and one thrown as he is let go is wound back from
    before he arrives.
  - The egg trap (`TrapDef`) is a soft nest let into the floor. He is `TRAP_BEAT` seconds in
    it and the bar comes over: broken. A bale in it springs it at once, is gone, and the bar
    is a hard lid he rolls across.
  - The griddle reaches from the wall to the trap, so the roost is reached along the floor
    and no other way. Before that, a bale that knocked him out of the second glove's throw
    dropped him beside the pan and straight into the roost. Random play found it.
- The Granary is the dark room, and it was the user's idea: "egg rolls across a light switch
  on an outer wall. The room goes dark. Bales must be placed to avoid traps and pitfalls
  ahead of time. Bales can be tossed and placed but are only visible until they enter the
  darkness... I can also imagine using fans somehow."
  - The switch (`SwitchDef`) is a sensor on the wall: `game.dark` is true from when he passes
    it until the run ends. Darkness is drawing only (`Stage.dim`): the lights and every glow
    go down except the paints named in `NIGHT`, a small light goes about with him, a bale
    in the air glows, and the aim ghost, the socket outlines and the pans' flames are hidden.
    Nothing in the rules reads the dark except the mice.
  - Mice (`gnaw`) are the dark's own rule: every bale is gone `GNAW` seconds after it lands
    (or after the light goes, if it was thrown before). That is what stops all the bales
    being tapped the moment the light goes out, from fresh memory; without it the room is no
    harder than a lit one. Their eyes at a bale show where it landed and how long it has.
  - The fan (`FanDef`) pushes him at `FAN_BLOW` while he is in its band, which is only as he
    drops off the end of the loft: that puts him behind the floor and in a pan. A bale in
    its mouth stops it until the mice have the bale. Its lamp shows in the dark, so that tap
    has a mark to aim at; the two gaps have none.
  - Each bale has about four and a half seconds to be thrown in (tests sweep them), and all
    three thrown together fail at every moment. The first can go while the light is on.
  - Considered and not built: two fans taking turns to blow him down one of two routes. Its
    weakness was that letting him go at the right moment picks the route, and then both
    bales can be tapped at once.
  - The lower floor is where it is so that its gap shows above the ready view's message on a
    short phone screen (390 by 664): he has to be able to learn the room before he goes.
- The Yard's sky (`SkyDef`) lets a pot go in each place every `SKY_EVERY` seconds, and they
  fall at `POT_FALL`. `game.sky` is its clock and `game.wait()` runs it while he is on the
  hatch, so the moment he is let go is part of the play (`LETS` in the pilot is the plan's).
  A pot bursts the first bale it meets and is gone; it ends him if it meets him; nothing
  else stops it.
  - Timing is by sight and has long windows: about a second to let him go in every four,
    seconds for the bridge and seconds for the roof. Both bales thrown as he is let go get
    him home at no moment (a test sweeps every tenth of a second).
  - The long shelf runs back to the wall under the top one. Before that, a bale landing on
    him turned him round and he dropped off the open end straight into the nest.
  - The pot over the feather bed is timed and placed so that, with no roof, it finds him
    with half a second to spare either way. It used to find him with a tenth of a second,
    and moving the Yard three storeys down (Rapier works in 32-bit floats, so a room's
    height changes its bounces a little) was enough for it to miss. Do not leave a kill
    that marginal: when rooms are added above a room, its tests must still pass.
- **The vocabulary of a room.** A `LevelDef` is nothing but lists of typed elements (`blocks`,
  `seesaws`, `wheels`, `doors`, `flaps`, `tanks`, `lifts`, `barrels`, `mats`, `mines`,
  `hearths`, `kettles`, `jellies`, `pies`, `gloves`, `traps`, `cats`, `switches`, `fans`,
  `toasters`, `cannons`, `crates`, `treacles`, `pails`, `skies`, `pits`, `cages`, `sockets`,
  `nest`).
  Each type has one definition, one rule in `Game` and one builder in the stage, so the same
  element is the same thing in every room it is put in: reuse the type, do not write a
  look-alike. The user asked for exactly this ("some sort of algebra of room elements so that
  the same element in different rooms look and function the same").
  - The gold pan ("a bale here sets a machine off") is one thing: `tray()` draws it in the
    stage, and in the sim `plate()` makes it, `laid()` says which bales are on it, and
    `pressed()` is the one not yet used up. Every machine goes through those. The dumbwaiter's
    pan is the same plate on a body that moves, and keeps its own rule for counting a stack.
    When the copies were folded in, 123 runs (every plan, each with a bale left out, early,
    late and doubled) were fingerprinted before and after and came out identical: do the same
    for any change that is meant to change nothing.
  - A fan is one type: the Granary's blows until a bale chokes it, the Breakfast Room's
    (`pan` set) is clockwork and blows `FAN_RUN` seconds for each bale on its pan. Same
    drawing, same lamp: green blowing, red stopped.
- The Breakfast Room's toaster (`ToasterDef`): a bale at rest in the slot is the toast, and
  `POP` seconds later it pops and throws whatever is on it straight up (`POP_TOSS`). With no
  bale in it the floor of the slot is wires, and he is fried.
  - The fan first stood on the wall beside the shelf, and blew him into the toaster on his
    way down: every bale thrown at once won. Now it hangs in mid-room, he drops behind it,
    and `FAN_RUN` is shorter than `POP`, so toast and wind cannot be one double tap.
- The Gun Room's cannon (`CannonDef`): the first bale on its pan fires the ball, later ones
  fire whatever is in the bore (`shot` says what). A ball breaks a crate (`CrateDef`, which
  adds its bales to `balesLeft`), goes through bales (`holed`), ends him, and stops at
  anything else. He counts as waiting while he lies in the bore, so the hook is slow.
- **The Great Egg Run** (`RUN_LEVELS`, `Carry`, `RUN_STOCK`, `RUN_EGGS`, `RUN_POINTS`): the
  house as one scored game, from the button on the front card (`?run`). `new Game(level,
  carry)` starts a room with the cracks, straw and gilt the egg left the last one with;
  `game.carry` is what it takes on, which is `balesLeft` plus `salvage` (bales still whole and
  not a machine's). The ordinary house, its stars and its roosts are untouched by it.
  - It was first built as "one egg": anything but the roost ended the run. The user played
    that and changed it (their words): "let's call it the great egg run. Once you start, you
    have 15 eggs available and when you use another egg, you start from the top of the room
    you failed and you don't go all the way back to the top. The goal here is to get through
    as many rooms as possible with 15 eggs, scoring bonuses for each room transit[ed] and each
    egg saved along with each hay bale saved when you get to the end." Of the card on a roost:
    "Instead of showing this, just go right to let him go button with the egg falling right
    through to the resting place at the top of the floor." And no clock: "I don't think we
    need to time how long it takes".
  - So: no card on a roost in the run (`descend()` straight from the loop, with a toast for
    the bales forked back); a card only for an egg lost (what went wrong, "Next egg"), for the
    last egg, and for the bottom of the house.
  - The scoring was left to me: `runScore()` is 100 a room, and at the bottom only, 100 an egg
    not lost and, since the user asked for it ("increase the bonus for unused bales from 10 to
    50", and then, told what that did, "let's make leftover bales worth 25"), 25 a bale on
    the cart. Every finished house beats every unfinished one. An egg is worth four bales,
    and because `nextEgg()` gives the straw back, losing an egg on purpose pays only after
    wasting five or more bales in one room (four is even). That is weakened, not prevented:
    the user has been told, and the rule that would prevent it (straw thrown stays thrown)
    has been offered and not taken up.
  - Two rules of mine the user has not seen argued: `nextEgg()` gives the new egg the cart as
    it was at the top of the room (a lost egg costs the egg, not the straw); and `toppedUp()`
    makes the cart up to the room's own stack at the top of every room, so nobody has to
    spend an egg on a room they had too little straw to try. An egg is worth more than the
    biggest stack, so losing one for the top-up never pays (there is a test).
  - The run is saved at the top of each room (`saved.eggRun`); when he is let go it is saved
    as if that egg were already lost, so shutting the page is not a way to have it back.
  - Asked for next: "when you click on the map, you should have an option to give up if
    you've started the great egg run". So in a live run (`run && saved.eggRun`) the map shows
    `#map-quit` beside Back; two taps (it asks "Sure?" for four seconds) call `giveUp()`,
    which ends the run through `runOver()`, the one place every ending of a run is scored and
    carded. A run given up scores its rooms and nothing else. My addition, not asked for: in
    a live run the map's rooms are look-only (`#floors.looking`), because a tap on one used
    to drop the run without a word.
  - Then: "The scoring is a little opaque. Maybe there should be an explanation somewhere";
    "when the golden egg comes to rest successfully in its nest with its mother hen, add +1
    to the number of eggs available, then it's possible to end with more than 15 eggs, which
    is fine"; and of the hampers, "not quite sure how the extra hay bale thing works. Might
    want to add one more of those somewhere and make it a little clearer how you get the
    extra bales".
    - Scoring is said where there is time to read it and never as a card of its own: small
      print under the front-card button, a row and a note on the lost-egg card (`HOW_BOTTOM`),
      a note on a run that ended short (`HOW_LOST`), and `× 100` / `× 10` in the last card's
      rows.
    - `roosted(carry)`: gilt at a roost is one more egg, and the hen keeps the gold (my
      choice: otherwise one gilding would pay at every roost below it). The egg is added at
      the `home` event, so the count in the corner swells while he is still on the nest;
      `descend()` only strips the gilt. Both sieves can be kept to the roost by the scripted
      player (there is a test), so seventeen is the most.
    - Third hamper: the Breakfast Room, at the top of the toaster's throw. Hampers now show
      their bales (a small banded bale in the top for each one held), the brief says "the 3
      bales in it go on your cart", the toast is "+3 bales from the hamper" and the bale
      count swells (`#bales.up`). With three hampers a faultless house ends with nine bales
      (five if all four pails are bought); `RUN_STOCK` is still 22 and may want lowering.
    - Then the user proposed keeping the run shut "until a player has completed all 12
      floors" (fifteen, in fact) and agreed to my version of it: `saved.runOpen` opens on the
      first ordinary homecoming in the Yard, with any stars; the front-card button is shown
      locked with what opens it and how many rooms are done; the card he comes home on says
      the run is open and its first button starts it. `load()` leaves it open for anyone who
      had already a score or a run under way, and `?run` opens it for good (the testing way
      in). The reason, for when the leaderboard comes: a score from someone who has never
      seen the rooms means nothing, so the gate stays even if friends cannot post at once.
    - Share cards (asked for: "one an invitation to play the game and two when you finish
      the great egg run a share to challenge someone to beat your score", "a share card with
      some visuals and if it's your score with your score and then under it directly under it
      a link to the game itself"; the user has "had some luck with animated GIFs"). The first
      mockups were whole rooms with a following camera and came to 1.5 to 2 MB: "quite
      large ... think about synecdoche". So each card is one small scene with a still camera.
      - The first build sent a GIF made on the phone, with words that ended in the link.
        The user tried it in Messages and got three bubbles (the words, a preview of the link,
        the GIF): "I would rather have just one card (the second animated card) with the link
        below it like in the top card." A web page cannot hang a link under a picture it
        sends, so now only the link is sent, and the card is what Messages draws for it: the
        page's `og:video` (a small MP4 of the card) over its `og:image` (a still of the
        same), with `og:title` and the address under it. See the head of `src/share-link.ts`.
        Do not put words or a file back in the `navigator.share` call: each is a bubble more.
      - The user tried it in Messages: "The card works." (They did not say in so many words
        whether it plays by itself or wants a tap.) Older reports say a GIF in `og:image`
        shows its first frame only, which is why it is a film and not a GIF.
      - Because one film serves every challenge, its card says "Beat my score" and the score
        is in the page's name, which is the line under the card. That is why there is a page
        a score (`scripts/beat-pages.ts`, run by `npm run build`): the game itself under
        other `og:` lines, never a redirect, since whatever draws the card may follow one.
        The script changes named lines of the built `index.html` and fails loudly if one is
        not there exactly once. A test pins that the top page (6,000) is over anything a run
        can score.
      - `share-build.ts`, `share-card.ts` and `share-mp4.ts` are not in the game's bundle;
        nothing may import them but the script. The builder needs the window 1000 by 1100:
        at that shape the whole room is in view and the camera does not move. Its crops are
        in that window's pixels and want redoing if a room's furniture moves. The MP4 is
        written by hand (`share-mp4.ts`, one track, every frame 60 ms, baseline H.264 from
        the browser's own `VideoEncoder`); `avconvert` and `qlmanage -t` on a Mac say
        whether Apple's players will read what it wrote.
      - The share call is made straight from the tap with nothing awaited before it: a phone
        opens its share sheet only in answer to one.
      - The challenge's link is `beat/<score>/` (or `?beat=<score>`, which still works and
        is what a score with no page gets), and what it opens is the user's design: "a
        dialog that distinguishes people who have finished from those who have not", the
        latter told to "complete all 15 floors to open up the challenge", the former given
        "the option to start the great egg run or to go to the default pop-up menu". For
        someone in the middle of a run the user was "not sure what to do": my answer is to
        offer the run they have, and never to start a new one over it. `showDare()` is that
        card; `saved.dare` keeps the score until a run beats it, and `runOver()` adds the row
        that says how the run did against it. The run stays locked for those who have not
        finished: the link opens nothing for them.
    - The brief now sits on the ready bar (`#brief` is inside `#ready`, `bottom: 100%`), since
      a name that wraps ("The Breakfast Room") made the bar taller and the brief was cut off.
  - Asked for next, and not built: a leaderboard, and five-character handles.
  - The user's two conditions when they said to build it: "The rooms need to be recognizable
    to players who have gone through them in normal mode. Too many new complications may
    muddle the game play." So `RUN_LEVELS` is `LEVELS` with `RUN_EXTRAS` added and nothing
    moved; at most one extra to a room, seven in the house; and only two new things.
  - A search of some 250 variations of each plan found that a room has one way through it.
    So an extra cannot ask for a different route: it sits on the line he takes anyway.
  - A hamper is a `CrateDef` with `wicker`: no collider at all, opened by him passing through
    it (`gather()`). A plain crate is still solid and still wants a ball.
  - A pail (`PailDef`) pours `"gold"` (the gilder's sieve: `gilt`, which takes one knock of
    any size, event `flake`) or `"lime"` (mends one crack, event `mend`). It is one type, one
    rule (`pour()`), one builder (`buildPails`). It was first sketched as a bath in a shelf
    and a separate sieve, each with a pan elsewhere and a timer: two machines, two pans to
    find room for, a trough of water on a sloping shelf. One pail with two fillings and its
    own lid for the pan is the same idea with half the parts. Neither has a timer: they are
    things to buy with straw, not puzzles, and the room's own timing is puzzle enough.
  - A pail has no collider until a bale is on it. Its lid was a real plate at first, and one
    more collider in the world moved the Cistern's run by a step: so now `land()` holds a bale
    aimed at an empty pail's lid (a fixed body), and a room with an untouched pail is the
    ordinary room to the step. There is a test for exactly that; keep it passing.
  - Where things could not go, found by trying: the Servery's middle shelf (the lift shaft's
    walls are not blocks, and a bale beside them will not fit); the Cellar's bottom floor (the
    barrel's run); anywhere a bale on the lid would hang in the line he falls down.
    `npx tsx scripts/rooms.ts run` draws every room with his path, and is how to look.
  - `RUN_STOCK` is 22: a faultless house costs 14 and the four pails 4 (pinned in a test).
    It is the one number to turn if straw is too tight or too easy.
- The Stillroom's wall (`TreacleDef`): tiles, and a front that runs down from `y1` at `run`
  metres a second from `after` seconds after he is let go. `aim()` snaps a tap in the panel
  to its tile; the bale sticks (a fixed body, leaning `STUCK_TURN` toward `lean`) only if
  the front has passed that tile when it lands, and otherwise is an ordinary bale and falls.
  On a stuck bale he crawls at `STICKY` toward its low end.
  - Tried and thrown away: bales that slid down the treacle (all at once still won); a
    zig-zag of bales leaning both ways (one bale bursting under him did the room); placing
    by exact position (too fine for a thumb, hence tiles).
  - Two-bale stairs exist and are meant to: they are harder to find than the three-bale one.
  - The user played it and found it "a little too fiddly": "start the treacle sooner or if
    that's not possible make it flow a bit faster or a bit of both. Let the treacle curtain
    flow down a little more on the wall." It was `after: 0.9, run: 0.8` over six rows, and
    each stair could be thrown only in the two seconds or so after the treacle reached its
    tile. It is `after: 0.3, run: 1` over seven rows: the windows are 0.25 to 3 s, 1.75 to
    5.75 s and 3.5 to 7.25 s (he is off the stub at 3.6 s), and the count of three-bale
    stairs that get him home whole went from 33 to 77. `run: 1.1` or more lets all four
    bales be thrown at one moment (at 3 s), which a test forbids: the stair is still laid
    from the top down. If it wants to be easier yet, start it sooner before running it faster.
  - Then: "The stillroom works but is a bit boring. I wonder if we can put a plank over the
    column that leads to the hen with a bomb or somewhat to open it??" Of five ideas put to
    them they chose "the keg of cherry brandy", and "one more bale because it's easy to mess
    up the treacle steps" (six now, five needed). `KegDef`: a plank over the way down, a keg
    under it, a blasting box whose handle is the gold pan, and a fuse of `FUSE` seconds
    between them. It was a tinderbox on a pan at first. The user: "let's make the detonator
    look like the one used by miners or Wiley coyote in the cartoon. It has a handle bar that
    you push down to start the fuse." So the pan stands `PLUNGE` over the box, on a rod, and
    the bale that lands on it drives it down (the pan's collider goes down with it).
    - The bang is what makes it a decision and not a fifth tap: it unsticks stuck bales
      within `KEG_SHAKE` (the bottom right of the wall, where the last stair goes) and throws
      loose ones, so the keg is lit first and the last stair and the cupboard's bale come
      after. Within `KEG_BLAST` he is cracked and thrown: on the plank when it goes, he is
      broken.
    - The fuse can be lit from the start to 3.5 s and he still gets home whole (a test pins
      3.25). Lit at 6 to 6.5 s with the whole stair already laid he gets home cracked: the
      bang catches him as he drops into the cupboard. Left alone, it is a rough way through.
    - It is the house's second thing that explodes (mines are in three early rooms, and the
      user once said a thing repeated loses its surprise). What is different here is that it
      is wanted, it is slow enough to watch, and it undoes work done too soon.
    - A tap at the keg itself, or at the box, is taken as a tap at the handle (`aim()`), until it is lit.
    - `pilot()` makes its moves in order; `inAnyOrder()` makes each at its own moment, and is
      what the Stillroom's tests use, since its bales do not wait for one another.
    - In the code the keg's state is `powder` in the game and `brandies` on the stage:
      `casks` and `kegs` were already the Cellar's barrel.
- Blocks with the look `bare` collide and are not drawn: the machine they belong to draws them.
- New rooms have no mines, on purpose: the user said a thing repeated loses its surprise.
- The map (`drawMap` in `src/main.ts`) is a row for each of `LEVELS`, so a new room is on it
  without being asked; but its sign is not: a new room wants an entry in `SIGN`, a small
  picture on a square of 32 of one thing in it that no other room has. There used to be a
  schematic of the whole house down the left of the map, drawn from the `LevelDef`s. The
  user, on a phone: "the schematics next to each floor label on the floor map is confusing.
  Let's use something else like maybe one of the elements on that floor". `?room=n` opens
  the house at room n and takes it as reached.
- The way out of the kitchen is **Menu** on the map (`leave()`), where a run has Give up. The
  user: "Once the player is in the kitchen, there is no way out without reloading the app."
  It does not ask, because nothing is lost. And the front card's way back in says "Continue",
  with the room's name, at the user's asking: it used to say "From the roost above the Yard".
  The card after a fall still says "Again, from the roost": they did not point at that one.
- A bale that bursts under him goes on breaking his fall for `STRAW_GRACE`: without that, he
  dropped through the place where it had been and cracked on the floor he had just been
  saved from.
- Each link is a simple, robust event, not a pile of free bodies doing whatever they like.
  The see-saw was first built as a jointed plank that really threw the egg, and the throw was
  different every time. Now the plank is a body that cannot move, only turn about its pivot,
  and the throw is a rule: when the seat end comes up against its stop, whoever is in the
  seat leaves in the direction `cast`, at `FLING_GAIN` times the speed the bale came down on
  the other end with. So the height a bale is dropped from is the strength of the throw, and
  it is the same every time. `npm test` checks that it rises with height and that the band of
  heights that work is wide. The seat's pad is flush with the plank: a pad that stood proud
  of it left a step by the pivot, and about one arrival in eight he stopped against that
  step instead of rolling down into the seat. A test samples arrivals for this.
- The egg is egg-shaped (`eggOutline`) and rolls end over end, which is most of his charm. He
  will lie still on a slope gentler than about twelve degrees, so floors he is meant to roll
  down fall at about twenty, and a floor he is meant to stop on is a seat (which holds him)
  or flat. Do not give him a flat side: a hull of two balls had one, and he parked on it.
- A place a bale is meant for is a socket (`sockets`): a tap near it is taken to mean exactly
  there, because a finger is not exact. A socket with a `seat` also sets the bale's height
  and tilt, so it drops in flush. Check with `game.aim()` that the seat reads as free. A
  floor a bale only just fits on, such as the one under a long drop beside a see-saw's seat,
  wants a socket too, or a bale put a little to one side ends up propped on the seat.
- Getting nowhere is measured by how far he has moved, not by speed, so rocking on the spot
  counts as stopped. Being carried round in a door does not.
- Every go, do-overs included, begins on the hatch with the room in view and waits for
  **Let him go**: the user asked for this, because it is where the throws are planned. A
  whole room is about a quarter of a minute.
- Puzzles should have more than one way through, at different prices (the user asked for
  this of the last game, and it still holds).
- Portrait and one thumb come first. The whole room should fit on a phone without scrolling
  where it can; a taller machine scrolls with him.
- Nothing is drawn over the top of the room. The user, three times: "The controls at the
  top really obscure what's happening there"; of the Mill, "the placement of the bail to
  release the water is barely visible because of the controls"; and after the bar had been
  made smaller, "The top is still obscured. I wonder if we can hide the progress bar, the
  replay button and the sound button while the game is happening or transitioning." So
  there is no bar. While he is on his way down the shell and the bales left are a small
  pill at the bottom left (`#tally`); the sound button is on the cards and the bar he is
  let go from; starting again is on the result card (and the R key). The room's number and
  its bales are on the bar he is let go from. When a card is up the view is held so that
  he and the hatch below are both seen above it (`stage.hold`).
- The look is the toy theatre: chunky shapes, warm light, a medieval kitchen, the Egg King with
  his crown and sash, the Queen's cooks and her hook, the Empress Hen.
- Everything soft looks like the bales: gold, strapped, with stalks sticking out of it (the
  `bed` and `nest` looks). Flour sacks drawn as pale lumps were soft too, and the user saw
  them as "the row of eggs", which "doesn't really read as a soft landing spot". Nothing soft
  is to be round or pale again.
- The way from one room to the next is to be seen. The user: "The down he goes dialog between
  floors hides the movement of the egg king from the bottom one to the top of the next
  scene." So while a card is up over a nest, the camera looks lower (`stage.hold`) and shows
  him on it, with the hatch below; and when he is sent down he hops out past the edge of the
  floor and drops to the hatch in front of everything (`ARRIVE`), and only then can he be let
  go.

## Towers and the referee

- **The Queen's kitchen is frozen.** The user: "We have the queens kitchen. Consider that
  frozen." Its fifteen rooms, their rules and their constants are not to be changed in passing.
  New drops are new towers.
- A tower (`src/sim/towers.ts`) is a list of rooms and a law. The law is data on the room
  (`LevelDef.gravity`, a share of `G`; absent in every kitchen room), and everything falls by
  it. The hook's patience stretches with it. A tower's rooms carry their own narration
  (`LevelDef.words`: opening line, map line and picture, and what to say when he is fried,
  broken or caught), so `main.ts` needs no table entry for them.
- `?tower=<key>` plays a tower in place of the kitchen: its own saved stars
  (`eggscape:tower:<key>:v1`), its own front card, and its own Great Egg Run (`Tower.run`:
  eggs and cart; scored by `runScore` over its own number of rooms; no hampers or pails, and
  no sharing of its score yet).
- **The Windy Tower** (`windy`; `rocket` still opens it) was the Slow Tower for a day. The
  user: "I would rebrand the slow tower as the windy tower ... Windy can have some other
  features such as a wind tower pointed up. Maybe a weekly theme can have six or seven floors
  plus a great egg run." So a weekly tower is a theme, six or seven rooms, and a run.
- **A tower's rooms must be hard enough.** Of the first seven the user said: "The new rooms for
  the most part are too simple and boring. Too easy to solve." A room that one or two bales
  thrown at any time will get through is that. What replaced it in the Updraught, the Trifle
  and the Flue: three throws in a chain, a part that is wanted once and then must be stopped
  (or that starts a clock when it is used), and a different way of losing him for each throw
  left out. Then the Long Fall (straw two deep under a long fall), the Crosswind (two gusts
  up a hill) and the Toast Rack (toast, wind, toast, wind) were made again too.
- **The Dart Gun Tower** (`darts`) is the second tower, six rooms and a run of six eggs,
  under the kitchen's own gravity. Asked what a dart gun does, the user chose two things: it
  shoots the egg along, and it pops things in his way. Asked whether to build it or harden
  three Windy rooms first: "Do all four." Its parts are `LevelDef.darts` and
  `LevelDef.balloons`, off everywhere else; the rules are in `shoot()` and listed in the
  README. `TOWER_DOORS` is the order of the doors on the front card, newest first.
- **A tower's clock** (`Tower.pace`) is how fast its seconds are shown, and nothing in the
  sim knows of it: `main.ts` multiplies the frame's time by it. The Windy Tower's is 1.25,
  after the user played it: "low gravity is still at play, which is fine except that maybe
  the movement of the egg is too slow ... let's speed it up a little bit." Do not change
  `LOW` to make a tower feel quicker: every room's answer is tuned to it. A faster clock
  shortens every window by the same share (the Toast Rack's first, 1.0 s, is 0.8 s played).
  The hook is the exception: the Windy rooms carry `LevelDef.patience` of the same 1.25, so
  that it is no quicker by the player's watch than it was. The user noticed when it was not:
  "the hook comes down a lot faster now ... It's too fast."
- **The hook is slow wherever he is waiting to be shot**: on a balloon, anywhere on a dart
  gun's line, and on a bale that was lying in the room (8 s, `SEAT_IDLE`). The High Chair
  first had him on such a bale with the kitchen's 4 s, which is what "too fast" was about.
  A new place where the player has to stop and think needs to be one of these.
- **The camera while he sits ready** shows the whole room above the bar (`Stage.survey`,
  fed every frame from `readyCover()` in `main.ts`), and walks in again when he is let go. A
  room on a phone is taller than the screen, so anything that has to be understood before the
  first throw must be seen then; do not go back to showing only the top of it. A held camera
  (the result card, an arrival) comes before the survey.
- **In a tower the whole room stays on the screen while it is played** (`Stage.whole`, set
  for any tower; up to `WHOLE_BACK` 1.4 times further back than he is followed from, which
  is all of the room on any phone tried). The kitchen still follows him: its rooms are read
  from the top down. The user, of the towers, twice: "the camera doesn't pan to the bottom
  quickly enough" and "we don't get to see the bottom part until a lot of the action's
  already taken place". Things are about a quarter smaller for it on a phone.
- **A tower room's opening line is said while he waits**, over the bar (`#brief`), and not
  once he is let go: as a toast it lay over the bottom of the room for three seconds, and
  "the egg has already dropped to the bottom by the time it goes away". It is shown every
  time, so keep it to one line that fits in two rows of a phone.
- **The front card** is the way in to one house: its name, one line of how it is played, the
  buttons. The rest of how it is played is `src/guide.ts` (How to play), and the other houses
  are under Towers, folded. Do not put paragraphs or more doors back on it: the user called it
  "cluttered and muddled", "a little bit of cognitive overload". A new rule that the player
  has to be told belongs on a guide card. A phone on its side shows the guide and stops the
  game (`FLAT` in `main.ts`).
- Things learnt making the dart rooms, which hold for any more of them:
  - An **empty** dart knocks a loose bale flying (`DART_KNOCK`); a dart with him on it stops
    at one. Do not make the second kind knock too: four rooms stand on a bale stopping his
    ride. A knock must be level or downward if he is sitting on the bale: upward throws him.
  - A bale he falls on from more than 2.5 m bursts (`BURST`), so a bale lying over a roost as
    a lid stops nothing if he comes down on it from a height.
  - A riding dart and a knocked bale both stop at the first solid on the line. The High
    Chair's left-hand gun lies in a wooden stand for that: the dart that takes him down stops
    at it, and so does a bale shot that way, which then lies jammed between the stand and
    the cup (the gap is 1.4 m and a bale is 1.6). That jam is how the bale "blocks the way".
    Keep the gap narrower than a bale if the stand or the cup is moved.
  - The Balloon Seller's floor is a see-saw (`LevelDef.tilts`) and it is **not** weighed: it
    is a kinematic plank that goes over when a loose bale has been on its far half for a
    fifth of a second (`TEETER_SURE`), and back when there is none. A bale on the near half
    does nothing, by rule. Do not make it a free body: nothing else in the room would be
    repeatable.
  - What stops him short of that room's gun is a balloon, and where it stops him matters:
    held against a balloon nearer the gun he was within a dart's reach of the line
    (`EGG.sharp + 0.1`), and the first dart took him home, one bale. He is stopped where the
    line is 1.3 m over him. If the balloon, the gun or the floor's slope is moved, run
    `scripts/cheap.ts` and the "does not pick him up" test again.
  - A stove's pan eats its bale, so its socket is `sure`: a bale goes to its seat whatever
    is passing. Without that, a throw at the stove in the half second the blue balloon's
    bale was falling past the pan was sent up out of the way, into the roost.
  - What hangs from a balloon is a fixed thing until the balloon is popped: keep it clear of
    any pan's seat (the stove's is 0.17 m under it) and of the roost's shelf, which it read
    as part of when it hung against it.
  - A stove's door is on its front as well as its side: the room is looked at from the front,
    and a door in the side of a block is a line.
  - A bale shot into a hung pan only bounced off it and lay on the floor: `PitDef.burns` is
    what makes it burn. Give it to any pan a knocked bale is meant to end in.
  - He does not sit still on a flat feather bed either: he rocks about on it. Give a bed he
    is to wait on a fall and a mat, so that he wallows one way at a known speed, and say what
    is at the end of it.
  - He does not stay on a bare bale: he lands on his blunt end and rolls off. The High
    Chair's chimney comes down to just over the bale and holds him there.
  - A bale lying in a room (`LevelDef.laid`) does not burst: without that, the balloon
    popped in the first fifth of a second sent him down the whole chimney, burst the bale
    and put him in the cup with a throw saved.
  - A dart is stopped by **any** solid in its line: a gold pan's plate, a kerb, the end of a
    slab. Keep pans off every line. With him on its nose the dart is 0.3 wide once it has
    carried him 0.9 m (`DART_CLEAR`), so the far rim of a cup he is shot out of is the low one.
  - He is picked up only at under 4 m/s (`DART_CATCH`). Without that, every room had a
    one-bale answer: a dart timed to meet him as he fell from the hatch.
  - A ride that ends at a wall must end badly, or the stop is not needed. Look at what is
    under the place the dart stops with no bale there: a bare bracket that rolls him off its
    end into the next cup is a way through.
  - A riding dart pops balloons a metre from its line (`r + EGG.blunt`), an empty one only
    those it nearly touches. A balloon whose bale must not come down for a ride is hung clear
    of it on a long string (`BalloonDef.drop`).
  - A thrown bale whose place is taken comes in on top (`lifted`): a pan needs 0.15 m clear
    of a wall or a pillar on each side, or the bale for it arrives late from the ceiling.
  - A gun is drawn forward of the straw (`POPGUN_Z`), and needs 1.4 m behind its muzzle to
    be seen whole: put it on a chest, or on a wall with its muzzle a metre out.
  - Places he waits: a pocket at the foot of straw against a chest; a straw cup; the top of a
    balloon in a chimney; or the last metre of a mat that ends over a pan, with a gun past
    the end pointing back up it, which gives a window of about three seconds.
- The dart rooms stand on `tests/darts.test.ts`, `scripts/windows.ts <key> "..."` (any
  tower's room) and `scripts/cheap.ts darts <key>`, not on the referee, which has not been
  run on them.
- **A wind tower** (`FanDef.up`) is a part made for this tower, not one of the kitchen's: a
  fan on the floor that blows up, harder than things fall here (`UPDRAUGHT`), and holds him
  over its mouth (`UPDRAUGHT_HOLD`). He bobs on it and is safe, and the hook counts that as
  going nowhere (`HOVER_IDLE`, slower than its other patience). A bale on its mouth stops it;
  one he comes down on from the top of his bounce bursts, and the wind is back. When the wind
  lets him down the hook's count starts afresh; held still in the wind (under a bale that
  landed on him, `HOVER_PINNED`) he is stuck, not bobbing, and the hook is as quick as anywhere. No kitchen
  room has one, and a theme's own part should be added the same way: an optional field, off
  everywhere else.
- **No room is kept that the referee has not passed, or that has not been proved the long
  way.** `src/sim/referee.ts` plays a room with
  no script: `npx tsx scripts/referee.ts tower=windy [key]`. It must find the room cannot be
  got through by doing nothing, can be got through whole, and that every throw of its answer
  has at least `ROOM` (0.75 s) to be made in. Its limits are real: it is a greedy search, and
  it passed the Scullery only by a fluke, so it proves a room possible, never impossible.
  Read the whole report, not the first line: "a fluke with 1" under a three-bale answer is a
  cheap way through, and has to be looked at (trace it) and usually built out. A fall on to a
  hard floor that only cracks him is a way through too: put a pan under it.
- The long way, for a room the referee finds no way through at all (the Flue: its lid alone is
  worse than nothing, so a search that climbs one throw at a time never gets there): the
  answer in `tests/towers.test.ts`, and `npx tsx scripts/cheap.ts windy <key>` finding no way
  through with one bale or two. Say in the README which rooms stand on that and not on the
  referee.
- `tests/towers.test.ts` holds each tower room's intended throws: left alone he is lost, the
  throws get him home whole with straw to spare, each throw is needed, and each can be made
  `ROOM / 2` early or late. Put an answer's times in the middle of their windows, not at an edge.
- Things learnt making them, which hold for any room of this tower: straw bursts under him
  at a jolt of 7 (`BURST`), which a fall of about nine metres on to a flat or nearly flat bale
  gives, and toast is straw (so break a long fall into a toaster with a straw shelf). On a
  slope of 0.5 a lid only turns his fall into speed. Straw up a wall is sticky and takes most
  of his speed. A second bale on a clockwork fan's pan waits on the first and winds when it
  is used up. A fan blows him up a hill of 0.9; a mat ignores wind. A clockwork fan's gold pan
  is a floor: keep it out of the way he comes down.
- Rolling is sluggish under low gravity: slopes of 0.5, not the kitchen's 0.36, and rooms that
  lean on falling, wind and throws, not on long floors.

## Non-negotiable rules

- `src/sim` never imports PlayCanvas or touches the DOM. It must run headless in Node.
- `src/render` reads simulation state and events; it never moves bodies or changes rules.
- The simulation steps at a fixed `STEP` (1/60 s) and uses no wall clock and no
  `Math.random`, so a run replays exactly. Physics is the deterministic Rapier build
  (`@dimforge/rapier3d-deterministic-compat`), with every body held to the plane z = 0.
- After changing physics constants or a room, run `npm test` and trace a run or two with
  `npx tsx scripts/kitchen.ts`.

## Commands

- Development: `npm run dev` (port 5180); `?auto` lets the scripted player play
- Tests: `npm test`; full acceptance: `npm run check`
- Draw rooms in section with his path through them: `npx tsx scripts/rooms.ts all|run [key ...]`
  writes `rooms.html` (not kept in git)
- Referee a room: `npx tsx scripts/referee.ts larder mill` or `tower=windy [key ...]`; trace a
  tower room: `npx tsx scripts/trace.ts windy low-wind [every=0.5] [bales=1] [time:x,y ...]`;
  look for a cheap way through one: `npx tsx scripts/cheap.ts windy low-wind`; measure a
  throw's window: `npx tsx scripts/windows.ts` (its header says how)
- Trace a run event by event: `npx tsx scripts/kitchen.ts [room=scullery|mill|buttery|cistern|servery|cellar|bakehouse|pastry|pantry|granary|breakfast|gunroom|stillroom|yard] [wait=seconds] [time:x,y ...]`
  (heights as if the room stood where the Larder does; `wait=` runs the yard's sky before he is let go)
- In a browser console, `__egg.step(seconds, { x, y })` drives the game where frames do not
  tick (a hidden tab), and the sky while he is on the hatch; set `__egg.stage.app.timeScale = 0` first, `__egg.restart()` to begin,
  `__egg.enter(1)` to sit him in the second room, `__egg.descend()` to leave a roost,
  `__egg.eggRun({ room, carry, eggs })` for a room of the Great Egg Run and `__egg.drive()` to put the scripted player in. Here
  `y` is the house's own height: each room is a `STOREY` (18) lower than the one above.
- Sound is `src/audio.ts`: synthesised, no files, presentation only.
- Pages: `.github/workflows/pages.yml` builds `main` to the site root, tag `streets-v1` to
  `/streets/` and tag `gauntlet-v1` to `/gauntlet/`.
