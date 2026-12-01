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
