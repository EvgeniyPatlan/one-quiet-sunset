# One Quiet Sunset: full scenario

Working title. Approved by the user 2026-11-30, including the answer-type mix. Graphic design is the next step.

Marks: **[user]** = decided by the user. **[call]** = proposed by Claude; change freely.

## 1. Intent

A funny browser game for all kinds of DBAs. A small white goat is on call. It wants to
see one sunset without being paged, but every ledge of the mountain has an incident.
Each level passed moves the goat higher. When everything is fixed, the goat sits on the
summit and watches the sunset.

**Goals**
- Players feel fun. Every level should earn a grin. [user]
- All DBA levels can finish, thanks to hints. [user]
- Topics: MySQL, MongoDB, PostgreSQL, Valkey, Linux, network, cloud. [user]
- Varied challenges: questions, queries to fix, queries to write, specific database problems. [user]
- SQL to fix or write is answered with pieces plus typing. [user] Other challenges may also use choices or ordering. [call]
- Replays differ. [user, from choosing approach B]

**Non-goals** [call]: teaching a full course, certification, multiplayer, accounts, a precise platformer.

**It fails if** [call]: it feels like an exam, someone gets stuck, the jokes punch at a player for not
knowing something, or an explanation is technically wrong. DBAs will notice.

## 2. Approaches considered

| Approach | Trade-off |
|---|---|
| A. One fixed climb of 12 levels | Tightest pacing, least work, little replay |
| **B. Fixed story, shuffled levels (chosen by the user)** | Replayable and easy to extend; more puzzles to write |
| C. Branching trails | Players use their strengths, but dodge databases and miss jokes |

## 3. Rules

**The climb.** All 42 levels in one long path: 7 camps × 6 levels. [user, 2026-12-01; first planned as 14 of 42]

**Choosing a route.** [user, 2026-12-01] Before a climb the player chooses its length (2, 4 or 6 levels per camp) and
its camps. Levels are drawn at random, but Postgres Cliffs always has at least one with real SQL.

**Order of levels.** [call] Each camp has three *gentle* levels (1–3) and three *steep* levels (4–6). Camps
always come in the same order. Inside a camp the gentle levels come first, then the steep ones, and each
group is shuffled, so replays differ.

**Level flow.** Scene line → symptom → player answers → result.
- **Right:** path opens, the goat hops up, the success line plays, and the light moves toward sunset.
- **Wrong:** the disaster line plays, the goat tumbles to the bottom of *this ledge only*, the reason is
  shown, and the player retries. [call] The reason is the level's "Reason" line if it has one,
  otherwise the explanation in the disaster line.

**The road.** [user, 2026-12-01] Every climb goes from 0 m to 4,200 m in even steps (100 m in the longest). A right answer shows the road up
the mountain, and Pixel walks to the next place on it. The far mountain grows as Pixel climbs.

**Lives and attempts.** [user, 2026-12-01; the numbers are calls] Pixel has 5 lives and each question 3 attempts.
A wrong answer uses an attempt. The third costs a life and gives three new attempts; eaten hay stays eaten. With no lives left, Pixel goes
back to the start of the current camp with 5 new lives; hay and levels earned in that camp are earned again. Winning
a camp game gives one life back. "Try again" answers and fainting cost nothing, and neither do the first two bales of hay.
The third bale shows the answer and costs a life; the game warns first. [user, 2026-12-01]

**Camp games.** [user, 2026-12-01] After each camp but the last there is a break: an invented ad and a small game
(campfire jump, toilet maze, shell game, tic-tac-toe, perfect coffee, catch the hay). Games are for resting: they can
always be skipped, losing costs nothing, and winning gives one missing life back. They work by keyboard, mouse and touch.

**Hints.** Three hay bales per level: hay 1 nudges, hay 2 nudges harder, hay 3 shows the answer (and costs a life), which the
player then enters. Uneaten bales go to the summit picnic (maximum 126). [call]

**Panic levels.** A 30-second timer. At zero the goat faints comically and the timer restarts. Nothing is
lost, and it can be switched off. [call]

**Answer types**
- **Choice:** pick one.
- **Pieces:** drag fragments into place, or match pairs where the level says so. Decoys are listed.
- **Order:** arrange steps.
- **Typing:** free text. Trim and collapse whitespace, ignore a trailing `;`, and turn curly quotes and long
  dashes back into plain ones. SQL runs. For commands, parse options rather than compare strings: option order,
  `sudo`, and harmless extra options are fine. A command the game doesn't recognise is a neutral "try again",
  never a disaster; disasters are for recognised mistakes (wrong port, `$lt`, missing expiry).

**Real SQL.** [call] PostgreSQL typing levels run in an in-browser Postgres on seeded data. Compare result
rows, ignoring row order unless the level says otherwise. Each run starts from fresh data.
SQL errors count as "try again", not a disaster, and show the real error message.
Each run gets its own sandbox and a 3-second limit on the query alone, excluding startup; a timeout is "try again".
Any other mismatch gets the level's disaster line.

**Saving.** Progress stays in the browser, so a closed tab resumes at the current level. [call]

## 4. Cast [call]

All original. No official database mascots or logos.

- **Pixel**, the small white goat [user: small white goat]. Says little. Expresses everything by ear angle.
  Wears an on-call pager on a collar.
- **The Pager**, the antagonist. Speaks only in alerts. Considers itself helpful.
- **Old Marmot**, a retired mainframe operator who gives out the hay. Every hint is in this voice.
- **Camp keepers:** Ms. Daemon, a badger (Linux); the Bridge Troll who only speaks in status codes (network);
  Gill, an anxious otter (MySQL); Fern, a moss creature who never met a schema (MongoDB);
  Professor Crag, a tortoise who cites the manual (Postgres); Zip, a swift who cannot remember yesterday
  (Valkey); Baron Cumulus, a cloud who charges per sentence (cloud).

## 5. Story beats

| Camp | Height | Light | Arrival line |
|---|---|---|---|
| Opening | 0 m | Before dawn | Pager: *"Good morning! 1 alert."* Pixel looks at the summit. Pager: *"Correction. 42."* |
| 1 Linux Valley | 0–600 m | Dawn | Ms. Daemon: *"I've been running since boot. Nobody has said thanks."* |
| 2 Network Bridge | 600–1,200 m | Morning | Troll: *"SYN."* Pixel: *"...meh?"* Troll: *"SYN-ACK. Nice to meet you."* |
| 3 MySQL Lake | 1,200–1,800 m | Late morning | Gill: *"The replica lake is behind. It still thinks it's Tuesday."* |
| 4 Mongo Forest | 1,800–2,400 m | Noon | Fern: *"Every tree here is a different shape. We call it flexibility."* |
| 5 Postgres Cliffs | 2,400–3,000 m | Afternoon | Crag: *"Welcome. Please read the 3,000-page sign."* |
| 6 Valkey Ridge | 3,000–3,600 m | Golden hour | Zip: *"Hello! Have we met? Hello! Have we met?"* |
| 7 Cloud Pass | 3,600–4,200 m | Pink sky | Cumulus: *"That greeting was four cents."* |
| Summit | 4,200 m | Sunset | See section 7 |

**Between levels,** the Pager delivers one random line. Starting set:
- *"Disk is 81% full. I thought you'd like to worry."*
- *"A developer says nothing changed."*
- *"The backup succeeded. The restore has never been asked."*
- *"Someone typed 'quick question' in chat."*
- *"It is Friday. A deployment has begun."*
- *"The dashboard is green. The dashboard is also down."*

## 6. Levels

Format: **ID · Name** (type, answer). Scene, task, answer, wrong answers with disaster and reason, hay, success.
"✗" is a wrong option.

### Camp 1: Linux Valley

**L1 · The Full Empty Disk** (Detective, Choice)
Scene: A burrow is stuffed with tiny envelopes. *"No space left on device,"* but `df -h` shows 40% used.
Task: What do you check next?
Answer: `df -i`
✗ `free -h`: the goat counts RAM while envelopes rain. Memory isn't disk space.
✗ `chmod -R 777 /`: every animal can now edit the goat. Permissions were not the problem.
Hay 1: "A disk can run out of something besides bytes." Hay 2: "Every file needs one, even tiny files."
Success: *Four million session files. Inodes exhausted, and so is the badger.*

**L2 · Ghost Log** (Detective, Typing)
Scene: `df` says full, `du` finds almost nothing. Yesterday someone deleted a huge log of a running database.
Task: Type a command that lists deleted files still held open.
Answer: `lsof +L1`, `sudo lsof +L1`, `lsof` piped to `grep` for deleted, `ls -l /proc/*/fd | grep deleted`
Wrong: a ghost log sits on the goat. A deleted file keeps its space until the last process closes it.
Hay 1: "It's gone from the folder but not from the process." Hay 2: "`lsof` can filter by link count below 1."
Success: *The process reopens its log. The ghost leaves 90 GB behind.*

**L3 · Busy Doing Nothing** (Quick, Choice)
Scene: Load average 64 on 8 cores, CPU almost idle, dozens of processes in state `D`.
Task: What is the likeliest cause?
Answer: Processes are stuck waiting on storage I/O
✗ The CPU is too slow: the goat installs a faster CPU; it idles faster.
✗ Too many users logged in: the goat evicts everyone, including itself. Logins don't put processes in `D`.
Reason: Load counts processes waiting on uninterruptible I/O, so it can be high while the CPU idles.
Hay 1: "Linux load counts more than running processes." Hay 2: "`D` means uninterruptible sleep."
Success: *The storage path wakes up, yawns, and serves 64 requests.*

**L4 · Who Killed the Database?** (Write, Pieces)
Scene: The database vanished at 03:12. No error in its own log.
Task: Build a command that finds the kernel's confession.
Answer: `journalctl` `-k` `|` `grep -i "killed process"`
Decoys: `-f`, `rm`, `tail -n 1`
Wrong: the goat interrogates a fern. The OOM killer reports in the kernel log.
Hay 1: "The kernel did it. Ask the kernel." Hay 2: "Kernel messages first, filter second."
Success: *The OOM killer: "It was using memory. In a memory."*

**L5 · Grow the Burrow** (Order, Order)
Scene: A logical volume is full. The volume group has free space.
Task: Arrange the steps.
Answer: check free space with `vgs` → `lvextend` the volume → grow the filesystem (`xfs_growfs` or `resize2fs`) → confirm with `df -h`
Wrong: the burrow grows on the outside only. The filesystem can't use space the volume doesn't have yet.
Reason: Each step needs the one before it: space, then volume, then filesystem, then proof.
Hay 1: "Measure, then dig." Hay 2: "The box grows before its contents."
Success: *Ms. Daemon has a guest room for the first time since boot.*

**L6 · Too Many Open Files** (Panic, Choice)
Scene: The database under systemd logs *"Too many open files"* and doors slam across the valley.
Task: Pick the lasting fix.
Answer: Raise `LimitNOFILE` for the service, `daemon-reload`, restart it
✗ `ulimit -n` in your own shell: the goat's shell is free! The service isn't in it.
✗ Delete some data files: the doors stop slamming because the house is gone. Never do this.
Reason: A service's limits are set where the service is defined, and data files aren't the limit.
Hay 1: "Whose limit is it?" Hay 2: "systemd sets limits per service."
Success: *Doors open. All 65,536 of them. Drafty, but correct.*

### Camp 2: Network Bridge

**N1 · Cross in Order** (Order, Order)
Scene: The app can't reach the database by name.
Task: Arrange the checks from the ground up.
Answer: does the name resolve → is there a route to the address → is the port open → does the login work
Wrong: the goat argues about passwords with a host that does not exist.
Reason: Each check only means something once the one below it passes.
Hay 1: "You can't knock before finding the house." Hay 2: "Name, road, door, key."
Success: Troll: *"200 OK. Pass."*

**N2 · Refused or Ignored?** (Quick, Choice)
Scene: One door says *"connection refused"* at once. Another says nothing until *"timed out"*.
Task: What does the silent one suggest?
Answer: Packets are probably being dropped, for example by a firewall
✗ Wrong password: the goat shouts passwords into a canyon. A login happens after connecting.
✗ The database is there and healthy: the goat waits politely for nine years. Silence doesn't show that.
Hay 1: "A refusal is at least a reply." Hay 2: "Who throws letters away without replying?"
Success: Troll: *"I was dropping those. Company policy."*

**N3 · Small Yes, Big No** (Detective, Choice)
Scene: Over the new VPN, login and `SELECT 1` work. Large results hang forever.
Task: What do you suspect?
Answer: Packet size (MTU) along the path, with "too big" messages blocked
✗ A missing index: the goat indexes the bridge. The query runs fine locally.
✗ Wrong DNS: the goat renames the bridge. Login worked, so the name does too.
Hay 1: "Small goats cross. Big goats get stuck." Hay 2: "Tunnels make the gap smaller."
Success: *MTU lowered. The big goat squeezes through.*

**N4 · Knock on 5432** (Write, Typing)
Scene: Nobody knows whether the Postgres port on `db.goat` is open.
Task: Type a command that tests it.
Answer: `nc -zv db.goat 5432`, `nc -vz db.goat 5432`, `nc -z -v db.goat 5432`, `nc -v -z db.goat 5432`, `telnet db.goat 5432`, `pg_isready -h db.goat -p 5432`, `pg_isready -h db.goat`, `nmap -p 5432 db.goat`, `curl -v telnet://db.goat:5432`
Wrong: the goat knocks on 5433. A confused mole answers.
Reason: The test must try a connection to that host on that exact port.
Hay 1: "A tiny cat can knock." Hay 2: "`nc`, scan only, verbose, host, port."
Success: *Knock knock. "Who's there?" "SYN." "SYN who?" The troll weeps with joy.*

**N5 · The Forwarding Address** (Fix, Pieces)
Scene: After failover to `db2.goat`, clients still visit dead `db1`. The record was
`db.goat. 86400 IN CNAME db1.goat.`
Task: Build the corrected record, ready for a faster next failover.
Answer: `db.goat.` `30` `IN CNAME` `db2.goat.`
Decoys: `86400`, `IN MX`, `db1.goat.`
Wrong: the mail goat delivers to yesterday. Caches keep an answer for its whole TTL.
Hay 1: "Two things are wrong." Hay 2: "New target, and a short memory."
Success: *It was DNS. It is always DNS. Today's clients still wait out the old TTL, sulking.*

**N6 · The Expired Stamp** (Panic, Choice)
Scene: 03:00. The server's TLS certificate just expired and clients reject it.
Task: Pick the fix.
Answer: Install a renewed certificate, reload, and add an expiry alert
✗ Turn off certificate checks in every client: a wolf in a server costume says hello.
✗ Set the server clock back a year: the clients' clocks disagree, and replication sends birthday cards.
Reason: Clients are right to distrust it. Hiding the problem removes the protection.
Hay 1: "Old stamp? New stamp." Hay 2: "And don't be surprised next year."
Success: Troll: *"Handshake accepted. Firm grip."*

### Camp 3: MySQL Lake

**M1 · The Index Nobody Used** (Fix, Pieces)
Scene: `SELECT * FROM orders WHERE DATE(created_at) = '2026-11-30'` takes nine minutes, ignoring the
index on `created_at`.
Task: Rebuild the condition so the index can be used.
Answer: `created_at >= '2026-11-30'` `AND` `created_at < '2026-12-01'`, conditions in either order
Decoys: `YEAR(created_at) = 2026`, `OR`, `created_at LIKE '2026-11-30%'`
Wrong: the goat reads every order ever placed, aloud. The index helps when the column stands bare and the range covers exactly one day.
Hay 1: "Leave the column bare." Hay 2: "A day has a start and a next day."
Success: *Nine minutes to nine milliseconds. The goat had already ordered lunch.*

**M2 · Yesterday's Lake** (Quick, Choice)
Scene: A row-based replica falls hours behind after a huge `UPDATE` on a table with no primary key.
Task: What should the table get?
Answer: A primary key
✗ A longer name: the replica now lags more descriptively.
✗ More triggers: each ripple makes two more ripples.
Reason: Row events must find each row on the replica, which is slow without a suitable key.
Hay 1: "The replica has to find each changed row." Hay 2: "Without a key, finding a row can mean scanning."
Success: Gill: *"It knows it's Monday! Is it Monday?"*

**M3 · Phone Number Trouble** (Fix, Pieces)
Scene: `phone` is an indexed `VARCHAR`. `WHERE phone = 5551234` scans the whole lake.
Task: Rebuild the condition.
Answer: `WHERE` `phone` `=` `'5551234'`, or with the two sides of `=` swapped
Decoys: `5551234`, `phone + 0`, `LIKE '%5551234%'`
Wrong: the goat does maths on every fish.
Reason: A number against a string column converts every row, and a leading wildcard can't use the index either.
Hay 1: "Compare like with like." Hay 2: "The number forces every string to be converted."
Success: *Two quote marks save the lake. They ask for a raise.*

**M4 · Hay Champions** (Write, Pieces)
Scene: The festival needs the top goat by hay in each herd, from `goats(name, herd, hay)`. No ties.
Task: Assemble the query (MySQL 8).
Answer: `SELECT name, herd, hay FROM (SELECT name, herd, hay,` `ROW_NUMBER() OVER (` `PARTITION BY herd` `ORDER BY hay DESC)` `AS place FROM goats) ranked` `WHERE place = 1`
Decoys: `GROUP BY name`, `ORDER BY hay ASC)`, `LIMIT 1`
Wrong: the hungriest goat wins everything, including the trophy, which is hay.
Reason: Number the rows inside each herd, highest hay first, then keep the first.
Hay 1: "Restart the counting for each herd." Hay 2: "Number first, filter outside."
Success: *Three champions. One ate the podium.*

**M5 · The Stuck Renovation** (Detective, Choice)
Scene: `ALTER TABLE` shows *"Waiting for table metadata lock"*. Every new query on that table queues behind it.
Task: What next?
Answer: Find the open transaction holding the metadata lock and end it, or cancel the ALTER and retry later
✗ Run the ALTER again: now two builders wait for each other's tea break.
✗ Increase the buffer pool: the queue is now waiting in a nicer room.
Reason: The ALTER needs an exclusive metadata lock that an open transaction is blocking.
Hay 1: "Someone left without closing their transaction." Hay 2: "`performance_schema.metadata_locks` knows."
Success: *Someone typed BEGIN on Friday and went kayaking.*

**M6 · Flooded with Binlogs** (Panic, Choice)
Scene: The disk is 99% full of binary logs. One replica still needs the newest ones.
Task: Pick the safest move.
Answer: Check what the replicas still need, archive anything recovery needs, then `PURGE BINARY LOGS TO` the oldest file still needed (it keeps that file)
✗ `rm binlog.*`: the replica opens its mouth for the next log and receives lake water.
✗ `RESET BINARY LOGS AND GTIDS`: all logs are gone, along with the replica's trust.
Reason: Deleting or resetting binlogs blindly can break replicas and recovery.
Hay 1: "Ask who's still reading." Hay 2: "MySQL has its own broom."
Success: *The lake drains to a sensible level. Gill breathes. Otters must.*

### Camp 4: Mongo Forest

**G1 · What the Tree Told You** (Quick, Choice)
Scene: explain shows `COLLSCAN`, 4,000,000 documents examined, 3 returned.
Task: What does it say?
Answer: No useful index was used, so the whole collection was read
✗ The collection is damaged: the goat glues bark back on. Scanning isn't damage.
✗ Sharding is on fire: there's no sharding here. Or fire. Yet.
Reason: COLLSCAN describes how the data was read, not its health.
Hay 1: "Four million looks, three finds." Hay 2: "COLL is short for collection."
Success: Fern: *"I introduced myself to every tree. They were lovely."*

**G2 · Hungry Goats** (Write, Typing)
Scene: The collection `goats` has a number field `hay`.
Task: Find goats with `hay` over 10.
Answer: `db.goats.find({hay: {$gt: 10}})`. Ignore spacing; quoted keys accepted.
Wrong: a moose is returned. It's not even in the collection.
Reason: The filter needs the right field, the right operator and the right number.
Hay 1: "Find, with a condition inside a condition." Hay 2: "The operator is `$gt`."
Success: *Six goats found. They know what they ate.*

**G3 · The Endless Scroll** (Detective, Choice)
Scene: One `herd` document appends every bleat to an array. Today updates fail: document too large.
Task: Pick the lasting design.
Answer: Store bleats in their own collection, or in bounded buckets
✗ Give the field a shorter name: buys eleven bleats.
✗ Ask the goats to be quiet: the support ticket is closed as "won't fix".
Reason: An array that grows without limit always reaches the document limit eventually.
Hay 1: "Some lists never stop growing." Hay 2: "A document stops at 16 MB."
Success: *The bleats move out. They have a herd reunion every query.*

**G4 · Build the Trail Index** (Build, Pieces)
Scene: The query filters `status: "open"`, filters `age` by a range, and sorts by `created` newest first.
Task: Arrange the index fields by the usual guideline.
Answer: `status: 1` `created: -1` `age: 1`
Wrong: the trees read too many pages or sort themselves in memory, with feelings. Equality, sort, range avoids both.
Hay 1: "Think E, S, R." Hay 2: "Equality, then sort, then range."
Success: *The forest lines up by height. Fern is disturbed by the order.*

**G5 · The Hat Incident** (Fix, Pieces)
Scene: `db.goats.replaceOne({_id: 1}, {hat: "red"})` ran. Goat 1 is now only a hat.
Task: Build what should have run.
Answer: `db.goats.updateOne(` `{_id: 1},` `{$set: {hat: "red"}}` `)`
Decoys: `db.goats.deleteOne(`, `{hat: "red"}`, `{$unset: {hat: ""}}`
Wrong: the goat and the hat part ways. Replace swaps the whole document; `$set` changes one field.
Hay 1: "Change one thing, keep the goat." Hay 2: "An operator beginning with `$s`."
Success: *Restored from backup, the goat keeps the hat.*

**G6 · The Lonely Secondary** (Panic, Choice)
Scene: Two of three replica-set members are down. The survivor is secondary and refuses writes.
Task: Both hosts are repairable in minutes. What's safest?
Answer: Bring back at least one member so there's a majority to elect a primary
✗ Force a one-member config right now: two thrones, one stool, and a pile of rolled-back writes. That's a last resort.
✗ Delete the survivor's data so it resyncs: from whom?
Reason: Electing a primary needs a majority; forcing one risks rolled-back writes.
Hay 1: "One vote of three isn't a majority." Hay 2: "Friends first, force last."
Success: *Election held. Two votes. Landslide.*

### Camp 5: Postgres Cliffs

PostgreSQL typing levels use this data, created fresh each run. The `game` schema comes before
`pg_catalog` in the search path, so `pg_stat_activity` is a safe pretend copy.

```sql
CREATE SCHEMA game;
CREATE TABLE game.pg_stat_activity (pid int, state text, query text);
INSERT INTO game.pg_stat_activity VALUES
 (4211,'idle in transaction','UPDATE hay SET ...'),
 (4212,'active','SELECT * FROM cliffs'),
 (4213,'idle','COMMIT'),
 (4214,'idle in transaction','BEGIN');
CREATE TABLE game.goats (id int, name text, lunch text);
INSERT INTO game.goats VALUES (1,'Pixel','hay'),(2,'Bramble',NULL),(3,'Nub',NULL),(4,'Clover','moss');
CREATE TABLE game.naps (goat_id int);
INSERT INTO game.naps VALUES (1),(3),(NULL);
SET search_path = game, pg_catalog;
```

**P1 · Who Forgot Lunch?** (Fix, Typing, real SQL)
Scene: `SELECT name FROM goats WHERE lunch = NULL` finds nobody. Two stomachs disagree.
Task: Fix it.
Answer: rows Bramble, Nub. Reference: `SELECT name FROM goats WHERE lunch IS NULL`
Wrong: the goat feeds an unknown number of unknown goats. Nothing equals NULL, not even NULL.
Hay 1: "Unknown isn't a value." Hay 2: "There are two words after `lunch`."
Success: Crag: *"See page 1,204."* *Two goats are already eating page 1,204.*

