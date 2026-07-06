# Parcel Sort Master: Full Game Plan From Today

**Project codename:** Parcel Sort Master: Baggage to Boss  
**Genre:** Casual sorting puzzle + business progression + career simulation  
**Core fantasy:** Start as a baggage boy, sort parcels, buy better carts, get promoted, unlock better cargo companies, open international routes, buy trucks, become a plane owner, and eventually become an airline owner.

> Confidential note: This game idea is treated as private and should not be proactively shared or reused outside the user's own planning.

---

## 1. Original Direction

The first discussion started from the question of whether to make a simple ad-supported mobile game. Car parking was considered, but then we moved away from it because a realistic 3D parking game can become too complex.

The better direction became a simple sorting game with long progression.

### Final selected concept

**Parcel Sort Master**  
Subtitle: **Baggage to Boss**

Player starts as a low-level cargo worker and slowly becomes a logistics empire owner.

---

## 2. Core Gameplay

Parcels come on a conveyor belt. Each parcel has a destination label, such as:

```text
LHR - Lahore
KHI - Karachi
ISB - Islamabad
DXB - Dubai
LHR - London later if using airport codes carefully
```

The player drags each parcel into the correct bin, cart, gate, route, truck, or airplane cargo hold.

### Basic actions

```text
Correct placement = points + salary + combo
Wrong placement = points deducted + combo broken
Missed parcel = small penalty
Fast placement = bonus
Perfect streak = multiplier
```

### Level 1 example

```text
Level 1: First Shift
Objective: Sort 10 local parcels
Cities: Lahore, Karachi, Islamabad
Time: 60 seconds
Mistakes allowed: 3
Minimum score: 80 points
```

---

## 3. Level 1 Gameplay Screen

The Level 1 screen should look beginner-friendly and clear:

- Top HUD: avatar, Level 1, score, objective, progress, pause
- One conveyor belt
- Local city parcels only
- Three bins: Lahore, Karachi, Islamabad
- Tutorial hand showing drag motion
- Worker guide bubble saying: **“Drag parcels to the matching city box!”**
- Simple power-ups at bottom: magnet, slow time, hint/scanner

### Level 1 visual reference created

File generated earlier:

```text
/mnt/data/parcel_sorting_challenge_in_a_warehouse.png
```

---

## 4. Homepage Design Direction

The homepage should feel like a polished mobile game, not a website.

### Homepage elements

- Game title: **Parcel Sort Master**
- Subtitle: **Baggage to Boss**
- Top bar: player level, XP, coins, gems, mail, settings
- Main character: young cargo worker in uniform
- Background: warehouse hub with airport/cargo feeling
- Large button: **Start Shift**
- Feature cards:
  - Avatar Wardrobe
  - Cart Upgrades
  - Cargo Contracts
  - World Routes
  - Company
  - Shop
- Journey panel:
  - Current rank
  - Next rank
  - Van/truck/plane progression
- Bottom nav:
  - Home
  - Routes
  - Contracts
  - Crew
  - Store

### Homepage visual reference created

File generated earlier:

```text
/mnt/data/parcel_sort_master_start_your_shift.png
```

---

## 5. Pressure and Fun During Gameplay

The game should not just be dragging boxes. It needs personality and pressure.

### Pressure systems

#### Conveyor danger zone

The belt should have safe, warning, and danger zones.

```text
Green zone = safe
Yellow zone = hurry
Red zone = parcel about to be missed
```

If parcel reaches the end:

```text
Missed Parcel!
-3 points
```

#### Timer

Level 1 can start with 60 seconds. Later levels can reduce time or increase parcels.

```text
Level 1: 60 seconds / 10 parcels
Level 2: 55 seconds / 12 parcels
Level 3: 50 seconds / 15 parcels
Level 5: 45 seconds / 20 parcels
```

#### Combo system

```text
3 correct in a row = x2 combo
6 correct in a row = x3 combo
10 correct in a row = perfect streak
```

Wrong or missed parcel breaks combo.

---

## 6. Boss / Supervisor Character

Add a supervisor character to make the game feel alive.

### Suggested character

**Supervisor Khan**

Personality:

- Old warehouse supervisor
- Big moustache
- Clipboard in hand
- Slightly annoying but funny
- Strict, but secretly proud of the player

### Boss lines when player is slow

```text
Move it, rookie!
Parcel is not going to sort itself!
Too slow, helper!
Wake up, shift started!
That belt is faster than you!
```

