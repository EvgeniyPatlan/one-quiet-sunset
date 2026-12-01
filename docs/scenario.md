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
its camps. Levels are drawn at random.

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