**P2 · Too Many Clients** (Quick, Choice)
Scene: *"Sorry, too many clients already."* Nine hundred app threads each want a connection, mostly idle.
Task: Pick the lasting fix.
Answer: Put a connection pooler in front
✗ `max_connections = 100000`: every client gets a chair and no floor. Connections cost memory.
✗ Restart every hour: the crowd returns hourly, better organised.
Reason: Each connection is a server process, so many idle ones are costly.
Hay 1: "Share." Hay 2: "Nine hundred goats, twenty doors, one polite queue."
Success: *PgBouncer arrives wearing a small bow tie.*

**P3 · Sleeping on the Ledge** (Write, Typing, real SQL)
Scene: Sessions began transactions and dozed off, blocking the ledge.
Task: Return the `pid` of every session that is `idle in transaction`, from `pg_stat_activity`.
Answer: rows 4211, 4214. Reference: `SELECT pid FROM pg_stat_activity WHERE state = 'idle in transaction'`
Wrong: the goat wakes someone who was working. They're a hornet.
Reason: Match the state exactly: `idle` and `idle in transaction` are different.
Hay 1: "Check the `state` column." Hay 2: "The exact text is `idle in transaction`."
Success: *Two sleepers relocated to a soft COMMIT.*

**P4 · The Cleaner Can't Clean** (Detective, Choice)
Scene: Autovacuum runs, but reports dead rows that *"cannot be removed yet"*. The table keeps swelling.
Task: What do you look for?
Answer: Something holding old row versions: a long transaction, a stale replication slot, or a prepared transaction
✗ Run vacuum more often: the cleaner visits hourly to look at the same locked cupboard.
✗ Add a column: the cupboard is now wider.
Reason: Vacuum can't remove rows that something old may still need to see.
Hay 1: "The cleaner isn't lazy. Someone may still need the rows." Hay 2: "Who's the oldest one still looking?"
Success: *A report started in March finishes. It was page one of two.*

**P5 · The Nap That Ate the List** (Fix, Typing, real SQL)
Scene: `SELECT name FROM goats WHERE id NOT IN (SELECT goat_id FROM naps)` returns nothing.
Task: Return the goats with no nap.
Answer: rows Bramble, Clover. Reference:
`SELECT g.name FROM goats g WHERE NOT EXISTS (SELECT 1 FROM naps n WHERE n.goat_id = g.id)`.
Any query with the right rows passes, such as filtering out the NULL.
Wrong: everyone is asleep, logically. One NULL in the list makes `NOT IN` never true.
Hay 1: "Look closely at `naps`." Hay 2: "Try `NOT EXISTS`."
Success: *Bramble and Clover are awake and would like it noted.*

**P6 · The Counter at the Edge** (Panic, Choice)
Scene: Transaction IDs are nearly used up. The database warns it will soon refuse new ones.
Task: Pick the rescue.
Answer: End what holds old transactions, then VACUUM the tables with the oldest IDs
✗ Turn autovacuum off to save CPU: the cliff edge approaches with less noise.
✗ `pg_resetwal`: the goat resets gravity. The data notices.
Reason: Old IDs must be frozen, and only vacuum can do that safely.
Hay 1: "Freeze the old rows." Hay 2: "Unblock the cleaner, then clean the oldest."
Success: Crag: *"Wrapped in time. Page 2,117 is unscathed."*

### Camp 6: Valkey Ridge

**V1 · The Great Freeze** (Quick, Choice)
Scene: Someone ran `KEYS *` on production. The wind stops mid-gust.
Task: What walks the keys without blocking everyone for one long command?
Answer: `SCAN`
✗ `FLUSHALL`: fewer keys now. Zero.
✗ `KEYS **`: twice the stars, same eternity.
Reason: A blocking full-key walk stalls every client, and deleting the data isn't a search.
Hay 1: "Small steps." Hay 2: "It hands you a cursor."
Success: Zip: *"Hello! Have we met?" "Yes, but in batches."*

**V2 · A Thirty-Minute Memory** (Write, Typing)
Scene: Session keys never leave.
Task: Set `session:goat` to `hay`, expiring after 30 minutes, in one command.
Answer: `SET session:goat hay EX 1800` or `PX 1800000`; `SETEX session:goat 1800 hay`; `PSETEX session:goat 1800000 hay`. Command words ignore case; quotes optional.
Wrong: the session moves in permanently and reviews the furniture.
Reason: The value and its expiry must be set together, in the right unit.
Hay 1: "Thirty minutes in seconds." Hay 2: "`SET key value EX ...`"
Success: Zip: *"I'll remember you for 1,800 seconds. That's a personal best!"*

**V3 · No Room in the Nest** (Detective, Choice)
Scene: A pure cache. Writes fail: `OOM command not allowed when used memory > 'maxmemory'`. Policy: `noeviction`.
Task: Pick the setting that suits a cache.
Answer: An eviction policy such as `allkeys-lru`, sized to the workload
✗ Remove the memory limit: the nest eats the branch, then the tree.
✗ Delete random server files: the nest is no longer the issue.
Reason: `noeviction` refuses writes at the limit; a cache can afford to drop old entries.
Hay 1: "It was told never to throw anything out." Hay 2: "Least recently used can go first."
Success: *Out goes a 2019 banner. Nobody calls.*

**V4 · One Bell, One Goat** (Build, Pieces)
Scene: Two goats ring the same bell because each checked first, then rang.
Task: Build one command that takes `lock:bell` only if it's free, with the token `goat42` and a 5-second limit.
Answer: `SET` `lock:bell` `goat42` `NX` `PX 5000`; the last two in either order
Decoys: `XX`, `GET`, `PERSIST`
Wrong: DONG. Also DONG. Checking and taking must be one step.
Hay 1: "Only if it does Not eXist." Hay 2: "Milliseconds use PX."
Success: *One dong. Dignified. Release only if the token is still yours.*

**V5 · The Right Nest** (Build, Pieces: match pairs)
Scene: Four jobs, four nests.
Task: Match them.
Answer: leaderboard → sorted set; event log with consumer groups → stream; rough count of unique visitors → HyperLogLog; goat profile fields → hash
Wrong: the leaderboard hatches. It's not supposed to do that.
Reason: Pick the structure whose built-in operations match the job.
Hay 1: "Scores like to be sorted." Hay 2: "The strange name counts roughly. Consumer groups belong to streams."
Success: Zip: *"O(log N)! That's my cousin!"*

**V6 · Stampede** (Panic, Choice)
Scene: Ten thousand hot keys expire in the same second. Every request stampedes to the database.
Task: Pick the lasting fix.
Answer: Spread expirations with random jitter and let one worker rebuild each key
✗ `FLUSHALL` to start clean: a bigger stampede, now with a drumline.
✗ Make every key expire at midnight: scheduled stampede. Snacks provided.
Reason: Keys expiring together make every client rebuild together.
Hay 1: "They all left at once." Hay 2: "Random timing, one rebuilder."
Success: *The herd becomes a queue. The queue becomes a picnic.*

### Camp 7: Cloud Pass

**C1 · The Open Gate** (Fix, Pieces)
Scene: The database firewall allows port 5432 from `0.0.0.0/0`. Strangers wave.
Task: Build the new rule.
Answer: `allow` `tcp 5432` `from app-security-group`
Decoys: `from 0.0.0.0/0`, `all ports`, `from anywhere (temporary)`
Wrong: the strangers bring strangers. "Temporary" turns six this spring.
Reason: Only the app needs this port, so only the app should reach it.
Hay 1: "Who actually needs in?" Hay 2: "Name the app, not the planet."
Success: *The internet leaves, disappointed.*

**C2 · The Bill** (Detective, Choice)
Scene: Compute $400, storage $200, cross-zone traffic $9,000. The app and its database chat constantly from
different zones.
Task: Where do you look first?
Answer: Keep the chatty traffic in one zone where availability needs allow, and reduce round trips
✗ Buy a smaller database: saves $40 and everyone's calm.
✗ Stop reading the bill: the bill learns to knock.
Reason: Cross-zone traffic is billed per byte, and it dwarfs everything else here.
Hay 1: "Biggest number first." Hay 2: "They pay to talk across the valley."
Success: Cumulus: *"That conversation would have been nine thousand dollars."*

**C3 · Last Words** (Write, Typing)
Scene: Pod `goat-db-0` is in CrashLoopBackOff. Its new container has no useful logs yet.
Task: Show the logs of the previous container.
Answer: `kubectl logs goat-db-0 --previous`, `kubectl logs -p goat-db-0`, `kubectl logs goat-db-0 -p`, `kubectl logs --previous goat-db-0`. Accept `pod/` or `pods/` before the name, `--previous=true`, and `-n` / `-c`.
Wrong: the pod restarts to avoid your question.
Reason: A restarted container starts a new log; the crash is in the earlier one.
Hay 1: "Ask the one that died." Hay 2: "`kubectl logs` can look back."
Success: *Its last words: "config file not fo".*

**C4 · Fast Until Lunch** (Detective, Choice)
Scene: A burstable disk is quick for a while each morning, then crawls. Queries haven't changed.
Task: What do you check?
Answer: The burst-credit balance and the disk's baseline performance
✗ The query text, one letter at a time: the goat finds a typo in a comment.
✗ The moon phase: full, like the I/O queue.
Reason: Burstable disks fall to their baseline when credits are spent.
Hay 1: "It starts the day rich." Hay 2: "Credits run out; the baseline remains."
Success: *Provisioned properly. The disk stops living paycheck to paycheck.*

**C5 · The Restore Nobody Tried** (Order, Order)
Scene: Someone dropped a table at 14:07. Point-in-time backups exist.
Task: Arrange the steps.
Answer: choose a time just before the drop → restore to a new instance → check the restored data → copy the table back or switch the app
Wrong: the goat restores over production and drops everything since breakfast.
Reason: Restoring over production destroys good data and evidence.
Hay 1: "Don't overwrite your only evidence." Hay 2: "New place, look, then move."
Success: *The table is back. Nobody admits to 14:07.*

**C6 · Zone Down** (Panic, Choice)
Scene: The primary's zone goes dark. A synchronous standby is healthy in another zone.
Task: Pick the safest move.
Answer: Make sure the old primary is fenced off, then promote the standby
✗ Promote now and leave the old one reachable: two primaries return, each with a crown and different data.
✗ Wait for the status page: it's green. It's hosted in the zone.
Reason: Two writable primaries diverge. Fencing prevents that.
Hay 1: "One crown only." Hay 2: "Fence, then promote."
Success: Cumulus: *"Failover complete. That'll be... no. This one's free."*

### More levels [user asked 2026-12-01; texts by Claude]

In each camp 7–9 are gentle and 10–12 steep.

#### Linux Valley

**L7 · Busy Is Not Full** (Quick, Choice)
Scene: iostat shows %util at 100 on an NVMe disk. Queries are fast and nobody complains.
Task: What does it mean?
Answer: The disk always had something to do. Check latency and queue depth before calling it full
✗ The disk is full of files: The goat deletes files from a disk that had plenty of room. Busy time is not space.
✗ The disk is dying: The goat holds a funeral. The disk attends, in perfect health.
Reason: %util only counts the time when at least one request was running.
Hay 1: "Busy all the time is not the same as overwhelmed." Hay 2: "An NVMe disk can serve many requests at once."
Success: *The disk: "I like being busy."*

**L8 · Who Ate the Disk?** (Build, Pieces)
Scene: Something on the /var filesystem is enormous.
Task: Build a command that lists files over 1 GiB on that filesystem only.
Answer: `find /var` `-xdev` `-type f` `-size +1G`; or `find /var` `-xdev` `-size +1G` `-type f`; or `find /var` `-type f` `-xdev` `-size +1G`; or `find /var` `-type f` `-size +1G` `-xdev`; or `find /var` `-size +1G` `-xdev` `-type f`; or `find /var` `-size +1G` `-type f` `-xdev`
Decoys: `-delete`, `-name 1G`, `rm -rf`
Wrong: The goat finds everything, including things it can never unsee. The size test keeps the big ones, and -xdev stays on one filesystem.
Hay 1: "Start at the place, then narrow it down." Hay 2: "-xdev does not cross into other filesystems."
Success: *Found: core.dump, core.dump.old, core.dump.old.keep.*

**L9 · The Careful Config** (Order, Order)
Scene: The database needs a new setting, and it is Friday.
Task: Arrange the steps.
Answer: copy the config file → edit the config → check the syntax → reload the service → confirm the new value
Wrong: The goat reloads first and reads later. The service reads nothing at all.
Reason: A copy gives a way back, and a syntax check finds mistakes before the service does.
Hay 1: "Leave yourself a way back." Hay 2: "Check it before the service does."
Success: *It is still Friday. Nobody noticed. That is the dream.*

**L10 · Four Minutes Apart** (Detective, Choice)
Scene: Logs from two servers tell the same story four minutes apart. The order of events makes no sense.
Task: What do you check first?
Answer: Whether both clocks are synchronised, for example with chronyc tracking
✗ The time zone of your laptop: The goat flies to another time zone. The logs still disagree by four minutes.
✗ The font of the log viewer: The wrong order is now in Comic Goat.
Reason: Events from several servers can only be ordered if their clocks agree.
Hay 1: "The stories agree. Their watches do not." Hay 2: "Ask each clock who it listens to."
Success: *One server was listening to nobody. It felt free.*

**L11 · Polite and Less Polite** (Build, Pieces: match pairs)
Scene: Four signals, four meanings.
Task: Match them.
Answer: SIGTERM → please stop and tidy up; SIGKILL → stop now, no tidying; SIGHUP → many services reload their config; SIGSTOP → pause until told to continue
Wrong: The goat says please with SIGKILL. The database wakes up in crash recovery.
Reason: Only some signals give a process the chance to clean up.
Hay 1: "TERM is the polite one." Hay 2: "No ordinary process can ignore KILL. HUP often means reload."
Success: *The processes form an orderly queue. One is paused, politely.*

**L12 · The Log That Grew** (Panic, Choice)
Scene: The disk is full. One log, still open and still growing, takes 400 GB.
Task: Pick the safest move.
Answer: Save the part you need elsewhere, empty the log in place, then fix its rotation
✗ rm the log file: The name is gone, the space is not. The process still holds it open.
✗ Reboot and hope: The log comes back with friends. Nothing stopped it from growing.
Reason: A deleted file keeps its space until the last process closes it.
Hay 1: "Removing the name does not close the file." Hay 2: "It must get smaller while it is open."
Success: *400 GB of "connection opened, connection closed". Thrilling.*

Gentle: L13 to L27. Steep: L28 to L42.

**L13 · Three Numbers** (Quick, Choice)
Scene: uptime says: load average: 2.10, 9.80, 14.60.
Task: What do the three numbers tell you?
Answer: The load over the last 1, 5 and 15 minutes: it is calming down
✗ The load of three CPUs: The goat looks for the other CPUs. They are not in the sentence.
✗ Low, medium and high: It is not a menu.
Reason: The load averages cover about one, five and fifteen minutes.
Hay 1: "Three windows into the past." Hay 2: "The first one is the youngest."
Success: *It was a storm, and it is leaving. Ms. Daemon closes the umbrella.*

**L14 · Rooms of the Burrow** (Build, Pieces: match pairs)
Scene: Four directories, four jobs.
Task: Match them.
Answer: /etc → configuration of this machine; /var/log → logs; /proc → live facts about the kernel and processes; /boot → the kernel and what loads it
Wrong: The goat looks for logs in the kernel and for the kernel in the logs.
Reason: The usual directory layout gives each kind of file a known place.
Hay 1: "One of them is not on a disk at all." Hay 2: "Variable things live in /var."
Success: *Ms. Daemon has labelled every door since 1991.*

**L15 · Almost No Free Memory** (Quick, Choice)
Scene: free -h on a busy server: total 64G, free 1G, buff/cache 45G, available 40G.
Task: How worried should you be?
Answer: Not very: most of the cache can be given back when programs need memory
✗ Very: only 1G is left: The goat panics about memory that is merely being useful.
✗ Very: the cache is a leak: It is a shelf. Linux dislikes empty shelves.
Reason: available estimates how much memory new programs can get without swapping.
Hay 1: "Unused memory is wasted memory." Hay 2: "One column was made for exactly this question."
Success: *40 gigabytes available. The badger makes tea.*

**L16 · Four Small Numbers** (Build, Pieces: match pairs)
Scene: Four file modes.
Task: Match them.
Answer: 600 → the owner reads and writes, nobody else; 644 → the owner reads and writes, others read; 700 → the owner may do everything, nobody else; 755 → the owner may do everything, others read and execute
Wrong: The private key is readable by the whole valley. The valley reads it aloud.
Reason: Each digit adds up read, write and execute for owner, group and others.
Hay 1: "4 read, 2 write, 1 execute." Hay 2: "Owner, group, others."
Success: *Every door has the right lock. Even the pantry.*

**L17 · What Is It Saying Now?** (Build, Pieces)
Scene: The service mysqld is talking to the journal at this moment.
Task: Build a command that follows its messages live.
Answer: `journalctl` `-u mysqld` `-f`; or `journalctl` `-f` `-u mysqld`
Decoys: `-r`, `--vacuum-time=1s`, `tail`
Wrong: The goat reads yesterday, or somebody else.
Reason: -u chooses the unit and -f keeps printing new messages.
Hay 1: "Which unit, and keep going." Hay 2: "-f is for follow."
Success: *mysqld: "ready for connections". The goat: "ready for lunch".*

**L18 · The Invisible Letter** (Quick, Choice)
Scene: A script edited on another system fails. Older bash says: /bin/bash^M: bad interpreter. Newer bash says only: cannot execute: required file not found.
Task: What is wrong?
Answer: Its lines end in the Windows way, so a carriage return became part of the name
✗ bash is not installed: It is installed. Nobody asked for it under that name.
✗ The script is not executable: Then it would say: Permission denied.
Reason: The kernel takes the carriage return after /bin/bash as part of the name of the interpreter.
Hay 1: "Look at the end of the first line, with cat -A." Hay 2: "A character you cannot see, sometimes shown as ^M. dos2unix removes it."
Success: *The letter is gone. Nobody had ever seen it.*

**L19 · Who Knocks Most?** (Build, Pieces)
Scene: Every line of access.log begins with a client address.
Task: Build a pipeline that shows the three busiest clients.
Answer: `awk '{print $1}' access.log` `| sort` `| uniq -c` `| sort -rn` `| head -3`
Decoys: `| uniq -u`, `| uniq -d`, `| wc -l`
Wrong: The goat counts neighbours only, and neighbours keep changing.
Reason: uniq -c counts equal neighbours, so the addresses must be sorted before and the counts after.
Hay 1: "uniq sees only lines that stand side by side." Hay 2: "Sort, count, sort by the count, cut."
Success: *First place: the monitoring. It is very interested.*

**L20 · Started, Not Enabled** (Quick, Choice)
Scene: Yesterday you ran systemctl start for a service. Tonight the server rebooted, and the service is off.
Task: What was forgotten?
Answer: systemctl enable
✗ systemctl stop: It is stopped already. Very thoroughly.
✗ systemctl start, but louder: It starts. Until the next reboot.
Reason: start runs a unit now, and enable makes it start at boot.
Hay 1: "Now is not always." Hay 2: "start is for today, enable is for every boot."
Success: *Enabled. It will be up before the badger.*

**L21 · Four Stethoscopes** (Build, Pieces: match pairs)
Scene: Four tools to listen with.
Task: Match them.
Answer: vmstat → run queue, memory and swapping at a glance; iostat → how busy and slow the disks are; pidstat → what each process uses; sar → what was recorded over the past hours and days
Wrong: The goat asks the disks about yesterday. They live in the moment.
Reason: Each tool looks at another part of the system, and sar reads what was recorded before.
Hay 1: "pid is for process." Hay 2: "One of them keeps a diary."
Success: *The patient is fine. It only wanted attention.*

**L22 · The t in /tmp** (Quick, Choice)
Scene: ls -ld /tmp shows drwxrwxrwt.
Task: What does the t do?
Answer: In it, users may remove only their own files, unless they are root or own the directory
✗ It empties the directory at reboot: Something else may do that. The t only guards.
✗ It makes everything temporary: Everything is temporary, says the badger. It is not the t.
Reason: In a sticky directory, others cannot delete or rename files they do not own.
Hay 1: "Everybody may write here." Hay 2: "It is called the sticky bit."
Success: *Everybody plays in the sand. Nobody kicks the castles.*

**L23 · The File with a Space** (Fix, Pieces)
Scene: file holds the name: old backup. A script runs rm -- $file and removes old and backup instead.
Task: Build the command that is safe for any file name, even one that begins with a dash.
Answer: `rm` `--` `"$file"`
Decoys: `'$file'`, `$file`, `\$file`
Wrong: Two wrong files are gone, or a file called $file is being looked for.
Reason: Double quotes keep the value together, while single quotes would keep the dollar sign.
Hay 1: "The shell splits what is not protected." Hay 2: "One kind of quote still lets the dollar work."
Success: *One file with a space, removed by its full name.*

**L24 · By Hand It Works** (Quick, Choice)
Scene: A backup script works when you run it. From cron it says: mysqldump: command not found.
Task: What is the likeliest reason?
Answer: cron has a much shorter PATH than your shell
✗ cron works only at night: It was night. It was there. It did not find the program.
✗ mysqldump is afraid of cron: It never met it.
Reason: cron starts jobs with a small environment, so set PATH in the job or use full paths.
Hay 1: "cron does not read your shell profile." Hay 2: "Where does it look for programs?"
Success: *With the full path, it dumps like a professional.*

**L25 · Everything into One Log** (Build, Pieces)
Scene: Output and errors of backup.sh should both go to backup.log.
Task: Build the command, with nothing in it that is not needed.
Answer: `backup.sh` `> backup.log` `2>&1`; or `> backup.log` `backup.sh` `2>&1`; or `> backup.log` `2>&1` `backup.sh`
Decoys: `2> /dev/null`, `1>&2`, `| backup.log`
Wrong: Some lines are lost, or on the screen, where nobody is at three in the morning.
Reason: Redirections are handled from left to right, so 2>&1 must come after the output is redirected.
Hay 1: "First point the output somewhere." Hay 2: "Then send the errors to wherever the output goes now."
Success: *Everything is in the log. Nobody reads it, but it is there.*

**L26 · The Second Name** (Quick, Choice)
Scene: ln report.txt copy.txt made a hard link. Then report.txt was removed.
Task: What is in copy.txt?
Answer: Everything: the data stays until the last name is gone
✗ Nothing: it pointed to report.txt: That would be a symbolic link, dangling sadly.
✗ Half of it: The goat looks for the other half under the bed.
Reason: Hard links are equal names for one inode.
Hay 1: "Two names, one file." Hay 2: "rm removes a name."
Success: *The file never noticed that it lost a name.*

**L27 · Killing the Dead** (Quick, Choice)
Scene: A process is in state Z. kill -9 changes nothing.
Task: Why?
Answer: It has already ended and only waits for its parent to collect its exit status
✗ It is too strong: It is the weakest process there is. It has nothing left.
✗ kill -9 needs a reboot: The goat kills it, politely, forty more times.
Reason: A zombie holds only an entry in the process table until its parent waits for it.
Hay 1: "Z is for zombie." Hay 2: "Ask the parent why it never calls."
Success: *The parent was told. The zombie rests.*

**L28 · Somebody Else's Turn** (Detective, Choice)
Scene: A database in a virtual machine is slow. top shows 35 st, and the machine has work to do.
Task: What does st tell you?
Answer: The virtual machine is ready to run, but the host does not give it the CPU
✗ The database steals from the kernel: It only borrows. The thief lives downstairs.
✗ The storage is slow: That would be wa. This is another letter and another thief.
Reason: Steal is the time a virtual CPU was ready to run while the hypervisor did not run it.
Hay 1: "Four people, one chair." Hay 2: "st is for steal."
Success: *The neighbour was mining something. It was not hay.*

**L29 · One Full Half** (Detective, Choice)
Scene: A two-node NUMA server swaps. numactl --hardware shows node 0 without free memory, node 1 with 120 GB. The database is bound to the memory of node 0.
Task: What helps?
Answer: Run the database with its memory interleaved over both nodes
✗ More swap: It swaps just as much, with more room to regret it.
✗ Remove node 1: Now nobody has free memory. It is at least fair.
Reason: A memory binding can fill one node while the other has room, and interleaving spreads the pages.
Hay 1: "Half of the house is empty." Hay 2: "numactl can spread as well as bind."
Success: *Both halves are warm. The badger moves in between.*