### Boss lines when player makes a mistake

```text
Wrong city!
That was Karachi, not Lahore!
Read the label first!
Careful, rookie!
One wrong parcel can delay a whole route!
```

### Boss lines when player does well

```text
Good sorting!
Now you're learning!
Nice combo!
Fast hands!
Supervisor is watching you!
That's how cargo moves!
```

### Boss lines after winning

```text
Not bad for your first day.
You survived the first shift.
Come tomorrow. We need workers like you.
First day complete. Salary earned.
```

### Funny failed line

```text
The belt won today, rookie.
Read labels, not dreams.
```

---

## 7. Level Complete Page

After each level, show a reward screen similar to casual mobile games.

### Level complete screen contents

```text
SHIFT COMPLETE!

Sorted Parcels: 10/10
Mistakes: 1
Missed Parcels: 0
Best Combo: x4
Time Left: 12s
Stars Earned: ⭐⭐⭐

Base Salary: $240
Speed Bonus: +$40
Combo Bonus: +$60
XP Earned: +80 XP

Total: $340
```

### Buttons

```text
[ Watch Ad: 2x Salary ]
[ Lucky 3x Offer ]
[ Next Shift ]
[ Replay ]
```

### Ad rule

- 2x salary: available after every completed level
- 3x salary: rare offer, not always visible
- Next Shift: always free
- Replay: always free

### Important balance rule

Player should choose either 2x or 3x. Do not allow both on the same level.

---

## 8. Failed Level Page

If player fails:

```text
SHIFT FAILED
Reason: Too many missed parcels

[ Watch Ad: Continue Shift ]
[ Retry ]
[ Upgrade Cart ]
```

Rewarded ad continue can give:

```text
+15 seconds
Remove 1 mistake
Continue from current progress
```

Retry should always be free.

---

## 9. How Player Moves to Next Level

Use three conditions:

```text
1. Sort required parcels
2. Reach minimum score
3. Stay within mistake limit
```

Example:

```text
Level 1
Required parcels: 10
Minimum score: 80
Mistakes allowed: 3
Missed parcels allowed: 3
```

### Scoring

```text
Correct parcel: +10 points
Wrong parcel: -5 points
Missed parcel: -3 points
Fast sort bonus: +2 points
Combo x2: extra +5 points
Combo x3: extra +10 points
```

### Stars

```text
1 star = completed
2 stars = good score / few mistakes
3 stars = high score / no missed parcels
```

Player can move forward with 1 star, but better stars give higher salary and XP.

---

## 10. First 30 Levels: MVP / Tutorial Season

The first 30 levels are not the whole game. They are the beginning/tutorial arc.

| Level | Name | Main Objective | Unlock |
|---:|---|---|---|
| 1 | First Shift | Sort 10 parcels | Basic sorting |
| 2 | Morning Bags | Sort 12 parcels | Shoes |
| 3 | Label Reading | Sort 15 parcels | Cap |
| 4 | Hurry Up | Beat timer | Boss pressure |
| 5 | First Cart | Sort 20 parcels | Hand cart |
| 6 | Same Route | 3 same-city parcels | Route combo |
| 7 | Belt Speed | Faster belt | Slow-time power |
| 8 | Mistake Control | Max 2 mistakes | Better gloves |
| 9 | Salary Day | Earn $500 | Shop intro |
| 10 | Promotion Test | Pass test | Parcel Helper |
| 11 | Bigger Shift | Sort 25 parcels | New uniform |
| 12 | Combo Practice | Reach x3 combo | Bonus system |
| 13 | Rush Hour | More parcels | Boss voice |
| 14 | Missed Parcel | Avoid belt end | Warning zone |
| 15 | New City | Add Multan | Map unlock |
| 16 | Heavy Bag Intro | Heavy parcels move slower | Strength stat |
| 17 | Double Salary | Rewarded ad intro | 2x salary |
| 18 | Night Shift | Low visibility labels | Scanner |
| 19 | Fragile Box | Don't misplace fragile | Fragile mechanic |
| 20 | Supervisor Check | 2-star minimum | Safety vest |
| 21 | Fast Hands | Sort quickly | Speed bonus |
| 22 | Cart Route | Use cart for 5 parcels | Cart upgrade |
| 23 | Wrong Label | Scanner needed | Label fix |
| 24 | Local Rush | 30 parcels | Better cart |
| 25 | Sorting Worker Test | Promotion test | Sorting Worker |
| 26 | Bigger Warehouse | New background | Warehouse stage |
| 27 | Two Rows | More parcels visible | UI pressure |
| 28 | Perfect Shift | No missed parcels | Rare badge |
| 29 | Salary Target | Earn $2,000 | Contract board preview |
| 30 | Job Offer | Final local test | New company offer |

