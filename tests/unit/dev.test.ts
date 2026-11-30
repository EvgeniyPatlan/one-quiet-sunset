import { MYSQL_LEVELS } from '../../src/content/mysql';
import { forcedLevels } from '../../src/dev';

const ids = (search: string) => forcedLevels(search, MYSQL_LEVELS)?.map((l) => l.id);

test('levels can be forced from the address', () => expect(ids('?levels=M1,M6')).toEqual(['M1', 'M6']));
test('an unknown id means a random draw', () => expect(ids('?levels=M1,X9')).toBeUndefined());
test('no request means a random draw', () => expect(ids('')).toBeUndefined());