**L30 · A New Room** (Order, Order)
Scene: An empty disk /dev/sdb should be mounted at /data, also after each boot. The directory exists.
Task: Arrange the steps.
Answer: mkfs.xfs /dev/sdb → read its UUID with blkid → add a line with the UUID to /etc/fstab → mount -a → check with df -h /data
Wrong: The goat mounts a disk with nothing on it, not even a filesystem.
Reason: The filesystem creates the UUID, fstab remembers it, and mount -a tests the line before a reboot does.
Hay 1: "The UUID is born with the filesystem." Hay 2: "mount -a reads the file."
Success: *A new room with a name that will not change.*

**L31 · Emergency Mode** (Panic, Choice)
Scene: After a reboot the server stops in emergency mode. You have the root password. Yesterday a data disk was added to /etc/fstab, and since then it was taken away.
Task: Pick the first move.
Answer: Log in, make / writable if needed, correct the line in /etc/fstab and continue the boot
✗ Reinstall the system: It takes an afternoon to remove one line this way.
✗ Run mkfs on the disks it can see: It can see the ones with your data.
Reason: systemd waits for the disks in fstab, and a missing one stops the boot unless it may fail.
Hay 1: "It is waiting for somebody who will not come." Hay 2: "One line. mount -o remount,rw / may help."
Success: *One line shorter. The next one will say nofail.*

**L32 · The Great Flush** (Detective, Choice)
Scene: A server with 512 GB of memory buffers file writes. Now and then a huge amount is written at once, and all writers stop.
Task: What do you look at?
Answer: vm.dirty_background_ratio and vm.dirty_ratio, which are percentages of the available memory, and here that is a lot
✗ The size of the swap: Nothing is swapped. It is only postponed.
✗ The number of open files: The doors are fine. It is the flood behind them.
Reason: The dirty limits decide when writeback starts and when writers must wait. The _bytes versions allow smaller limits.
Hay 1: "How much may be dirty before it is washed?" Hay 2: "Ten percent of a lot is a lot."
Success: *Small washes, often. The valley stays dry.*

**L33 · Read-Only All of a Sudden** (Panic, Choice)
Scene: The ext4 data filesystem became read-only, and the kernel log is full of I/O errors. A healthy replica exists.
Task: Pick the first move.
Answer: Move the service to the replica, and save what you need before any repair
✗ mount -o remount,rw: It may refuse. If not, it writes onto something that is falling apart.
✗ Run fsck while it is mounted: Two authors, one book, no agreement.
Reason: ext4 can turn read-only to prevent more damage, and repairs can wait while copies still can be made.
Hay 1: "It closed the door to protect you." Hay 2: "Serve from somewhere healthy first."
Success: *The replica serves. The old disk is spoken to gently.*

**L34 · Under the Carpet** (Detective, Choice)
Scene: df shows 300 GB used on /. As root, du -x / finds 40 GB. No deleted file is held open.
Task: What do you suspect?
Answer: Files written into a mount point directory before something was mounted over it
✗ du is tired: It walked everywhere it could. There is a floor below.
✗ The disk has shrunk: It is the same size. It hides something.
Reason: A mount hides what its directory held, and df still counts those files.
Hay 1: "What was there before the carpet?" Hay 2: "A bind mount of / shows what lies below."
Success: *A backup, written the one night /backup was not mounted.*

**L35 · One Mirror Is Broken** (Order, Order)
Scene: In the software RAID 1 /dev/md0, the disk sdb with the member sdb1 is failing. A new disk of the same size, already partitioned, is ready to be hot-swapped. It will be sdb again.
Task: Arrange the steps.
Answer: mdadm /dev/md0 --fail /dev/sdb1 → mdadm /dev/md0 --remove /dev/sdb1 → swap the disk → mdadm /dev/md0 --add /dev/sdb1 → watch /proc/mdstat until it is rebuilt
Wrong: The goat pulls a disk. It was the good one.
Reason: An active member must be marked failed before it is removed, and the mirror is safe only after the rebuild.
Hay 1: "Say goodbye before you pull it out." Hay 2: "Fail, remove, swap, add."
Success: *Both mirrors agree again. They finish each other's sentences.*

**L36 · Killed with Room to Spare** (Detective, Choice)
Scene: The database, a systemd service, was killed by the OOM killer. The host had 100 GB free.
Task: What do you check first?
Answer: The memory limit of its service, such as MemoryMax
✗ The memory modules: All of them are well, and mostly empty.
✗ The swap of your laptop: It is fine. It was never involved.
Reason: A service lives in a control group, and the group can be full while the host is not.
Hay 1: "The house was empty. The room was full." Hay 2: "Control groups have limits of their own."
Success: *MemoryMax=4G. Somebody meant 40.*

**L37 · The Right Owner, Still No** (Detective, Choice)
Scene: MySQL was moved to /data/mysql. Owner and modes are right, still: Permission denied. SELinux is enforcing.
Task: What is the lasting fix?
Answer: Give the new path the right SELinux context with semanage fcontext, then restorecon
✗ chmod -R 777 /data: Now everybody may read it, except MySQL.
✗ setenforce 0: It works until the next boot, and nobody guards the door.
Reason: SELinux checks labels besides owner and mode, and a rule in the policy survives a relabel.
Hay 1: "There is a second guard, and it reads labels." Hay 2: "Write the rule, then apply it."
Success: *The label fits. The guard salutes the otter.*

**L38 · The Wrong Directory** (Panic, Choice)
Scene: Somebody runs rm -rf in the data directory of a running database. Files are vanishing. There is no replica, and the backup is a day old.
Task: Pick the first move.
Answer: Stop the rm, keep the database process running, and get the data out of it
✗ Restart the database: It closes its files, and with them the last names they had.
✗ Reboot into single user mode: Very quiet. Very empty.
Reason: A deleted file lives until its last holder closes it, so the running process may still reach the data.
Hay 1: "Open files are not gone yet." Hay 2: "Who still holds them?"
Success: *Almost everything was rescued through open doors. The rm was an alias, and a long story.*

**L39 · No More Children** (Detective, Choice)
Scene: A server with plenty of free memory says: fork: retry: Resource temporarily unavailable.
Task: What do you suspect first?
Answer: A limit on processes and threads, such as nproc, TasksMax or pid_max
✗ Too little memory: There is plenty. It is a matter of numbers.
✗ A full disk: fork does not need a disk. It needs a number.
Reason: Creating a process or thread fails when a task limit is reached, even with free memory.
Hay 1: "A thread counts as a task." Hay 2: "Who may have how many?"
Success: *One pool with 30,000 threads. Each had a hobby.*

**L40 · Disks in Groups** (Build, Pieces: match pairs)
Scene: Four RAID levels.
Task: Match them.
Answer: RAID 0 → stripes, and no disk may fail; RAID 1 → the same data on each disk; RAID 5 → stripes, with one disk's worth of parity spread over all; RAID 10 → stripes over mirrored pairs
Wrong: The goat puts the backups on RAID 0. Zero is also what is left.
Reason: RAID levels combine striping, mirroring and parity.
Hay 1: "Zero is how many may fail." Hay 2: "Ten is one and zero."
Success: *Ms. Daemon: "And none of them is a backup."*

**L41 · Good Morning, Server** (Order, Order)
Scene: A server with systemd is switched on.
Task: Arrange what happens.
Answer: the firmware checks the hardware and finds a boot loader → the boot loader loads the kernel and the initramfs → the kernel starts and the initramfs finds the root filesystem → systemd from the real root takes over as process 1 → the services start
Wrong: The services start in a house that is not there yet.
Reason: Each stage prepares and starts the next one.
Hay 1: "From the hardware up to the services." Hay 2: "The initramfs is a small helper before the real root."
Success: *The burrow wakes up, yawns and listens on 3306.*

**L42 · Full, but Not for Root** (Detective, Choice)
Scene: On an ext4 data filesystem df -h shows 0 available, though used is less than size. Inodes are free, and root can still write.
Task: What is holding the rest?
Answer: The blocks reserved for root
✗ A ghost file: A ghost would count as used. This room is merely locked.
✗ A snapshot: It would not let root pass and stop the others.
Reason: ext4 usually reserves five percent of its blocks for root.
Hay 1: "Some seats are kept for somebody." Hay 2: "tune2fs -m knows how many percent."
Success: *Five percent of a very large disk. Root had never even visited.*

#### Network Bridge

**N7 · Pong Is Not a Promise** (Quick, Choice)
Scene: ping db.goat answers happily. The app still cannot connect to the database.
Task: What does the ping prove?
Answer: Only that the host answers ping, not that the database port is open
✗ That the database is fine: The goat trusts the pong. The port stays shut.
✗ That the password is right: The goat whispers the password into a ping. Nobody heard, luckily.
Reason: Ping uses ICMP, which has no ports.
Hay 1: "A lit window is not an open door." Hay 2: "Ping knows nothing about ports."
Success: *Troll: "I said pong. I did not say come in."*

**N8 · Four Doors** (Build, Pieces: match pairs)
Scene: Four databases, four default ports.
Task: Match them.
Answer: MySQL → 3306; PostgreSQL → 5432; MongoDB → 27017; Valkey → 6379
Wrong: The goat knocks on every door with the wrong name. Four databases pretend to be out.
Reason: Each server listens on its own default port unless told otherwise.
Hay 1: "The longest number belongs to the forest." Hay 2: "The cliffs count down: five, four, three, two."
Success: *Four doors open. One of them says PONG.*

**N9 · The Secret Tunnel** (Fix, Pieces)
Scene: db.goat only accepts connections from bastion.goat. You need it on local port 5433 of your laptop.
Task: Build the tunnel.
Answer: `ssh` `-L 5433:db.goat:5432` `bastion.goat`; or `ssh` `bastion.goat` `-L 5433:db.goat:5432`
Decoys: `-R 5433:db.goat:5432`, `-X`, `db.goat`
Wrong: The tunnel opens at the wrong end. A surprised bastion connects to your laptop.
Reason: -L opens a port on your machine and forwards it through the server you log in to.
Hay 1: "The port should appear on your side." Hay 2: "L for local."
Success: *The goat arrives at the database through a hole in the hill.*

**N10 · Two Hundred Short Trips** (Detective, Choice)
Scene: The app moved to another region. One page runs 200 tiny queries one after another, and each trip takes 40 ms.
Task: Why does the page take eight seconds?
Answer: Every query waits for its own round trip, so make fewer trips or move the app closer
✗ The database needs more CPU: The goat adds forty cores. They watch the packets travel.
✗ The bandwidth is too small: The goat buys a wider bridge. The walk is just as long.
Reason: With many small queries in a row, latency adds up and bandwidth hardly matters.
Hay 1: "Count the trips." Hay 2: "200 times 40 ms."
Success: *One query, one trip. The other 199 retire to the seaside.*

**N11 · Shaking Hands** (Order, Order)
Scene: A browser opens an HTTPS page over TCP.
Task: Arrange what happens.
Answer: the client sends SYN → the server answers SYN-ACK → the client sends ACK → the client starts TLS with ClientHello → the encrypted request is sent
Wrong: The goat shouts its secrets first and says hello afterwards.
Reason: TLS needs a TCP connection, and the request needs TLS.
Hay 1: "TCP first, TLS second." Hay 2: "Three steps to shake hands, then the secrets."
Success: *Troll: "Firm. Encrypted. Nine out of ten."*

**N12 · The Wrong Door** (Panic, Choice)
Scene: A bad DNS change sends the apps to an old database that still accepts writes. The TTL is five minutes.
Task: Pick the first moves.
Answer: Stop writes on the old database, put the right record back, let caches expire and make the apps reconnect
✗ Only restart the apps: The apps wake up, ask the same cache and walk to the same wrong door.
✗ Wait, DNS fixes itself: DNS fixes nothing. It remembers.
Reason: Caches and open connections still lead to the old server, so its writes must stop.
Hay 1: "Two things are wrong: where they go, and what they can do there." Hay 2: "Stop the writes while the caches forget."
Success: *Five minutes of silence. Then everybody is home.*

Gentle: N13 to N27. Steep: N28 to N42.

**N13 · Home Is Where the Container Is** (Quick, Choice)
Scene: The app runs in a container and connects to 127.0.0.1:5432. Postgres runs on the host. Connection refused.
Task: Why?
Answer: Inside the container, 127.0.0.1 is the container itself, not the host
✗ Postgres hates containers: Postgres has no opinion. It never heard the knock.
✗ Port 5432 is reserved for the host: Ports are not reserved like seats. The knock went to the wrong house.
Reason: Each container has its own network namespace, with its own loopback.
Hay 1: "Whose loopback is it?" Hay 2: "Every container has its own little 127.0.0.1."
Success: *Troll: "You were knocking on your own door. I watched. It was sweet."*

**N14 · The Note on the Fridge** (Quick, Choice)
Scene: dig db.goat says 10.0.0.9, the new server. The app on the same machine still connects to 10.0.0.5.
Task: What do you check first?
Answer: /etc/hosts, for example with getent hosts db.goat
✗ The DNS server, again: The goat asks DNS eleven times. DNS says 10.0.0.9 eleven times.
✗ The app's font settings: The wrong address is now in a lovely serif.
Reason: dig always asks DNS, while the system resolver usually reads /etc/hosts first.
Hay 1: "dig asks DNS and nothing else." Hay 2: "The system checks a local file first."
Success: *An old line in /etc/hosts, from 2019. It had seen things.*

**N15 · Twenty Thousand Goodbyes** (Quick, Choice)
Scene: The app opens a new connection for every query. ss shows 20,000 sockets in TIME-WAIT on the app server.
Task: What are they?
Answer: Connections this side closed, remembered for about a minute. Harmless, unless they use up the local ports
✗ Attacks: The goat calls security. Security finds the app saying goodbye, often.
✗ Queries still running: The queries finished long ago. Only the goodbyes linger.
Reason: The side that closes first waits a while, so late packets cannot confuse a new connection.
Hay 1: "They are already closed." Hay 2: "The side that hangs up first keeps the memory."
Success: *Troll: "Fewer goodbyes. Try saying hello once and staying."*

**N16 · Not From Around Here** (Quick, Choice)
Scene: Three addresses are on the whiteboard.
Task: Which one is private and cannot be reached from the internet directly?
Answer: 10.20.0.5
✗ 172.32.0.1: It looks private. The private range stops at 172.31.
✗ 8.8.4.4: A very public address. It answers questions from the whole world.
Reason: The private ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.
Hay 1: "10, 172.16 to 172.31, 192.168." Hay 2: "Read the second number twice."
Success: *Troll: "10 is ours. Everybody else uses the bridge."*

**N17 · Whispering to a Stranger** (Quick, Choice)
Scene: The app connects to Postgres with sslmode=require and has no root certificate file.
Task: What is it NOT protected from?
Answer: Someone in the middle pretending to be the server. The talk is encrypted, but nobody checks with whom
✗ Anyone reading the packets: They are encrypted. Reading them gives only noise.
✗ Nothing, it is fully safe: The goat whispers secrets to a very polite wolf.
Reason: Without a root certificate, require encrypts the connection but does not check who is on the other end.
Hay 1: "Encrypted is not the same as verified." Hay 2: "verify-full checks the certificate and the name."
Success: *Troll: "verify-full. Now I check your papers. And mine."*

**N18 · Five Hundred and Four** (Quick, Choice)
Scene: The proxy in front of the API answers 504 Gateway Timeout.
Task: What happened?
Answer: The proxy waited for the server behind it, and that server did not answer in time
✗ The proxy is broken: The proxy is fine. It is just tired of waiting.
✗ The client typed a wrong address: A missing page gets 404. This one got as far as waiting.
Reason: A 504 means the proxy got no answer in time from the server behind it, either when connecting or while waiting for a reply.
Hay 1: "Gateway means the proxy." Hay 2: "Timeout means it waited."
Success: *The slow query behind the API is found. It was counting goats.*

**N19 · Stars on the Road** (Quick, Choice)
Scene: traceroute to db.goat shows * * * at hop 5. Hops 6 to 9 answer, and the database works.
Task: Is hop 5 a problem?
Answer: Probably not. That router just does not answer traceroute, and it still passes traffic on
✗ Yes, the road is broken there: The goat sends a repair crew. Traffic walks past them.
✗ Yes, hop 5 is under attack: It is only shy.
Reason: Routers may ignore or limit traceroute probes and still forward packets.
Hay 1: "The later hops answered." Hay 2: "Something that blocked everything would block them too."
Success: *Hop 5 waves silently. It always has.*

**N20 · From the Future** (Quick, Choice)
Scene: One client says the server certificate is "not yet valid". All other clients are happy.
Task: What do you check first?
Answer: The clock on that one client
✗ The certificate: The certificate is fine for everyone else.
✗ The server clock: The server does not check its own certificate. The client does.
Reason: The client compares the certificate dates with its own clock.
Hay 1: "Only one client complains." Hay 2: "Not yet. According to whom?"
Success: *The client thought it was last March. It has caught up.*

**N21 · Ask One Server** (Build, Pieces)
Scene: Two DNS servers disagree. Ask only the one at 10.0.0.53.
Task: Build the command for the A record of db.goat.
Answer: `dig` `@10.0.0.53` `db.goat` `A`; or `dig` `@10.0.0.53` `A` `db.goat`; or `dig` `db.goat` `@10.0.0.53` `A`; or `dig` `db.goat` `A` `@10.0.0.53`; or `dig` `A` `@10.0.0.53` `db.goat`; or `dig` `A` `db.goat` `@10.0.0.53`
Decoys: `#10.0.0.53`, `MX`, `ping`
Wrong: The goat asks the whole village. The village still disagrees.
Reason: dig @server asks that server directly instead of the system resolver.
Hay 1: "The @ picks the server." Hay 2: "dig, server, name, type."
Success: *Troll: "One server, one answer. How restful."*

**N22 · Show Me Your Papers** (Build, Pieces)
Scene: Clients doubt the certificate Postgres offers on db.goat:5432.
Task: Build a command that shows it.
Answer: `openssl s_client` `-connect db.goat:5432` `-starttls postgres`; or `openssl s_client` `-starttls postgres` `-connect db.goat:5432`
Decoys: `-connect db.goat:443`, `x509`, `-starttls smtp`
Wrong: The goat asks the web server instead. It shows a different certificate, proudly.
Reason: The client asks for TLS inside the Postgres protocol, and -starttls postgres speaks that first. Since Postgres 17 a client may also start TLS directly.
Hay 1: "Classic Postgres starts plainly, then the client asks for TLS." Hay 2: "openssl knows how Postgres asks for TLS."
Success: *The papers say db.goat, valid until next year. The troll stamps them.*

**N23 · A Door for One Street** (Build, Pieces)
Scene: Postgres on this host should accept the app subnet 10.0.1.0/24 and nobody else.
Task: Build the rule that lets the app in, placed before any others.
Answer: `iptables -I INPUT` `-p tcp` `--dport 5432` `-s 10.0.1.0/24` `-j ACCEPT`; or `iptables -I INPUT` `-p tcp` `--dport 5432` `-j ACCEPT` `-s 10.0.1.0/24`; or `iptables -I INPUT` `-p tcp` `-s 10.0.1.0/24` `--dport 5432` `-j ACCEPT`; or `iptables -I INPUT` `-p tcp` `-s 10.0.1.0/24` `-j ACCEPT` `--dport 5432`; or `iptables -I INPUT` `-p tcp` `-j ACCEPT` `--dport 5432` `-s 10.0.1.0/24`; or `iptables -I INPUT` `-p tcp` `-j ACCEPT` `-s 10.0.1.0/24` `--dport 5432`; or `iptables -I INPUT` `-s 10.0.1.0/24` `-p tcp` `--dport 5432` `-j ACCEPT`; or `iptables -I INPUT` `-s 10.0.1.0/24` `-p tcp` `-j ACCEPT` `--dport 5432`; or `iptables -I INPUT` `-s 10.0.1.0/24` `-j ACCEPT` `-p tcp` `--dport 5432`; or `iptables -I INPUT` `-j ACCEPT` `-p tcp` `--dport 5432` `-s 10.0.1.0/24`; or `iptables -I INPUT` `-j ACCEPT` `-p tcp` `-s 10.0.1.0/24` `--dport 5432`; or `iptables -I INPUT` `-j ACCEPT` `-s 10.0.1.0/24` `-p tcp` `--dport 5432`
Decoys: `--sport 5432`, `-d 10.0.1.0/24`, `-j DROP`
Wrong: The door opens for the database to visit the app. Nobody needed that.
Reason: -s matches where packets come from and --dport the port they go to.
Hay 1: "Who comes from where, to which port." Hay 2: "-s is the source, --dport the door they knock on."
Success: *One street may cross. The troll waves at each car.*

**N24 · Listen at the Door** (Build, Pieces)
Scene: Watch the MySQL traffic on interface eth0.
Task: Build the command.
Answer: `tcpdump` `-i eth0` `port 3306`; or `tcpdump` `port 3306` `-i eth0`
Decoys: `host 3306`, `-i 3306`, `port 5432`
Wrong: The goat listens to the wrong door. Elephants talk there.
Reason: -i picks the interface and the filter keeps only packets to or from port 3306.
Hay 1: "Interface first, then a filter." Hay 2: "MySQL listens on 3306."
Success: *Packets fly by. The goat recognises some of its own queries.*

**N25 · The Toolbox** (Build, Pieces: match pairs)
Scene: Four tools, four jobs.
Task: Match them.
Answer: dig → asks DNS about a name; traceroute → shows the routers on the way; ss → lists the sockets on this host; tcpdump → shows the packets themselves
Wrong: The goat asks traceroute for a name. It answers with a long list of strangers.
Reason: Each tool looks at a different part of the road.
Hay 1: "One is about names, one about the road." Hay 2: "ss looks inside this host, tcpdump at the wire."
Success: *Troll: "A goat with tools. Bridge maintenance at last."*

**N26 · States of Mind** (Build, Pieces: match pairs)
Scene: ss shows TCP sockets in four states.
Task: Match them.
Answer: LISTEN → waiting for new connections; SYN-SENT → asked to connect, no answer yet; ESTAB → connected and talking; TIME-WAIT → closed, remembered for a short while
Wrong: The goat waits for an answer from a connection that ended an hour ago.
Reason: A connection moves through these states from the first knock to the goodbye.
Hay 1: "SYN is the first knock." Hay 2: "ESTAB is short for established."
Success: *Every socket in its place. One is waiting, as sockets do.*

**N27 · How Big Is the Field?** (Build, Pieces: match pairs)
Scene: Four network sizes.
Task: Match them.
Answer: /32 → one address; /24 → 256 addresses; /16 → 65,536 addresses; /8 → 16,777,216 addresses
Wrong: The goat builds a fence for a whole city around one address.
Reason: The number counts the fixed bits, and the remaining bits number the addresses.
Hay 1: "A bigger number after the slash is a smaller field." Hay 2: "Each step of eight bits multiplies by 256."
Success: *Troll: "/32. Cosy. Just you and me."*

**N28 · After Lunch** (Detective, Choice)
Scene: Every day after lunch the first queries hang, then fail with "connection reset". The pool connections were idle for over an hour.
Task: What do you suspect?
Answer: A firewall or NAT forgot the idle connections. Use keepalives or recycle pool connections before that timeout
✗ The database sleeps after lunch: The database never sleeps. It tried once.
✗ The queries are too heavy after lunch: They are the same queries as before lunch. Only the wait changed.
Reason: Stateful firewalls drop connections that were idle too long, and neither end is told.
Hay 1: "Something in the middle has a short memory." Hay 2: "Silent connections look dead to a firewall."
Success: *Keepalive every five minutes. The firewall remembers everybody now.*

**N29 · Two Kinds of Home** (Detective, Choice)
Scene: Valkey listens on 127.0.0.1 only. valkey-cli -h 127.0.0.1 works. The app, set to localhost, gets connection refused. It only tries the first address it gets.
Task: Why?
Answer: localhost resolves to ::1 first, and nothing listens there
✗ The app has the wrong password: It never got as far as a password.
✗ localhost is blocked by the firewall: The firewall is not involved. The kernel refuses because nothing listens on ::1.
Reason: A name can resolve to IPv6 and IPv4, and a client that tries only one may pick the wrong one.
Hay 1: "localhost has two addresses." Hay 2: "getent ahosts localhost shows the order."
Success: *Valkey now listens on ::1 too. Zip waves from both.*