At Level 30:

```text
NEW JOB OFFER
Company: SpeedBox Cargo
Position: Sorting Worker
Location: Karachi National Warehouse
Salary: +35%
New mechanic: Heavy parcels and route targets
[Accept Job]
```

---

## 11. Career Progression Roadmap

The player should not become plane owner early. Plane ownership should feel like a 9–12 month achievement for a dedicated player.

| Stage | Level Range | Job Title | Location | Salary Feeling |
|---|---:|---|---|---|
| 1 | 1–9 | Baggage Boy | Small local cargo shop | Very low |
| 2 | 10–24 | Parcel Helper | Local courier hub | Low |
| 3 | 25–49 | Sorting Worker | Bigger warehouse | Better |
| 4 | 50–99 | Cart Operator | City sorting center | Medium |
| 5 | 100–149 | Warehouse Staff | National cargo hub | Good |
| 6 | 150–249 | Counter Assistant | Front cargo office | Better |
| 7 | 250–399 | Airport Cargo Staff | Airport terminal | Strong |
| 8 | 400–599 | Route Supervisor | International cargo hub | High |
| 9 | 600–799 | Branch Manager | Another country branch | Very high |
| 10 | 800–999 | Country Manager | New continent region | Premium |
| 11 | 1000–1499 | Cargo Plane Owner | Own cargo route | Boss level |
| 12 | 1500+ | Airline Owner | Global cargo empire | Endgame |

### Emotional career line

```text
At first he sorts other people’s parcels.
Then he carries routes.
Then he manages workers.
Then he owns trucks.
Then he owns routes.
Then he owns planes.
Then he owns the airline.
```

---

## 12. Country and Continent Progression

### Chapter 1: Pakistan local

```text
Levels 1–99
Cities: Lahore, Karachi, Islamabad, Multan, Faisalabad
```

### Chapter 2: Pakistan national cargo

```text
Levels 100–249
More cities, heavy parcels, express parcels, fragile parcels
```

### Chapter 3: Gulf region

```text
Levels 250–399
Dubai, Doha, Riyadh, Jeddah, Muscat, Abu Dhabi
```

### Chapter 4: Europe route

```text
Levels 400–699
London, Lisbon, Berlin, Paris, Rome, Madrid
```

### Chapter 5: North America

```text
Levels 700–999
Toronto, New York, Los Angeles, Chicago
```

### Chapter 6: Plane ownership

```text
Levels 1000–1499
Player owns cargo aircraft and chooses profitable routes
```

### Chapter 7: Airline empire

```text
Levels 1500+
Alliances, contracts, global cargo events, fleet management
```

---

## 13. Hiring / Real User Social System

The game can later include social contracts without real money.

### Important rule

No real money should be paid between users. Keep everything as:

```text
Coins
XP
Gems
Badges
Uniforms
Routes
Planes
Company reputation
```

### Same-level friends

Players can connect with people around their same business level:

```text
Cart Owner ↔ Cart Owner
Truck Owner ↔ Truck Owner
Plane Owner ↔ Plane Owner
Airline Owner ↔ Airline Owner
```

### Cargo Contracts

A high-level player can broadcast tasks to lower-level players.

Example:

```text
Plane Owner needs 500 Dubai parcels sorted.
Small players accept contract missions.
Small players earn coins and XP.
Plane owner gets route progress and reputation.
```

### Better names

```text
Friends = Business Network
High-level group = Airline Alliance
Small user jobs = Cargo Contracts
Company ranking = Cargo Reputation
Broadcast system = Contract Board
```

---

## 14. Cart and Vehicle System

The player starts with a tiny cart and gradually buys better equipment.

### Cart ladder

| Vehicle | Unlock Level | Purpose |
|---|---:|---|
| Small Hand Trolley | 5 | Carry 1–2 parcels |
| Large Trolley | 25 | Carry 3–5 parcels |
| Courier Cart | 50 | Carry more parcels and earn route combo |
| Small Van | 150 | Delivery route income |
| Cargo Truck | 400 | Heavy cargo and branch missions |
| Airport Loader | 800 | Airport cargo loading |
| Small Cargo Plane | 1000 | Own international cargo route |
| Regional Cargo Plane | 1200 | Larger international routes |
| Global Cargo Plane | 1500 | Airline empire stage |

