const fs = require('fs');
const readline = require('readline');
const path = require('path');
const { error } = require('console');

// Путь к файлу с логами
const LOG_FILE = path.join(__dirname, 'logs.txt');

// Функция для разбора одной строки лога
// На входе принимает строку (string), на выходе отдает объект или null
function parseLine(line) {
    // 1. Убираем прлбелы в начале и конце строки
    // Если строка пустая после очистки — сразу возвращаем null
    const cleanLine = line.trim();
    if (!cleanLine) return null;
    // 2. Разбиваем строку на массив слов по пробелу
    const parts = cleanLine.split(' ');
    // 3. Проверка на мусор
    if (parts.lenght < 3) return null;
    // 4. Достаем Уровень ошибки
    const level = parts[1];
    // 5. Достаем ID пользователя
    const userPart = parts.find(part => part.startsWith('user='));
    // Проверка на наличие user=
    if (!userPart) return null;
    // Получаем число с user=...
    const userId = userPart.split('=')[1];
    // Возвращаем готовый объект
    return { level, userId };
}

// -- Основная логика --
async function processLogs() {
    // 1. Сохдаем поток чтения
    const fileStream = fs.createReadStream(LOG_FILE);
    // 2. Настраиваем readline (он берет по одной строке из крана)
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity // Чтобы правильно читать переносы строк в Windows/Mac
    });
    // 3. Заводим переменные для статистики
    let totalLines = 0;
    let errorCount = 0;
    const userErrors = {}; // Тут храним: { '42': 5, '17': 1 }

    console.log('--- Начало обработки файла ---');

    // 4. Событие 'line': срабатывает на каждую строку файла
    for await (const line of rl) {
        totalLines++; // Считаем каждую строку, даже пустую

        const parsed = parseLine(line);

        // Если строка валидная (не мусор)
        if (parsed) {
            // Если это ошибка - считаем ее
            if (parsed.level === 'ERROR') {
                errorCount++;

                // Записываем, что у этого юзера шибка
                if (!userErrors[parsed.userId]) {
                    userErrors[parsed.userId] = 0;
                }
                userErrors[parsed.userId]++;
            }
        }
    }

    // Вывод значенией
    console.log('--- Обработка завершена ---');
    console.log('Всего строк:', totalLines);
    console.log('Количество ошибок (ERROR):', errorCount);


    // сортировка userError
    // 1. Конвертируем объект в массив массивов
    const entries = Object.entries(userErrors);

    // 2. Сортировка массива по убыванию
    const sorted = entries.sort((a, b) => b[1] - a[1]);

    // 3. Берем только топ-3
    const top3 = sorted.slice(0, 3);

    // 4. Вывод
    console.log('Топ-3 пользователей с ошибками:');
    top3.forEach((item, index) => {
        const userId = item[0];
        const count = item[1];
        console.log(`${index + 1}. User ${userId} - ${count} ошибок`);
    });
}

// Экспорт для тестов
module.exports = { parseLine };

// Запуск (только если файл запущен напрямую)
if (require.main === module) {
    processLogs();
}