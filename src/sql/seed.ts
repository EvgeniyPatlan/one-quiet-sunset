/** Copied from docs/scenario.md, Camp 5. `game` comes before `pg_catalog`, so pg_stat_activity is a safe pretend copy. */
export const SEED = `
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
`;