### Route combo

If player collects same-route parcels together:

```text
3 Lahore parcels = small route bonus
5 Karachi parcels = bigger bonus
10 Dubai parcels = route combo
```

Wrong parcel breaks route combo.

---

## 15. Avatar and Marketplace System

The marketplace should support both in-game money and real purchase.

### Marketplace tabs

```text
Clothing
Accessories
Vehicles
Aircraft
Boosts
Special Packs
```

### Clothing ideas

```text
Cap
Worker shirt
Gloves
Boots
Safety vest
Parcel Helper uniform
Sorting Worker uniform
Warehouse jacket
Manager suit
Owner suit
Pilot-style jacket
```

### Accessories ideas

```text
Scanner skin
Badge
Headset
Sunglasses
Premium watch
Special backpack
Luxury briefcase
```

### Boosts

```text
2x shift booster
Combo booster
Time freeze
Mistake shield
Scanner boost
```

---

## 16. Suggested Marketplace Prices

Amounts are in game dollars to make the game feel real.

| Type | Item | Unlock Level | In-Game Price | Direct Purchase |
|---|---|---:|---:|---:|
| Accessory | Worker Cap | 3 | $8 | $0.99 |
| Accessory | Gloves | 5 | $12 | $1.49 |
| Accessory | Work Boots | 12 | $25 | $2.99 |
| Accessory | Safety Vest | 20 | $40 | $4.99 |
| Clothing | Parcel Helper Uniform | 10 | $30 | $3.99 |
| Clothing | Sorting Worker Uniform | 25 | $60 | $5.99 |
| Clothing | Warehouse Jacket | 100 | $180 | $9.99 |
| Clothing | Supervisor Coat | 400 | $700 | $19.99 |
| Vehicle | Small Hand Trolley | 5 | $50 | $4.99 |
| Vehicle | Large Trolley | 25 | $150 | $9.99 |
| Vehicle | Courier Cart | 50 | $350 | $19.99 |
| Vehicle | Small Van | 150 | $1,200 | $39.99 |
| Vehicle | Cargo Truck | 400 | $5,000 | $99.99 |
| Vehicle | Airport Loader | 800 | $12,000 | $149.99 |
| Aircraft | Small Cargo Plane | 1000 | $50,000 | $299.99 |
| Aircraft | Regional Cargo Plane | 1200 | $120,000 | $399.99 |
| Aircraft | Global Cargo Plane | 1500 | $300,000 | $599.99 |

---

## 17. Airplane Purchase Recommendation

Directly buying a plane should feel premium and late-game.

### Recommended real money prices

```text
Small Cargo Plane: $299.99
Regional Cargo Plane: $399.99
Global Cargo Plane: $599.99
```

### Important restriction

Do not let a new player buy a plane on day one.

Plane purchase should require:

```text
Required career tier
Airport unlocked
Certain routes completed
Enough reputation or license
```

### Plane ownership test

```text
Level 1000: Plane Owner License
Complete 10 international routes
Own 3 trucks
Own 1 airport loader
Have $1,000,000 company value or required reputation
Pass final cargo exam
Reward: first small cargo plane purchase unlocked
```

---

## 18. Special Packs

| Offer | When | Price | Note |
|---|---|---:|---|
| 2x Salary After Level | Every completed level | Free ad | Rewarded ad only |
| 3x Salary Lucky Boost | Rare offer / every 5 levels | Free ad | Rewarded ad only |
| Starter Pack | Early game | $2.99 | Cap + gloves + small gem pack |
| Worker Boost Pack | Level 10+ | $4.99 | Uniform + trolley skin + gems |
| Fast Career Pack | Level 25+ | $9.99 | Large trolley + bonus cash |
| Airport Pack | Level 250+ | $24.99 | Airport outfit + loader skin |
| Manager Pack | Level 600+ | $49.99 | Manager suit + truck skin + gems |
| Plane Owner Pack | Level 1000+ | $299.99 | Unlock small cargo plane instantly |

---

## 19. Salary Growth Suggestion