**N30 · Out of Doors** (Detective, Choice)
Scene: Under load the app fails to connect with "Cannot assign requested address". It opens a new connection for every request.
Task: What is running out?
Answer: Local ports on the app side, held by closed connections in TIME-WAIT. Reuse connections
✗ Memory on the database: The database has room. The app cannot even leave home.
✗ IP addresses in the subnet: Nobody new joined the subnet. One app just knocks too often.
Reason: Every outgoing connection uses a local port, and short connections leave them in TIME-WAIT.
Hay 1: "It fails before reaching the database." Hay 2: "Each connection needs a local port."
Success: *A connection pool. Ten connections, used all day, very calm.*

**N31 · Too Big for the Envelope** (Detective, Choice)
Scene: The firewall allows DNS only over UDP port 53. Most names resolve. One name with many addresses never does.
Task: Why?
Answer: Large answers come back truncated, and the client retries over TCP port 53, which is blocked
✗ The name has too many letters: It has eleven. DNS allows more.
✗ DNS does not support many addresses: It does. The answer just needs a bigger envelope.
Reason: When an answer does not fit in UDP, the client asks again over TCP.
Hay 1: "Big answers change how they travel." Hay 2: "DNS uses TCP too."
Success: *TCP 53 is opened. The big name arrives, a little out of breath.*

**N32 · The Narrow Pipe** (Detective, Choice)
Scene: Replication across the ocean uses one TCP connection, with 100 ms round trips. The link is 1 Gbit/s, but replication never goes above 5 MB/s. The TCP window is capped at 512 KB.
Task: Why?
Answer: One connection can only send a window of data per round trip, and 512 KB every 100 ms is about 5 MB/s
✗ The link is really slower: The link moves 100 MB/s for everybody else.
✗ The replica disk is slow: The disk is bored. It writes 5 MB/s and naps.
Reason: Throughput of one TCP connection is limited to its window divided by the round trip time.
Hay 1: "Divide the window by the round trip." Hay 2: "Far away needs a bigger window."
Success: *Bigger buffers. The replica catches up and sends a postcard.*

**N33 · Knocks, Not Answers** (Detective, Choice)
Scene: After a failover, the load balancer still sends some writes to the old primary, now a read-only replica. Its health check only tests whether port 3306 is open.
Task: What is wrong?
Answer: The port is open on both. The check must ask the database whether it is the writable one
✗ The load balancer is too slow: It is fast. It is quickly sending writes to the wrong place.
✗ The replica should close port 3306: Then reads could not use it either.
Reason: A port check only proves something is listening, not what role it has.
Hay 1: "An open door says nothing about who lives there." Hay 2: "Ask the database itself."
Success: *The check now asks: "Are you the primary?" Only one answers yes.*

**N34 · The Full Guest Book** (Detective, Choice)
Scene: New connections time out at random. dmesg says: nf_conntrack: table full, dropping packet.
Task: What is happening?
Answer: The firewall connection tracking table is full, so new connections are dropped. Raise the limit and reduce connection churn
✗ The network card is broken: The card is fine. The guest book is full.
✗ The database rejects them: The packets never reach the database to be rejected.
Reason: Each tracked connection takes a slot, and when the table is full new packets are dropped.
Hay 1: "The firewall keeps a list of every connection." Hay 2: "The kernel told you in dmesg."
Success: *A bigger guest book. And a pool, so fewer guests.*

**N35 · Exactly Thirty Seconds** (Detective, Choice)
Scene: Long reports through the proxy always die after exactly 30 seconds with "server closed the connection unexpectedly". The same query works when connected directly.
Task: What do you check?
Answer: The idle timeout of the proxy
✗ The database statement timeout: Then it would fail directly too.
✗ The network cable: Cables do not count to thirty.
Reason: A proxy can close a connection that sends nothing for a while, even when the query is still running.
Hay 1: "It works without the proxy." Hay 2: "A round number is a setting."
Success: *The proxy now waits for reports. The reports are still long.*

**N36 · Moving House** (Order, Order)
Scene: The database moves to a new address. Its DNS record has a TTL of one day.
Task: Arrange the move.
Answer: a day ahead, lower the TTL to 60 seconds → wait until the old TTL has passed → change the record to the new server → watch the old server until nobody connects → when the old server is quiet, raise the TTL again
Wrong: The record changes first. Half the herd keeps visiting the old house for a day.
Reason: Caches keep an answer for the TTL they received with it, so it must be short before the change.
Hay 1: "Caches keep the old TTL until it runs out." Hay 2: "Shorten the memory first, then move."
Success: *Troll: "One minute of confusion. A personal best."*

**N37 · New Papers, No Fuss** (Order, Order)
Scene: The database certificate expires next month.
Task: Arrange a calm rotation.
Answer: request a new certificate with the same names → check its names and chain → install it on the server → reload the service → connect from a client and check the dates
Wrong: The new certificate is installed before anyone checked its names. Clients reject it at once.
Reason: Checking first catches wrong names or chains before clients see them.
Hay 1: "Check before you install." Hay 2: "Prove it from the side that matters."
Success: *Valid for another year. The troll stamps it twice for luck.*

**N38 · Four Ways to Fail** (Build, Pieces: match pairs)
Scene: Four error messages.
Task: Match each with what it most likely means.
Answer: Connection refused → the host answered, nothing accepts on that port; Connection timed out → no answer at all, packets are probably dropped; No route to host → the host or path is unreachable, or a firewall rejected it; Name or service not known → the name does not resolve
Wrong: The goat fixes the DNS for a port that was closed.
Reason: Each message tells which step failed: the name, the road, or the door.
Hay 1: "Refused is an answer, timed out is silence." Hay 2: "One is about names, not addresses."
Success: *Troll: "Four errors. I made two of them myself."*

**N39 · The Side Road** (Build, Pieces)
Scene: The database network 10.20.0.0/16 is reached through router 10.0.0.1. This host sends that traffic to its default gateway, which drops it.
Task: Build the route.
Answer: `ip route add` `10.20.0.0/16` `via 10.0.0.1`; or `ip route add` `via 10.0.0.1` `10.20.0.0/16`
Decoys: `via 10.20.0.1`, `10.0.0.1/16`, `ip addr add`
Wrong: The goat gives the host a new address instead of a new road.
Reason: A more specific route wins over the default route.
Hay 1: "Where to, then through whom." Hay 2: "ip route, not ip addr."
Success: *The packets take the side road. The default gateway enjoys the quiet.*

**N40 · The Crowded Bridge** (Panic, Choice)
Scene: A huge backup copy fills the link to the other region. The replica there is hours behind and falling further.
Task: Pick the first move.
Answer: Pause or throttle the backup copy, then let the replica catch up
✗ Restart the replica: It restarts, and joins the same crowded bridge.
✗ Turn off replication until the backup is done: The replica falls even further behind, on purpose.
Reason: Replication and the copy share the same link, and only the copy can wait.
Hay 1: "Two travellers, one bridge." Hay 2: "Which one can wait?"
Success: *Troll: "One at a time. The backup can walk later."*

**N41 · Cut in Two** (Panic, Choice)
Scene: The link between two data centres is cut. Two of three database members are in east. The old primary is in west, alone, still accepting writes.
Task: Pick the first move.
Answer: Fence west so it stops taking writes, then promote a new primary in east, which has the majority
✗ Let both sides take writes until the link is back: Two histories grow. Merging them is a long, sad meeting.
✗ Wait for the link: The writes in west pile up, and so does the meeting.
Reason: Only the side with a majority may elect a primary, so the other side must stop.
Hay 1: "Only one side may write." Hay 2: "Who has more than half?"
Success: *East writes. West waits. The meeting is cancelled.*

**N42 · Locked Out** (Panic, Choice)
Scene: A new firewall rule just dropped everything to the database hosts, including SSH. The databases are fine but nobody can reach them.
Task: Pick the first move.
Answer: Log in through the out-of-band console, remove the rule, and next time apply rules with an automatic rollback
✗ Reboot every host: Some come back with the rule saved. They are fine, and unreachable.
✗ Wait for the rule to expire: Firewall rules do not expire. The goat checked a calendar.
Reason: A console path does not go through the firewall, and an automatic rollback saves you next time.
Hay 1: "SSH is not the only way in." Hay 2: "There is a door the firewall does not guard."
Success: *The rule is gone. A timer now undoes the next one unless someone confirms.*

#### MySQL Lake

**M7 · The Missing Goat** (Quick, Choice)
Scene: Saving a goat emoji into a utf8mb3 column fails: "Incorrect string value".
Task: What does the column need?
Answer: The character set utf8mb4
✗ A longer VARCHAR: More room for three-byte letters. The emoji still needs four.
✗ A BLOB for every text: It stores. It can no longer be searched like text. Gill cries.
Reason: utf8mb3 stores at most three bytes per character, and the goat emoji needs four.
Hay 1: "The emoji needs four bytes." Hay 2: "mb3 has three. Count one more."
Success: *The goat emoji is saved. It looks nothing like Pixel.*

**M8 · The Right Pair** (Build, Pieces)
Scene: The query filters one herd and sorts by date of birth: WHERE herd = ? ORDER BY born.
Task: Build an index that serves both.
Answer: `CREATE INDEX ix_herd_born` `ON goats` `(herd, born)`
Decoys: `(born, herd)`, `(herd)`, `ON herd`
Wrong: The lake sorts every goat by hand. There are many goats and few hands.
Reason: With herd fixed by equality, the index already holds its rows in the order of born.
Hay 1: "The equality comes first." Hay 2: "Filter, then order."
Success: *No more filesort. The otters had grown fond of it.*

**M9 · Page Fifty Thousand** (Fix, Pieces)
Scene: The last id on the previous page was 1000000. The next page skips a million rows every time.
Code: `SELECT * FROM orders ORDER BY id LIMIT 20 OFFSET 1000000`
Task: Rebuild it so nothing is skipped.
Answer: `WHERE id > 1000000` `ORDER BY id` `LIMIT 20`
Decoys: `OFFSET 1000000`, `ORDER BY RAND()`, `LIMIT 1000020`
Wrong: The goat counts to a million again, aloud, for twenty rows.
Reason: OFFSET reads and throws away every skipped row. A condition on the key starts in the right place.
Hay 1: "Remember where you stopped." Hay 2: "Start after the last id instead of counting."
Success: *Twenty rows. The other million sleep through it.*

**M10 · After You. No, After You** (Detective, Choice)
Scene: Error 1213: deadlock found. One transaction updates account A, then B. Another updates B, then A.
Task: What is the lasting fix?
Answer: Lock the rows in the same order everywhere, and retry when a deadlock still happens
✗ Raise innodb_lock_wait_timeout: Nothing changes. A detected deadlock never waits for the timeout.
✗ Remove the transactions: Fewer deadlocks. Also no more correct balances.
Reason: Opposite lock orders create a cycle, and the same order prevents it.
Hay 1: "They meet in the doorway." Hay 2: "Everybody goes through the same door first."
Success: *Both leave through the door. One even says thanks.*

**M11 · A Calm Switchover** (Order, Order)
Scene: The primary moves to new hardware tonight. A replica is ready and all clients can be moved.
Task: Arrange a planned switchover.
Answer: stop writes on the old primary → wait until the replica has applied everything → allow writes on the replica → point the apps at it
Wrong: The apps arrive before the data. They write history on both sides of the lake.
Reason: If both servers accept writes, or the replica is behind, data is lost or splits. If the apps arrive before writes are allowed, their writes fail.
Hay 1: "No new writes, then catch up." Hay 2: "Never two writable servers. And open the door before the guests arrive."
Success: *Gill did not panic once. Gill is panicking about that.*

**M12 · DELETE, Enter, Oh** (Panic, Choice)
Scene: A DELETE without WHERE has just been committed. There is a backup from last night and all binary logs since.
Task: Pick the way back.
Answer: Restore the backup on another server, replay the binary logs up to just before the DELETE, and copy the rows back
✗ Type ROLLBACK: ROLLBACK arrives on time for the next mistake. This one is committed.
✗ Restore over production: The rows are back. Everything since last night is not.
Reason: Binary logs let a restored copy move forward to a chosen point.
Hay 1: "Yesterday plus everything until the mistake." Hay 2: "Do it beside production, not on top of it."
Success: *The rows are home. The WHERE clause sends its regards.*

Gentle: M13 to M27. Steep: M28 to M42.

**M13 · The Moving Picture** (Quick, Choice)
Scene: mysqldump --skip-lock-tables copies a busy InnoDB shop table by table. The orders come from noon, the payments from one o'clock.
Task: What gives one consistent picture without locking the shop?
Answer: --single-transaction
✗ --quick: Quick, yes. It saves memory, not the truth.
✗ Dump twice and compare: Two blurry photos. The lake moved during both.
Reason: The dump reads all InnoDB tables from one consistent snapshot, as long as nobody alters, drops, renames or truncates a table meanwhile.
Hay 1: "One view for the whole dump." Hay 2: "InnoDB can show everything as it was at one moment."
Success: *Gill holds still for the photo. A first.*

**M14 · Four Questions for the Lake** (Build, Pieces: match pairs)
Scene: Four SHOW statements, four answers.
Task: Match them.
Answer: SHOW PROCESSLIST → who is connected and what they run; SHOW ENGINE INNODB STATUS → the latest deadlock; SHOW BINARY LOGS → the binary log files and their sizes; SHOW CREATE TABLE → how a table is defined
Wrong: The goat asks the lake for a deadlock and receives a list of files.
Reason: Each SHOW statement reads a different corner of the server.
Hay 1: "Who, what, which files, which shape." Hay 2: "InnoDB remembers its last deadlock."
Success: *The lake answers all four. Gill had only prepared three.*

**M15 · Counted Too Early** (Fix, Pieces)
Scene: Herds with more than ten goats are wanted. MySQL says: Invalid use of group function.
Code: `SELECT herd, COUNT(*) FROM goats WHERE COUNT(*) > 10 GROUP BY herd`
Task: Rebuild the query.
Answer: `SELECT herd, COUNT(*) FROM goats` `GROUP BY herd` `HAVING COUNT(*) > 10`
Decoys: `WHERE COUNT(*) > 10`, `ORDER BY 10`, `HAVING herd > 10`
Wrong: The goat counts the goats before they are in groups. It gets eleven headaches.
Reason: WHERE filters rows before grouping, and HAVING filters the groups.
Hay 1: "WHERE looks at rows, before there are groups." Hay 2: "Filter groups with HAVING, after GROUP BY."
Success: *Three big herds. One is a birthday party.*

**M16 · Using Index** (Quick, Choice)
Scene: EXPLAIN says "Using index" in Extra.
Task: What does it tell you?
Answer: Everything the query needs from that table is in the index, so the rows are not read
✗ An index is used, then each row is read: The goat walks to the barn for nothing. It was all in the register.
✗ An index is missing: The goat creates it again. Now there are two.
Reason: "Using index" marks a covering index: no extra visit to the full row.
Hay 1: "Read it as: using only the index." Hay 2: "The book was not opened. The register was enough."
Success: *A covering index. The table takes the day off.*

**M17 · Type: ALL** (Quick, Choice)
Scene: EXPLAIN shows type: ALL for a plain SELECT without LIMIT on one table of eight million rows.
Task: What will MySQL do with that table?
Answer: Read all of it
✗ Use all indexes: The goat counts the indexes. None of them was asked.
✗ Lock all of it: Nobody is locked out. They are just bored.
Reason: type ALL means a full table scan.
Hay 1: "ALL is about rows." Hay 2: "A full scan, from the first row to the last."
Success: *Eight million rows later, the answer is still no.*

**M18 · Just Looking** (Build, Pieces)
Scene: The account of the report server, somewhere in 10.0.x.x, exists. It may read the database hay and nothing else.
Task: Build the grant.
Answer: `GRANT SELECT` `ON hay.*` `TO 'reader'@'10.0.%'`
Decoys: `GRANT ALL PRIVILEGES`, `ON *.*`, `TO 'reader'@'%'`
Wrong: The report server now also owns the lake, the boats and Gill.
Reason: An account should get only the rights, objects and hosts it needs.
Hay 1: "Read, one database, one network." Hay 2: "SELECT is enough for looking."
Success: *The report server reads. It cannot even blink at the data.*

**M19 · Ninety-Nine Cents** (Quick, Choice)
Scene: Prices are stored as FLOAT. The total of many orders is off by a few cents.
Task: Which type should the prices have?
Answer: DECIMAL(10,2)
✗ DOUBLE: The mistake is smaller now. It is still a mistake, with more digits.
✗ VARCHAR(10): The sum turns every price back into a floating number on the way.
Reason: DECIMAL stores exact decimal digits, while FLOAT and DOUBLE are approximate.
Hay 1: "Some cents cannot be written in binary." Hay 2: "Money wants exact digits."
Success: *The cents are back. They bought hay.*

**M20 · The Second Column** (Quick, Choice)
Scene: The index is (herd, born), with a hundred thousand herds. This query filters only by born and is slow.
Code: `SELECT * FROM goats WHERE born = '2024-05-01'`
Task: Why does the index help so little?
Answer: born is not its leftmost column, so MySQL cannot go straight to one date
✗ Dates cannot be indexed: The goat converts all dates to poems. Still slow.
✗ The index is too new: The goat waits for it to ripen.
Reason: Without a condition on herd, the matching dates are scattered over all herds.
Hay 1: "A phone book, sorted by family name. Find every Anna." Hay 2: "Indexes are searched from the left."
Success: *A new index on born. The goat knows everybody's birthday now.*

**M21 · Four Ways to Look** (Build, Pieces: match pairs)
Scene: Four isolation levels in InnoDB.
Task: Match them.
Answer: READ UNCOMMITTED → may see changes nobody has committed; READ COMMITTED → every statement sees what is committed by then; REPEATABLE READ → plain reads keep seeing the first snapshot; SERIALIZABLE → even plain reads in a transaction take locks
Wrong: The goat reads a lunch that was never ordered.
Reason: Each level decides which changes of others a transaction may see.
Hay 1: "From the careless to the careful." Hay 2: "Repeatable means the same answer twice."
Success: *Gill chose SERIALIZABLE. Gill chooses everything twice.*

**M22 · The Missing Numbers** (Quick, Choice)
Scene: Orders 1007 and 1008 do not exist. The ids are AUTO_INCREMENT, and nobody deleted anything.
Task: What is the calm explanation?
Answer: Failed or rolled back inserts used those numbers, and they are not given back
✗ The table is corrupt: The goat repairs a healthy table for six hours.
✗ Someone stole them: Gill confesses. Gill has nothing to do with it.
Reason: AUTO_INCREMENT promises unique values, not values without gaps.
Hay 1: "A number, once taken, is taken." Hay 2: "A rollback takes back the row, not the number."
Success: *1007 and 1008 live together on a farm of unused numbers.*

**M23 · Where Does the Time Go?** (Order, Order)
Scene: The whole server is slow. Nobody knows which query to blame.
Task: Arrange the hunt.
Answer: log every query for a while (slow log, long_query_time = 0) → group them and find the pattern with the largest total time → run EXPLAIN on that pattern → change the query or an index → measure again
Wrong: The goat tunes the query it dislikes most. The lake is as slow as before.
Reason: Without measuring first you tune the wrong thing, and without measuring last you never know.
Hay 1: "First measure, last measure." Hay 2: "Look for the total, not for the single worst run."
Success: *Guilty: the report nobody reads, every minute.*

**M24 · Gill or gill** (Quick, Choice)
Scene: The column uses utf8mb4_0900_ai_ci. A search for "gill" also finds "Gill" and "Gíll".
Task: Why?
Answer: ai means accents are ignored, and ci means case is ignored
✗ The index is wrong: The goat rebuilds it. Three Gills, as before.
✗ LIKE was used in secret: No LIKE was harmed. The collation did it.
Reason: The collation decides which strings count as equal.
Hay 1: "Two small letters, twice." Hay 2: "Insensitive, and insensitive again."
Success: *All three Gills wave.*

**M25 · One More Visit** (Fix, Pieces)
Scene: The table visits(goat PRIMARY KEY, n) counts visits. The first visit inserts a row, later ones should add one.
Task: Build one statement for both.
Answer: `INSERT INTO visits (goat, n)` `VALUES ('Pixel', 1)` `ON DUPLICATE KEY UPDATE n = n + 1`
Decoys: `REPLACE INTO visits (goat, n)`, `ON CONFLICT DO NOTHING`, `WHERE goat = 'Pixel'`
Wrong: Every visit is the first one. Zip would understand.
Reason: ON DUPLICATE KEY UPDATE changes the existing row when a unique key already exists.
Hay 1: "Insert, unless it is already there." Hay 2: "What should happen on a duplicate key?"
Success: *Pixel: 12 visits. All for the hay.*

**M26 · The Warm Corner** (Quick, Choice)
Scene: After every restart the server is slow for half an hour, then quick again.
Task: What is being filled again?
Answer: The buffer pool, which keeps data and index pages in memory
✗ The binary log: It fills too, but nobody reads from it to answer a query.
✗ The goat: Also true. It does not help.
Reason: Pages must come from disk until the buffer pool holds the busy ones. By default MySQL saves a list of the hottest pages and reloads them after a clean restart, but not all of them.
Hay 1: "Cold pages live on disk." Hay 2: "InnoDB keeps the popular pages close."
Success: *The pool is warm. The otters refuse to leave.*

**M27 · In the Blink of an Eye** (Build, Pieces)
Scene: A nullable column is to be added to a billion rows of an ordinary InnoDB table in MySQL 8.4. It must happen without rebuilding the table, or fail.
Task: Build the statement.
Answer: `ALTER TABLE goats` `ADD COLUMN hat VARCHAR(20),` `ALGORITHM=INSTANT`
Decoys: `ALGORITHM=COPY`, `LOCK=EXCLUSIVE`, `MODIFY COLUMN hat VARCHAR(20),`
Wrong: A billion goats are copied, one by one, hatless.
Reason: INSTANT changes only metadata, and naming it makes MySQL refuse any slower way.
Hay 1: "Only the description of the table changes." Hay 2: "Ask for the algorithm, so it fails instead of copying."
Success: *A billion goats got a place for a hat. They did not feel it.*

**M28 · The Reader Who Never Left** (Detective, Choice)
Scene: The history list length grows all day, and the undo space grows with it. Few rows are written.
Task: What do you look for?
Answer: A very old open transaction, even one that only reads
✗ Too little buffer pool: A bigger pool holds the old versions more comfortably. They still cannot go.
✗ A missing index: The goat adds one. It has a history too.
Reason: Purge must keep old row versions as long as a snapshot might need them.
Hay 1: "Somebody may still want to see how things were." Hay 2: "Who opened a snapshot this morning and went to lunch?"
Success: *A transaction from breakfast with one SELECT, left open in a console. Cold coffee beside it.*

**M29 · Duplicate, Says the Replica** (Detective, Choice)
Scene: Replication stopped with error 1062: duplicate entry. The row the source inserted is already on the replica.
Task: What do you suspect, and what do you do?
Answer: Somebody wrote to the replica, so compare the data before going on
✗ The network duplicated the event: Events do not multiply in cables. Gill checked.
✗ Skip it and all later errors: The replica catches up quickly, with a different truth.
Reason: A replica that accepts its own writes drifts away, and skipping errors hides it.
Hay 1: "Who was there before the source?" Hay 2: "One extra row is seldom alone."
Success: *Found: a test script, pointed at the wrong lake. super_read_only is on now.*

**M30 · A New Pond** (Order, Order)
Scene: A new replica is to be built from a physical backup of a running source.
Task: Arrange the steps.
Answer: take the backup with XtraBackup → prepare the backup → start MySQL on the prepared files → set the source and the position from the backup → start replication
Wrong: The goat starts replication on files that are still in the middle of a sentence.
Reason: Preparing applies the redo log, and the recorded position tells replication where to continue.
Hay 1: "Raw files are not consistent yet." Hay 2: "The backup remembers where it was taken."
Success: *A new pond, with the same ripples.*

