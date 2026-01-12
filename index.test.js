const { parseLine } = require('./index.js');

describe('Parser tests', () => {
    // конкретная проверка
    test('Correctly parses a vaild error line', () => {
        const line = '2024-01-01 INFO user=123 action=login';
        const result = parseLine(line);

        expect(result).toEqual({
            level: 'INFO',
            userId: '123'
        });
    });

    test('Returns null for garbage line', () => {
        const line = 'МУСОРНАЯ СТРОКА';
        const result = parseLine(line);
        expect(result).toBeNull(); // ожидает null
    });

    test('Returns null for empty line', () => {
        const result = parseLine('   ');
        expect(result).toBeNull();
    });
});