| Level | Role | Suggested Salary Per Level |
|---:|---|---:|
| 1 | Baggage Boy | $2 |
| 10 | Parcel Helper | $4 |
| 25 | Sorting Worker | $8 |
| 50 | Cart Operator | $15 |
| 100 | Warehouse Staff | $30 |
| 150 | Counter Assistant | $45 |
| 250 | Airport Cargo Staff | $80 |
| 400 | Route Supervisor | $150 |
| 600 | Branch Manager | $300 |
| 800 | Country Manager | $500 |
| 1000 | Cargo Plane Owner | $900 |
| 1500 | Airline Owner | $2,000 |

---

## 20. Technology Recommendation

For the MVP, use:

```text
Ionic Angular + Phaser + Capacitor + AdMob
```

Reason:

- User already knows Ionic/Angular/TypeScript
- Game is 2D UI + drag/drop + progression screens
- Phaser handles gameplay scene
- Ionic handles menus, marketplace, progression, settings
- Capacitor builds Android/iOS
- AdMob can be added through Capacitor community plugin

### Suggested AI workflow

Use AI tools like:

```text
Cursor = main coding editor
Codex = feature building, debugging, code review
Claude = planning, large-file reasoning, edge cases, balance ideas
```

### Estimated development time with AI help

```text
Playable prototype: 5–7 days
Good MVP with ads: 4–6 weeks
Polished launch version: 6–8 weeks
Online social version: 3–4 months
Full cargo empire version: 6–12 months
```

---

## 21. MVP Scope

Build the first version small.

### MVP should include

```text
30 levels
One conveyor belt
Three to five destinations
Drag/drop parcels
Score system
Mistake penalty
Missed parcel penalty
Timer
Combo
Boss text bubble
Level complete page
Rewarded ad for double salary
Rewarded ad to continue after fail
Interstitial after every 3–4 levels, not early
Coins/salary
XP
Avatar unlocks
Small cart upgrade
```

### Do not include in MVP

```text
Real-time multiplayer
Full social crew system
Plane ownership
All continents
Complex backend
Online contracts
Full airline alliance system
```

These should come later.

---

## 22. Long-Term Roadmap

### Version 1: Local Worker MVP

```text
30 levels
Local cities
Basic marketplace
Small cart
Ads
```

### Version 2: Warehouse Expansion

```text
New cities
Heavy parcels
Fragile parcels
More avatar items
Large trolley
```

### Version 3: National Cargo

```text
National hub
Vans
Trucks
Daily tasks
Better salary
```

### Version 4: Airport Career

```text
Airport cargo
International routes
Airport ID
Airport loader
Scanner systems
```

### Version 5: Cargo Contracts

```text
Real user contract board
Business network
Crew missions
Company reputation
```

### Version 6: Plane Ownership

```text
Small cargo plane
Route planning
Plane loading
High-value contracts
```

### Version 7: Airline Empire

```text
Airline alliances
Fleet management
Global leaderboard
Seasonal events
Rare aircraft skins
```

---

## 23. Core Game Loop

```text
Play level
Sort parcels
Earn salary and XP
Watch ad to double salary if desired
Buy accessory or upgrade
Pass promotion test
Get better job offer
Move to better cargo company / country / continent
Unlock better carts, vans, trucks, airport equipment
Eventually unlock plane ownership
Build airline empire
```

---

## 24. Final Product Identity

**Parcel Sort Master: Baggage to Boss** should feel like:

```text
A simple sorting puzzle game
+
A career progression game
+
A cargo business simulator
+
A social contract game later
```

The player’s dream:

```text
One parcel today.
One trolley tomorrow.
One truck later.
One plane eventually.
A global airline one day.
```

---

## 25. Files Created Today

The following files/images were created during the planning session:

```text
parcel_sort_master_game_plan_CONFIDENTIAL_final.docx
parcel_sort_master_year_long_game_plan.md
parcel_sort_master_start_your_shift.png
parcel_sorting_challenge_in_a_warehouse.png
Career_progression_roadmap.csv
Marketplace_economy_proposal.csv
Premium_offers_proposal.csv
parcel_sort_master_full_chat_plan_today.md
```

---

## 26. Recommended Next Step

The next most useful artifact would be a **Marketplace UI design image** showing:

- Character preview
- Clothing tab
- Trolley tab
- Aircraft locked tab
- In-game price vs real purchase price
- Level lock requirement
- “Watch ad to earn bonus salary” button

This will clarify how the economy and purchases feel inside the game.