**M31 · Standing Room Only** (Panic, Choice)
Scene: "Too many connections." The app opens more every second, and you need to get in.
Task: Pick the first move.
Answer: Use the connection kept free for administrators, see who holds the rest, and stop the flood at the app
✗ Kill mysqld: All connections are gone. The flood returns before the pages do.
✗ Set max_connections to a hundred thousand: The door is wider. The lake is not.
Reason: MySQL keeps an extra connection, and can listen on an admin port, for exactly this moment.
Hay 1: "There is one seat for the lifeguard." Hay 2: "Find the one who keeps inviting."
Success: *Four thousand sleeping sessions from one pool. Good night.*

**M32 · Nothing in the Way** (Detective, Choice)
Scene: An INSERT waits for a lock. No row with that key exists. Another transaction, in REPEATABLE READ, ran SELECT ... FOR UPDATE on an empty range around it.
Task: What blocks the INSERT?
Answer: A gap lock on the empty range
✗ The table is read-only: Then it would fail at once, not wait politely.
✗ A missing primary key: The key is there. The emptiness is taken.
Reason: In REPEATABLE READ, locking reads on a range also lock the gaps, so no row can appear there.
Hay 1: "You can reserve a seat nobody sits on." Hay 2: "InnoDB can lock the space between rows."
Success: *The gap is released. It had been holding its breath.*

**M33 · The Ten-Second Commit** (Detective, Choice)
Scene: Semi-synchronous replication is on. The only replica went away, one commit took ten seconds, and then everything was fast again.
Task: What happened?
Answer: The source waited for its timeout and then went on without semi-sync
✗ The replica came back in secret: Gill looked under the lake. No replica.
✗ The commit was lost: It is on the source. It is just lonely.
Reason: After rpl_semi_sync_source_timeout, the source falls back to asynchronous replication until a replica catches up.
Hay 1: "Fast again does not mean safe again." Hay 2: "How long does the source wait for a reply?"
Success: *The commits are fast, and for now nobody has a second copy.*

**M34 · Hay So Far** (Write, Pieces)
Scene: The table meals(day, hay) has one row per day.
Task: Show each day with the total hay eaten until then.
Answer: `SELECT day, hay,` `SUM(hay) OVER (` `ORDER BY day)` `AS so_far FROM meals`
Decoys: `GROUP BY day`, `PARTITION BY day`, `LIMIT 1`
Wrong: Every day starts at zero. The goat approves of this accounting.
Reason: An ordered window sums from the first row up to the current one.
Hay 1: "Keep every row and look back from it." Hay 2: "A window, ordered by day."
Success: *By Thursday: 80 kilos. By Friday: a smaller door.*

**M35 · The Page That Will Not Load** (Panic, Choice)
Scene: After a disk failure InnoDB stops at a corrupt page and refuses to start. The backup is two days old.
Task: Pick the first move.
Answer: Copy all files to a healthy disk, then start with the lowest innodb_force_recovery that works and dump what you can
✗ Start at innodb_force_recovery=6: It may start. What it destroys on the way was perhaps readable.
✗ Delete the redo log: The last changes go with it, and perhaps the rest of the table too.
Reason: Higher recovery levels skip more safety, and the copy lets you try again.
Hay 1: "Do not experiment on the only copy." Hay 2: "Low numbers first. High numbers can do harm."
Success: *Almost everything came out. The backup tells the rest.*

**M36 · Only One Millisecond** (Detective, Choice)
Scene: A query takes one millisecond and never appears in the slow log. The server is still busy with it all day.
Task: What do you look at?
Answer: How often it runs, because the total time counts
✗ Its worst run: Two milliseconds, on a Tuesday. The server is still busy.
✗ Its length: It is a short query. So is a mosquito.
Reason: Performance Schema sums time per statement digest, which shows frequent small queries.
Hay 1: "One drop is nothing." Hay 2: "Sum by digest, not by run."
Success: *Nine million times an hour, from one loop. The loop has been spoken to.*

**M37 · The Table Nobody Uses** (Order, Order)
Scene: old_goats seems to be unused, and it is huge. It should go.
Task: Arrange the careful way: look first, and keep a copy before touching anything.
Answer: check that nothing reads or writes it → take a backup of it → rename it → wait to see whether anyone complains → drop it
Wrong: The table is gone. At month end the accounting herd comes running.
Reason: Renaming is a test that can be undone in a second.
Hay 1: "Keep a copy before you touch the name." Hay 2: "A new name is easy to undo. DROP is not."
Success: *Nobody complained. Not even old_goats.*

**M38 · An Hour in the Past** (Panic, Choice)
Scene: An UPDATE without WHERE set every price to 1. A replica is delayed on purpose by one hour, and it happened twenty minutes ago.
Task: Pick the first move.
Answer: Stop the delayed replica from applying, then remove the delay and let it run only up to just before the UPDATE
✗ Run the UPDATE backwards: To which prices? They are all 1.
✗ Set the delay to two hours: The goat bought time and left the mistake on its way.
Reason: A delayed replica is still before the mistake, and can be brought to the exact event before it.
Hay 1: "It has not happened there yet." Hay 2: "Hold it where it is. Forty minutes are left."
Success: *The old prices are back. Somebody bought a boat for 1. We are negotiating.*

**M39 · City Inside** (Build, Pieces)
Scene: Orders are stored as JSON in doc. Searching by the city inside it scans everything.
Task: Build the change that lets MySQL index the city.
Answer: `ALTER TABLE orders` `ADD COLUMN city VARCHAR(40) AS (doc->>'$.city'),` `ADD INDEX (city)`
Decoys: `ADD INDEX (doc)`, `ADD COLUMN city JSON AS (doc),`, `ADD FULLTEXT (doc)`
Wrong: The goat indexes the whole document. MySQL politely declines.
Reason: A JSON column cannot be indexed directly, but a generated column with one of its values can.
Hay 1: "Give the value a column of its own." Hay 2: "A generated column can be indexed."
Success: *All orders from Goatham, in two milliseconds.*

**M40 · Yesterday It Was Fast** (Detective, Choice)
Scene: After a huge import the optimizer picks a strange index. Its row estimates are far from the truth.
Task: What do you try first?
Answer: ANALYZE TABLE, so the statistics match the data again
✗ Drop the strange index: Another query needed it. It is now strange too.
✗ FORCE INDEX in every query: It works until the data changes again. Then it is your fault.
Reason: The optimizer plans with statistics, and a large change can leave them behind.
Hay 1: "It decides by what it believes." Hay 2: "Refresh what it believes."
Success: *The optimizer apologises. It had old maps.*

**M41 · Everybody Wants One Row** (Detective, Choice)
Scene: A single row counts all visits. Thousands of transactions update it at the same time and wait for each other.
Task: What helps most?
Answer: Split the counter into several rows and add them up when reading
✗ More CPU: More cores, waiting in a longer queue.
✗ A longer lock timeout: They wait longer now, and more loyally.
Reason: A row can be changed by one transaction at a time, so the load must be spread over rows.
Hay 1: "One door, a thousand goats." Hay 2: "Open more doors, count afterwards."
Success: *Sixteen small counters. The queue is now sixteen short chats.*

**M42 · Dumped at Noon** (Panic, Choice)
Scene: Somebody started mysqldump with --lock-all-tables on the primary at noon. All writes hang.
Task: Pick the first move.
Answer: Find the connection of the dump and kill it, then dump from a replica with --single-transaction
✗ Wait until it is done: It is at the letter B. It is a large alphabet.
✗ Restart the server: The dump is gone. So is the warm buffer pool, at noon.
Reason: A global read lock stops all writes until its owner lets go.
Hay 1: "One session holds the lake." Hay 2: "Make it let go. Then do it elsewhere."
Success: *The lake moves again. The dump apologises from a replica.*

#### Mongo Forest

**G7 · The Promise** (Quick, Choice)
Scene: A write was acknowledged with w: 1. The primary died before replicating it, and later the write was rolled back.
Task: What would have made it survive this failover?
Answer: Writing with w: "majority"
✗ Writing it twice: Both copies lived on the same primary. Both leave together.
✗ A bigger primary: It died with more memory.
Reason: A write acknowledged by a majority is not rolled back when a new primary is elected.
Hay 1: "One member knowing is a secret, not a promise." Hay 2: "How many members are more than half?"
Success: *Fern: "Most of us remember. That is enough."*

**G8 · Count the Colors** (Build, Pieces)
Scene: Count the goats of each color, only in the north herd.
Task: Build the pipeline.
Answer: `db.goats.aggregate([` `{$match: {herd: "north"}},` `{$group: {_id: "$color", n: {$sum: 1}}}` `])`
Decoys: `{$unwind: "$herd"},`, `{$group: {_id: "color"}}`, `db.goats.find([`
Wrong: Every goat in the forest is counted as one goat of the color "color".
Reason: Match keeps the herd, and $color groups by the value of the field.
Hay 1: "Filter first, then count." Hay 2: "A field path in an expression starts with a dollar."
Success: *White: 41. Moss: 1. Fern insists it is a goat.*

**G9 · Small Words, Big Dollars** (Build, Pieces: match pairs)
Scene: Four operators, four jobs.
Task: Match them.
Answer: $in → the value is one of a list; $exists → is the field there?; $push → add to an array; $inc → add to a number
Wrong: The goat increments an array. The array takes it personally.
Reason: Query operators test documents and update operators change them.
Hay 1: "Two ask questions and two change things." Hay 2: "inc is short for increment."
Success: *Fern now speaks fluent dollar.*

**G10 · Everybody to Shard Three** (Detective, Choice)
Scene: The collection is range-sharded on created, the time of insertion. All new documents land on one shard.
Task: Why?
Answer: A key that only grows sends every insert to the last chunk. Choose a key that spreads them
✗ The other shards are shy: The goat gives them a pep talk. The key has not changed.
✗ There are too few shards: The goat adds ten shards. They watch shard three work.
Reason: With ranged sharding, steadily growing values all belong to the highest chunk.
Hay 1: "Tomorrow is always the biggest date." Hay 2: "All new values go to the same end."
Success: *The inserts spread out. Shard three takes its first holiday.*

**G11 · One at a Time** (Order, Order)
Scene: A three-member replica set needs a minor upgrade without stopping.
Task: Arrange a rolling upgrade.
Answer: upgrade one secondary → wait until it has caught up → upgrade the other secondary and wait → step down the primary → upgrade the old primary
Wrong: The primary leaves first, mid-sentence. The election is loud.
Reason: A majority must stay up, and stepping down first makes the election planned.
Hay 1: "Start with the ones nobody writes to." Hay 2: "The primary comes last, after it has stepped down."
Success: *Three upgrades, one short election, no speeches.*

**G12 · The Runaway Query** (Panic, Choice)
Scene: One ad hoc query scans a huge collection, and the primary can hardly breathe.
Task: Pick the first move.
Answer: Find that operation in currentOp, kill just that one, then look at its index
✗ Restart every member at once: The query is gone. So is everybody else, for a while.
✗ Drop the collection: The scan finishes at once. There is nothing left to scan.
Reason: Stopping the one operation relieves the server without hurting anyone else.
Hay 1: "One guest is eating the whole buffet." Hay 2: "currentOp knows who. killOp asks them to leave."
Success: *The forest breathes out. The analyst says sorry.*

Gentle: G13 to G27. Steep: G28 to G42.

**G13 · Born with One** (Quick, Choice)
Scene: A new, ordinary collection has just received its first goat. Nobody has created an index.
Task: Which index does it already have?
Answer: A unique index on _id
✗ None at all: The goat looks under every leaf. One index waves.
✗ One on every field: It would be a forest of indexes with one goat in it.
Reason: MongoDB creates a unique index on _id for an ordinary collection.
Hay 1: "Every document has one name that nobody else has." Hay 2: "It starts with an underscore."
Success: *Fern: "I know everybody by _id. It saves us both the small talk."*

**G14 · Stages in the Forest** (Build, Pieces: match pairs)
Scene: Four stages in an explain plan.
Task: Match them.
Answer: COLLSCAN → read every document; IXSCAN → walk through an index; FETCH → get the whole document; SORT → order the results in memory or on disk
Wrong: The goat fetches the index and scans its lunch.
Reason: Each stage does one job and hands its results to the next.
Hay 1: "IX is short for index." Hay 2: "An index gives places. Somebody must still go there."
Success: *Fern reads plans like leaves now.*

**G15 · Names Only, Please** (Build, Pieces)
Scene: Show the goats of the north herd, with their names and nothing else. Not even _id.
Task: Build the query.
Answer: `db.goats.find(` `{herd: "north"},` `{name: 1, _id: 0}` `)`
Decoys: `{name: 1},`, `{name: 1, age: 0}`, `db.goats.findOne(`
Wrong: The goats arrive with their _id, their age and their luggage.
Reason: The second argument is the projection, and _id is included unless it is excluded.
Hay 1: "First which documents, then which fields." Hay 2: "_id comes along unless you say 0."
Success: *Twelve names. Three of them are Fern.*

**G16 · The First Visit** (Build, Pieces)
Scene: The collection visits counts visits. If Pixel has no document yet, one should appear by itself.
Task: Build the update.
Answer: `db.visits.updateOne(` `{_id: "Pixel"},` `{$inc: {n: 1}},` `{upsert: true}` `)`
Decoys: `{$set: {n: 1}},`, `{multi: true}`, `db.visits.insertOne(`
Wrong: Pixel comes every day. It is always the first time.
Reason: With upsert, MongoDB inserts a document when none matches, and $inc on a missing field starts from zero.
Hay 1: "Add one, or begin with one." Hay 2: "Update and insert, in one word."
Success: *Pixel: 1. Pixel: 2. The moss is suspicious.*

**G17 · Gone in an Hour** (Build, Pieces)
Scene: Documents in sessions should disappear about an hour after the date in seen.
Task: Build the index.
Answer: `db.sessions.createIndex(` `{seen: 1},` `{expireAfterSeconds: 3600}` `)`
Decoys: `{expireAfterSeconds: 60}`, `{seen: "1 hour"},`, `db.sessions.deleteMany(`
Wrong: The sessions leave in the middle of a sentence, or stay for ever and order furniture.
Reason: A TTL index on a date field lets a background task delete expired documents.
Hay 1: "An index that also cleans up." Hay 2: "An hour has 3600 seconds."
Success: *The sessions leave quietly, a minute or so late.*

**G18 · Nothing and No Hat** (Quick, Choice)
Scene: db.goats.find({hat: null}) returns goats whose hat is null.
Task: Which other goats does it return?
Answer: Goats that have no hat field at all
✗ Goats whose hat is an empty string: An empty string is a very small hat. It is not null.
✗ No others: The hatless goats are offended. They came too.
Reason: An equality match with null finds both null values and missing fields.
Hay 1: "What is missing looks like nothing." Hay 2: "To tell them apart, ask about $exists or the type."
Success: *Two kinds of nothing, one query.*

**G19 · Without Waking the Tree** (Quick, Choice)
Scene: explain says: totalKeysExamined: 20, totalDocsExamined: 0, nReturned: 20.
Task: What happened?
Answer: The index alone answered the query
✗ Nothing was found: Twenty were found. nReturned is a modest field.
✗ The collection is empty: Then the index would be a list of rumours.
Reason: A query is covered when the filter and the returned fields all come from the index.
Hay 1: "Twenty keys, no documents." Hay 2: "The index knew all the answers."
Success: *Fern slept through it. That is the idea.*

**G20 · One Hat in the Herd** (Build, Pieces)
Scene: Herd 1 holds an array: goats: [{name: "Pixel"}, {name: "Fern"}]. Only Pixel gets a red hat.
Task: Build the update.
Answer: `db.herds.updateOne(` `{_id: 1, "goats.name": "Pixel"},` `{$set: {"goats.$.hat": "red"}}` `)`
Decoys: `{_id: 1},`, `{$set: {"goats.hat": "red"}}`, `{$set: {goats: {hat: "red"}}}`
Wrong: The herd becomes one hat, or nobody gets one. Fern wanted blue anyway.
Reason: The positional $ updates the first array element that the filter matched.
Hay 1: "The filter finds the place in the array." Hay 2: "A single dollar stands for the element that was found."
Success: *Pixel has a hat. Fern has an opinion.*

**G21 · Who Does What** (Build, Pieces: match pairs)
Scene: Four parts of a sharded cluster.
Task: Match them.
Answer: mongos → sends each query to the right shards; config servers → remember which data lives where; shard → holds a part of the data; replica set → keeps copies of the same data
Wrong: The goat asks the router to remember and the memory to drive.
Reason: Sharding divides the data, and the replica set behind each shard keeps copies of its part.
Hay 1: "One routes, one remembers." Hay 2: "Parts are not copies."
Success: *Fern drew a map. It is mostly trees.*

**G22 · Born on a Tuesday** (Quick, Choice)
Scene: A document has an ordinary generated ObjectId as _id. Nobody stored the time of creation.
Task: What can you still learn from the _id?
Answer: About when it was generated, to the second
✗ Who created it: No name inside. Fern asked politely.
✗ How large the document is: An ObjectId is always twelve bytes, whatever it belongs to.
Reason: An ObjectId begins with a four-byte timestamp.
Hay 1: "The first four bytes are a clock." Hay 2: "getTimestamp() asks them."
Success: *A Tuesday. It explains a lot.*

**G23 · E11000** (Quick, Choice)
Scene: An insert fails with E11000.
Task: What happened?
Answer: A unique index already holds that value
✗ The disk is full: There is plenty of room. Just not for two of the same.
✗ The primary has gone: It is here. It is the one saying no.
Reason: E11000 is the duplicate key error.
Hay 1: "Somebody was here first." Hay 2: "The message goes on: duplicate key."
Success: *Two goats, one _id. One of them is asked to be somebody else.*

**G24 · Page Forty Thousand** (Quick, Choice)
Scene: Pages are read with sort({_id: 1}).skip(n).limit(25). The later the page, the slower it is.
Task: What helps most?
Answer: Keep the sort, ask for _id greater than the last one seen, and limit 25
✗ A larger limit: Fewer pages, each with more patience needed.
✗ Remove the sort: Pages come faster and in no promised order. Some goats come twice.
Reason: skip has to step over all earlier entries, while a range on an indexed field starts at the right place.
Hay 1: "skip walks past everything it skips." Hay 2: "Start where you stopped."
Success: *Page forty thousand is as quick as page one, and as boring.*

**G25 · The Wrong Snack** (Fix, Pieces)
Scene: {"snacks.kind": "hay", "snacks.kg": {$gt: 5}} also finds a goat with 1 kg of hay and 9 kg of moss.
Task: Build the query for goats with one snack that is hay and weighs over 5 kg.
Answer: `db.goats.find({snacks:` `{$elemMatch:` `{kind: "hay", kg: {$gt: 5}}` `}})`
Decoys: `{$all:`, `["hay", {$gt: 5}]`, `{$in:`
Wrong: Moss is weighed as hay. The moss is flattered.
Reason: Separate conditions on an array may be met by different elements, while $elemMatch wants one element to meet them all.
Hay 1: "Both conditions must meet in one element." Hay 2: "An operator that speaks about one element."
Success: *Only real hay eaters. The moss goes home.*

**G26 · News from a Secondary** (Quick, Choice)
Scene: A goat writes with w: 1 and at once reads its document from a secondary. It is not there yet.
Task: Why?
Answer: Secondaries replicate a little later, so a read there can be old
✗ The write failed: It was acknowledged. The news is still travelling.
✗ Secondaries hold only indexes: They hold everything. Some of it a little later.
Reason: Replication is asynchronous, so a secondary may be behind the primary.
Hay 1: "News needs time to cross a forest." Hay 2: "Who was asked, and what had they heard?"
Success: *A moment later it was there. The goat pretends it had faith.*

**G27 · Four Tools on a Branch** (Build, Pieces: match pairs)
Scene: Four MongoDB command line tools.
Task: Match them.
Answer: mongodump → write the data to BSON files; mongorestore → load BSON dump files; mongoexport → write one collection as JSON or CSV; mongotop → show which collections cost the most read and write time
Wrong: The goat restores a spreadsheet and exports a tree.
Reason: Dumps keep BSON, and exports are for people and other programs.
Hay 1: "BSON or JSON?" Hay 2: "top shows who is busy."
Success: *All four hang from their branch. mongotop hangs the busiest.*

**G28 · Away Too Long** (Detective, Choice)
Scene: A secondary was off for a week. The oplog of the others reaches back one day. Now it says it is too stale to catch up.
Task: What does it need?
Answer: A new initial sync, or a recent copy of the data from another member
✗ More time: It waits. The missing days do not come back.
✗ A vote for primary: A week-old leader. Fern has seen it in other forests.
Reason: A member can catch up only while its last entry is still in the oplog of another member.
Hay 1: "The diary starts yesterday." Hay 2: "It cannot replay pages that are gone."
Success: *It copied everything, and it has questions about the week.*

**G29 · Looking Up, Slowly** (Detective, Choice)
Scene: An equality $lookup from 50,000 orders into goats takes minutes. Both collections are unsharded. goats has only its _id index, and the join uses goats.name.
Task: What do you try first?
Answer: An index on name in goats
✗ An index on every field of orders: The orders were easy to find. The goats are not.
✗ A larger screen: The minutes are the same, only wider.
Reason: Without a useful index on the foreign field, the joined collection may be searched again and again.
Hay 1: "For each order, somebody must be found." Hay 2: "Which side is searched again and again?"
Success: *Minutes become moments. Fern had been asked 50,000 times.*

**G30 · The Favourite Snacks** (Order, Order)
Scene: Each goat has a herd and an array of snacks. Find the three most common snacks of the north herd, with as little work as possible. Write the filter first.
Task: Arrange the pipeline.
Answer: $match the north herd → $unwind the snacks → $group by snack and count → $sort by count, largest first → $limit to three
Wrong: The goat takes three goats at random and calls it statistics.
Reason: Filtering early saves work, and the top three are known only after counting and sorting.
Hay 1: "Make the pile small before you take it apart." Hay 2: "Count, then sort, then cut."
Success: *Hay, moss, and one label from a tin.*

**G31 · Somewhere in the Middle** (Detective, Choice)
Scene: There is an index on name. {name: /^Pix/} reads 12 keys. {name: /ixel/} reads every key.
Task: Why?
Answer: An index is sorted by beginnings, and the second pattern does not say how the name begins
✗ The second name is rare: It may be as rare as it likes. Every key must still be asked.
✗ Regular expressions cannot use an index: The first one just did. It is a little smug.
Reason: A case-sensitive anchored prefix becomes a range in the index. Other patterns have to test the keys one by one.
Hay 1: "Find all words with "ixel" in a dictionary." Hay 2: "A small hat on the pattern makes the difference."
Success: *The hat ^ has the best job in the forest.*

**G32 · The Chunk That Would Not Split** (Detective, Choice)
Scene: The shard key is {country: 1}. Most goats live in one country, and their chunk is marked jumbo.
Task: What is the cause?
Answer: All documents with one key value stay together, so that chunk cannot be split
✗ The balancer is too weak: It lifts all it can. This is one piece.
✗ The chunk was never scrubbed: It is the cleanest chunk in the forest, and the largest.
Reason: A chunk cannot be split inside a single shard key value. Refining the key with another field makes it possible.
Hay 1: "One value, one place." Hay 2: "What could split goats of the same country?"
Success: *A second field joins the key. Now there is somewhere to cut.*

**G33 · The Broken Branch** (Panic, Choice)
Scene: After a disk failure one of three members cannot open its data files. The other two are healthy and up to date.
Task: Pick the first move.
Answer: Set its old files aside, replace the disk and let it do an initial sync
✗ Run --repair and let it vote: It kept what it could read. What it could not is its secret.
✗ Copy the files of the running primary as they are: The primary kept writing meanwhile. The copy is many moments at once.
Reason: A healthy replica set can rebuild a member, and that is safer than trusting salvaged files.
Hay 1: "Two others know everything." Hay 2: "Do not mend what you can copy in the right way."
Success: *It learns the forest from its friends.*

**G34 · Does Anybody Need This?** (Order, Order)
Scene: An index seems to be unused. It should go, but a mistake must be quick to undo.
Task: Arrange the careful way.
Answer: look at $indexStats on every member that answers reads or takes writes → hide the index → watch the queries for a while → drop the index
Wrong: The index is gone. The weekly report comes by and asks where it lives now.
Reason: The planner ignores a hidden index, and unhiding it is much quicker than building it again.
Hay 1: "Look, then pretend, then watch." Hay 2: "A hidden index is still kept up to date."
Success: *Nobody missed it. It was a very shy index.*

