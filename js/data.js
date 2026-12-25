/* NordFlow Tasks — демонстрационные данные */
(function (global) {
  'use strict';
  const NF = (global.NF = global.NF || {});
  const U = NF.utils;

  function seed() {
    const d = U.dateOffset;
    const dt = U.dateTimeOffset;

    const users = [
      { id: 'u1', firstName: 'Анна', lastName: 'Волкова', position: 'Операционный директор', email: 'anna.volkova@nordflow.io', password: 'nordflow', role: 'admin', avatar: null, createdAt: dt(2000) },
      { id: 'u2', firstName: 'Максим', lastName: 'Орлов', position: 'Руководитель проекта', email: 'maxim.orlov@nordflow.io', password: 'nordflow', role: 'pm', avatar: null, createdAt: dt(1900) },
      { id: 'u3', firstName: 'Елена', lastName: 'Соколова', position: 'Дизайнер', email: 'elena.sokolova@nordflow.io', password: 'nordflow', role: 'employee', avatar: null, createdAt: dt(1800) },
      { id: 'u4', firstName: 'Илья', lastName: 'Морозов', position: 'Frontend-разработчик', email: 'ilya.morozov@nordflow.io', password: 'nordflow', role: 'employee', avatar: null, createdAt: dt(1700) },
      { id: 'u5', firstName: 'Виктор', lastName: 'Лебедев', position: 'Backend-разработчик', email: 'viktor.lebedev@nordflow.io', password: 'nordflow', role: 'employee', avatar: null, createdAt: dt(1600) },
      { id: 'u6', firstName: 'Ольга', lastName: 'Крылова', position: 'Маркетолог', email: 'olga.krylova@nordflow.io', password: 'nordflow', role: 'employee', avatar: null, createdAt: dt(1500) },
      { id: 'u7', firstName: 'Дмитрий', lastName: 'Фролов', position: 'Тестировщик', email: 'dmitry.frolov@nordflow.io', password: 'nordflow', role: 'employee', avatar: null, createdAt: dt(1400) },
      { id: 'u8', firstName: 'Мария', lastName: 'Белова', position: 'Аналитик', email: 'maria.belova@nordflow.io', password: 'nordflow', role: 'employee', avatar: null, createdAt: dt(1300) }
    ];

    const projects = [
      {
        id: 'p1', name: 'Разработка сайта для клиента «GreenStone»',
        description: 'Корпоративный сайт для девелоперской компании: каталог объектов, интерактивные планировки, форма заявки и личный кабинет клиента. Запуск релиза к концу квартала.',
        managerId: 'u2', memberIds: ['u1', 'u2', 'u3', 'u4', 'u5', 'u7', 'u8'],
        startDate: d(-32), endDate: d(24), status: 'active', allowMemberTasks: true,
        createdAt: dt(760), updatedAt: dt(3)
      },
      {
        id: 'p2', name: 'Запуск рекламной кампании NordFlow',
        description: 'Комплексный запуск собственного бренда: обновление посадочных страниц, контент-план, контекстная реклама и аналитика конверсий.',
        managerId: 'u1', memberIds: ['u1', 'u2', 'u3', 'u6', 'u8', 'u4'],
        startDate: d(-18), endDate: d(14), status: 'active', allowMemberTasks: true,
        createdAt: dt(430), updatedAt: dt(6)
      },
      {
        id: 'p3', name: 'Внутренняя автоматизация отдела продаж',
        description: 'Внедрение единой воронки сделок, автосбор отчётов и интеграция CRM с телефонией. Снижает ручную отчётность менеджеров.',
        managerId: 'u2', memberIds: ['u1', 'u2', 'u4', 'u5', 'u7', 'u8'],
        startDate: d(-8), endDate: d(52), status: 'planning', allowMemberTasks: false,
        createdAt: dt(190), updatedAt: dt(28)
      }
    ];

    // [id, title, projectId, status, executorId, assignerId, priority, dueOffset, tags, desc, attachments]
    const rawTasks = [
      ['NDF-101', 'Согласовать структуру главной страницы', 'p1', 'done', 'u3', 'u2', 'high', -12, ['дизайн', 'согласование'], 'Подготовить каркас главной страницы с учётом правок клиента и согласовать с арт-директором.', []],
      ['NDF-102', 'Собрать требования к каталогу объектов', 'p1', 'done', 'u8', 'u2', 'medium', -10, ['аналитика'], 'Описать фильтры, cardinality полей и сценарии поиска по объектам.', []],
      ['NDF-103', 'Разработать дизайн-систему и UI-кит', 'p1', 'in_progress', 'u3', 'u2', 'high', 2, ['дизайн', 'UI'], 'Создать компоненты кнопок, форм, карточек и типографику по брендбуку GreenStone.', [{ id: 'a1', type: 'link', name: 'Figma · GreenStone UI Kit', url: 'https://figma.com/file/greenstone-ui-kit' }]],
      ['NDF-104', 'Верстка адаптивной главной страницы', 'p1', 'review', 'u4', 'u2', 'high', 1, ['frontend'], 'Свёрстать первый экран, блок преимуществ и футер. Проверить отображение на мобильных.', []],
      ['NDF-105', 'API выдачи объектов и фильтров', 'p1', 'in_progress', 'u5', 'u2', 'critical', -2, ['backend', 'API'], 'Реализовать эндпоинты каталога с пагинацией, фильтрацией по району и цене.', []],
      ['NDF-106', 'Интеграция формы заявки с CRM', 'p1', 'backlog', 'u5', 'u2', 'medium', 12, ['backend', 'интеграция'], 'Передавать заявки в amoCRM с уведомлением менеджера и дублированием в лог.', []],
      ['NDF-107', 'Провести UX-аудит мобильной версии', 'p1', 'planned', 'u3', 'u2', 'medium', 5, ['UX', 'мобильная'], 'Проверить сценарии выбора объекта и отправки заявки на экранах 360–430 px.', []],
      ['NDF-108', 'Интерактивные планировки квартир', 'p1', 'backlog', 'u4', 'u2', 'low', 18, ['frontend'], 'SVG-схемы планировок с подсветкой комнат и выбором этажа.', []],
      ['NDF-109', 'Написать тест-кейсы для каталога', 'p1', 'planned', 'u7', 'u2', 'medium', 4, ['QA'], 'Покрыть фильтры, сортировку, пагинацию и обработку пустого результата.', []],
      ['NDF-110', 'Проверить загрузку изображений на слабом интернете', 'p1', 'in_progress', 'u7', 'u2', 'high', -4, ['QA', 'производительность'], 'Зафиксировать дефекты lazy-loading и повторно прогнать регресс после правок.', []],
      ['NDF-111', 'Согласовать тексты для раздела «О компании»', 'p1', 'review', 'u8', 'u1', 'low', 6, ['контент'], 'Вычитать тексты клиента, убрать канцелярит и привести к тону бренда.', []],
      ['NDF-112', 'Подготовить акт приёмки этапа дизайна', 'p1', 'done', 'u2', 'u1', 'medium', -6, ['документы'], 'Согласовать объём работ и подписи с заказчиком.', []],

      ['NDF-113', 'Обновить посадочную страницу кампании', 'p2', 'in_progress', 'u4', 'u1', 'critical', 0, ['frontend', 'маркетинг'], 'Добавить новый оффер, блок кейсов и быструю форму обращения.', []],
      ['NDF-114', 'Подготовить контент-план на месяц', 'p2', 'done', 'u6', 'u1', 'medium', -8, ['контент'], '12 публикаций в блог и соцсети с распределением по неделям.', [{ id: 'a2', type: 'link', name: 'Таблица контент-плана', url: 'https://docs.google.com/spreadsheets/d/nordflow-content' }]],
      ['NDF-115', 'Настроить цели и события аналитики', 'p2', 'planned', 'u8', 'u1', 'high', 3, ['аналитика'], 'Повести цели на отправку формы, клик по CTA и переход в кейсы.', []],
      ['NDF-116', 'Запустить контекстную рекламу: первый спринт', 'p2', 'backlog', 'u6', 'u1', 'high', 8, ['реклама'], 'Собрать семантику, объявления и бюджет на тестовый период.', []],
      ['NDF-117', 'Сделать промо-баннеры для сайта', 'p2', 'review', 'u3', 'u1', 'medium', 1, ['дизайн'], 'Три формата под главную страницу и личный кабинет.', []],
      ['NDF-118', 'Проверить метки UTM в рассылке', 'p2', 'in_progress', 'u6', 'u1', 'low', 2, ['маркетинг'], 'Сверить все ссылки в письме перед отправкой базе.', []],
      ['NDF-119', 'Подготовить презентацию для партнёров', 'p2', 'planned', 'u1', 'u1', 'medium', 7, ['презентация'], 'Обновить цифры, кейсы и контактные данные в бренд-презентации.', []],
      ['NDF-120', 'Оптимизировать скорость загрузки лендинга', 'p2', 'backlog', 'u4', 'u1', 'high', 5, ['frontend', 'производительность'], 'Сжать изображения, включить кэширование и проверить LCP.', []],

      ['NDF-121', 'Описать бизнес-процессы отдела продаж', 'p3', 'in_progress', 'u8', 'u2', 'critical', -1, ['аналитика', 'BPMN'], 'Зафиксировать текущие этапы воронки, точки входа и截止时间翼翼 отчётности.', []],
      ['NDF-122', 'Спроектировать схему интеграции CRM и телефонии', 'p3', 'planned', 'u5', 'u2', 'high', 9, ['backend', 'архитектура'], 'Описать обмен данными, обработку дублей и retries при недоступности API.', []],
      ['NDF-123', 'Собрать требования к дашборду менеджера', 'p3', 'backlog', 'u8', 'u2', 'medium', 15, ['аналитика', 'BI'], 'Список метрик, срезы и частота обновления данных.', []],
      ['NDF-124', 'Подготовить прототип карточки сделки', 'p3', 'in_progress', 'u3', 'u2', 'medium', 4, ['дизайн', 'UX'], 'Учесть поля этапа, ответственного, суммы и историю звонков.', []],
      ['NDF-125', 'Провести интервью с двумя менеджерами по продажам', 'p3', 'done', 'u2', 'u2', 'medium', -5, ['исследование'], 'Уточнить ручные операции и болевые точки текущей воронки.', []],
      ['NDF-126', 'Настроить тестовый контур интеграции 1С', 'p3', 'backlog', 'u5', 'u2', 'low', 22, ['интеграция'], 'Поднять стенд и проверить выгрузку(count) цен и остатков.', []],
      ['NDF-127', 'Согласовать план внедрения с отделом продаж', 'p3', 'planned', 'u2', 'u1', 'high', 11, ['планирование'], 'Расписать этапы, ответственных и даты обучения команды.', []],
      ['NDF-128', 'Проверить доступы к тестовой CRM', 'p3', 'review', 'u7', 'u2', 'low', 3, ['QA'], 'Убедиться, что все участники имеют нужные роли и не видят чужие сделки.', []],
      ['NDF-129', 'Разработать шаблон отчёта по воронке', 'p3', 'backlog', 'u8', 'u2', 'medium', 19, ['отчётность'], 'Еженедельный срез конверсий по этапам и_source каналам.', []],
      ['NDF-130', 'Исправить верстку мобильного меню', 'p1', 'review', 'u4', 'u2', 'critical', -3, ['frontend', 'баг'], 'Меню выходит за границы экрана на 320 px, нужна фиксация ширины.', []],
      ['NDF-131', 'Подготовить демо-стенд для клиента', 'p1', 'planned', 'u7', 'u2', 'high', 2, ['QA', 'демо'], 'Собрать стабильную сборку и наполнить её тестовыми объектами.', []],
      ['NDF-132', 'Актуализировать регламент код-ревью', 'p3', 'done', 'u1', 'u1', 'low', -2, ['процессы'], 'Добавить чек-лист по доступности и производительности.', []],
      ['NDF-133', 'Утвердить бюджет рекламной кампании', 'p2', 'in_progress', 'u1', 'u1', 'high', -1, ['бюджет', 'маркетинг'], 'Согласовать finale смету по каналам и зафиксировать лимит на тестовый спринт.', []],
      ['NDF-134', 'Провести ретроспективу спринта GreenStone', 'p1', 'planned', 'u2', 'u1', 'medium', 3, ['процессы'], 'Собрать команду, разобрать узкие места и зафиксировать договорённости на следующий спринт.', []],
      ['NDF-135', 'Согласовать договор с подрядчиком по интеграции', 'p3', 'in_progress', 'u2', 'u1', 'high', 1, ['документы', 'интеграция'], 'Проверить условия SLA и сроки поставки по интеграции с телефонией.', []],
      ['NDF-136', 'Проверить отчёт конверсий за неделю', 'p2', 'review', 'u1', 'u8', 'medium', 0, ['аналитика'], 'Сверить данные по заявкам с CRM и подготовить краткие выводы для команды.', []]
    ];
    rawTasks[32][9] = 'Согласовать финальную смету по каналам и зафиксировать лимит на тестовый спринт.';

    // Очищаем опечатки в описаниях (оставляем текст чистым)
    rawTasks[20][9] = 'Зафиксировать текущие этапы воронки, точки входа и сроки отчётности.';
    rawTasks[25][9] = 'Поднять стенд и проверить выгрузку цен и остатков.';
    rawTasks[28][9] = 'Еженедельный срез конверсий по этапам и каналам.';

    const tasks = rawTasks.map(function (r, idx) {
      return {
        id: r[0], title: r[1], projectId: r[2], status: r[3], executorId: r[4],
        assignerId: r[5], priority: r[6], dueDate: d(r[7]), tags: r[8],
        description: r[9], attachments: r[10],
        createdAt: dt(120 - idx * 3 + 60), updatedAt: dt(Math.max(1, (idx * 2) % 30))
      };
    });

    const comments = [
      { id: 'c1', taskId: 'NDF-103', authorId: 'u3', text: 'Загрузила первый вариант цветовых токенов и карточек объектов. Проверьте, пожалуйста, контраст подписей на мобильном.', createdAt: dt(20) },
      { id: 'c2', taskId: 'NDF-103', authorId: 'u2', text: 'Выглядит чисто. Давайте чуть усилим акцент на кнопке заявки и вышлем клиенту на согласование.', createdAt: dt(16) },
      { id: 'c3', taskId: 'NDF-104', authorId: 'u4', text: 'Первый экран готов, осталось поправить отступы в мобильной шапке.', createdAt: dt(8) },
      { id: 'c4', taskId: 'NDF-105', authorId: 'u5', text: 'Фильтр по району уже работает, пагинация падает на последней странице — исправляю сегодня.', createdAt: dt(4) },
      { id: 'c5', taskId: 'NDF-110', authorId: 'u7', text: 'На 3G картинки грузятся по 4–6 секунд. Нужен lazy-load и замена на WebP.', createdAt: dt(30) },
      { id: 'c6', taskId: 'NDF-113', authorId: 'u1', text: 'Обновил оффер: запускаем до конца месяца, акцент на скорость запуска MVP.', createdAt: dt(12) },
      { id: 'c7', taskId: 'NDF-113', authorId: 'u4', text: 'Принял, переделываю первый блок и форму.', createdAt: dt(9) },
      { id: 'c8', taskId: 'NDF-117', authorId: 'u3', text: 'Сделала три размера, исходники в Figma. Ссылку добавила во вложения.', createdAt: dt(6) },
      { id: 'c9', taskId: 'NDF-121', authorId: 'u8', text: 'По итогам интервью выявили dua ручных отчёта — вынесу их в отдельные требования.', createdAt: dt(14) },
      { id: 'c10', taskId: 'NDF-121', authorId: 'u2', text: 'Отлично, давайте сначала автоматизируем еженедельный отчёт, он отнимает больше всего времени.', createdAt: dt(11) },
      { id: 'c11', taskId: 'NDF-130', authorId: 'u7', text: 'Воспроизводится на 320 px: кнопка меню уезжает за правый край.', createdAt: dt(26) },
      { id: 'c12', taskId: 'NDF-130', authorId: 'u4', text: 'Исправил переполнение, отправил на повторную проверку.', createdAt: dt(5) },
      { id: 'c13', taskId: 'NDF-125', authorId: 'u2', text: 'Протокол интервью приложил к описанию задачи, дальше берём требования в работу.', createdAt: dt(100) }
    ];
    comments[8].text = 'По итогам интервью выявили два ручных отчёта — вынесу их в отдельные требования.';

    const histories = [
      { id: 'h1', taskId: 'NDF-104', actorId: 'u4', field: 'status', oldValue: 'in_progress', newValue: 'review', createdAt: dt(8) },
      { id: 'h2', taskId: 'NDF-105', actorId: 'u2', field: 'dueDate', oldValue: d(2), newValue: d(-2), createdAt: dt(45) },
      { id: 'h3', taskId: 'NDF-105', actorId: 'u2', field: 'priority', oldValue: 'high', newValue: 'critical', createdAt: dt(45) },
      { id: 'h4', taskId: 'NDF-103', actorId: 'u2', field: 'status', oldValue: 'planned', newValue: 'in_progress', createdAt: dt(72) },
      { id: 'h5', taskId: 'NDF-113', actorId: 'u1', field: 'dueDate', oldValue: d(4), newValue: d(0), createdAt: dt(12) },
      { id: 'h6', taskId: 'NDF-130', actorId: 'u2', field: 'priority', oldValue: 'high', newValue: 'critical', createdAt: dt(28) },
      { id: 'h7', taskId: 'NDF-130', actorId: 'u4', field: 'status', oldValue: 'in_progress', newValue: 'review', createdAt: dt(5) },
      { id: 'h8', taskId: 'NDF-121', actorId: 'u2', field: 'status', oldValue: 'planned', newValue: 'in_progress', createdAt: dt(48) },
      { id: 'h9', taskId: 'NDF-117', actorId: 'u1', field: 'status', oldValue: 'in_progress', newValue: 'review', createdAt: dt(6) }
    ];

    const notifications = [
      { id: 'n1', userId: 'u4', type: 'assigned', title: 'Новая задача: NDF-113', text: 'Анна Волкова назначила вам задачу «Обновить посадочную страницу кампании»', taskId: 'NDF-113', projectId: 'p2', createdAt: dt(12), read: false },
      { id: 'n2', userId: 'u4', type: 'comment', title: 'Новый комментарий в NDF-113', text: 'Анна Волкова: «Обновил оффер: запускаем до конца месяца…»', taskId: 'NDF-113', projectId: 'p2', createdAt: dt(12), read: false },
      { id: 'n3', userId: 'u4', type: 'status', title: 'Статус изменён: NDF-130', text: 'Задача переведена в «На проверке»', taskId: 'NDF-130', projectId: 'p1', createdAt: dt(5), read: false },
      { id: 'n4', userId: 'u3', type: 'comment', title: 'Новый комментарий в NDF-103', text: 'Максим Орлов: «Выглядит чисто. Давайте чуть усилим акцент…»', taskId: 'NDF-103', projectId: 'p1', createdAt: dt(16), read: false },
      { id: 'n5', userId: 'u2', type: 'comment', title: 'Новый комментарий в NDF-130', text: 'Дмитрий Фролов: «Воспроизводится на 320 px…»', taskId: 'NDF-130', projectId: 'p1', createdAt: dt(26), read: false },
      { id: 'n6', userId: 'u2', type: 'status', title: 'NDF-104 отправлена на проверку', text: 'Илья Морозов перевёл задачу в «На проверке»', taskId: 'NDF-104', projectId: 'p1', createdAt: dt(8), read: false },
      { id: 'n7', userId: 'u1', type: 'status', title: 'NDF-117 отправлена на проверку', text: 'Елена Соколова перевела задачу в «На проверке»', taskId: 'NDF-117', projectId: 'p2', createdAt: dt(6), read: false },
      { id: 'n8', userId: 'u1', type: 'assigned', title: 'Новая задача: NDF-113', text: 'Вы создали и назначили задачу Илье Морозову', taskId: 'NDF-113', projectId: 'p2', createdAt: dt(12), read: true },
      { id: 'n9', userId: 'u7', type: 'assigned', title: 'Новая задача: NDF-131', text: 'Максим Орлов назначил вам задачу «Подготовить демо-стенд для клиента»', taskId: 'NDF-131', projectId: 'p1', createdAt: dt(50), read: true }
    ];

    return {
      version: 1,
      users: users,
      projects: projects,
      tasks: tasks,
      comments: comments,
      histories: histories,
      notifications: notifications,
      session: null,
      theme: 'light',
      deadlineCheckDate: null
    };
  }

  NF.seed = seed;
})(window);
