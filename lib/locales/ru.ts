// Русский словарь интерфейса — эталон ключей. Казахский (kk.ts) обязан иметь те же ключи.
// Переводим только «обёртку» интерфейса; контент задач/материалов вводят пользователи.
export const ru = {
  "meta.description":
    "Платформа подготовки школьников Казахстана к олимпиадам по географии",

  // Общее
  "common.email": "Email",
  "common.emailPlaceholder": "you@example.com",
  "common.password": "Пароль",
  "common.min6": "Минимум 6 символов",
  "common.login": "Войти",
  "common.register": "Зарегистрироваться",
  "common.logout": "Выйти",
  "common.teacher": "Учитель",
  "common.student": "Ученик",
  "common.achievements": "Достижения",
  "common.backToLogin": "Вернуться ко входу",

  // Переключатель языка
  "lang.aria": "Язык интерфейса",

  // Главная
  "landing.heroLine1": "От школьной олимпиады —",
  "landing.heroLine2": "до международной",
  "landing.subtitle":
    "Подготовка школьников Казахстана к олимпиадам по географии: группы с учителем, задачи с автопроверкой, интерактивные карты и тренировки на время.",
  "landing.ctaStart": "Начать заниматься",
  "landing.feature1Title": "Картозадачи",
  "landing.feature1Desc":
    "«Отметьте озеро Балхаш» — ответ кликом по карте, проверка мгновенная.",
  "landing.feature2Title": "Тренировки на время",
  "landing.feature2Desc":
    "Режим контеста: таймер, одна попытка и разбор ошибок после финиша.",
  "landing.feature3Title": "Прогресс виден",
  "landing.feature3Desc":
    "Учитель видит, кто что решил; ученик копит стрики и значки.",

  // Вход
  "login.title": "Вход",
  "login.identifier": "Email или логин",
  "login.identifierPlaceholder": "Ваш email или логин",
  "login.subtitle": "С возвращением в Olympic Meridian",
  "login.forgot": "Забыли пароль?",
  "login.noAccount": "Нет аккаунта?",

  // Регистрация
  "register.title": "Регистрация",
  "register.subtitle": "Аккаунт учителя или ученика",
  "register.name": "Имя",
  "register.namePlaceholder": "Как к вам обращаться",
  "register.role": "Роль",
  "register.roleHint":
    "Учитель создаёт группы и задачи; ученик вступает в группу по коду приглашения.",
  "register.inviteCode": "Код учителя",
  "register.invitePlaceholder": "Только при регистрации учителем",
  "register.inviteHint":
    "Ученики оставляют поле пустым. Код учителя выдаёт администратор платформы.",
  "register.submit": "Создать аккаунт",
  "register.haveAccount": "Уже есть аккаунт?",

  // Восстановление пароля
  "forgot.title": "Забыли пароль?",
  "forgot.subtitle": "Пришлём ссылку для сброса на email",
  "forgot.submit": "Отправить ссылку",
  "forgot.remembered": "Вспомнили пароль?",

  // Новый пароль
  "reset.title": "Новый пароль",
  "reset.subtitle": "Задайте новый пароль для входа",
  "reset.newPassword": "Новый пароль",
  "reset.submit": "Сохранить пароль",
  "reset.invalidBefore": "Ссылка недействительна. Запросите новую на странице",
  "reset.invalidLink": "восстановления пароля",

  // Пароль (поле с показом)
  "password.show": "Показать",
  "password.hide": "Скрыть",
  "password.showAria": "Показать пароль",
  "password.hideAria": "Скрыть пароль",

  // Шапка
  "header.toDashboard": "В кабинет",

  // Кабинет
  "dashboard.title": "Личный кабинет",
  "dashboard.createGroup": "Создать группу",
  "dashboard.groupName": "Название",
  "dashboard.groupNamePlaceholder": "Например: Сборная 9-х классов",
  "dashboard.groupDesc": "Описание",
  "dashboard.groupDescPlaceholder": "Чем занимается группа",
  "dashboard.joinGroup": "Вступить в группу",
  "dashboard.joinCodePlaceholder": "Код приглашения, например GEO-ABC12345",
  "dashboard.join": "Вступить",
  "dashboard.newBadges": "Новых",
  "dashboard.badges": "Значков",
  "dashboard.streak": "стрик",
  "dashboard.days": "дн.",
  "dashboard.groups": "Группы",
  "dashboard.newResult": "Новый результат",
  "dashboard.code": "Код",
  "dashboard.emptyTitle": "Групп пока нет",
  "dashboard.emptyTeacher":
    "Создайте первую группу и отправьте ученикам код приглашения.",
  "dashboard.emptyStudent":
    "Попросите у учителя код приглашения и вступите в группу.",

  // 404
  "notFound.code": "Ошибка 404",
  "notFound.title": "Вы сошли с маршрута",
  "notFound.desc": "Страница не существует или у вас нет к ней доступа.",
  "notFound.back": "Вернуться в кабинет",

  // Общее (действия/поля, переиспользуются)
  "action.add": "Добавить",
  "action.create": "Создать",
  "action.save": "Сохранить",
  "action.edit": "Редактировать",
  "action.delete": "Удалить",
  "action.open": "Открыть",
  "action.download": "Скачать",
  "action.find": "Найти",
  "action.reset": "Сбросить",
  "action.apply": "Применить",
  "field.title": "Название",
  "field.description": "Описание",

  // Типы задач
  "task.manualReview": "Ключа нет — ответ проверяет учитель",
  "task.openIllustration": "Открыть изображение целиком",
  "taskType.TEXT": "Ответ текстом",
  "taskType.SINGLE_CHOICE": "Один верный вариант",
  "taskType.MULTIPLE_CHOICE": "Несколько верных вариантов",
  "taskType.IMAGE_UPLOAD": "Загрузить изображение",
  "taskType.FILE_UPLOAD": "Прикрепить файл",
  "taskType.MAP_POINT": "Отметить на карте",
  // Типы материалов
  "materialType.TEXT": "Только текст (без файла и ссылки)",
  "materialType.TEXT_badge": "Текст",
  "materialType.PDF": "PDF",
  "materialType.DOCX": "DOCX",
  "materialType.PPTX": "PPTX",
  "materialType.IMAGE": "Изображение",
  "materialType.LINK": "Ссылка на внешний ресурс",
  "materialType.LINK_badge": "Ссылка",
  "materialType.ZIP": "ZIP архив",
  // Статусы решений
  "status.PENDING": "На проверке",
  "status.REVIEWED": "Проверено",

  // Страница группы: шапка и вкладки
  "group.back": "Назад к группам",
  "group.inviteCode": "Код приглашения",
  "group.deleteGroup": "Удалить группу",
  "group.navAria": "Разделы группы",
  "group.tabMaterials": "Материалы",
  "group.tabTasks": "Задачи",
  "group.tabSets": "Занятия",
  "group.tabSubmissions": "На проверку",
  "group.tabMembers": "Ученики",
  "group.newResultDot": "Есть новый результат",

  // Прогресс ученика
  "progress.title": "Мой прогресс",
  "progress.materials": "Материалы",
  "progress.tasksSolved": "Задачи решено",
  "progress.avgScore": "Средний балл",

  // Поиск/фильтры
  "search.noResults": "Ничего не найдено",
  "search.materialsPlaceholder": "Поиск по материалам",
  "search.tasksPlaceholder": "Поиск по задачам",
  "search.noMaterialsDesc":
    "По вашему запросу материалов нет. Попробуйте изменить запрос.",
  "search.noTasksFiltered": "Попробуйте изменить поисковый запрос или фильтры.",
  "search.noTasks": "Задачи не найдены.",
  "filter.aria": "Фильтр задач по статусу",
  "sort.label": "Сортировка",
  "sort.pendingFirst": "Сначала непроверенные",
  "sort.byTask": "По задаче",
  "sort.byStudent": "По ученику",
  "sort.newest": "Сначала новые",
  "filter.all": "Все",
  "filter.notSubmitted": "Не отправлено",
  "filter.pending": "Проверяется",
  "filter.solved": "Решено",

  // Материалы
  "material.add": "+ Добавить материал",
  "material.url": "Ссылка на внешний ресурс (необязательно)",
  "material.urlPlaceholder": "Только для типа «Ссылка»",
  "material.file": "Файл (необязательно)",
  "material.fileHintPrefix": "Только для файловых типов, до",
  "material.newFile": "Новый файл (необязательно)",
  "material.typeLabel": "Тип материала",
  "material.studied": "Изучено",
  "material.uploadedAt": "Дата загрузки",
  "material.fileName": "Файл",
  "material.markStudied": "Отметить изученным",
  "material.emptyTitle": "Материалов пока нет",
  "material.emptyTeacher":
    "Добавьте первый материал: файл или ссылку на внешний ресурс.",
  "material.emptyStudent": "Учитель ещё не добавил материалы в эту группу.",
  "material.deleteConfirm": "Удалить материал? Это необратимо.",

  // Задачи
  "task.library": "Библиотека задач",
  "task.libraryDesc":
    "Задачи из ваших других групп. «Добавить» создаёт независимую копию в этой группе.",
  "task.libraryEmpty": "В других ваших группах задач пока нет.",
  "task.create": "+ Создать задачу",
  "task.condition": "Условие или вопрос",
  "task.options": "Варианты ответов",
  "task.optionsPlaceholder": "Каждый вариант с новой строки",
  "task.correctAnswer": "Правильный ответ",
  "task.correctAnswerPlaceholder":
    "Для вариантов — точный текст; несколько ответов через «;»",
  "task.maxScore": "Максимальный балл",
  "task.mapImage": "Карта для задачи",
  "task.image": "Изображение к условию",
  "task.imageHintPrefix": "JPG, PNG или WebP, до",
  "task.emptyTitle": "Задач пока нет",
  "task.emptyTeacher":
    "Создайте первую задачу — ученики увидят её на этой вкладке.",
  "task.emptyStudent": "Учитель ещё не добавил задачи в эту группу.",
  "task.groupDeleteConfirm":
    "Удалить группу вместе со всеми задачами, материалами и решениями учеников? Это необратимо.",

  // Подборки
  "set.create": "+ Создать подборку",
  "set.titlePlaceholder": "Например: Климат — 20 задач",
  "set.descPlaceholder": "Какая тема и зачем решать",
  "set.trainingMinutes": "Время на олимпиаду, минут",
  "set.mode": "Как будут заниматься ученики",
  "set.modeCollection": "Практика",
  "set.modeOlympiad": "Олимпиада на время",
  "set.modeCollectionHint":
    "Ученики решают в своём темпе и могут исправлять ответы.",
  "set.modeOlympiadHint":
    "Одна попытка с таймером. Задачи откроются после старта, ответы сохраняются автоматически.",
  "set.createButton": "Создать подборку",
  "set.trainingBadge": "Олимпиада",
  "set.minShort": "мин",
  "set.tasksBadge": "Задач",
  "set.emptyTitle": "Подборок пока нет",
  "set.emptyTeacher":
    "Соберите тематический набор задач — ученики будут решать его по порядку.",
  "set.emptyStudent": "Учитель ещё не собрал подборки задач.",

  // Решения (учитель)
  "sub.emptyTitle": "Решений пока нет",
  "sub.emptyDesc": "Здесь появятся ответы учеников на задачи группы.",
  "sub.aria": "Режим проверки",
  "sub.all": "Все",
  "sub.pending": "На проверке",
  "sub.scoreOfPrefix": "Балл из",
  "sub.feedback": "Комментарий",
  "sub.saveReview": "Сохранить проверку",
  "sub.autoCheck": "Автопроверка",
  "sub.downloadFile": "Скачать файл",
  "sub.editManual": "Изменить оценку вручную",
  "queue.allDone": "Всё проверено",
  "queue.allDoneDesc": "Непроверенных решений не осталось — отличная работа!",
  "queue.end": "Конец очереди",
  "queue.endDescPrefix": "Остались только пропущенные решения",
  "queue.endDescSuffix": "Начните сначала, чтобы вернуться к ним.",
  "queue.restart": "Начать сначала",
  "queue.remaining": "Осталось в очереди",
  "queue.saveNext": "Сохранить и дальше",
  "queue.skip": "Пропустить",

  // Участники
  "member.emptyTitle": "Участников пока нет",
  "member.emptyTeacher": "Отправьте ученикам код приглашения группы.",
  "member.export": "Экспорт результатов в CSV",
  "member.student": "Ученик",
  "member.reviewed": "Проверено задач",
  "member.totalScore": "Сумма баллов",
  "member.actions": "Действия",
  "member.remove": "Удалить из группы",
  "member.removeConfirm": "Удалить ученика из группы вместе с его решениями?",

  // Статусы задачи у ученика (бейдж)
  "taskStatus.solved": "Решено",
  "taskStatus.pending": "Проверяется",
  "taskStatus.partial": "Частично решено",
  "taskStatus.wrong": "Неверно",
  "taskStatus.notSubmitted": "Не отправлено",

  // Копирование
  "copy.toGroup": "Копировать в группу",
  "copy.thisGroup": "эта группа",
  "copy.button": "Копировать",

  // Форма задачи (селекты)
  "taskForm.typeLabel": "Тип задачи",

  // Карточка задачи
  "taskCard.newResult": "Новый результат",
  "taskCard.onlyTraining": "Только в тренировке",
  "taskCard.maxScore": "Макс. балл",
  "taskCard.correctZone": "Правильная зона (видна только вам):",
  "taskCard.correctAnswer": "Правильный ответ",
  "taskCard.editTask": "Редактировать задачу",
  "taskCard.newImage": "Новое изображение к условию",
  "taskCard.deleteTask": "Удалить задачу",
  "taskCard.deleteTaskConfirm":
    "Удалить задачу вместе с решениями учеников? Это необратимо.",
  "stats.submitted": "Сдали",
  "stats.avgScore": "Средний балл",
  "stats.of": "из",

  // Разбор решения
  "explanation.summary": "Разбор решения",
  "explanation.added": "добавлен",
  "explanation.hint":
    "Ученик увидит разбор после того, как его решение будет проверено.",
  "explanation.text": "Текст разбора",
  "explanation.textPlaceholder":
    "Ход решения, типичные ошибки, на что обратить внимание",
  "explanation.replaceFile": "Заменить файл разбора",
  "explanation.file": "Файл разбора (необязательно)",
  "explanation.fileHintPrefix": "PDF, JPG, PNG или WebP, до",
  "explanation.currentFile": "Текущий файл",
  "explanation.openShort": "открыть",
  "explanation.save": "Сохранить разбор",
  "explanation.delete": "Удалить разбор",
  "explanation.deleteConfirm": "Удалить разбор задачи?",

  // Блок решения ученика
  "student.yourAnswer": "Ваш ответ",
  "student.mapHintYour": "Красная метка — ваш ответ",
  "student.mapHintCorrect": ", зелёная зона — правильная область",
  "student.score": "Балл",
  "student.none": "нет",
  "student.comment": "Комментарий",
  "student.notChecked": "Учитель ещё не проверил решение.",
  "student.explanationTitle": "Разбор задачи",
  "student.openExplanation": "Открыть файл разбора",
  "student.oneShot":
    "В подборке задача решается один раз — ответ уже отправлен и не меняется.",
  "student.resubmit": "Изменить ответ и отправить заново",
  "student.cantResubmit": "Срок сдачи истёк — изменить ответ уже нельзя.",

  // Форма отправки решения
  "answerForm.answer": "Ответ",
  "answerForm.image": "Изображение",
  "answerForm.file": "Файл",
  "answerForm.fileComment": "Комментарий к файлу",
  "answerForm.hint":
    "Ответ засчитывается только после нажатия «Отправить». Каждую задачу нужно отправить отдельно.",
  "answerForm.submit": "Отправить",
  "answerForm.fileHintImg": "JPG, PNG или WebP, до",
  "answerForm.fileHintAny": "До",

  // Достижения
  "ach.toDashboard": "В личный кабинет",
  "ach.earnedPrefix": "Получено значков:",
  "ach.solvedTasks": "Задач решено:",
  "ach.solvedMaps": "Картозадач:",
  "ach.streak": "Стрик:",
  "ach.days": "дн.",
  "ach.congrats": "Поздравляем!",
  "ach.newBadgesPre": "Новых значков:",
  "ach.newBadgesPost": "Они отмечены ниже.",
  "ach.teacherEmptyTitle": "Значки — для учеников",
  "ach.teacherEmptyDesc":
    "Достижения начисляются за решённые задачи, картозадачи и стрики.",
  "ach.new": "Новый",
  "ach.received": "Получен",
  "ach.receivedAtPre": "Получен:",
  // Семьи значков
  "badgeFamily.tasks": "Решённые задачи",
  "badgeFamily.maps": "Картозадачи",
  "badgeFamily.streak": "Дни подряд",
  // Каталог значков
  "badge.task-1.title": "Первое решение",
  "badge.task-1.desc": "Решить первую задачу",
  "badge.task-10.title": "Десяток",
  "badge.task-10.desc": "Решить 10 задач",
  "badge.task-50.title": "Полусотня",
  "badge.task-50.desc": "Решить 50 задач",
  "badge.task-100.title": "Сотня",
  "badge.task-100.desc": "Решить 100 задач",
  "badge.map-1.title": "Первая карта",
  "badge.map-1.desc": "Верно отметить объект на карте",
  "badge.map-10.title": "Картограф",
  "badge.map-10.desc": "Решить 10 картозадач",
  "badge.map-25.title": "Покоритель карт",
  "badge.map-25.desc": "Решить 25 картозадач",
  "badge.streak-3.title": "Три дня подряд",
  "badge.streak-3.desc": "Заниматься 3 дня подряд",
  "badge.streak-7.title": "Неделя подряд",
  "badge.streak-7.desc": "Заниматься 7 дней подряд",
  "badge.streak-30.title": "Месяц подряд",
  "badge.streak-30.desc": "Заниматься 30 дней подряд",

  // Страница подборки
  "setChip.taskPrefix": "Задача",
  "setChip.solved": "решено",
  "setChip.wrong": "неверно",
  "setChip.pending": "на проверке",
  "setChip.none": "не решалось",
  "setPage.backToSets": "К занятиям группы",
  "setPage.tasksCount": "Задач:",
  "setPage.trainingBadgePre": "Олимпиада ·",
  "setPage.orderHint":
    "Свободная практика: выбирайте любую задачу, исправляйте ответы и решайте повторно.",
  "setPage.deleteSet": "Удалить подборку",
  "setPage.deleteSetConfirm":
    "Удалить подборку? Задачи останутся в группе, но результаты подборки пропадут.",
  "setPage.editTitleDesc": "Редактировать название и описание",
  "setPage.addTaskFromGroup": "Добавить задачу из группы",
  "setPage.addToSet": "Добавить в подборку",
  "setPage.reviewTitle": "Проверка ответов",
  "setPage.reviewHint":
    "Задачи с вариантами и картозадачи оцениваются автоматически. Текстовые ответы нужно оценить вручную.",
  "setPage.awaitingReview": "Ждут проверки",
  "setPage.autoChecked": "Автопроверка",
  "setPage.noAnswers": "Ученик не дал ни одного ответа.",
  "setPage.attemptsTitle": "Попытки учеников",
  "setPage.thResult": "Результат",
  "setPage.thStatus": "Статус",
  "setPage.thStarted": "Начата",
  "setPage.attemptFinished": "Завершена",
  "setPage.attemptOngoing": "Идёт",
  "setPage.progressTitle": "Прогресс учеников",
  "setPage.legend":
    "✓ решено · ◐ частично · ⏳ на проверке · ✗ неверно · — не решалось",
  "setPage.solvedOf": "Решено",
  "setPage.trainingTitle": "Пробная олимпиада",
  "setPage.tasksWord": "задач",
  "setPage.minutesWord": "минут",
  "setPage.oneAttemptNoHints": "одна попытка · без подсказок",
  "setPage.trainingStartHint":
    "Задачи откроются после старта, таймер запустится сразу — подготовьтесь заранее.",
  "setPage.viewResult": "Посмотреть результат",
  "setPage.continueTraining": "Продолжить попытку",
  "setPage.startTraining": "Начать олимпиаду",
  "setPage.noTrainingTasks": "Учитель ещё не добавил задачи для тренировки.",
  "setPage.emptyTitle": "В подборке пока нет задач",
  "setPage.emptyTeacher": "Добавьте задачи группы через форму выше.",
  "setPage.emptyStudent": "Учитель ещё не добавил задачи в эту подборку.",
  "setPage.taskWord": "Задача",
  "setPage.removeFromSet": "Убрать из подборки",

  // Страница тренировки
  "training.backToSet": "К занятию",
  "training.answeredPre": "Отвечено:",
  "training.finish": "Завершить",
  "training.warning":
    "Каждый ответ сохраняйте отдельно — кнопкой «Сохранить ответ» под задачей. Несохранённые ответы не засчитываются при завершении. Ответ можно менять до конца тренировки.",
  "training.saved": "Сохранено",
  "training.maxScorePre": "Макс. балл:",
  "training.updateAnswer": "Обновить ответ",
  "training.saveAnswer": "Сохранить ответ",
  "training.finishTraining": "Завершить тренировку",
  "training.finished": "Олимпиада завершена",
  "training.autoScoreSuffix": "набранных баллов",
  "training.timeWord": "время:",
  "training.correctPre": "Верно ·",
  "training.wrongPre": "Неверно · 0",
  "training.noAnswerPre": "Без ответа · 0",
  "training.noAutoCheck": "На проверке у учителя",
  "training.mapHint":
    "Красная метка — ваш ответ, зелёная зона — правильная область.",
  "training.yourAnswerPre": "Ваш ответ:",
  "training.correctAnswerPre": "Правильный ответ:",
  "training.manualNote":
    "Текстовые ответы проверит учитель. Итоговый балл обновится после проверки.",

  // Картозадача (клиентский компонент MapPoint)
  "map.editorTitle": "Цель картозадачи",
  "map.editorHint":
    "Для типа «Клик по карте»: загрузите карту в поле изображения, затем кликните по ней, чтобы отметить правильную точку, и подберите допуск.",
  "map.alt": "Карта задачи",
  "map.placeholder": "Карта появится здесь после выбора изображения.",
  "map.tolerancePre": "Допуск (радиус зоны):",
  "map.toleranceSuffix": "ширины карты",
  "map.clickToAnswer": "Кликните по карте, чтобы отметить ответ",
  "map.clickToMove": " (можно передвинуть новым кликом)",

  // Серверные сообщения об ошибках (валидация в API-роутах)
  "err.emailTaken": "Пользователь с таким email уже существует.",
  "err.invalidTeacherCode":
    "Неверный код учителя. Получите код у администратора платформы.",
  "err.invalidCredentials": "Неверный email или пароль.",
  "err.fillAllFields": "Заполните все поля.",
  "err.enterEmail": "Введите email.",
  "err.enterValidEmail": "Введите корректный email.",
  "err.enterInviteCode": "Введите код приглашения.",
  "err.groupCodeNotFound": "Группа с таким кодом не найдена.",
  "err.linkInvalid": "Ссылка недействительна или устарела.",
  "err.linkInvalidRequestNew":
    "Ссылка недействительна или устарела. Запросите новую.",
  "err.groupFields": "Заполните название и описание группы.",
  "err.materialFields": "Заполните название, описание и тип материала.",
  "err.materialFile": "Загрузите файл для выбранного типа материала.",
  "err.materialFileType": "Файл не соответствует выбранному типу материала.",
  "err.addValidLink": "Добавьте корректную ссылку (http:// или https://).",
  "err.taskFields":
    "Заполните название, условие, тип и максимальный балл (больше 0).",
  "err.taskOptions":
    "Укажите минимум два разных варианта. Символ «;» внутри варианта не используется.",
  "err.correctRequired":
    "Для задачи с вариантами укажите правильный ответ — по нему работает автопроверка.",
  "err.correctMismatchPre":
    "Правильный ответ должен дословно совпадать с вариантами. Нет в списке:",
  "err.imageFormat": "Изображение должно быть в формате JPG, PNG или WebP.",
  "err.mapImage": "Для картозадачи загрузите изображение карты.",
  "err.mapPointTeacher": "Отметьте правильную точку на карте и задайте допуск.",
  "err.mapPointStudent": "Отметьте точку на карте.",
  "err.mapCoords": "Неверные координаты цели картозадачи.",
  "err.setFields": "Укажите название занятия (до 200 символов).",
  "err.trainingLimit": "Лимит тренировки — целое число минут от 1 до 600.",
  "err.taskNotFound": "Задача не найдена.",
  "err.taskNotInGroup": "Задача не найдена в этой группе.",
  "err.taskNotInTraining": "Задача не найдена в тренировке.",
  "err.selectGroup": "Выберите группу для копирования.",
  "err.copyGroupNotFound": "Группа для копирования не найдена.",
  "err.selectAnswerOption": "Выберите вариант ответа из списка.",
  "err.selectTask": "Выберите задачу.",
  "err.taskAlreadyInSet": "Эта задача уже есть в подборке.",
  "err.taskOnlyTraining": "Эта задача решается только в режиме тренировки.",
  "err.trainingNotConfigured": "Для этой подборки тренировка не настроена.",
  "err.trainingFinished": "Тренировка уже завершена.",
  "err.trainingTimeUp": "Время вышло — тренировка завершена.",
  "err.trainingNoTasks": "В подборке пока нет задач для тренировки.",
  "err.explanationFile": "Файл разбора — PDF, JPG, PNG или WebP.",
  "err.explanationContent": "Добавьте текст разбора или файл.",
  "err.answerContent": "Добавьте ответ или файл.",
  "err.enterAnswer": "Введите ответ.",
  "err.materialFileMissing":
    "Файл материала не найден на диске — копирование отменено.",
  "err.imageFileMissing":
    "Изображение задачи не найдено на диске — копирование отменено.",
  // Ошибки с подстановкой значений (label/дата/число подставляются в роуте)
  "err.storagePre": "Достигнут лимит хранилища",
  "err.storageDeletePost": ". Удалите ненужные файлы.",
  "err.storageTeacherPost": ". Обратитесь к учителю.",
  "err.fileTooBig": "Файл слишком большой. Максимум —",
  "err.imageTooBig": "Изображение слишком большое. Максимум —",
  "err.pwdLenPre": "Пароль должен быть не короче",
  "err.pwdLenPost": " символов.",
  "err.scoreRangePre": "Балл должен быть от 0 до",
  "err.scoreRangePost": ", с шагом 0,5.",
  "err.rateLimitLoginPre": "Слишком много попыток входа. Попробуйте через",
  "err.rateLimitVerifyPre":
    "Слишком много попыток ввода кода. Попробуйте через",
  "err.rateLimitResendPre": "Код запрашивали слишком часто. Попробуйте через",
  "err.enterCode": "Введите код из письма.",
  "err.codeWrong": "Неверный код. Проверьте письмо и попробуйте ещё раз.",
  "err.codeExpired": "Срок действия кода истёк. Запросите новый.",
  "err.codeTooManyAttempts":
    "Слишком много неверных попыток. Запросите новый код.",
  "err.rateLimitForgotPre": "Слишком много запросов. Попробуйте через",
  "err.rateLimitPost": " минут.",
  "err.oneShotResubmit":
    "В подборке задача решается один раз — переотправка недоступна.",

  // Успешные действия (баннер ?ok=)
  "ok.passwordChanged": "Пароль изменён. Войдите с новым паролем.",
  "ok.forgotSent":
    "Если аккаунт с таким email существует, мы отправили письмо со ссылкой для сброса пароля.",
  "ok.codeResent": "Если аккаунт ещё не подтверждён, мы отправили новый код.",
  "verify.title": "Подтвердите почту",
  "verify.subtitlePre": "Мы отправили код на",
  "verify.codeLabel": "Код из письма",
  "verify.ttlPre": "Код действует",
  "verify.ttlPost": "минут.",
  "verify.submit": "Подтвердить",
  "verify.resend": "Отправить код заново",
  "verify.spamHint": "Письмо не пришло? Проверьте папку «Спам».",
  "ok.groupCreated": "Группа создана. Отправьте ученикам код приглашения.",
  "ok.materialAdded": "Материал добавлен.",
  "ok.materialDeleted": "Материал удалён.",
  "ok.setCreated": "Черновик занятия создан. Добавьте задачи и материалы.",
  "ok.setDeleted": "Занятие удалено.",
  "ok.taskCreated": "Задача создана.",
  "ok.taskDeleted": "Задача удалена.",
  "ok.reviewSaved": "Оценка сохранена.",
  "ok.answerSubmitted": "Ответ отправлен.",

  // Автопроверка (текст сохраняется в решении и показывается ученику)
  "feedback.autoCorrect": "Автопроверка: ответ верный.",
  "feedback.autoWrong": "Автопроверка: ответ неверный.",
  "feedback.autoPartialPre": "Автопроверка: верных вариантов",
  "feedback.autoPartialExtra": "лишних —",

  // Письмо о сбросе пароля
  "email.verifySubject": "Код подтверждения — Olympic Meridian",
  "email.verifyHeading": "Подтверждение почты",
  "email.verifyIntro":
    "Введите этот код на сайте, чтобы завершить регистрацию:",
  "email.verifyTtlPre": "Код действует",
  "email.verifyTtlPost":
    "минут. Если вы не регистрировались, просто проигнорируйте письмо.",
  "email.resetSubject": "Восстановление пароля — Olympic Meridian",
  "email.resetHeading": "Восстановление пароля",
  "email.resetIntro":
    "Вы запросили сброс пароля в Olympic Meridian. Нажмите на кнопку ниже, чтобы задать новый пароль:",
  "email.resetButton": "Сбросить пароль",
  "email.resetTtlPre": "Ссылка действует",
  "email.resetTtlPost":
    "минут. Если вы не запрашивали сброс — просто проигнорируйте это письмо.",

  // Политика конфиденциальности
  "privacy.link": "Политика конфиденциальности",
  "privacy.title": "Политика конфиденциальности",
  "privacy.back": "На главную",
  "privacy.updatedPre": "Обновлено:",
  "register.consentPre": "Создавая аккаунт, вы соглашаетесь с",
  "register.consentLink": "политикой конфиденциальности",

  // Рабочее пространство и сохранение ответов
  "ui.navigation": "Задачи занятия",
  "ui.previous": "Назад",
  "ui.next": "Далее",
  "ui.solvedShort": "решено",
  "ui.draft":
    "Черновик сохранён на этом устройстве. Для проверки отправьте ответ.",
  "ui.saving": "Сохраняем…",
  "ui.saved": "Все ответы сохранены",
  "ui.saveError":
    "Не удалось сохранить. Ответы остались на устройстве; проверьте соединение и повторите.",
  "ui.retry": "Повторить",
  "ui.sending": "Отправляем…",
  "ui.fileHint": "До 10 МБ. Файл отправляется вместе с ответом.",
  "ui.storageError":
    "Браузер не позволяет сохранить черновик на устройстве. Отправьте ответ перед выходом.",
  "ui.addOption": "Добавить вариант",
  "ui.removeOption": "Убрать вариант",
  "ui.selectCorrect": "Отметьте правильный ответ рядом с вариантом.",
  "ui.continue": "Продолжить занятия",
  "ui.nextTask": "Следующая задача",
  "ai.studentBadge": "Предварительно · ИИ",
  "ai.badge": "Оценка ИИ · предварительная",
  "ai.note": "Оценку поставил ИИ. Учитель проверит решение и может её изменить.",
  "ai.noReference": "Эталонного ответа не было, ИИ оценивал по своим знаниям, поэтому возможны ошибки.",
  "ai.confirm": "Подтвердить оценку",
  "ai.checking": "Ответ отправлен. ИИ проверяет его: можно перейти к следующей задаче, результат появится здесь.",
  "profile.title": "Мой профиль",
  "profile.nickname": "Ник",
  "profile.nicknameHint": "Ник видят одногруппники. Настоящее имя видит только учитель. От 3 до 20 символов: буквы, цифры, «_» и «-», без пробелов.",
  "profile.hide": "Скрыть мой профиль от одногруппников",
  "profile.hideHint": "Они будут видеть только ваш ник, без решённых задач и значков.",
  "profile.save": "Сохранить",
  "profile.saved": "Профиль сохранён.",
  "profile.err.tooShort": "Ник слишком короткий: минимум 3 символа.",
  "profile.err.tooLong": "Ник слишком длинный: максимум 20 символов.",
  "profile.err.invalidChars": "В нике можно только буквы, цифры, «_» и «-», без пробелов.",
  "profile.err.taken": "Этот ник уже занят. Выберите другой.",
  "profile.noNick": "Без ника",
  "profile.you": "это вы",
  "profile.hidden": "Профиль скрыт",
  "profile.solvedInGroup": "Решено задач в этой группе",
  "profile.badges": "Значки",
  "profile.noBadges": "Значков пока нет.",
  "profile.back": "К ученикам",
  "profile.view": "Профиль",
  "profile.setNickPrompt": "Придумайте ник: так вас будут видеть одногруппники.",
  "profile.edit": "Изменить",
  "profile.realName": "Настоящее имя (видит только учитель)",
  "member.solved": "Решено",
  "archive.title": "Архив задач",
  "archive.subtitle": "Задачи всех ваших групп: ищите по темам и решайте в своём темпе.",
  "archive.nav": "Архив",
  "archive.search": "Поиск по названию и условию",
  "archive.allTopics": "Все темы",
  "archive.statusAll": "Все",
  "archive.statusNew": "Не решал",
  "archive.statusRetry": "Есть ошибки",
  "archive.statusSolved": "Решено",
  "archive.empty": "По этим условиям задач нет.",
  "archive.emptyAll": "В ваших группах пока нет выданных задач.",
  "archive.found": "Найдено",
  "archive.prev": "Назад",
  "archive.next": "Дальше",
  "archive.back": "К архиву",
  "archive.page": "Страница",
  "archive.cardHint": "Решайте задачи по темам из всех ваших групп.",
  "footer.tagline": "Подготовка к олимпиадам по географии",
  "footer.author": "Автор",
  "footer.privacy": "Политика конфиденциальности",
  "footer.contact": "Связаться с автором",
  "footer.nav": "Информация о сайте",
  "footer.ai": "Оценки ИИ предварительные: их проверяет учитель.",
  "task.tags": "Темы",
  "task.tagsPlaceholder": "Климат, Рельеф",
  "task.tagsHint": "Через запятую, до 5 тем. По темам ученики ищут задачи в архиве.",
  "ui.joinCompact": "Вступить в другую группу",
  "ui.studentSubtitle": "Ваши занятия и результаты — всё под рукой.",
  "ui.teacherSubtitle": "Группы, задачи и проверка работ.",
  "ui.createTaskInSet": "Создать задачу в подборке",
  "ui.selectAll": "Выбрать / снять все",
  "ui.selected": "Выбрано",
  "ui.order": "Порядок задач",
  "ui.up": "Выше",
  "ui.down": "Ниже",
  "ui.saveOrder": "Сохранить порядок",
  "ui.search": "Найти задачу по названию",
  "ui.finishConfirm":
    "Завершить попытку? После завершения ответы изменить нельзя.",
  "ui.cancel": "Продолжить решать",
  "ui.lockedSet":
    "Олимпиада уже началась: состав и условия задач зафиксированы. Для новой версии создайте другую подборку.",
  "ui.genericError": "Не удалось сохранить изменения. Повторите попытку.",
  "ui.practiceHint":
    "Свободная практика: можно изменять ответы и решать повторно. Черновики сохраняются автоматически.",
  "ui.trainingHint":
    "Ответы сохраняются автоматически. До завершения их можно менять. Одна попытка, время ограничено.",
  "ui.newResults": "Новые результаты",
  "ui.openTasks": "Решать задачи",
  "ui.openSets": "Открыть занятия",
  "ui.readOnly": "Только просмотр",
  "ui.changesSaved": "Изменения сохранены.",
  "lesson.notFound": "Занятие не найдено.",
  "lesson.emptyIssue":
    "Добавьте хотя бы одну задачу или материал перед выдачей.",
  "lesson.unsupportedTimed":
    "Для олимпиады используйте текст, варианты ответа или отметку на карте. Загрузку файлов оставьте для практики.",
  "lesson.issuedSuccess": "Занятие выдано группе.",
  "lesson.chooseMaterials": "Выберите материалы этой группы.",
} as const;

export type Dictionary = Record<keyof typeof ru, string>;