**G35 · Deleted, Still Heavy** (Detective, Choice)
Scene: Millions of documents were deleted from a WiredTiger collection. Its files on disk are almost as large as before.
Task: Why?
Answer: WiredTiger keeps the freed space in the files for new data
✗ The delete did not work: The documents are gone. Their chairs are still here.
✗ The oplog stands in the way: The oplog has files of its own, and no opinion.
Reason: Freed blocks are reused, and compact can try to return the space to the operating system.
Hay 1: "An empty shelf is still furniture." Hay 2: "New documents may move in."
Success: *The space is free for the next herd. compact may hand it back.*

**G36 · Moving Day at Noon** (Panic, Choice)
Scene: At the busiest hour the balancer is moving chunks, and the shards can hardly keep up.
Task: Pick the first move.
Answer: Stop the balancer, let the running migrations end, and start it again later with a window at night
✗ Remove a shard: Now everything it holds must move too. At noon.
✗ Restart the config servers: The map is gone for a moment. The boxes are still on the stairs.
Reason: Stopping the balancer stops new migrations. Started again with a window, it keeps out of the busy hours.
Hay 1: "Nobody has to move house today." Hay 2: "sh.stopBalancer()"
Success: *The boxes wait. At night they move on tiptoe.*

**G37 · One of Everyone, Except Nobody** (Build, Pieces)
Scene: Emails must be unique, but many goats have none. There is no index on email yet, and a plain unique one would refuse the second goat without one.
Task: Build the index.
Answer: `db.goats.createIndex(` `{email: 1},` `{unique: true, partialFilterExpression: {email: {$exists: true}}}` `)`
Decoys: `{unique: true}`, `{unique: false}`, `{email: {$exists: true}},`
Wrong: Two goats share one address, or the second goat without one is told it already exists.
Reason: A unique index treats a missing field as null. A partial index leaves those documents out.
Hay 1: "Leave out those without an email." Hay 2: "Index only a part of the documents."
Success: *All emails are unique. Most goats still prefer shouting.*

**G38 · The One Who Only Votes** (Detective, Choice)
Scene: A set has a primary, a secondary and an arbiter. The secondary is down. The primary stays, but writes with w: "majority" and no wtimeout hang.
Task: Why?
Answer: The arbiter votes but holds no data, so only one member can store the write
✗ The arbiter has not read it yet: It will never read it. It is here for the elections.
✗ There is no primary: There is one. It is waiting for a second pair of hands.
Reason: A majority of two is needed here, and an arbiter cannot acknowledge data.
Hay 1: "A vote is not a copy." Hay 2: "How many members can keep the write?"
Success: *The secondary is back, and the writes sigh in order.*

**G39 · Totals, Without Yesterday** (Detective, Choice)
Scene: A nightly pipeline groups today's orders by day and ends with {$out: "totals"}. Every morning only one day is left in totals.
Task: What do you change?
Answer: End with $merge into totals
✗ Run it twice: It replaces today with today.
✗ Add a $sort at the end: One day, beautifully sorted.
Reason: $out replaces the target collection, while $merge inserts or updates documents in it.
Hay 1: "$out replaces the whole collection." Hay 2: "Another last stage adds and updates."
Success: *All the days live together again.*

**G40 · How Sure Are You?** (Build, Pieces: match pairs)
Scene: Four read concerns.
Task: Match them.
Answer: local → what this member has, even if it may be rolled back; majority → only what a majority has acknowledged; linearizable → one document, after all earlier majority writes; snapshot → one consistent moment, also for a whole transaction
Wrong: The goat reads something that was later un-happened.
Reason: A read concern says how certain and how consistent the answer must be.
Hay 1: "From "I heard" to "I am certain"." Hay 2: "A snapshot is a picture of one moment."
Success: *Fern is linearizable. It takes a while to get an answer.*

**G41 · Five Kilos of Hay** (Order, Order)
Scene: In a replica set, five kilos of hay move from Pixel to Fern, in two documents. Both must change, or neither.
Task: Arrange the steps.
Answer: start a session → start a transaction in the session → take from one and give to the other, in the session → commit the transaction → end the session
Wrong: Pixel has paid. Fern has nothing. The hay is between documents.
Reason: Operations belong to a transaction only if they are sent with its session.
Hay 1: "The session is the outer one." Hay 2: "What was opened last is closed first."
Success: *Five kilos arrived, weighed twice.*

**G42 · A New Major Forest** (Order, Order)
Scene: A replica set moves to the next major version. The step that is hardest to take back should come last.
Task: Arrange the steps.
Answer: check that featureCompatibilityVersion matches the current version → replace the binaries in a rolling way, primary last → run like this for a while → raise featureCompatibilityVersion
Wrong: The new data formats are on before everybody can read them. Fern uses an old dictionary.
Reason: Features that older versions cannot read stay off until featureCompatibilityVersion is raised.
Hay 1: "Check first, then the programs, and last the formats." Hay 2: "The last switch is the hardest to take back."
Success: *New forest, same trees, better signs.*

#### Postgres Cliffs

**P7 · Four Goats, Two Counted** (Fix, Typing, real SQL)
Scene: This query says 2. Four goats are standing right here.
Code: `SELECT count(lunch) FROM goats`
Task: Count all the goats.
Answer: rows 4. Reference: `SELECT count(*) FROM goats`
Wrong: Two hungry goats are told they do not exist. Counting a column skips its NULLs.
Hay 1: "Two of them have no lunch." Hay 2: "Count rows, not lunches."
Success: *Crag: "Four. I could have told you by looking."*

**P8 · The Ignored Index** (Quick, Choice)
Scene: The table goats has four rows and an index on id. The plan for one id still says Seq Scan.
Task: Why?
Answer: Reading one small page is cheaper than going through the index
✗ The index is broken: The goat rebuilds it eleven times. Still four rows.
✗ Postgres does not like it: Crag: "Postgres has no feelings about indexes." The goat checks twice.
Reason: For a tiny table the planner expects a sequential scan to cost less.
Hay 1: "How many pages do four rows need?" Hay 2: "The planner compares costs."
Success: *Crag: "See page 602. It is a short page."*

**P9 · Naps for Everyone** (Write, Typing, real SQL)
Scene: The tables are goats(id, name, lunch) and naps(goat_id).
Task: Return every name with its number of naps, also zero.
Answer: rows Pixel, 1; Bramble, 0; Nub, 1; Clover, 0. Reference: `SELECT g.name, count(n.goat_id) FROM goats g LEFT JOIN naps n ON n.goat_id = g.id GROUP BY g.id, g.name`
Wrong: The sleepless vanish from the list, or somebody is given a nap they never had.
Reason: An inner join drops goats without naps, and count(*) counts the empty match as one.
Hay 1: "Keep the goats without a match." Hay 2: "LEFT JOIN, and count the column of naps."
Success: *Bramble: "Zero. As I have said several times."*

**P10 · Half an Index** (Detective, Choice)
Scene: CREATE INDEX CONCURRENTLY failed half way. Now the index is listed as INVALID and the writes are slower.
Task: What now?
Answer: Drop the invalid index, fix the cause, and build it again
✗ Keep it, it may heal: It does not heal. The writes still look after it.
✗ Restart the server: The server is well rested. The index is as invalid as before.
Reason: Queries ignore an invalid index, but writes may still have to maintain it.
Hay 1: "It does work for nobody, and it costs." Hay 2: "Remove the ruin before you build again."
Success: *Crag: "Invalid. A strong word. I use it often."*

**P11 · No More NULLs** (Order, Order)
Scene: A huge, busy table needs a column to be NOT NULL, with little blocking. New NULLs still arrive and must be refused first.
Task: Arrange the steps.
Answer: add CHECK (x IS NOT NULL) NOT VALID → fill in the missing values → VALIDATE the CHECK → SET NOT NULL → drop the CHECK
Wrong: The ledge stands still while every row is read under a heavy lock.
Reason: VALIDATE scans without blocking normal writes, and SET NOT NULL can then trust the CHECK.
Hay 1: "First stop new NULLs, then remove the old ones." Hay 2: "A proven CHECK lets SET NOT NULL skip the long scan."
Success: *Crag: "Page 1,911. Beautifully done. Slowly, which is the point."*

**P12 · The Slot Nobody Reads** (Panic, Choice)
Scene: The WAL disk is nearly full. An inactive replication slot belongs to a server that was scrapped in spring.
Task: Pick the rescue.
Answer: Make sure nobody needs the slot, then drop it
✗ Delete files from pg_wal by hand: The space is back. The database is not.
✗ Set fsync = off: It is now full, and also unsafe.
Reason: A slot keeps the WAL its consumer has not confirmed, even when that consumer is gone.
Hay 1: "Somebody asked Postgres to wait." Hay 2: "They are not coming. Let it stop waiting."
Success: *Crag: "It waited for them since spring. I respect that."*

Gentle: P13 to P27. Steep: P28 to P42.

**P13 · What Is on the Menu?** (Write, Typing, real SQL)
Scene: The table is goats(id, name, lunch). Two lunches are unknown, and a menu should not repeat itself.
Task: Return every known lunch once.
Answer: rows hay; moss. Reference: `SELECT DISTINCT lunch FROM goats WHERE lunch IS NOT NULL`
Wrong: The menu offers hay, moss and the great unknown.
Hay 1: "Once each, and nothing unknown." Hay 2: "DISTINCT keeps one NULL, unless you filter it out."
Success: *Crag: "A short menu. See page 12, Salads."*

**P14 · Nothing for Lunch** (Write, Typing, real SQL)
Scene: The table is goats(id, name, lunch).
Task: Return two columns: each name, then its lunch, or the word nothing where lunch is unknown.
Answer: rows Pixel, hay; Bramble, nothing; Nub, nothing; Clover, moss. Reference: `SELECT name, coalesce(lunch, 'nothing') FROM goats`
Wrong: Two plates are empty in a way nobody can describe. COALESCE fills in the unknown.
Hay 1: "The first value that is not NULL." Hay 2: "COALESCE picks the first known value in its list."
Success: *Bramble: "Nothing. Finally somebody wrote it down."*

**P15 · pixel, Pixel, PIXEL** (Fix, Pieces)
Scene: This query ignores the index on name: WHERE lower(name) = 'pixel'.
Task: Build an index that fits it.
Answer: `CREATE INDEX` `ON goats` `(lower(name))`
Decoys: `(name)`, `(upper(name))`, `ON lower(goats)`
Wrong: The index knows Pixel. The query asks for somebody else.
Reason: An expression index stores the result that the condition asks for.
Hay 1: "Index what the query compares." Hay 2: "An expression can be indexed too."
Success: *PIXEL was found. It did not need to be shouted.*

**P16 · Roll Call** (Write, Typing, real SQL)
Scene: The table is pg_stat_activity(pid, state, query).
Task: Return each state, then its number of sessions.
Answer: rows idle in transaction, 2; active, 1; idle, 1. Reference: `SELECT state, count(*) FROM pg_stat_activity GROUP BY state`
Wrong: The sessions are counted as one large, unhappy session.
Hay 1: "One row for each state." Hay 2: "Group, then count."
Success: *Two dreaming, one working, one waiting. A normal Tuesday.*

**P17 · The Full Treatment** (Quick, Choice)
Scene: Autovacuum keeps up, but a colleague wants to run VACUUM FULL on the busiest table at noon "to be safe".
Task: What is the problem?
Answer: It rewrites the whole table and locks everyone out, even readers
✗ It skips the indexes: It rebuilds them too. Everybody has time to watch.
✗ It deletes live rows: No row is lost. Only lunch, for all users.
Reason: VACUUM FULL writes a new copy of the table under an ACCESS EXCLUSIVE lock.
Hay 1: "Plain vacuum tidies the room. FULL moves the house." Hay 2: "Who may enter during the move?"
Success: *Crag: "FULL. A word I would not shout at noon."*

**P18 · Backslashes** (Build, Pieces: match pairs)
Scene: Four psql commands, four wishes.
Task: Match them.
Answer: \d goats → describe a table; \l → list the databases; \timing → show how long each query takes; \x → show wide rows one column per line
Wrong: The goat asks for the time and receives a list of databases.
Reason: psql handles backslash commands itself.
Hay 1: "d describes, l lists." Hay 2: "x is for expanded."
Success: *Crag: "Four backslashes. My youth in one line."*

**P19 · What Time Is It There?** (Quick, Choice)
Scene: A goat in Kyiv saves a timestamptz. A goat in Lisbon reads it, with its own session time zone.
Task: What does Lisbon see?
Answer: The same moment, shown in the time zone of the Lisbon session
✗ Kyiv's clock and Kyiv's zone: The zone of the writer is not kept. Only the moment is.
✗ The text exactly as it was typed: It was understood, not copied.
Reason: timestamptz stores a point in time, and the session TimeZone decides how it is shown.
Hay 1: "It keeps a moment, not a place." Hay 2: "The reader decides how to show it."
Success: *Both goats are late, at the same moment.*

**P20 · The Vanishing Sentence** (Fix, Typing, real SQL)
Scene: Two of the four sentences come back NULL.
Code: `SELECT name || ' eats ' || lunch FROM goats`
Task: Return one sentence for each goat, such as "Pixel eats hay". Where lunch is unknown, say "Bramble eats nothing".
Answer: rows Pixel eats hay; Bramble eats nothing; Nub eats nothing; Clover eats moss. Reference: `SELECT name || ' eats ' || coalesce(lunch, 'nothing') FROM goats`
Wrong: One unknown word, and the whole sentence falls off the cliff.
Reason: With ||, one NULL makes the whole result NULL.
Hay 1: "Text joined to NULL is NULL." Hay 2: "Replace the unknown before you join."
Success: *Four sentences, none of them true at dinner time.*

**P21 · Just Explaining** (Quick, Choice)
Scene: Somebody runs EXPLAIN ANALYZE DELETE FROM goats; "only to see the plan".
Task: What happens?
Answer: The rows are really deleted, unless the transaction is rolled back
✗ Only the plan is shown: The plan is shown. The goats are gone.
✗ It is refused: Crag would have refused. Postgres is more trusting.
Reason: EXPLAIN alone only plans. With ANALYZE it executes the statement.
Hay 1: "ANALYZE means: do it and measure." Hay 2: "BEGIN first, ROLLBACK after."
Success: *ROLLBACK. Four goats reappear and pretend they were here all along.*

**P22 · The Reader** (Build, Pieces)
Scene: The role reader may already use the schema hay. It should be able to read every table that is in it today.
Task: Build the grant.
Answer: `GRANT SELECT` `ON ALL TABLES IN SCHEMA hay` `TO reader`
Decoys: `GRANT ALL`, `ON DATABASE hay`, `TO PUBLIC`
Wrong: Everybody may now do everything, and the reader reads about it in the news.
Reason: ON ALL TABLES covers the tables that exist now. Default privileges cover later ones.
Hay 1: "Reading only, and only for one." Hay 2: "All tables in the schema, at once."
Success: *The reader reads. Tomorrow's tables need a grant of their own.*

**P23 · Inside the Document** (Quick, Choice)
Scene: doc is jsonb. The condition doc @> '{"lunch": "hay"}' scans everything.
Task: Which index type can help?
Answer: GIN
✗ A B-tree on doc: It can tell whether two documents are equal. It cannot look inside.
✗ BRIN: It has no idea what a document is, and Postgres refuses to build it.
Reason: A GIN index on jsonb lists the keys and values inside each document, and supports @>.
Hay 1: "One row holds many keys and values." Hay 2: "An index for finding things inside things."
Success: *Found in two milliseconds. The hay was under "lunch", as always.*

**P24 · Four Kinds of Index** (Build, Pieces: match pairs)
Scene: Four index types, four talents.
Task: Match them.
Answer: B-tree → equal, less, more and sorted; GIN → many values inside one row; GiST → overlapping ranges and shapes; BRIN → huge tables stored in the order of the column
Wrong: The goat sorts shapes and overlaps numbers. Both are offended.
Reason: Each index type supports its own set of operators.
Hay 1: "The usual one, the inside one, the overlapping one, the tiny one." Hay 2: "BRIN remembers only a summary of each block range."
Success: *Crag recites all four without breathing in.*

**P25 · The Compressed Cliff** (Quick, Choice)
Scene: A backup was made with pg_dump -Fc. psql takes one look at the file and refuses.
Task: What restores it?
Answer: pg_restore
✗ psql with more patience: It refuses again, more slowly.
✗ Renaming it to .sql: The file has a new name and the same opinion.
Reason: psql reads plain SQL scripts. Archive formats are read by pg_restore.
Hay 1: "The custom format is not a script." Hay 2: "Dump has a sibling."
Success: *The cliff is back, one table at a time, or eight with -j 8.*

**P26 · Who Are You Now?** (Build, Pieces)
Scene: A new goat is inserted into goats(id, name), and the id is made by the database.
Task: Build one statement that inserts Fig and gives back the new id.
Answer: `INSERT INTO goats (name)` `VALUES ('Fig')` `RETURNING id`
Decoys: `SELECT max(id)`, `ORDER BY id DESC`, `INTO id`
Wrong: The goat looks for the largest id. Somebody else was faster.
Reason: RETURNING hands back values of exactly the row that was inserted.
Hay 1: "Ask while you insert." Hay 2: "The last word gives something back."
Success: *Fig: "I am number five. Good to know."*

**P27 · Sorted on the Floor** (Quick, Choice)
Scene: EXPLAIN ANALYZE says: Sort Method: external merge  Disk: 90112kB.
Task: What does it tell you?
Answer: The sort did not fit into work_mem and used temporary files
✗ The table is corrupt: It is fine. It is only waiting for a larger desk.
✗ An index was sorted: An index is born sorted. It is a little proud of it.
Reason: When a sort needs more memory than allowed, its runs are written to disk and merged.
Hay 1: "The desk was too small." Hay 2: "work_mem is the desk."
Success: *Enough work_mem for this one query, and the papers stay on the desk.*

**P28 · Missing Numbers** (Write, Typing, real SQL)
Scene: The table is goats(id, name, lunch). Ids from 1 to 6 should exist.
Task: Return the ids from 1 to 6 that no goat has.
Answer: rows 5; 6. Reference: `SELECT n FROM generate_series(1, 6) AS n WHERE NOT EXISTS (SELECT 1 FROM goats g WHERE g.id = n)`
Wrong: The goat looks for missing goats among the present ones.
Hay 1: "First make all the numbers." Hay 2: "generate_series, then keep those without a match."
Success: *5 and 6 are missing. They say they were never invited.*

**P29 · Two Counts, One Row** (Write, Typing, real SQL)
Scene: The table is goats(id, name, lunch).
Task: Return one row: how many eat hay, then how many have no known lunch.
Answer: rows 1, 2. Reference: `SELECT count(*) FILTER (WHERE lunch = 'hay'), count(*) FILTER (WHERE lunch IS NULL) FROM goats`
Wrong: The counts come in the wrong number, the wrong order or the wrong shape. One row, two columns.
Hay 1: "Each count has its own condition." Hay 2: "FILTER (WHERE ...) goes behind the aggregate."
Success: *One eats hay, two eat hope.*

**P30 · The Swollen Index** (Detective, Choice)
Scene: Millions of rows were deleted and vacuumed. A B-tree index is still far larger than its few entries need, and the table is busy.
Task: What do you do?
Answer: REINDEX INDEX CONCURRENTLY
✗ VACUUM it ten more times: It can reuse the empty pages. It does not pull the half-empty ones together.
✗ Drop the index and hope: The queries find out before you do.
Reason: Plain VACUUM does not shrink a B-tree file. A concurrent rebuild replaces it while writes go on.
Hay 1: "Build a slim one beside the fat one." Hay 2: "Without locking out the writers."
Success: *The index steps on the scale. It smiles.*

**P31 · Everybody Meets Everybody** (Write, Typing, real SQL)
Scene: The table is goats(id, name, lunch).
Task: Return two columns: every pair of names once, the goat with the smaller id first.
Answer: rows Pixel, Bramble; Pixel, Nub; Pixel, Clover; Bramble, Nub; Bramble, Clover; Nub, Clover. Reference: `SELECT a.name, b.name FROM goats a JOIN goats b ON a.id < b.id`
Wrong: Pixel shakes hands with Pixel. Everybody looks away.
Hay 1: "Join the table to itself." Hay 2: "Smaller id on the left, so that no pair comes twice."
Success: *Six handshakes. Clover kept the score.*

**P32 · Take a Number** (Write, Typing, real SQL)
Scene: The table is pg_stat_activity(pid, state, query).
Task: Return two columns: each pid, then its number inside its own state, the smallest pid being 1.
Answer: rows 4211, 1; 4214, 2; 4212, 1; 4213, 1. Reference: `SELECT pid, row_number() OVER (PARTITION BY state ORDER BY pid) FROM pg_stat_activity`
Wrong: One long queue for everybody. The active one is furious.
Hay 1: "Start again for each state." Hay 2: "row_number, with PARTITION BY and ORDER BY."
Success: *4214 is second in line for doing nothing.*

**P33 · Found, Then Thrown Away** (Detective, Choice)
Scene: The plan shows an Index Scan with: Rows Removed by Filter: 9000000. It returns three rows.
Task: What does it say?
Answer: The index finds far too many rows, so add the filtered column to it or use a better index
✗ The filter is wrong: It is right nine million times.
✗ The index is corrupt: It did exactly what it was asked.
Reason: Rows removed by a filter were fetched first, and that work is wasted.
Hay 1: "An index can help and still not be enough." Hay 2: "Who was picked up and thrown away?"
Success: *Three rows found, three rows kept.*

**P34 · The Great Move** (Order, Order)
Scene: A cluster moves to a new major version with pg_upgrade. The old server must stay open for as long as possible.
Task: Arrange the steps.
Answer: install the new version beside the old one → create a new, empty cluster with it → run pg_upgrade --check → stop the old server → run pg_upgrade → start the new server and refresh missing statistics
Wrong: The goat stops the old server first and then looks for the new one. The shop is closed.
Reason: The check finds problems while the old server still works, and the upgrade needs it stopped.
Hay 1: "Prepare everything while the old one still runs." Hay 2: "Check first, then stop, then move."
Success: *Crag moved all 3,000 pages. None were bent.*

**P35 · Three Hundred Gigabytes of Maybe** (Panic, Choice)
Scene: The data disk is nearly full. pgsql_tmp has grown to 300 GB, because of one running report.
Task: Pick the first move.
Answer: Cancel that query, and set a temp_file_limit before it comes back
✗ Delete the files in pgsql_tmp: The report is still writing. Now it is writing into nothing.
✗ Delete old WAL files by hand: That space had a job: bringing the database back.
Reason: Temporary files normally go when their query ends.
Hay 1: "The files belong to somebody." Hay 2: "Stop the owner and the files go home."
Success: *The report is cancelled. 300 GB were a missing join condition.*

**P36 · Fast Five Times** (Detective, Choice)
Scene: A prepared statement is fast the first five times. From the sixth on it is slow, for this one customer only.
Task: What do you suspect?
Answer: Postgres switched to a generic plan that does not suit this value
✗ The cache is full after five: Nothing is counted in fives except the first plans.
✗ The customer is cursed: Crag checks page 2,013. No curses.
Reason: After five executions Postgres may choose one generic plan, which ignores the actual values.
Hay 1: "Five plans made to measure, then one for everyone." Hay 2: "plan_cache_mode can be told."
Success: *force_custom_plan. The customer is ordinary again.*

**P37 · Cancelled by the Past** (Detective, Choice)
Scene: Long reports on a standby fail: canceling statement due to conflict with recovery. DETAIL: User query might have needed to see row versions that must be removed.
Task: What is going on?
Answer: The primary removed row versions the report still needs, and replay could not wait any longer
✗ The report is too long to be legal: There is no law. There is max_standby_streaming_delay.
✗ The standby is broken: It is doing its job: following.
Reason: You choose: delay the replay, hold back cleanup on the primary, or lose the report.
Hay 1: "The standby must repeat what the primary cleaned up." Hay 2: "Either replay waits, or the primary keeps the old rows."
Success: *hot_standby_feedback is on. The primary sighs and keeps the old rows.*

