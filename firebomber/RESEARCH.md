# Figures behind Firebomber
Most of the source sites could not be opened from the machine this was built on. "Confirmed" means a search extract showed the figure. "From memory" means nobody has checked it against the paper yet.

| What | Figure | Status |
|---|---|---|
| Effect of curing on grass fire speed | 1.036 / (1 + 103.99 exp(-0.0996 (C - 20))) | confirmed (Cruz and others) |
| Grass fire speed against wind and moisture | CSIRO grazed-grass model | from memory |
| Gorse fire speed | Anderson and others, shrubland model | from memory |
| Length to breadth of a fire | 1.1 U^0.464 grass; Alexander's formula for gorse, capped at 4 | from memory |
| Slope | doubles every 10 degrees | from memory (McArthur) |
| Flame length | 0.0775 I^0.46 | from memory (Byram) |
| Rising air over a fire line | (g I / rho cp T)^(1/3), about 3 m/s at 1,000 kW/m and 7 at 15,000 | from memory |
| Coverage level | US gallons per 100 square feet; 1 is 0.41 L/m2; light grass low, chaparral 4 | confirmed |
| Height for a standard drop | about 75 ft for small aircraft | confirmed |
| Hand tools work up to | about 500 kW/m | confirmed |
| Aircraft and engines work up to | about 1,700 to 3,500 kW/m; attacking the head likely fails above that | confirmed |

**In the sim, 7 kt of wind:** head fire 8 m/min on the mild day, 11 on the dry day, over 40 on the bad day. 500 L from 75 ft leaves a strip about 80 x 10 m.

**Not found:** anyone using Pawnees on fires in New Zealand. The fire gate (500 L in about 2 s) is imagined; the handbook dump time is about 5 s.

**Estimated:** fuel loads, how much water each fuel needs, foam at 1.5 times water, drying times, drop size and spread, losses to mist, ground crew speed (about 17 m of edge a minute each), spot fires, how plumes combine, tanker rate, the land, wires and wind change. Days were tuned so the dry-day house fire can be won and the bad day cannot.

## Air Tractor AT-802F
Sources, supplied by the user and not kept here: maker's three-view drawing, AT-802A flight manual, AT-802F brochure, EASA type certificate data sheet.

| What | Book | Sim |
|---|---|---|
| Stall, 16,000 lb, flaps up / full | 106 / 93 mph | 106 / 94 |
| Stall, 12,500 lb, flaps up / full | 93 / 82 mph | 92 / 81 |
| Climb, 16,000 lb, 1,220 hp (brochure) | 850 fpm | 745 to 770 |
| Takeoff roll, 16,000 lb, 10 degrees of flap | 2,000 ft | 2,337 ft |
| Over 50 ft, 12,500 lb | 3,602 ft | 3,484 ft |
| Over 50 ft, 9,250 lb | 2,113 ft | 1,923 ft |
| Landing roll with reverse | 800 ft empty | 470 ft at 9,250 lb |
| CG range, limits, control travels, propeller and torque limits | type certificate and manual | used as given |

**Estimated:** inertia, wing and tail lift details, undercarriage springs, reverse and idle thrust, engine lag, sound, strip width from the gate (14 m), salvo rate (3,300 L/s peak), tanker rate (40 L/s), size of the fires it is sent to.

**Gate (802):** the brochure says a computer sets the flow from the amount, the coverage level and the ground speed. The sim does that: level x 0.41 L/m2 x 14 m x ground speed.

## Air Tractor AT-502B
Sources: FAA/EASA type certificate data, Air Tractor's product page and its pilot course. Measured with `node agval.js at5`.

| What | Published | Sim |
|---|---|---|
| Stall, 8,000 lb, flaps up / full | 82 / 69 mph | 81 / 69 |
| Stall, 4,900 lb, full flap | 53 mph | 54 |
| Climb, 9,400 lb | 870 fpm | 913 |
| Takeoff roll, 9,400 lb | 1,140 ft | 1,269 ft |

**Estimated:** inertia, control feel, undercarriage, reverse, sound. The fire gate is copied from the 802 (2,400 L/s peak, 12 m strip).

## Thrush 510P2+
Chosen from the user's photo. Sources: three-view drawing, EASA certificate IM.A.040, a dealer's figures (https://africair.com/aircraft/thrush-510p2plus/), S2R-T660 training manual for lift and glide. `node agval.js s2r`.

| What | Published | Sim |
|---|---|---|
| Stall, 10,500 lb, flaps up / 15 degrees (scaled from T660) | 86.6 / 82.5 mph | 86 / 83 |
| Climb, 10,500 lb | 750 fpm | 814 |
| Climb, 6,000 lb | 1,500 fpm | 2,106 (too good) |
| Takeoff roll, 10,500 lb | 1,530 ft | 1,556 ft |
| Cruise, 55% power | 160 mph | 140 to 148 |

**Estimated:** inertia, control feel, undercarriage, reverse, sound, and the fire gate (as the 502).

## PAC Cresco 08-600 (PT6)
No Cresco manual. Published weights, span, area and hopper load: https://aeropedia.com.au/content/pac-08-600-cresco-750/, http://www.flugzeuginfo.net/acdata_php/acdata_cresco_en.php, https://nzaero.eu/aircraft/cresco (3,742 kg agricultural weight, that page only). Shape from a three-view the user supplied. Everything below is from the PAC 750XL manual, which has the same engine and propeller and almost the same wing. `node agval.js cre`, `node nwval.js`.

| What | 750XL book | Sim |
|---|---|---|
| Stall, 7,500 lb, flaps up / 20 / 40 | 83 / 72.5 / 68 mph | 82 / 75 / 70 |
| Stall, 4,000 lb, full flap | 54 mph | 50 |
| Climb, 7,500 / 5,500 / 4,500 lb, 633 hp | 1,067 / 1,795 / 2,355 fpm | 1,005 / 1,712 / 2,264 |
| Takeoff roll, 7,500 / 5,500 / 4,500 lb | 1,244 / 734 / 519 ft | 749 / 383 / 262 (too short) |
| Over 50 ft, same weights | 1,695 / 1,083 / 810 ft | 1,816 / 1,023 / 749 |

**Estimated:** inertia, control feel, oleo and nose leg, reverse, sound. Nosewheel steering is 20 degrees, pedals only, with weight on it. Hopper flow tops out at the published 900 L/s. On the hill strip (`node hillval.js`) it lands empty in up to 14 kt of crosswind and lifts off at 1,800 L right at the end of the strip. The scripted pilot finished a whole grass fire from there, but flew into the hill on the dry-day house fire.
