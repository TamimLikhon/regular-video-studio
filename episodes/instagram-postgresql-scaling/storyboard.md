# Storyboard: How Instagram Scaled to Billions of Users Using PostgreSQL

Reference only. Generated from `src/videos/instagram-postgresql-scaling/beats.json` (rebuild with `gen_beats.py`).

108 beats, 25:26 total.

| Beat | Time | Length | Layout | Scene / kind | On screen |
|---|---|---|---|---|---|
| b01 | 0:00 | 10s | talk | Talk |  |
| b02 | 0:10 | 14s | explain | Flow | Not hundreds of servers. One machine. |
| b03 | 0:23 | 7s | explain | Flow | More users, more traffic |
| b04 | 0:30 | 16s | explain | Tiles | Four scaling problems |
| b05 | 0:46 | 10s | anim | Tiles | Switch databases, or improve PostgreSQL? |
| b06 | 0:56 | 10s | talk | Talk |  |
| b07 | 1:06 | 14s | talk | NameCard |  |
| b08 | 1:20 | 10s | explain | Tiles | Instagram’s 6 scaling stages |
| b09 | 1:30 | 8s | anim | Paper | The First Server Couldn’t Handle the Traffic |
| b10 | 1:37 | 2s | talk | Talk |  |
| b11 | 1:39 | 9s | explain | Flow | Django + PostgreSQL on one machine |
| b12 | 1:48 | 3s | anim | title | Not a powerful machine |
| b13 | 1:52 | 9s | anim | quote | Less powerful than a MacBook Pro |
| b14 | 2:01 | 8s | talk | Talk |  |
| b15 | 2:09 | 3s | talk | Talk |  |
| b16 | 2:12 | 8s | anim | stat |  |
| b17 | 2:20 | 4s | talk | Talk |  |
| b18 | 2:24 | 16s | explain | Flow | Far more traffic than expected |
| b19 | 2:39 | 20s | explain | Tiles | Surprisingly simple early issues |
| b20 | 2:59 | 17s | anim | Tiles | The first bottleneck isn’t always where you expect |
| b21 | 3:17 | 20s | explain | Flow | From one machine to Amazon EC2 |
| b22 | 3:37 | 8s | talk | Talk |  |
| b23 | 3:45 | 7s | anim | Paper | Too Many Database Connections |
| b24 | 3:52 | 8s | explain | Flow | More application servers |
| b25 | 4:00 | 16s | explain | Flow | App server ↔ PostgreSQL |
| b26 | 4:16 | 17s | explain | Flow | Every server opens connections |
| b27 | 4:33 | 18s | explain | Flow | One process per connection |
| b28 | 4:51 | 14s | explain | Gauges | Connections pile up |
| b29 | 5:05 | 13s | talk | Talk |  |
| b30 | 5:18 | 31s | explain | Flow | Add a connection pooler |
| b31 | 5:49 | 13s | explain | Flow | Connections get reused |
| b32 | 6:02 | 22s | explain | Tiles | Thousands of requests, few connections |
| b33 | 6:24 | 5s | anim | title | More servers shouldn’t mean unlimited connections |
| b34 | 6:29 | 13s | talk | Talk |  |
| b35 | 6:42 | 6s | anim | Paper | Too Many Reads Slow Down the Database |
| b36 | 6:48 | 3s | talk | Talk |  |
| b37 | 6:50 | 17s | explain | Tiles | Almost everything is a read |
| b38 | 7:07 | 9s | explain | Tiles | Reads far outnumber writes |
| b39 | 7:17 | 7s | explain | Flow | One upload, thousands of views |
| b40 | 7:24 | 27s | explain | Flow | The primary takes every read |
| b41 | 7:51 | 26s | explain | Flow | Copies of the primary database |
| b42 | 8:17 | 28s | explain | Flow | Writes → primary. Reads → replicas. |
| b43 | 8:45 | 19s | explain | Flow | Replicas can lag a little |
| b44 | 9:04 | 7s | talk | Talk |  |
| b45 | 9:11 | 16s | explain | Flow | The same query, again and again |
| b46 | 9:26 | 7s | anim | title | Why ask the database every single time? |
| b47 | 9:33 | 29s | explain | Flow | Check the cache first |
| b48 | 10:01 | 13s | explain | Tiles | Two tools for reads |
| b49 | 10:14 | 18s | explain | Flow | What about the primary? |
| b50 | 10:32 | 7s | anim | Paper | The Photos Table Became Too Large |
| b51 | 10:40 | 12s | talk | Talk |  |
| b52 | 10:51 | 28s | explain | Flow | Photo metadata, not the images |
| b53 | 11:20 | 8s | anim | title | Separate the photo data from everything else |
| b54 | 11:28 | 6s | anim | title | Vertical partitioning |
| b55 | 11:34 | 20s | explain | Tiles | One database, many tables |
| b56 | 11:54 | 30s | explain | Flow | Move the photo tables out |
| b57 | 12:23 | 26s | explain | Flow | The router picks the database |
| b58 | 12:49 | 10s | talk | Talk |  |
| b59 | 12:59 | 6s | anim | stat |  |
| b60 | 13:05 | 21s | explain | Gauges | Almost no headroom left |
| b61 | 13:26 | 9s | anim | title | One machine is no longer enough |
| b62 | 13:35 | 4s | anim | Paper | One Database Wasn’t Enough: Sharding |
| b63 | 13:39 | 9s | anim | title | Distribute the data across multiple servers |
| b64 | 13:48 | 5s | anim | title | Database sharding |
| b65 | 13:53 | 17s | explain | Flow | Split the data across machines |
| b66 | 14:10 | 20s | explain | Flow | Each database holds a portion |
| b67 | 14:29 | 20s | explain | Flow | One database is running out of room |
| b68 | 14:49 | 26s | anim | Reshuffle |  |
| b69 | 15:15 | 14s | anim | Tiles | Fixed shards vs logical shards |
| b70 | 15:29 | 12s | explain | Tiles | Physical vs logical |
| b71 | 15:41 | 49s | anim | Shards |  |
| b72 | 16:31 | 23s | explain | Flow | The shard map finds the server |
| b73 | 16:54 | 20s | explain | Flow | One PostgreSQL schema per shard |
| b74 | 17:14 | 4s | talk | Talk |  |
| b75 | 17:18 | 8s | anim | title | Don’t tie data distribution to physical servers |
| b76 | 17:25 | 20s | talk | Talk |  |
| b77 | 17:45 | 7s | anim | Paper | Generating Unique IDs Across Databases |
| b78 | 17:52 | 14s | explain | code |  |
| b79 | 18:06 | 13s | explain | Tiles | Every new row gets the next number |
| b80 | 18:18 | 29s | explain | Flow | Each server counts on its own |
| b81 | 18:47 | 9s | anim | title | Unique IDs across all databases, no central server |
| b82 | 18:57 | 4s | talk | Talk |  |
| b83 | 19:00 | 80s | anim | IdBits |  |
| b84 | 20:20 | 15s | explain | Tiles | Every ID carries three facts |
| b85 | 20:35 | 17s | explain | code |  |
| b86 | 20:52 | 12s | explain | Tiles | Generated inside PostgreSQL |
| b87 | 21:04 | 17s | explain | Tiles | IDs are roughly time-ordered |
| b88 | 21:21 | 32s | explain | Flow | Logical shard ≠ physical server |
| b89 | 21:53 | 7s | anim | title | PostgreSQL kept scaling |
| b90 | 22:00 | 19s | anim | Flow | The architecture, grown up |
| b91 | 22:19 | 10s | anim | title | The engineering blog post |
| b92 | 22:28 | 7s | anim | stat |  |
| b93 | 22:36 | 6s | talk | Talk |  |
| b94 | 22:42 | 12s | explain | Flow | Other tools for specific workloads |
| b95 | 22:53 | 5s | anim | title | PostgreSQL doesn’t solve every problem |
| b96 | 22:59 | 8s | anim | title | You don’t always need to replace your technology |
| b97 | 23:07 | 11s | talk | Talk |  |
| b98 | 23:18 | 38s | explain | Tiles | Instagram’s scaling lessons |
| b99 | 23:55 | 19s | explain | Tiles | Two kinds of partitioning |
| b100 | 24:15 | 8s | anim | title | Think carefully about how you generate IDs |
| b101 | 24:22 | 10s | anim | title | One simple design, several problems solved |
| b102 | 24:32 | 4s | talk | Talk |  |
| b103 | 24:36 | 7s | anim | title | Don’t switch databases just because yours struggles |
| b104 | 24:43 | 5s | anim | title | First, find out exactly what’s causing the problem |
| b105 | 24:48 | 11s | anim | Tiles | Find the real bottleneck |
| b106 | 24:59 | 6s | anim | title | Choose the right solution |
| b107 | 25:05 | 4s | anim | title | Good system design is all about |
| b108 | 25:10 | 16s | talk | Subscribe |  |