**P38 · Invalid Page** (Panic, Choice)
Scene: Reading goats fails: invalid page in block 41 of relation "base/5/16384". A healthy standby with data checksums is up to date.
Task: Pick the first move.
Answer: Switch to the healthy standby and keep the broken files for study
✗ SET zero_damaged_pages = on: The page is gone, and so are the goats that lived on it.
✗ VACUUM FULL the table: It reads every page, including the one that cannot be read.
Reason: Zeroing a page destroys its rows, while a verified standby still has them.
Hay 1: "You have a good copy." Hay 2: "Do not repair the only evidence."
Success: *The standby takes over. The old disk is sent on a long holiday.*

**P39 · A Drawer for 2026** (Build, Pieces)
Scene: logs is partitioned by range on day, a date column.
Task: Build the partition for the whole of 2026.
Answer: `CREATE TABLE logs_2026` `PARTITION OF logs` `FOR VALUES FROM ('2026-01-01') TO ('2027-01-01')`
Decoys: `FOR VALUES FROM ('2026-01-01') TO ('2026-12-31')`, `INHERITS (logs)`, `PARTITION BY logs`
Wrong: New Year's Eve has no drawer. It was going to be a good party.
Reason: In range partitions the lower bound is inclusive and the upper bound exclusive.
Hay 1: "The upper end is not included." Hay 2: "FROM is in, TO is out."
Success: *The drawer closes softly. 31 December fits.*

**P40 · How a Query Thinks** (Order, Order)
Scene: SELECT herd, count(*) FROM goats WHERE hay > 3 GROUP BY herd HAVING count(*) > 1 ORDER BY herd
Task: Arrange the parts in the order in which they logically happen.
Answer: FROM → WHERE → GROUP BY → HAVING → the SELECT list → ORDER BY
Wrong: The goat sorts rows it has not found yet.
Reason: WHERE sees rows before grouping, HAVING sees groups, and ORDER BY can use names from the SELECT list.
Hay 1: "It is written in another order than it is thought." Hay 2: "Rows, then groups, then columns, then sorting."
Success: *Crag: "It thinks like me. From the bottom of the cliff."*

**P41 · Locked Out by a Line** (Panic, Choice)
Scene: After an edit of pg_hba.conf and a reload, all new logins fail. Open sessions still work.
Task: Pick the first move.
Answer: Put the old line back from an open session or the server, check pg_hba_file_rules, and reload
✗ Set everything to trust: Everybody is in. Everybody.
✗ Restart the server: Now the open sessions are gone too.
Reason: pg_hba.conf is checked when a connection starts, so open sessions can still help.
Hay 1: "Somebody is still inside." Hay 2: "Only new logins read the rules."
Success: *The line is back. A reject had climbed above everybody else.*

**P42 · Four Habits** (Build, Pieces: match pairs)
Scene: Four plan nodes, four habits.
Task: Match them.
Answer: Nested Loop → for each row, look on the other side; Hash Join → put one side in a hash table, then probe it; Merge Join → walk along two sorted inputs together; Bitmap Heap Scan → visit the pages in order, from a list of places collected first
Wrong: The goat walks two unsorted lists hand in hand. They do not meet.
Reason: Each node suits other sizes, orders and indexes.
Hay 1: "Loops repeat, merges need order." Hay 2: "A bitmap is a list of pages to visit."
Success: *Four habits, one plan.*

#### Valkey Ridge

**V7 · A Very Large Goodbye** (Quick, Choice)
Scene: On this server every lazyfree setting is no. One DEL of a set with fifty million members freezes every client for a moment.
Task: Without changing settings, what removes the key and frees the memory in the background?
Answer: UNLINK
✗ DEL, but at night: The freeze moves to night. So does the pager.
✗ RENAME it to old:set: It has a new name and the same fifty million members.
Reason: UNLINK removes the key at once and frees a big value in another thread, whatever the lazyfree settings say.
Hay 1: "Take the name away first." Hay 2: "The other word for removing a link."
Success: *Zip: "Gone? What is gone?"*

**V8 · The Hay Board** (Build, Pieces)
Scene: The leaderboard hay:scores is a sorted set.
Task: Give Pixel a score of 42.
Answer: `ZADD` `hay:scores` `42` `Pixel`
Decoys: `SADD`, `HSET`, `INCR`
Wrong: Zip is asked to count "Pixel". Zip refuses, politely.
Reason: ZADD takes the key, then score and member.
Hay 1: "Sorted sets begin with Z." Hay 2: "Score first, then the member."
Success: *Pixel is first. There is only one goat.*

**V9 · Reading the Sand** (Build, Pieces: match pairs)
Scene: What do the answers of TTL and PTTL mean?
Task: Match them.
Answer: TTL says -1 → the key stays, it has no expiry; TTL says -2 → there is no such key; TTL says 30 → 30 seconds left; PTTL says 500 → half a second left
Wrong: The goat waits for a key that was never there. It is very patient.
Reason: Negative answers are states, and PTTL uses milliseconds.
Hay 1: "Minus two is twice as gone." Hay 2: "P counts in milliseconds."
Success: *Zip: "I had half a second left. I used it to forget this."*

**V10 · The Shadow Nest** (Detective, Choice)
Scene: During every background snapshot, with many writes coming in, memory use climbs steeply.
Task: Why?
Answer: Pages changed during the snapshot are copied, so leave enough free memory
✗ The snapshot is written to memory twice: The goat looks for the second snapshot. It is the first one.
✗ The keys multiply: They do not. Zip counted, then forgot.
Reason: While the child process saves, each page the parent changes needs its own copy.
Hay 1: "The child process still looks at the old pages." Hay 2: "Copy on write."
Success: *The nest is left a little emptier. It sleeps better.*

**V11 · Look Before You Leap** (Order, Order)
Scene: Two clients change the same counter. You read it, compute a new value, and want to write it only if nobody else touched it.
Task: Arrange the commands.
Answer: WATCH the key → GET the key → MULTI → SET the new value → EXEC
Wrong: The goat reads, thinks, and overwrites what came in while it was thinking.
Reason: WATCH makes EXEC give up if the key changed after it was watched.
Hay 1: "Start watching before you look." Hay 2: "EXEC does nothing if the key has changed."
Success: *Zip: "Somebody watched a key? That is so kind."*

**V12 · No Perch Left** (Panic, Choice)
Scene: max number of clients reached. Thousands of connections from one app sit idle.
Task: Pick the move.
Answer: Close that app's idle connections, then fix its connection pool
✗ FLUSHALL: The data is gone. The connections stay to see what happens.
✗ Set maxclients to ten million: The operating system laughs, in file descriptors.
Reason: A leaking pool fills any limit, so it has to be fixed at its source.
Hay 1: "The birds are not eating. They are only sitting." Hay 2: "Make room, from the side of the app if you must, then find out who keeps inviting them."
Success: *The branch springs back up. Zip is surprised by the view.*

Gentle: V13 to V27. Steep: V28 to V42.

**V13 · Two Visits, One Counted** (Quick, Choice)
Scene: Two clients GET the counter, both see 7, and both SET it to 8. One visit is lost.
Task: Which single command counts correctly?
Answer: INCR
✗ GETSET: It swaps politely. Both still bring the same 8.
✗ SETNX: The counter exists already, so nothing happens. Twice.
Reason: INCR reads, adds and writes as one command, and commands run one at a time.
Hay 1: "Read and write must be one step." Hay 2: "It is short for increment."
Success: *Zip: "Eight. Nine. I can do this all day. Do what?"*

**V14 · Two Ends of a List** (Build, Pieces: match pairs)
Scene: A list is used as a queue. Four commands.
Task: Match them.
Answer: LPUSH → add at the left end; RPOP → take from the right end; BRPOP → take from the right end, or wait for something; LLEN → how many are waiting
Wrong: The goat waits for the length and measures the waiting.
Reason: Pushing at one end and popping at the other makes a queue, and the B commands wait.
Hay 1: "L and R are left and right." Hay 2: "B is for blocking."
Success: *First in, first out. Zip forgets in the same order.*

**V15 · A Walk in Small Steps** (Build, Pieces)
Scene: Start walking over all keys beginning with session:, with about a hundred looked at in this step.
Task: Build the first command.
Answer: `SCAN` `0` `MATCH session:*` `COUNT 100`; or `SCAN` `0` `COUNT 100` `MATCH session:*`
Decoys: `KEYS`, `LIMIT 100`, `1`
Wrong: Everybody stops and waits for the goat to finish reading.
Reason: SCAN returns a cursor for the next step, and COUNT only hints at how much work one step does.
Hay 1: "A walk begins at cursor zero." Hay 2: "COUNT is a wish, not a promise."
Success: *Zip walks beside the goat and is surprised at every key.*

**V16 · The Session That Stayed** (Quick, Choice)
Scene: session:goat had ten minutes left. Then the app ran SET session:goat moss. Now TTL says -1.
Task: Why?
Answer: A plain SET removes the old expiry
✗ Moss never expires: The goat tested this theory. It does, and slowly.
✗ TTL shows minutes: It shows seconds, and -1 is no number of either.
Reason: A plain SET drops the old expiry. KEEPTTL keeps it, and EX or PX gives a new one.
Hay 1: "A new value, a new life." Hay 2: "KEEPTTL would have kept it."
Success: *KEEPTTL. The session leaves on time and takes its moss.*

**V17 · Dressing the Goat** (Build, Pieces)
Scene: goat:1 is a hash.
Task: Give it the name Pixel and a red hat, in one command.
Answer: `HSET` `goat:1` `name Pixel` `hat red`; or `HSET` `goat:1` `hat red` `name Pixel`
Decoys: `HGET`, `SADD`, `hat=red`
Wrong: The goat is offered a set of four words. It is a hash and declines.
Reason: HSET takes the key and then any number of field and value pairs.
Hay 1: "Hash commands begin with H." Hay 2: "Field, value, field, value."
Success: *Pixel, in a red hat, in one step.*

**V18 · The Wrong Kind of Nest** (Quick, Choice)
Scene: LPUSH nest:1 twig answers WRONGTYPE.
Task: What is wrong?
Answer: nest:1 already holds something that is not a list
✗ twig is not a valid value: Every string is valid. Even twig.
✗ The list is full: It would be a list then. It is not.
Reason: A key holds one type of value, and list commands refuse any other type.
Hay 1: "The key has a type already." Hay 2: "TYPE nest:1 will tell you."
Success: *TYPE says: string. The string says "TODO: list".*

**V19 · Four Ways to Remember** (Build, Pieces: match pairs)
Scene: Four words about persistence.
Task: Match them.
Answer: RDB → snapshots from time to time; AOF → a log of write commands; appendfsync always → flushed to disk with every group of writes; appendfsync everysec → flushed to disk about once a second
Wrong: The goat expects a photo of every second and a diary with one page.
Reason: Snapshots are compact, while the log loses less. The fsync setting decides how much less.
Hay 1: "One is a photo, one is a diary." Hay 2: "The last two say how often the diary is put in the safe."
Success: *Zip keeps a diary now. It starts with: "I keep a diary."*

**V20 · Only If It Has None** (Build, Pieces)
Scene: nest:1 exists. Give it an expiry of ten minutes, but only if it has no expiry yet.
Task: Build the command.
Answer: `EXPIRE` `nest:1` `600` `NX`
Decoys: `XX`, `10`, `PERSIST`
Wrong: The nest lives for ten seconds, or the old expiry is gone.
Reason: EXPIRE with NX sets an expiry only when the key has none.
Hay 1: "Seconds, please." Hay 2: "NX is for something that is not there yet."
Success: *Ten minutes. Zip plans to use all of them.*

**V21 · Hay and Moss** (Quick, Choice)
Scene: Two sets: eats:hay and eats:moss.
Task: Which command returns the goats that eat both?
Answer: SINTER eats:hay eats:moss
✗ SUNION eats:hay eats:moss: Everybody who eats anything. The table is too small.
✗ SDIFF eats:hay eats:moss: Those who refuse moss. A longer list than expected.
Reason: SINTER returns the members that all the given sets share.
Hay 1: "In the one and in the other." Hay 2: "It is short for intersection."
Success: *One goat eats both. It is not proud of the moss.*

**V22 · Four Questions for Zip** (Build, Pieces: match pairs)
Scene: Four commands that answer questions.
Task: Match them.
Answer: SLOWLOG GET → which commands took long to execute; CLIENT LIST → who is connected; MEMORY USAGE → how many bytes one key takes; INFO replication → whether this is a primary or a replica
Wrong: The goat asks one key for its friends and the friends for their weight.
Reason: Each command looks at another part of the server.
Hay 1: "One of them needs a key." Hay 2: "INFO has sections."
Success: *Zip answers everything, then asks what the question was.*

**V23 · A Thousand Little Trips** (Quick, Choice)
Scene: The app sends 1,000 GETs, one at a time, and waits for each answer. A round trip takes 1 ms, so it takes over a second.
Task: What helps most?
Answer: Sending them in a pipeline
✗ A faster CPU on the server: The server was bored. The road was long.
✗ Sending them in alphabetical order: The trips are the same. The goat feels tidy.
Reason: A pipeline sends many commands without waiting for each reply, so the round trips are shared.
Hay 1: "The waiting is on the road." Hay 2: "Do not wait for each answer before asking again."
Success: *A thousand questions, a few trips.*

**V24 · Nobody Was Listening** (Quick, Choice)
Scene: A subscriber of an ordinary Pub/Sub channel was away for a minute. The messages of that minute never arrive.
Task: What suits better if none may be lost?
Answer: A stream with a consumer group
✗ More publishers: More people shout into the same empty room.
✗ A louder channel name: CHANNEL:IMPORTANT. Still nobody home.
Reason: Pub/Sub delivers only to those who listen at that moment, while a stream stores its entries.
Hay 1: "Pub/Sub does not keep anything." Hay 2: "Which type holds messages until they are read?"
Success: *The messages wait now. Zip would not have.*

**V25 · The Top Three** (Build, Pieces)
Scene: hay:scores is a sorted set.
Task: Show the three highest scores, the best first, with their scores.
Answer: `ZRANGE` `hay:scores` `0 2` `REV` `WITHSCORES`; or `ZRANGE` `hay:scores` `0 2` `WITHSCORES` `REV`
Decoys: `-3 -1`, `BYSCORE`, `ZCARD`
Wrong: The three hungriest goats receive a medal for modesty.
Reason: ZRANGE goes by position, and REV counts from the highest score.
Hay 1: "Counting begins at zero." Hay 2: "Normally the lowest come first."
Success: *Gold, silver, moss.*

**V26 · Mostly Misses** (Quick, Choice)
Scene: INFO stats of a cache: keyspace_hits:200, keyspace_misses:9800.
Task: What does it say?
Answer: Only 2 of 100 lookups found their key
✗ The cache is 98 percent full: It may be empty. These numbers count lookups.
✗ 9,800 keys were evicted: Evicted keys have a counter of their own.
Reason: The hit ratio is hits divided by all lookups: 200 of 10,000.
Hay 1: "Somebody asked, and was it there?" Hay 2: "Hits divided by hits and misses."
Success: *It was caching the wrong thing. Very reliably.*

**V27 · The Open Window** (Quick, Choice)
Scene: A client on another machine gets: DENIED. The server is running in protected mode.
Task: What is the right way to let it in?
Answer: Listen only on the needed address, set passwords, also for the default user, and limit who can reach the port
✗ protected-mode no, on every address: The whole internet says hello. Some of it stays.
✗ FLUSHALL: There is nothing left to protect. That is one way.
Reason: Protected mode steps in while the default user has no password, and authentication and network limits should replace it.
Hay 1: "It noticed that nobody needs a key." Hay 2: "Who may come, through which door, with which key?"
Success: *One door, one key, one guest.*

**V28 · Slow, but Not in the Log** (Detective, Choice)
Scene: Clients wait 200 ms for some answers. SLOWLOG records everything over 1 ms, and it is empty.
Task: What does that tell you?
Answer: The wait is outside the execution: in the network, in the queue or in a pause of the whole process
✗ The clients imagine it: The goat tells them so. They wait 200 ms before they answer.
✗ SLOWLOG is broken: It is honest. It was asked about something else.
Reason: SLOWLOG counts only the time a command executes, not the time it waits before or the reply travels.
Hay 1: "It measures the cooking, not the queue." Hay 2: "A fork can pause everybody, and it is not a slow command."
Success: *Found: a fork on a host with a very large nest.*

**V29 · Not in One Place** (Detective, Choice)
Scene: In a cluster, MGET goat:1:hay goat:1:hat answers CROSSSLOT.
Task: What makes keys like these live together?
Answer: A hash tag, such as {goat:1}:hay and {goat:1}:hat
✗ Longer names: More letters, other slots.
✗ More nodes: Now they are even further apart.
Reason: With a hash tag, only the part in the brackets decides the slot, so both keys share it.
Hay 1: "The slot comes from the name." Hay 2: "Curly brackets choose the part that counts."
Success: *Hay and hat in one nest. One of them is eaten.*

**V30 · Moved, Again** (Detective, Choice)
Scene: In a healthy, settled cluster a client keeps failing with MOVED 3999 10.0.0.7:6379.
Task: What is wrong?
Answer: The client does not speak the cluster protocol and does not follow the redirection
✗ The node 10.0.0.7 is down: It is up, and wondering why nobody comes.
✗ The key was deleted: A deleted key gets the same note. The note is about the slot.
Reason: MOVED tells the client which node serves the slot, and a cluster-aware client goes there and remembers.
Hay 1: "The note says where to go." Hay 2: "Who should read it?"
Success: *A cluster-aware client. It reads notes.*

**V31 · Acknowledged and Gone** (Detective, Choice)
Scene: The primary answered OK and died a moment later. The replica took over, and the write is missing.
Task: Why?
Answer: Replication is asynchronous, and the write had not reached the replica
✗ The replica deletes new keys first: It keeps everything it was given. It was not given this.
✗ OK means maybe: It means the primary did it. Only the primary.
Reason: A primary does not wait for its replicas before it answers, so a failover can lose the latest writes.
Hay 1: "One of them knew." Hay 2: "WAIT makes the gap smaller, but does not close it fully."
Success: *The goat WAITs now. Zip does not know for what.*

**V32 · Somebody Else's Lock** (Detective, Choice)
Scene: A worker held a lock for 5 seconds but needed 8. Then it ran DEL on the lock, which by then belonged to another worker.
Task: How should a lock be released?
Answer: Compare the token and delete in one atomic step, for example in a script, or with DELIFEQ in Valkey 9
✗ GET the token, then DEL if it matches: Between the two steps the owner can change. One day it does.
✗ FLUSHALL, to be sure: All locks are open. So is everything else.
Reason: Without an atomic check, the lock can expire and be taken between the check and the delete.
Hay 1: "Only if it is still mine." Hay 2: "Checking and deleting must not be separated."
Success: *The bell rings once. The other goat keeps its turn.*

**V33 · Everything, All at Once** (Panic, Choice)
Scene: Somebody ran FLUSHALL. The AOF is on and has not been rewritten since. No replica exists.
Task: Pick the first move.
Answer: Stop the server with SHUTDOWN NOSAVE, copy the AOF directory, and remove the FLUSHALL from the newest file before starting
✗ BGREWRITEAOF: The diary is rewritten. It is very short now.
✗ Restart and hope: It reads the diary to the end. The end says FLUSHALL.
Reason: The AOF still holds everything from before the FLUSHALL, as long as it is not rewritten.
Hay 1: "The diary still knows everything." Hay 2: "Let nothing rewrite it."
Success: *One command shorter, two million keys longer.*

**V34 · I Refuse to Write** (Panic, Choice)
Scene: All writes fail with MISCONF: the last background save failed. The log says: No space left on device.
Task: Pick the first move.
Answer: Free or add disk space, then let a background save succeed
✗ Set stop-writes-on-bgsave-error to no and go home: It writes again, and nothing is saved. Sleep well.
✗ Delete the last good snapshot to make room: There is room now. There is nothing to fall back on.
Reason: By default writes stop when saving fails, and they resume after a successful save.
Hay 1: "It cannot save and will not pretend." Hay 2: "What does the disk need?"
Success: *INFO says rdb_last_bgsave_status:ok. Zip has forgotten the whole quarrel.*

**V35 · Copying Emptiness** (Detective, Choice)
Scene: A primary without persistence crashed and was restarted at once by its supervisor. A minute later all replicas were empty too.
Task: What happened?
Answer: The primary came back empty, and the replicas copied it
✗ The replicas crashed as well: They are well. They are just very obedient.
✗ The network lost the keys: The cables were shaken. Nothing fell out.
Reason: Replicas synchronise with their primary, so an empty one that returns under the same role empties them.
Hay 1: "They copy whatever it is." Hay 2: "It came back before anybody could take over."
Success: *Persistence is on, or the restart is off. Either would have been nice.*

**V36 · One Very Large Egg** (Detective, Choice)
Scene: One hash holds two million fields. Every HGETALL on it stops all clients for a while. The app needs three fields.
Task: What do you change first?
Answer: Ask for the three fields with HMGET
✗ Run HGETALL on a replica that also serves clients: Now other clients wait.
✗ Give the hash a shorter name: The name was never the heavy part.
Reason: HGETALL works through the whole hash in one go, while HMGET touches only the fields it is given.
Hay 1: "Do not carry the whole egg." Hay 2: "There is a command for some fields of a hash."
Success: *Three fields, no waiting. The egg stays where it is.*

**V37 · From the Beginning, Again** (Detective, Choice)
Scene: After every short network break a replica needs a full resync. The primary writes a lot and logs that its backlog is too short for a partial one.
Task: What helps?
Answer: A larger repl-backlog-size
✗ A smaller dataset, deleted by hand: The sync is quick now. So is the search for another job.
✗ A shorter timeout: It notices the break sooner and starts over sooner.
Reason: The backlog holds the latest writes, and a replica within it needs only what it missed.
Hay 1: "How many of the latest writes are remembered?" Hay 2: "The break was longer than the memory."
Success: *It continues where it stopped. Zip cannot imagine that.*

**V38 · Changing Birds in Flight** (Order, Order)
Scene: One primary, one replica, and a new minor version. Clients follow the primary.
Task: Arrange the upgrade.
Answer: upgrade the replica → wait until it is in sync again → hand over with FAILOVER → upgrade the old primary, which is now a replica
Wrong: The primary is upgraded while everybody is sitting on it.
Reason: FAILOVER pauses writes until the replica has caught up, then swaps the roles.
Hay 1: "Begin with the one nobody writes to." Hay 2: "Hand over only to somebody who knows everything."
Success: *The roles changed in the air. Nobody dropped a key.*

**V39 · Who Must Leave?** (Build, Pieces: match pairs)
Scene: Four eviction policies.
Task: Match them.
Answer: allkeys-lru → any key, the longest unused first; allkeys-lfu → any key, the least often used first; volatile-ttl → only keys with an expiry, the soonest to expire first; noeviction → nobody, and new data is refused
Wrong: The goat throws out the busiest key. It was holding the door.
Reason: The policy says which keys may go, and, approximately, in which order.
Hay 1: "The R in LRU is recently, the F in LFU is frequently." Hay 2: "volatile means: with an expiry."
Success: *Zip would choose random. Zip always does.*

**V40 · The Goat Joins the Herd** (Build, Pieces)
Scene: The stream bells has a consumer group called herd. The consumer pixel wants up to ten messages that nobody in the group was given yet.
Task: Build the command.
Answer: `XREADGROUP` `GROUP herd pixel` `COUNT 10` `STREAMS bells >`; or `XREADGROUP` `COUNT 10` `GROUP herd pixel` `STREAMS bells >`
Decoys: `STREAMS bells 0`, `GROUP pixel herd`, `XREAD`
Wrong: The goat receives its own old messages, or joins a group called pixel.
Reason: The special ID > asks for entries never delivered to the group, while 0 shows the pending ones of the consumer.
Hay 1: "First the group, then the consumer." Hay 2: "A little arrow means: the new ones."
Success: *Ten bells, all of them fresh.*

