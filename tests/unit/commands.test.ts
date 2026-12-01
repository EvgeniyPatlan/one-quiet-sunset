import { ghostLog, hungryGoats, knock, lastWords, thirtyMinutes } from '../../src/game/commands';
import type { CommandCheck, CommandResult } from '../../src/game/commands';
import { commandText, plainText, tokens } from '../../src/game/text';

type Cases = Readonly<Record<CommandResult, readonly string[]>>;

const CASES: readonly (readonly [string, CommandCheck, Cases])[] = [
  ['ghostLog', ghostLog, {
    right: ['lsof +L1', 'sudo lsof +L1', 'lsof -nP +L1', 'lsof | grep deleted', "lsof | grep -i '(deleted)'",
      'ls -l /proc/*/fd | grep deleted', 'sudo ls -la /proc/*/fd | grep deleted', 'Lsof +L1', 'lsof|grep deleted',
      'ls -l /proc/*/fd/* | grep deleted', 'lsof 2>/dev/null | grep deleted', 'sudo lsof +L1 2>/dev/null', 'lsof | grep -i DELETED'],
    wrong: ['df -h', 'du -sh /var/log', 'rm -rf /var/log'],
    unknown: ['lsof', 'lsof | grep log', 'hello', '', 'lsof | grep -v deleted', 'ls -l | grep deleted', 'ls -lL /proc/*/fd | grep deleted',
      'lsof | grep DELETED', 'lsof | grep (deleted)'],
  }],
  ['knock', knock, {
    right: ['nc -zv db.goat 5432', 'nc -vz db.goat 5432', 'nc -z -v db.goat 5432', 'nc -v -z db.goat 5432',
      'telnet db.goat 5432', 'pg_isready -h db.goat -p 5432', 'pg_isready -h db.goat', 'nmap -p 5432 db.goat',
      'curl -v telnet://db.goat:5432', 'nc -z db.goat 5432', 'nc -v db.goat 5432', 'nc -zv -w 3 db.goat 5432',
      'nc -zvw3 db.goat 5432', 'nmap -p5432 db.goat', 'nmap -Pn -p 5432 db.goat',
      'pg_isready --host=db.goat --port=5432', 'nc –zv db.goat 5432', 'nc db.goat 5432 -zv',
      'netcat -zv db.goat 5432', 'psql -h db.goat -p 5432', 'psql -h db.goat -U goat -d hay'],
    wrong: ['nc -zv db.goat 5433', 'telnet db.goat 3306', 'pg_isready -h db.goat -p 5433', 'nc -zuv db.goat 5432',
      'ping db.goat', 'ping -c 3 db.goat', 'ping db.goat -c 3', 'psql -h db.goat -p 5433', 'nmap -p 22 db.goat', 'curl telnet://db.goat:5433'],
    unknown: ['nc -zv db.goat', 'nc -zv other 5432', 'pg_isready', 'nmap db.goat', "nc 'db.goat 5432", 'nc -l db.goat 5432',
      'nc -zv db.goat 5432 | grep x', 'ping other'],
  }],
  ['hungryGoats', hungryGoats, {
    right: ['db.goats.find({hay: {$gt: 10}})', 'db.goats.find({hay:{$gt:10}})', 'db.goats.find({"hay": {"$gt": 10}})',
      "db.goats.find({'hay':{'$gt':10}});", 'db.goats.find({hay:{$gt:10}}).pretty()', 'db.goats.find({hay:{$gt:10}}).toArray()',
      "db.getCollection('goats').find({hay:{$gt:10}})", 'db.goats.find({“hay”: {“$gt”: 10}})', 'Db.goats.find({hay:{$gt:10}})',
      'db.goats.find({hay:{$gt:10.0}})', 'db.goats.find({hay:{$gt:10,}})', 'db.goats.find({ hay : { $gt : 10 } })',
      'db.goats.find({hay:{$gt:NumberInt(10)}})', 'db.goats.find({hay:{$gt:NumberInt("10")}})', 'db.goats.find({hay:{$gt:Int32(10)}})',
      'db.goats.find({hay:{$gt:Number(10)}})', 'db.goats.find({hay:{$gt:NumberLong(10)}})'],
    wrong: ['db.goats.find({hay:{$gte:10}})', 'db.goats.find({hay:{$lt:10}})', 'db.goats.find({hay:{$lte:10}})',
      'db.goats.find({hay:{$eq:10}})', 'db.goats.find({hay:10})', 'db.goats.find({hay:{$gt:"10"}})',
      'db.goats.find({hay:{$gt:100}})', 'db.goats.find({name:{$gt:10}})', 'db.goats.findOne({hay:{$gt:10}})'],
    unknown: ['db.moose.find({hay:{$gt:10}})', 'db.goats.find()', 'SELECT * FROM goats', 'db.goats.find({hay:{$gt:10}',
      'db.goats.find({hay:{$gt:10,$exists:true}})', 'db.goats.find({hay:{$gt:1 0}})', 'db.go ats.find({hay:{$gt:10}})', 'db.goats.find({hay:{$gt:ten}})'],
  }],
  ['thirtyMinutes', thirtyMinutes, {
    right: ['SET session:goat hay EX 1800', 'set session:goat "hay" px 1800000', 'SET session:goat hay GET EX 1800',
      'SETEX session:goat 1800 hay', 'PSETEX session:goat 1800000 hay', 'valkey-cli SET session:goat hay EX 1800',
      'redis-cli SETEX session:goat 1800 hay', 'valkey-cli -h localhost -p 6379 SET session:goat hay EX 1800', 'set session:goat “hay” ex 1800;'],
    wrong: ['SET session:goat hay', 'SET session:goat hay EX 30', 'SET session:goat hay EX 1800000',
      'SET session:goat hay PX 1800', 'SETEX session:goat 30 hay', 'PSETEX session:goat 1800 hay'],
    unknown: ['SET session:goat hay NX EX 1800', 'SET session:goat hay EX 1800 PX 1800000', 'SETEX session:goat hay 1800',
      'SET Session:goat hay EX 1800', 'SET session:goat hay EX', 'GET session:goat', 'SET session:goat hay KEEPTTL'],
  }],
  ['lastWords', lastWords, {
    right: ['kubectl logs goat-db-0 --previous', 'kubectl logs -p goat-db-0', 'kubectl logs goat-db-0 -p',
      'kubectl logs --previous goat-db-0', 'kubectl logs pod/goat-db-0 -p', 'kubectl logs pods/goat-db-0 --previous=true',
      'kubectl -n herd logs goat-db-0 -c db --previous', 'k logs -p goat-db-0', 'Kubectl logs -p goat-db-0',
      'kubectl logs --namespace=herd --container=db goat-db-0 -p --tail=50 --timestamps',
      'kubectl logs goat-db-0 —previous', 'kubectl logs goat-db-0 db -p', 'kubectl logs po/goat-db-0 -p',
      'kubectl logs goat-db-0 --previous=True', 'kubectl logs goat-db-0 --previous=1', 'kubectl logs goat-db-0 -p=true',
      'kubectl logs goat-db-0 -p | tail -50', 'kubectl logs goat-db-0 -p | less'],
    wrong: ['kubectl logs goat-db-0', 'kubectl logs goat-db-0 --previous=false', 'kubectl logs goat-db-0 --previous=0', 'kubectl logs goat-db-0 -p=false', 'kubectl delete pod goat-db-0'],
    unknown: ['kubectl logs -p goat-db-1', 'kubectl describe pod goat-db-0', 'kubectl logs -p', 'kubectl', 'kubectl logs -p goat-db-0 -n', 'kubectl logs goat-db-0 --previous=maybe',
      'kubectl logs goat-db-0 --previous true'],
  }],
];

for (const [name, check, cases] of CASES) {
  for (const result of ['right', 'wrong', 'unknown'] as const) {
    test.each(cases[result])(`${name}: %j is ${result}`, (text) => expect(check(text)).toBe(result));
  }
}

test('phone punctuation becomes plain, and SQL keeps its line breaks', () => {
  expect(plainText('‘a’ “b” — – c d\n-- e')).toBe('\'a\' "b" -- - c d\n-- e');
  expect(commandText('  a   b \n c ; ')).toBe('a b c');
});

test('tokens understand quotes and pipes', () => {
  expect(tokens('a "b | c" \'d\' | e')).toEqual([['a', 'b | c', 'd'], ['e']]);
  expect(tokens("a 'b")).toBeUndefined();
  expect(tokens('a ""')).toEqual([['a', '']]);
});
