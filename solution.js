// Агрегатор даних з кількох джерел (API Aggregator)

// Лічильник для відстеження прогресу завантаження
let completedRequests = 0;

/**
 * Допоміжна функція для симуляції затримки та логування прогресу
 */
function createMockRequest(name, delay, data, shouldFail = false) {
    return new Promise((resolve, reject) => {
        if (!name || delay < 0) {
            return reject(new Error("Некоректні вхідні дані запиту"));
        }

        setTimeout(() => {
            if (shouldFail) {
                reject(new Error(`Помилка під час запиту до джерела: ${name}`));
            } else {
                completedRequests++;
                console.log(`Прогрес: завершено ${completedRequests} з 4 запитів (${name})`);
                resolve(data);
            }
        }, delay);
    });
}

/**
 * 1. Отримання даних користувача (затримка 1с)
 */
function fetchUserData() {
    return createMockRequest("Дані користувача", 1000, { id: 42, name: "Абстрактний користувач" });
}

/**
 * 2. Отримання постів користувача (затримка 1.2с)
 */
function fetchUserPosts() {
    return createMockRequest("Пости користувача", 1200, [{ id: 1, title: "Перший пост" }, { id: 2, title: "Другий пост" }]);
}

/**
 * 3. Отримання коментарів (затримка 0.8с)
 */
function fetchUserComments() {
    return createMockRequest("Коментарі користувача", 800, [{ id: 10, body: "Текст коментаря" }]);
}

/**
 * 4. Отримання статистики (затримка 1.5с)
 */
function fetchUserStats() {
    return createMockRequest("Статистика", 1500, { views: 2500, likes: 450 });
}

/**
 * 5. Об'єднання через Promise.all для паралельного завантаження
 */
function runParallelAggregation(simulateError = false) {
    console.log("\n--- Запуск паралельного завантаження через Promise.all ---");
    completedRequests = 0;
    const startTime = performance.now();

    // Створюємо масив промісів
    const requests = [
        fetchUserData(),
        fetchUserPosts(),
        fetchUserComments(),
        // Сценарій тестування помилки для четвертого запиту
        simulateError ? createMockRequest("Статистика з помилкою", 1500, null, true) : fetchUserStats()
    ];

    return Promise.all(requests)
        .then(([user, posts, comments, stats]) => {
            const endTime = performance.now();
            const totalTime = ((endTime - startTime) / 1000).toFixed(2);
            
            console.log("\nВсі дані успішно агреговані паралельно!");
            console.log("Об'єднаний результат:", { user, posts, comments, stats });
            console.log(`Загальний час паралельного виконання: ${totalTime} секунд (очікувано ~1.5с)`);
            return totalTime;
        })
        .catch((error) => {
            console.log(`\nОбробка помилки в Promise.all: ${error.message}`);
            return null;
        });
}

/**
 * Послідовне завантаження через ланцюжок промісів (для порівняння часу)
 */
function runSequentialAggregation() {
    console.log("\n--- Запуск послідовного завантаження через ланцюжок промісів ---");
    completedRequests = 0;
    const startTime = performance.now();
    const result = {};

    return fetchUserData()
        .then((user) => {
            result.user = user;
            return fetchUserPosts();
        })
        .then((posts) => {
            result.posts = posts;
            return fetchUserComments();
        })
        .then((comments) => {
            result.comments = comments;
            return fetchUserStats();
        })
        .then((stats) => {
            result.stats = stats;
            const endTime = performance.now();
            const totalTime = ((endTime - startTime) / 1000).toFixed(2);
            
            console.log("\nВсі дані успішно агреговані послідовно!");
            console.log(`Загальний час послідовного виконання: ${totalTime} секунд (очікувано ~4.5с)`);
            return totalTime;
        });
}


// Автоматичний запуск демонстрації та порівняння результатів
console.log("=== Результати роботи агрегатора API ===");

// Запускаємо послідовний ланцюжок, після чого запускаємо паралельний для порівняння
runSequentialAggregation()
    .then((sequentialTime) => {
        return runParallelAggregation(false).then((parallelTime) => {
            return { sequentialTime, parallelTime };
        });
    })
    .then(({ sequentialTime, parallelTime }) => {
        console.log("\n--- Порівняльний аналіз ефективності ---");
        console.log(`Послідовне виконання: ${sequentialTime} с.`);
        console.log(`Паралельне виконання (Promise.all): ${parallelTime} с.`);
        const efficiency = (sequentialTime / parallelTime).toFixed(1);
        console.log(`Результат: паралельний підхід ефективніший приблизно в ${efficiency} рази(ів).`);

        // Демонстрація поведінки при виникненні помилки в одному з запитів
        return runParallelAggregation(true);
    });