**V41 · The Life of a Message** (Order, Order)
Scene: The stream bells does not exist yet. A consumer group should handle its messages.
Task: Arrange the steps.
Answer: XGROUP CREATE bells herd $ MKSTREAM → XADD a message → XREADGROUP it with > → do the work → XACK it
Wrong: The message was confirmed first. Then the worker went home.
Reason: A group created at $ sees only later messages, and an unconfirmed message stays pending after a crash.
Hay 1: "The group starts at what comes next." Hay 2: "Confirm only what is done."
Success: *Rung, heard, done and ticked off.*

**V42 · The Script That Never Ends** (Panic, Choice)
Scene: Every client gets BUSY: a script is running. It was sent with EVAL, only reads, and is caught in an endless loop.
Task: Pick the first move.
Answer: SCRIPT KILL
✗ kill -9 on the server: The loop ends. So may everything that was not saved yet.
✗ Wait until it is done: It is endless. The goat has checked, for a while.
Reason: SCRIPT KILL ends a script that has not written anything, and the server goes on.
Hay 1: "It has changed nothing yet." Hay 2: "There is a command for exactly this, and it may still be used."
Success: *The loop has ended. It had counted very far.*

#### Cloud Pass

**C7 · Whose Job Is It?** (Quick, Choice)
Scene: The database is fully managed, with automatic backups. Nobody has ever restored one.
Task: Who should test a restore?
Answer: You. A backup is only proven by restoring it
✗ The provider, surely: The provider keeps the copy. Whether your app can live on it, only you can tell.
✗ Nobody, it is managed: Managed, yes. Proven, no.
Reason: The provider runs the backups, but you decide whether the result is usable.
Hay 1: "They keep it. Who needs it?" Hay 2: "An untested parachute is a bag."
Success: *Cumulus: "A test restore. How refreshing. Forty cents."*

**C8 · Four Short Words** (Build, Pieces: match pairs)
Scene: Four abbreviations from one meeting.
Task: Match them.
Answer: RPO → how much data you may lose; RTO → how long until you are back; SLO → the target you set yourself; SLA → the promise to a customer
Wrong: The goat promises the customer its own lunch target.
Reason: Recovery point is about data, recovery time is about time, and an agreement is made with someone else.
Hay 1: "P is for point, T is for time." Hay 2: "O is an objective, A is an agreement."
Success: *The meeting ends early. Nobody has seen this before.*

**C9 · Gently, Please** (Fix, Pieces)
Scene: The pods of the StatefulSet goat-db need a restart, one after another, with their disks kept.
Task: Build the command.
Answer: `kubectl` `rollout restart` `statefulset/goat-db`
Decoys: `delete pvc`, `deployment/goat-db`, `scale --replicas=0`
Wrong: The pods leave together. One of them takes its disk.
Reason: With the default update strategy, rollout restart replaces the pods one at a time and leaves the volumes alone.
Hay 1: "Not delete. Roll." Hay 2: "Databases usually live in a StatefulSet."
Success: *One pod naps at a time. The others cover for it.*

**C10 · Exit 137** (Detective, Choice)
Scene: The database pod is restarted again and again. Last state: OOMKilled, exit code 137.
Task: What do you check?
Answer: Whether the database's memory settings fit inside the container's limit
✗ The password: It is correct, every time, for nineteen seconds.
✗ The DNS of the pod: The name resolves nicely to a pod that has just been killed.
Reason: A container above its memory limit is killed, whatever the node still has free.
Hay 1: "Somebody asked for more than the box holds." Hay 2: "Compare the cache size with the memory limit."
Success: *The cache fits the box. Cumulus charges for the lid.*

**C11 · A New Key for the Door** (Order, Order)
Scene: The database password used by ten apps must be changed without downtime. A second credential is allowed.
Task: Arrange the steps.
Answer: add a second credential → move the apps to it one by one → check that nobody uses the old one → remove the old credential
Wrong: The goat changes the lock first. Ten apps stand outside, knocking.
Reason: With both credentials valid, each app can move in its own time.
Hay 1: "Two keys, for a while." Hay 2: "Look who still uses the old one before it goes."
Success: *Nobody noticed. The old key is now a bottle opener.*

**C12 · The Key on the Internet** (Panic, Choice)
Scene: A cloud access key was pushed to a public repository ten minutes ago.
Task: Pick the first move.
Answer: Revoke the key at once, then check what it was used for
✗ Delete the commit: It is gone from the page and still in many pockets.
✗ Make the repository private: The door is closed. The copies are outside.
Reason: A published secret must be treated as stolen, and only revoking it stops its use.
Hay 1: "Assume somebody has it." Hay 2: "Make the key useless before you tidy up."
Success: *Cumulus: "It was used once. Somebody bought a very small cloud."*

Gentle: C13 to C27. Steep: C28 to C42.

**C13 · No Room at the Inn** (Quick, Choice)
Scene: The new database pod stays Pending. Its events say: 0/3 nodes are available: Insufficient memory.
Task: What does it mean?
Answer: No node has enough unrequested memory left for what the pod requests
✗ The database inside is out of memory: The database has not started yet. It is still waiting for a bed.
✗ The image is too big: The image was never pulled. The pod never found a node.
Reason: The scheduler only places a pod on a node with room for its requests.
Hay 1: "Pending means it has not been placed." Hay 2: "The scheduler counts requests, not real use."
Success: *A bigger node joins. Cumulus: "Welcome. That will be extra."*

**C14 · The Disk That Forgot** (Quick, Choice)
Scene: The database kept its data on the fast local instance disk. After a stop and start for maintenance, the data directory is empty.
Task: Why?
Answer: Local instance disks are wiped when the instance stops
✗ Somebody deleted it during the night: Nobody did. The disk was handed to a stranger and cleaned.
✗ The disk needs time to remember: It will not remember. It was never told to.
Reason: Instance storage lives on the host, and a stopped instance may start on another host.
Hay 1: "The disk belonged to the machine, not to you." Hay 2: "A stop can move you to other hardware."
Success: *The data comes back from a replica. Cumulus: "Local disks. Very fast. Very forgetful."*

**C15 · A Copy Is Not a Backup** (Quick, Choice)
Scene: "We have a read replica in another zone, so we do not need backups."
Task: What is wrong with that?
Answer: A mistake like DROP TABLE is copied to the replica within seconds
✗ Replicas are slower: Speed is not the problem. Obedience is.
✗ Nothing, a replica is a backup: The replica drops the table too, promptly and perfectly.
Reason: A replica protects against losing a server, not against a bad command.
Hay 1: "A replica does exactly what the primary does." Hay 2: "Even the mistakes."
Success: *Backups are turned back on. The replica is relieved.*

**C16 · Like a Power Cut** (Quick, Choice)
Scene: A disk snapshot is taken of the one disk holding a running database.
Task: What do you get?
Answer: A copy like after a power cut: the database recovers it by replaying its log
✗ A perfect copy, as if the database had stopped: It did not stop. It was in the middle of a sentence.
✗ Nothing usable, ever: It is usable. It just has to recover first.
Reason: A snapshot of one disk is crash consistent, and the database recovers it like after a crash.
Hay 1: "The database did not know it was being photographed." Hay 2: "Crash safe databases can handle a crash."
Success: *Cumulus: "Crash consistent. Nobody crashed. Lovely."*

**C17 · Nobody Behind the Sign** (Quick, Choice)
Scene: The Service goat-db exists, but kubectl get endpoints goat-db shows none. Apps cannot connect.
Task: What do you check?
Answer: Whether the Service's selector matches the labels of ready pods
✗ The database password: The app never reached a database to try it.
✗ The node CPU: The nodes are fine. The sign points at nobody.
Reason: A Service sends traffic only to ready pods whose labels match its selector.
Hay 1: "A Service finds pods by their labels." Hay 2: "No endpoints, no pods matched."
Success: *The label said goat-dbb. A goat typed it.*

**C18 · Slow, Not Dead** (Quick, Choice)
Scene: A database container reaches its CPU limit.
Task: What happens?
Answer: It is throttled and runs slower
✗ It is killed: That is the memory limit. CPU only makes it wait.
✗ It gets more CPU from the node: The limit is a limit. The node keeps its spare CPU.
Reason: Going over a CPU limit means throttling, while going over a memory limit means being killed.
Hay 1: "CPU can be shared out in slices." Hay 2: "Memory cannot be handed back like that."
Success: *The container waits its turn. It does not enjoy it.*

**C19 · Cheap Seats** (Quick, Choice)
Scene: To save money, someone wants to run the primary database on spot instances.
Task: What is the risk?
Answer: The provider can take a spot instance back with only a short warning
✗ Spot instances are slower: They are the same machines. They just leave early.
✗ Spot instances cannot have disks: They can. They just cannot promise to stay.
Reason: Spot capacity is cheap because the provider may reclaim it at almost any time.
Hay 1: "The discount has a reason." Hay 2: "Who decides when it ends?"
Success: *Cumulus: "Spot for the batch jobs. The primary sits in a proper chair."*

**C20 · Next Door, Not Same Room** (Quick, Choice)
Scene: The provider offers three availability zones in a region.
Task: What is a zone?
Answer: One or more data centres in the region with their own power and network
✗ A different country: Countries are further apart. Zones are close enough to talk quickly.
✗ A rack in the same room: A fire in that room would visit every rack.
Reason: Zones are separate enough to fail independently and near enough for fast links.
Hay 1: "Close, but not too close." Hay 2: "They fail separately."
Success: *Three zones. Cumulus bills for the walk between them.*

**C21 · Three Goats Please** (Build, Pieces)
Scene: The StatefulSet goat-db has one pod and should have three.
Task: Build the command.
Answer: `kubectl scale` `statefulset/goat-db` `--replicas=3`; or `kubectl scale` `--replicas=3` `statefulset/goat-db`
Decoys: `deployment/goat-db`, `--replicas=0`, `kubectl rollout`
Wrong: The goat scales a Deployment that does not exist. Nothing happens, loudly.
Reason: By default a StatefulSet adds its pods one by one, each with its own name.
Hay 1: "Scale, what, how many." Hay 2: "Databases live in a StatefulSet here."
Success: *goat-db-1 and goat-db-2 arrive, in that order by default.*

**C22 · Inside the Pod** (Build, Pieces)
Scene: Open psql inside the pod goat-db-0.
Task: Build the command.
Answer: `kubectl exec` `-it` `goat-db-0` `--` `psql`; or `kubectl exec` `goat-db-0` `-it` `--` `psql`
Decoys: `kubectl logs`, `ssh`, `-p`
Wrong: The goat reads the logs of psql. There are none. It has not started.
Reason: -it gives an interactive terminal, and -- separates kubectl options from the command.
Hay 1: "exec runs a command in the container." Hay 2: "Everything after -- is the command."
Success: *goat=# The goat is in.*

**C23 · A Door on Your Laptop** (Build, Pieces)
Scene: Reach Postgres in pod goat-db-0 on port 5433 of your laptop.
Task: Build the command.
Answer: `kubectl port-forward` `pod/goat-db-0` `5433:5432`
Decoys: `5432:5433`, `kubectl expose`, `svc/5432`
Wrong: The goat opens 5432 on the laptop and knocks on 5433 in the pod. A confused mole answers.
Reason: port-forward takes local port then remote port, and keeps the tunnel open while it runs.
Hay 1: "Your port first, then the pod port." Hay 2: "Forwarding, not exposing."
Success: *psql -p 5433. The cluster is on the laptop. Sort of.*

**C24 · What Just Happened** (Build, Pieces)
Scene: Something keeps happening in namespace db. Show recent events in order.
Task: Build the command.
Answer: `kubectl get events` `-n db` `--sort-by=.lastTimestamp`; or `kubectl get events` `--sort-by=.lastTimestamp` `-n db`
Decoys: `--sort-by=.metadata.name`, `kubectl top`, `-n default`
Wrong: The events arrive in alphabetical order. The story makes no sense.
Reason: Events come in no useful order, and --sort-by puts them on a timeline. kubectl events does this by default.
Hay 1: "Events are not sorted by time unless you ask." Hay 2: "Sort by the last time they happened."
Success: *Pulled, Created, Started, Killing, Pulled. A short, sad story.*

**C25 · Four Kinds of Storage** (Build, Pieces: match pairs)
Scene: Four kinds of cloud storage.
Task: Match them.
Answer: block storage → a disk attached to one server; object storage → files by name over HTTP, good for backups; file storage → a shared filesystem many servers mount; instance store → a fast local disk, wiped when stopped
Wrong: The goat runs the database on a bucket. Every write is a new file.
Reason: Databases want block storage, backups like object storage.
Hay 1: "One is good for backups, not for running databases." Hay 2: "One forgets."
Success: *Cumulus: "Four kinds, four prices. I love all of them."*

**C26 · Who Is Who in the Cluster** (Build, Pieces: match pairs)
Scene: Four Kubernetes objects.
Task: Match them.
Answer: StatefulSet → pods with stable names and their own disks; Deployment → pods that can replace each other; Service → a stable name and address for pods; PersistentVolumeClaim → a request for a disk
Wrong: The database runs in a Deployment. Two pods share a disk and argue.
Reason: Each object does one job, and databases usually need a StatefulSet.
Hay 1: "Databases care about names." Hay 2: "A claim asks, a volume answers."
Success: *Everyone knows their role. Even the Service, which only points.*

**C27 · Four Bad Moods** (Build, Pieces: match pairs)
Scene: Four pod states.
Task: Match them.
Answer: Pending → waiting for a node or a disk; CrashLoopBackOff → keeps crashing, waits longer each time; OOMKilled → went over its memory limit; ImagePullBackOff → cannot fetch its image
Wrong: The goat gives a pod more memory because it cannot find its image.
Reason: Each state points at a different place to look.
Hay 1: "BackOff means waiting before trying again." Hay 2: "OOM is short for out of memory."
Success: *Cumulus: "Four moods. I bill for all of them."*

**C28 · Stuck in Zone A** (Detective, Choice)
Scene: A node in zone a died. The database pod is Pending, with "volume node affinity conflict". All healthy nodes are in zone b.
Task: Why?
Answer: Its disk lives in zone a, and a pod can only run where its disk can be attached
✗ Zone b has no memory: Zone b has plenty. It does not have the disk.
✗ The pod is shy: It is not shy. It is tied to its disk.
Reason: Most cloud disks belong to one zone, so their pods must run there too.
Hay 1: "A zonal disk does not travel between zones." Hay 2: "Where is the volume?"
Success: *A node in zone a returns. The pod runs home.*

**C29 · The Neighbours Are Busy** (Detective, Choice)
Scene: The database VM is slow. top shows only 50% user CPU, but 30% st.
Task: What is st telling you?
Answer: Steal time: the hypervisor gives this VM's CPU to others. Resize or move it
✗ The database is stealing memory: st is about CPU, and it is not the database doing it.
✗ The disk is slow: Disk waiting shows as wa, not st.
Reason: Steal time is time the VM wanted the CPU but the hypervisor ran something else.
Hay 1: "It is time you were promised and did not get." Hay 2: "The neighbours are using it."
Success: *A bigger instance. No neighbours. Cumulus: "Privacy costs extra."*

**C30 · Average Is a Liar** (Detective, Choice)
Scene: A container has a CPU limit of 1. Average use is 40%, but queries get sudden pauses of tens of milliseconds.
Task: What do you suspect?
Answer: CPU throttling: short bursts use up the limit in each period and must wait
✗ The network: The pauses happen inside the container. The network is asleep.
✗ Too little memory: Memory trouble usually ends in a kill, not in neat little pauses.
Reason: The CPU limit is enforced per short period, so bursts are throttled even when the average is low.
Hay 1: "The limit is counted in short periods." Hay 2: "An average hides the peaks."
Success: *The limit is raised. The pauses go on holiday.*

**C31 · Every Sunday at Three** (Detective, Choice)
Scene: The managed database restarts every Sunday at 03:00 for a minute.
Task: What do you check first?
Answer: Its maintenance window and automatic minor upgrades
✗ The weather on Sundays: Sunny. The restarts continue.
✗ A bug in the app: The app is asleep at three. The database is not.
Reason: Managed services restart to patch, at the time you allow them.
Hay 1: "It happens on a schedule." Hay 2: "Who planned it?"
Success: *The window moves to Tuesday at 05:00. Nobody notices. That is the point.*

**C32 · My Old Name** (Detective, Choice)
Scene: A user changes their name and the next page still shows the old one. Reads go to an asynchronous replica.
Task: Why?
Answer: The replica had not caught up yet. Read your own writes from the primary
✗ The browser cache: The page is fresh. The data is not.
✗ The write failed: It worked. The replica just has not heard about it.
Reason: An asynchronous replica can be behind, so reads right after a write may be stale.
Hay 1: "Asynchronous means a little later." Hay 2: "Where did the write go, where did the read go?"
Success: *The profile page asks the primary now. The user feels seen.*

**C33 · The Address That Would Not Change** (Detective, Choice)
Scene: After a managed failover, DNS points at the new primary. One app keeps connecting to the old IP until it is restarted.
Task: Why?
Answer: The app caches DNS answers for longer than the TTL, so check its DNS cache settings
✗ DNS is wrong: dig gives the new address, everywhere.
✗ The old primary is calling the app: Servers do not call apps. Not even old ones.
Reason: Some runtimes and connection pools cache DNS for a long time, and many managed failovers only move a DNS name.
Hay 1: "Only one app has the problem." Hay 2: "Something inside it remembers."
Success: *The cache now lives for 30 seconds. The app moves with the database.*

**C34 · Killed While Healing** (Detective, Choice)
Scene: After a crash, the database pod needs ten minutes of recovery. Every 30 seconds it is restarted, and recovery begins again.
Task: What do you suspect?
Answer: The liveness probe fails during recovery. Give it a startup probe or more time
✗ The disk is broken: The disk is fine. It is just never given time.
✗ Recovery is impossible: It is possible. It needs ten quiet minutes.
Reason: A liveness probe that fails restarts the container, even when it is busy recovering.
Hay 1: "Something checks it too early." Hay 2: "Kubernetes kills what it thinks is dead."
Success: *A startup probe. Ten minutes later, a database.*

**C35 · The Bill That Grows Alone** (Detective, Choice)
Scene: The database size has been flat for a year, but the storage bill grows every month.
Task: Where do you look first?
Answer: At snapshots and backups that never expire
✗ At the size of the database again: It is still flat. It was flat last time too.
✗ At the price list: Cumulus changes prices rarely. This is something you keep.
Reason: Snapshots and backups cost storage until they are removed.
Hay 1: "Something is being kept forever." Hay 2: "What was never told to leave?"
Success: *Two thousand snapshots. A retention policy. Cumulus sighs.*

**C36 · Maintenance, Politely** (Order, Order)
Scene: A Kubernetes node that runs a database pod needs a kernel patch.
Task: Arrange the steps.
Answer: cordon the node → drain it so the pods move elsewhere → check the database pods are healthy elsewhere → patch and reboot the node → uncordon the node
Wrong: The node reboots first. The pods learn about it from the floor.
Reason: Cordon stops new pods, drain moves the old ones, and uncordon lets them back.
Hay 1: "Stop new pods arriving first." Hay 2: "Let them leave before the reboot."
Success: *Cumulus: "No downtime. I was hoping for overtime."*

**C37 · A Big Version Jump** (Order, Order)
Scene: The managed database needs a major version upgrade.
Task: Arrange the steps.
Answer: take a snapshot as your way back → restore it to a test instance and upgrade that → test the app against it → upgrade production in a quiet hour → check the app and the logs
Wrong: Production is upgraded first. The app learns the new version by surprise.
Reason: A rehearsal on a copy shows problems before production sees them.
Hay 1: "Try it on a copy first." Hay 2: "Keep a way back."
Success: *The upgrade takes twelve minutes. It took eleven on the copy.*

**C38 · Who Does What, Managed** (Build, Pieces: match pairs)
Scene: The database is a managed service.
Task: Match each job with who does it.
Answer: patching the operating system → the provider, in the maintenance window; physical security of the servers → the provider, behind locked doors; database users and their rights → you, with the least rights that work; indexes and slow queries → you, with EXPLAIN
Wrong: The goat waits for the provider to add an index. It is still waiting.
Reason: In a managed service the provider runs the platform, and you run what you put in it.
Hay 1: "The provider runs the building." Hay 2: "What happens inside the database is yours."
Success: *Cumulus: "I do the roof. You do the furniture."*

**C39 · Never All at Once** (Build, Pieces)
Scene: Three database pods have the label app=goat-db. Node drains must never take more than one of them at a time.
Task: Build the command.
Answer: `kubectl create pdb goat-db` `--selector=app=goat-db` `--max-unavailable=1`; or `kubectl create pdb goat-db` `--max-unavailable=1` `--selector=app=goat-db`
Decoys: `--max-unavailable=3`, `--selector=goat-db`, `--min-available=0`
Wrong: All three pods leave for maintenance together. The database leaves with them.
Reason: A PodDisruptionBudget limits how many pods voluntary disruptions may take at once.
Hay 1: "A disruption budget." Hay 2: "Select by label, allow one to be away."
Success: *A drain waits politely for the first pod to come back.*

**C40 · No Room Left** (Panic, Choice)
Scene: Managed Postgres storage is 100% full and the database is refusing writes. Storage autoscaling is off.
Task: Pick the first move.
Answer: Increase the allocated storage now, then find out what filled it
✗ Delete files from the WAL directory: You cannot, and you should not. The database needs them.
✗ Restart the instance: It restarts, still full, now also restarting.
Reason: Growing the storage stops the outage, and the cause can be found calmly after.
Hay 1: "Room first, questions second." Hay 2: "Managed storage can usually grow online."
Success: *More room. Then the cause: a log table nobody read since 2021.*

**C41 · Two Hundred Nodes a Minute** (Panic, Choice)
Scene: A bug creates pods in a loop. The cluster autoscaler adds nodes every minute, and the bill climbs.
Task: Pick the first move.
Answer: Scale the runaway workload to zero and cap the autoscaler, then find the bug
✗ Delete the pods one by one: They come back faster than you can delete them.
✗ Wait for the month to end: Cumulus would love that. Your finance team would not.
Reason: Removing pods one by one does nothing while the controller keeps making new ones.
Hay 1: "Stop the source, not the symptoms." Hay 2: "Something keeps asking for more."
Success: *The nodes go home. Cumulus buys a boat anyway.*

**C42 · Deleted by Mistake** (Panic, Choice)
Scene: The production database instance was deleted by mistake. Deletion protection was off, but a final snapshot was taken.
Task: Pick the first move.
Answer: Restore the final snapshot to a new instance, point the apps at it, then turn on deletion protection
✗ Recreate an empty instance with the same name: The name is back. The data is not.
✗ Open a ticket and wait: The ticket is acknowledged. The database is still gone.
Reason: A final snapshot can be restored, and deletion protection stops the next accident.
Hay 1: "Something was saved on the way out." Hay 2: "Restore, then make sure it cannot happen again."
Success: *The database is back, minus a few minutes. Deletion protection: on.*

## 7. Summit [call, except the sunset: user]

1. Pixel steps onto the summit. The sky is gold. The Pager buzzes one last time:
   *"CRITICAL: disk will be full in 4,000 days."*
2. Three buttons: **Acknowledge** (Pager: *"See you in eleven years."*), **Escalate** (Old Marmot, far below:
   *"Nope."*), **Headbutt** (the Pager sails off the mountain in a lovely arc). None is wrong; all lead on.
3. Silence. The keepers arrive one by one with the picnic: the more hay left, the bigger the spread.
   At 0 bales, the keepers share theirs.
4. Pixel sits and watches the sunset. The player may stay as long as they like. Lights come on along the
   path below, one for each level fixed. Stars follow.
5. Final card: *"42 incidents fixed. 0 pages. Uptime: one whole sunset."* Below it: hay left, funniest disaster,
   **Climb again**.
6. If the player waits 30 seconds, a very distant *beep*. Pixel's ear twitches. Pixel does not turn around.

## 8. Left to the builder

Framework and engine; exact in-browser Postgres package; level data format; screen layout; sound; how the goat
moves between ledges. Movement is an animation, not a skill test. [call]
Keyboard and touch both work; text is readable at phone width; nothing depends on color alone. [call]
Build order: graphic design comes before the build, so art format is decided there. [call]
Language is English for now, with all text kept separate from code. [call]
