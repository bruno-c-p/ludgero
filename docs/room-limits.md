# What the room refuses

The room (`blood/server`, run by `servidor/src/sala.js`) believes what each player's browser says, up to what the game can do. A modified client can remove a check from the page, so the limits live on the server. `tests/propriedades/room_limits.test.mjs` sends each abuse straight to the room and replays hours of legitimate play on a line with 300 ms of ping, 5% loss and 30 ms of jitter.

| Claim | Most the game does | Limit |
|---|---|---|
| Speed of a player or a car | 59.1 m/s in the engine, 62 in the fleet's specs | 90 m/s |
| Distance covered at once, after the line stalls | 960 m: 62 m/s during a stall of 15.7 s | 1,200 m |
| Declared jumps (`"j":1`: the map's "Ir pra lá", waking up after being knocked out) | one every 3 s or so, by hand | one every 3 s, 6 in a row |
| Hits on a player in one message | 1 | 2 |
| Hits on the same player per second | 3.85 (the gun fires every 0.26 s) | 5, and 8 at once |
| Damage per second to the same player | 212 (55 every 0.26 s) | 300: 5 hits, each cut to 60 |
| Damage to the same car per second | 0.35 (0.09 every 0.26 s; 1 wrecks it) | 0.45, and 2 at once |
| Distance of a shot | 140 m on the shooter's screen, 340 m as the room sees it after a stall | 450 m |
| Distance of a punch | 1.45 m on the screen | 40 m |
| Distance to a car being taken | 4 m to board (a truck counts from its cab), 12 m when pushing it | 40 m, both from where the room has it and from where the player says it is |
| Speed change of a crash | 124 m/s, two of the fastest cars head-on | 130 m/s |
| Messages | 16.9 per second, and 264 waiting after a stall of 15.7 s | 30 per second, and 400 at once |

A gun only counts as such for whoever has it drawn, in this message or in the last one. Everyone else has the reach of a punch.

## What happens to a refused claim

- **Place:** the room keeps the last good one and shows it to the others. The allowance keeps growing, so an honest player who lost track is accepted as soon as they could have got there, and the room then asks the game to send again what was ignored (`acordou`).
- **Hit, shot on a car, push:** ignored. Nobody else hears about it. An honest hit is only refused when its target jumped across the map, or woke up elsewhere, while it was on its way.
- **Taking a car:** ignored, and whoever asked is told where the car is and whose it is (`n`, or `x` and `vs` for a car from the street).
- **Too many messages:** dropped. After 200 dropped, the room closes the connection with code 4006, and the page shows "Caiu a conexão com a sala" and tries to come back.

## What it does not stop

- Automatic aim, or any cheat that stays inside the limits.
- A client that declares jumps it did not make: it goes where "Ir pra lá" would take it, as often as the limit allows.
- Whoever opens connection after connection. Each one costs a request before the room can refuse it. That needs a rate limit at Cloudflare, in front of the Worker.

## How long a full room lasts on the free plan

Cloudflare counts 20 incoming messages as one request, and the whole account has 100,000 requests a day. Outgoing messages are not counted. So the hours a day are `100,000 / (messages per second × 3600 / 20)`, and only what the players' games send matters, not what the room does with it.

```sh
node tests/room_motion.mjs --case crowd --players 32 --layout town    # or --layout crowd: hoursPerDay
```

The other daily limit is duration: 13,000 GB-s. An object counts as 128 MB whatever it uses, so one room can stay awake 28.9 hours a day. The memory of the wasm does not change that. A timer the room sets for what it held back keeps it awake only until it fires.
