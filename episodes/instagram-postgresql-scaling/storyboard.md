# Storyboard — How Instagram Scaled to Billions of Users Using PostgreSQL

Reference only; beats are built with exact times from `captions.json` in `gen_beats.py`.

## Opening
- `talk` — Adil, no graphics: "Instagram is one of the largest social media platforms…"
- `talk` tag — "But here's something interesting."
- `explain` Flow — single machine: Django + PostgreSQL, one box
- `explain`/`anim` Tiles — the four problems that hit them (servers, connections, reads, biggest machine)
- `talk` NameCard — Adil intro, credential chips
- `explain` Tiles — "In this video" roadmap (6 stages)
- `talk` — "Let's start from the beginning."

## Stage 1 — The First Server Couldn't Handle the Traffic
- `anim` paper_chapter 1
- `talk` tag "STAGE 1 · ONE MACHINE"
- `explain` Flow — Django app + PostgreSQL on one physical box
- `split` title — "less powerful than his MacBook Pro" (quote, body: Mike Krieger)
- `anim` stat — 25,000 sign-ups in 24 hours (Oct 2010 launch)
- `explain` Flow — requests flooding in, server failing (failAt)
- `explain` Tiles — favicon errors, OS limits, memory, server config (the "surprisingly simple" issues)
- `split` title — "Your first bottleneck isn't necessarily your database."
- `anim`/`explain` Flow — move to EC2 (single box → EC2 cloud, scalable)

## Stage 2 — Too Many Database Connections
- `anim` paper_chapter 2
- `explain` Flow — multiple app servers each opening connections to PostgreSQL (process per connection)
- `explain` Gauges or stat — connections climbing into the hundreds/thousands, mostly idle
- `explain` Flow — introduce PgBouncer between app servers and PostgreSQL, pooled connections reused
- `split` title — "More app servers ≠ unlimited database connections."

## Stage 3 — Too Many Reads Were Slowing Down the Database
- `anim` paper_chapter 3
- `explain` Tiles — reads vs writes (one upload, thousands of views)
- `explain` Flow — read replicas: primary handles writes, replicas serve reads
- note: replication delay caveat
- `explain` Flow — Memcached: check cache → hit/miss → fetch + store
- `explain` Tiles — recap: read replicas + caching, but primary still struggles with writes/storage

## Stage 4 — The Photos Table Became Too Large
- `anim` paper_chapter 4
- `explain` Flow — image files stored separately; PostgreSQL stores metadata only
- `anim` stat — photo DB grew beyond 60 GB (Krieger's 2012 presentation)
- `explain` Flow — vertical partitioning: main DB (users/comments) vs photo DB, Django routing
- `explain` Gauges/stat — 60 GB photo DB vs ~68 GB largest EC2 RAM, closing in
- `split` title — "At some point, one machine was no longer enough."

## Stage 5 — One Database Wasn't Enough: Sharding
- `anim` paper_chapter 5
- `explain` Flow — split users by ID across two DB servers
- `explain` Flow — problem: adding a server remaps everything, expensive to move data
- `explain` Flow — Instagram's fix: thousands of logical shards mapped onto few physical servers (8 logical → 2 physical, A/B)
- `anim` Flow — move 2 logical shards from Server B to new Server C, update mapping only
- note: PostgreSQL schemas organize logical shards
- `split` title — "Don't tie your logical data distribution to your physical server count."

## Stage 6 — Generating Unique IDs Across Multiple Databases
- `anim` paper_chapter 6
- `explain` code — normal auto-increment (single DB, SERIAL)
- `explain` Flow — two shards both generate ID 1 → collision (failAt)
- `anim` one-off scene "IdBits" — 64-bit ID bar split into 41 (time/ms since epoch) + 13 (shard ID, up to 8,192) + 10 (sequence, up to 1,024/ms) bits, each segment labelled and popping in
- `explain` Tiles/note — generated inside PostgreSQL via PL/pgSQL, no extra service; IDs roughly time-ordered
- `explain` Flow — shard ID in the ID maps to the logical shard, routed to whichever physical server holds it

## The Result — PostgreSQL Kept Scaling
- `explain`/`anim` Ladder or Flow recap — multiple app servers, caching, replicas, thousands of logical shards
- `anim` stat — >25 photo uploads/s and 90 likes/s (Dec 2012 article)
- `explain` Tiles — later tech (Cassandra) for specific workloads, but PostgreSQL stayed primary
- `split` title — "You don't always need to replace your tech just because you're growing."

## Conclusion
- `anim` paper_recap — 5 points (start simple; manage connections; separate reads/writes; vertical vs horizontal partitioning; think about ID generation)
- `split`/`anim` title — "Don't look for a new database because your current one is struggling. Find out what's causing it."
- `talk` Subscribe — like/subscribe "Programming with Adil", comment question: "Which part of Instagram's architecture did you find the most interesting?"

## Pacing check
Roughly talk 15–25%, explain 45%, anim 25%, split 8–10%. Return to `talk` at each stage's opening tag and whenever Adil tells a story/gives an opinion (MacBook Pro line, "not every problem was the database", "don't misunderstand me"-type asides).
