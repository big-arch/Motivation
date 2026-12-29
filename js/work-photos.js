'use strict';

// Public-domain material or photographs under the linked Creative Commons licence.
// The only changes to the stored photographs are resizing and WebP encoding.
const workPhotos={
  special:{"caption":"Перьевая и шариковая ручки Kaweco. На снимке другая серия, Special.","credit":"Markbenecke","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Kaweco_pens.jpg"},
  needle:{"caption":"Игольчатый наконечник OHTO крупным планом. Здесь другая модель, NO.600NP.","credit":"Toneriko ef","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:OHTO_ball_pen_NO.600.jpg"},
  highlighter:{"caption":"Скошенный наконечник текстовыделителя. Пример формы пера.","credit":"Saurabh R. Patil","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","source":"https://commons.wikimedia.org/wiki/File:Highlighter_tip.jpg"},
  forster:{"caption":"Леонардо да Винчи. Записная книжка Forster III, около 1490 года.","credit":"Sailko","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","source":"https://commons.wikimedia.org/wiki/File:Leonardo_da_vinci,_taccuino_forster_III,_1490_ca._02.JPG"},
  schinkel:{"caption":"Карл Фридрих Шинкель. Промышленные здания у пристани Манчестера.","credit":"Карл Фридрих Шинкель","license":"Public domain","licenseUrl":"","source":"https://commons.wikimedia.org/wiki/File:Schinkel_Notebook_industrial_buildings.png"},
  bell:{"caption":"Александр Грейам Белл. Страницы 40 и 41 лабораторной тетради, 1876 год.","credit":"Александр Грейам Белл","license":"Public domain","licenseUrl":"","source":"https://commons.wikimedia.org/wiki/File:AGBell_Notebook.jpg"},
  merchant:{"caption":"Страница из книги магазина Дэниела Фримена в Лоренсвилле, Северная Каролина.","credit":"Daniel Freeman · DPLA","license":"Public domain","licenseUrl":"","source":"https://commons.wikimedia.org/wiki/File:Daniel_Freeman%27s_Store_Ledger_-_DPLA_-_75f5972cb8f47096012b55eb0b08abaa_(page_276).jpg"},
  morris:{"caption":"Уильям Моррис. Рабочий рисунок для ткани Evenlode с пометками.","credit":"Уильям Моррис","license":"Public domain","licenseUrl":"","source":"https://commons.wikimedia.org/wiki/File:Morris_Evenlode_textile_drawing.jpg"},
  franklin:{"caption":"Расписание Бенджамина Франклина в печатном издании.","credit":"The Atlantic · Бенджамин Франклин","license":"Public domain","licenseUrl":"","source":"https://commons.wikimedia.org/wiki/File:Benjamin_Franklin%27s_Schedule.jpg"},
  bujo:{"caption":"Недельный разворот личного Bullet Journal.","credit":"Nea.salo","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Bullet_journal_page.jpg"},
  founder:{"caption":"Рабочая тетрадь, карандаш, телефон и ноутбук.","credit":"JESHOOTS.COM","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:White_work_table_with_notes,_smartphone_and_laptop_(Unsplash).jpg"},
  architect:{"caption":"Линейка, карандаш и блокнот на развороте.","credit":"Oli Dale","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Ruler_and_laptop_on_a_desk_(Unsplash).jpg"},
  investor:{"caption":"Ноутбук, папки и телефон на светлом столе.","credit":"Aleksi Tappura","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Laptop_on_a_desk_(Unsplash).jpg"},
  writer:{"caption":"Рукописные заметки за завтраком.","credit":"Cathryn Lavery","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Writing_in_a_journal_(Unsplash).jpg"},
  minimalist:{"caption":"Две тетради, ручка и чашка на старой столешнице.","credit":"Freddy Castro","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Coffee,_notebooks_and_pen_(Unsplash).jpg"},
  designer:{"caption":"Каталог знаков, блокнот и цветные карандаши.","credit":"Aleks Dorohovich","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Books,_pencils,_laptop,_and_iphone_on_a_desk_(Unsplash).jpg"},
  eco:{"caption":"Перьевая TWSBI ECO.","credit":"Pavel.satrapa","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:TWSBI_Eco.jpg"},
  mr:{"caption":"Ручка Pilot Metropolitan с рисунком под змеиную кожу.","credit":"Dllu","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Pilot_Metropolitan_silver_with_python_design.jpg"},
  iro:{"caption":"Флакон Iroshizuku, здесь другой оттенок, Murasaki-shikibu.","credit":"leighklotz","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","source":"https://commons.wikimedia.org/wiki/File:Pilot_iroshizuki_%22Murasaki_Shikibu%22_ink_and_a_Pilot_Metropolitan_(22034633594).jpg"},
  royal:{"caption":"Флакон Pelikan 4001 Royal Blue.","credit":"Lothar Spurzem","license":"CC BY-SA 3.0 de","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/de/deed.en","source":"https://commons.wikimedia.org/wiki/File:Pelikan-Tintenfass,_k%C3%B6nigsblau_4001_(2022-10-17_Sp).JPG"},
  waterman:{"caption":"Синие чернила Waterman в картриджах с упаковкой.","credit":"Photograph:  Léna, development: M0tty","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Encre_bleue_effa%C3%A7able_Waterman_avec_sa_bo%C3%AEte_-_ID-0226-0038_-_Mus%C3%A9e_Postes_restantes_-_Mission_Postale.jpg"},
  campus:{"caption":"Серия тетрадей KOKUYO Campus.","credit":"Mr.ちゅらさん","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","source":"https://commons.wikimedia.org/wiki/File:Campus(Notebook)_Series_2026-05.jpg"},
  energel:{"caption":"Ручка Pentel EnerGel.","credit":"ProfThainaRocha","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0","source":"https://commons.wikimedia.org/wiki/File:Caneta_preta_de_ponta_fina_Pentel_Energel.jpg"},
  frixion:{"caption":"Пишущие инструменты серии Pilot FriXion.","credit":"Simon A. Eugster","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","source":"https://commons.wikimedia.org/wiki/File:Pilot_Frixion_Pens.jpg"},
  gel:{"caption":"Гелевая MUJI в версии с кнопкой, 0,5 мм.","credit":"Dinkun Chen","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:MUJI_GEL_INK_BALLPONIT_PEN_KNOCK_TYPE_0.5_BLACK.jpg"},
  rot:{"caption":"Серебристый механический карандаш rOtring 600.","credit":"Alex P. Kok","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Rotring_600_mechanical_pencil_0.5_mm_silver.jpg"},
  mono:{"caption":"Ластик Tombow MONO в бумажном чехле.","credit":"Kgw1226","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Tombow_MONO.jpg"},
  graphgear:{"caption":"Узел подачи грифеля Pentel GraphGear 500.","credit":"Luis Romero from Cunduacán, México","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","source":"https://commons.wikimedia.org/wiki/File:Graphgear_500_(13653116004).jpg"},
  mars:{"caption":"Упаковка чертёжных карандашей Mars Lumograph.","credit":"Central Intelligence Agency from Washington, D.C.","license":"Public domain","licenseUrl":"","source":"https://commons.wikimedia.org/wiki/File:Staedtler_Mars_Lumograph_(30245413103).jpg"},
  clips:{"caption":"Канцелярские зажимы разных размеров.","credit":"Mk2010","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Binder_clips_arranged_in_a_circle.jpg"},
  acro:{"caption":"Несколько шариковых ручек Pilot, в том числе Acroball.","credit":"Ninosan","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:PILOT_ball-point.jpg"},
  piston:{"caption":"Детали перьевой TWSBI ECO в разобранном виде.","credit":"August Geyler","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:TWSBI_Eco_F%C3%BCllhalter_wei%C3%9F_B_mit_Kappe.jpg"},
  toga:{"caption":"Механический карандаш uni Kuru Toga 0,5 мм.","credit":"Dinkun Chen","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:MITSUBISHI_PENCIL_UNI_KURU_TOGA_0.5_MECHINICAL_PENCIL.jpg"},
  safari:{"caption":"Ручки LAMY. Посередине жёлтая safari.","credit":"vinyleraser","license":"CC BY-SA 2.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.0","source":"https://commons.wikimedia.org/wiki/File:Lamy_Vista,_Lamy_Safari_and_Lamy_AL-star.jpg"},
  boss:{"caption":"Маркеры STABILO BOSS Original.","credit":"Schwan-STABILO","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","source":"https://commons.wikimedia.org/wiki/File:STABILO_BOSS_Original1.jpg"},
  field:{"caption":"Сшитая по спирали модель Field Notes.","credit":"Kari Shea karishea","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Field_Notes_(Unsplash).jpg"},
  classic:{"caption":"Блокноты и ежедневники Moleskine.","credit":"Zedlik","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","source":"https://commons.wikimedia.org/wiki/File:Moleskine_-_02.jpg"},
  case:{"caption":"Пенал с отделениями для инструментов.","credit":"Douglaspperkins","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","source":"https://commons.wikimedia.org/wiki/File:Open_pencase.jpg"},
  pencil:{"caption":"Карандаш на открытом блокноте.","credit":"Jan Kahánek","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:A_notebook.jpg"},
  rhodia:{"caption":"Несколько моделей блокнотов Rhodia.","credit":"Sgroey","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Rhodia_notebooks.jpg"},
  pelikan:{"caption":"Перо и корпус Pelikan M200.","credit":"John Morgan","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0","source":"https://commons.wikimedia.org/wiki/File:Pelikan_M200_(5100944729).jpg"},
  stencil:{"caption":"Трафарет для окружностей.","credit":"Dwight Burdette","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0","source":"https://commons.wikimedia.org/wiki/File:Measured_Circle_Drawing_Template_or_Stencil.JPG"},
  leather:{"caption":"Блокнот в кожаной обложке.","credit":"Kelly Jean kellyjean","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Leather_notebook_(Unsplash).jpg"},
  books:{"caption":"Стопка блокнотов в твёрдых обложках.","credit":"Hope House Press hopehousepress","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Notebooks-cambridge_(Unsplash).jpg"},
  week:{"caption":"Планер со спиральным переплётом.","credit":"Annie Spratt","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:Life_Planner_(Unsplash_Y-8VPGLW86A).jpg"},
  sketch:{"caption":"Блокнот для рисунка, кисти и краски.","credit":"Tim Arterbury","license":"CC0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","source":"https://commons.wikimedia.org/wiki/File:A_notebook_with_paint_brushes.jpg"},
  drawing:{"caption":"Печатная репродукция страницы из тетради Леонардо да Винчи.","credit":"Библиотека Конгресса США","license":"Public domain","licenseUrl":"","source":"https://commons.wikimedia.org/wiki/File:Reproduction_of_page_from_notebook_of_Leonardo_da_Vinci_LCCN2006681086.jpg"}
};

const workInside=[
  ['forster','Леонардо да Винчи','Набросок рядом с текстом','sketchnote','sketch',
    [23,29,'Плотные строки','Текст занимает почти всю левую страницу, строки идут под небольшим углом. Для своей записи выберите один край, от которого будете начинать абзацы.'],
    [55,43,'Короткий столбец','На соседней странице запись сужается. Выпишите отдельным списком всё, что нужно сопоставить с рисунком.'],
    [68,22,'Рисунок на полях','Линии в верхнем углу соседствуют с текстом. Оставьте на развороте место под то, что проще объяснить рисунком.']],
  ['merchant','Дэниел Фримен','Книга торговой лавки','decision','money',
    [34,10,'Сначала контекст','Над списком стоит общая строка. Укажите имя клиента и дату один раз, чтобы не повторять их в каждой позиции.'],
    [46,33,'Что продано','В центральной части страницы идут короткие описания. Отделяйте наименование от суммы, чтобы строку можно было проверить по чеку.'],
    [86,49,'Отдельная колонка','Числа вынесены к правому краю. Оставьте под ними место для итога и перед закрытием дня сравните его с оплатами.']],
  ['schinkel','Карл Фридрих Шинкель','Эскиз архитектора в пути','sketchnote','sketch',
    [21,12,'Подпись сверху','Над панорамой осталось несколько строк. Зафиксируйте точку наблюдения и вопрос, на который должен ответить эскиз.'],
    [31,56,'Ритм фасада','Ряды окон помогают передать масштаб здания. Для быстрой зарисовки повторите один узнаваемый элемент и покажите его ритм.'],
    [76,71,'Глубина','Более дальние здания занимают меньше места. Сначала проведите линию земли, затем отметьте крайние объекты и заполните середину.']],
  ['morris','Уильям Моррис','Проект рисунка для ткани','mindmap','ideas',
    [40,17,'Крупный мотив','Светлый цветок выделяется на тёмном фоне. Обведите на своей схеме элемент, по которому идею можно узнать издалека.'],
    [47,55,'Связующий контур','Стебли направляют взгляд между крупными деталями. На карте проекта таким же способом свяжите зависимые решения.'],
    [87,33,'Пометки у края','Справа сохранились небольшие пометки. Зарезервируйте узкое поле для вариантов цвета, обозначений и вопросов к следующей версии.']],
  ['bell','Александр Белл','Лабораторный журнал','decision','decision',
    [27,11,'Датировка','День опыта стоит вверху страницы. Фиксируйте дату и версию до начала теста, особенно если меняете сразу несколько деталей.'],
    [23,32,'Устройство в разрезе','На рисунке видны соединения между частями установки. Впишите в схему только то, что нужно для повторения опыта.'],
    [71,48,'Подробности опыта','Пояснение продолжается на соседней странице. Запишите наблюдаемый результат отдельно от возможной причины.']],
  ['paper-tolstoy','Лев Толстой','Рукописный дневник','free','review',
    [24,24,'Первые строки','Страница начинается почти у верхнего края. Попробуйте начать день с одной короткой фразы о том, что для вас важно.'],
    [50,47,'Сгиб разворота','Текст не пересекает сгиб. Разделите разворот на замысел слева и наблюдения справа. Это упражнение редакции.'],
    [78,80,'Плотная запись','На странице почти нет свободного места. Если пишете так же плотно, вынесите ключевое слово в отдельный указатель.']],
  ['paper-darwin','Чарльз Дарвин','Дерево гипотез','mindmap','ideas',
    [22,12,'Начало мысли','Над рисунком стоит короткое «I think». Начните черновик с собственной гипотезы, которую ещё предстоит проверить.'],
    [33,56,'Развилки','От одной линии отходят сразу несколько ветвей. Нарисуйте как минимум два объяснения одного наблюдения.'],
    [75,39,'Заметка вдоль схемы','Слова на полях обтекают рисунок. У каждой ветки подпишите факт, который позволит её исключить.']],
  ['franklin','Бенджамин Франклин','Распорядок дня в печати','blocks','week',
    [22,24,'Утренний вопрос','Утро начинается с вопроса о полезном деле. Сформулируйте один результат, который будет виден к вечеру.'],
    [45,51,'Часы в узкой колонке','Время отделено от занятий. Оставьте часы на месте, а изменения вписывайте в широкий правый столбец.'],
    [24,73,'Вечерняя проверка','Нижний вопрос возвращает к утреннему. В конце дня назовите конкретное действие, которое удалось сделать.']],
  ['bujo','Nea.salo','Личный Bullet Journal','bullet','week',
    [19,20,'Левая страница','Мелкие флажки с числами задают порядок дней. Выберите один такой знак и повторяйте его на всех разворотах.'],
    [53,32,'Выделение','Контрастные полосы отделяют важное от остального. Оставьте один способ выделения для задачи с жёстким сроком.'],
    [73,66,'Размер букв','Большие надписи видны при быстром перелистывании. Оставьте самый крупный размер для единственной темы дня.']]
];
const workDesks=[
  ['founder','Предприниматель','После встречи с клиентом','gtd','meeting',
    [52,61,'Разворот','Слева оставьте слова клиента. Справа запишите, что обещали отправить и к какому сроку.','index'],
    [76,60,'Карандаш','Во время разговора полезно менять порядок пунктов. Обведите согласованные условия после встречи.','kuru'],
    [13,64,'Телефон','После встречи перенесите срок в календарь. Снимок страницы можно разобрать в дневнике.','#stationery/scan']],
  ['architect','Архитектор','Разбор планировки','sketchnote','notes',
    [59,79,'Блокнот на пружине','Поверните лист в сторону собеседника, чтобы обсуждать один план. Оставьте место для размеров.','claire'],
    [61,39,'Карандаш','Начните с габаритов и входа. Отметьте, что нужно перемерить на объекте.','graphgear'],
    [87,32,'Линейка','Отложите одинаковые модули и подпишите масштаб. Перед расчётом сверьте размер с исходным чертежом.','ruler']],
  ['investor','Инвестор','Проверка гипотезы','decision','decision',
    [11,21,'Стопка материалов','Разделите отчёты и собственные предположения. Ставьте закладки на тех страницах, где нашли исходные числа.','flags'],
    [49,38,'Экран','Выпишите три допущения, от которых зависит расчёт. Рядом запишите, какие данные заставят изменить вывод.','#stationery/methods/decision'],
    [88,62,'Телефон','Назначьте дату повторной проверки. В описании события оставьте вопрос, который нужно решить.','#saved/calendar']],
  ['writer','Писатель','Черновик за завтраком','free','reading',
    [31,39,'Чистая страница','Оставьте одну сторону для фраз, к которым хочется вернуться. Номер источника можно записать внизу.','md'],
    [65,55,'Ручка','Для длинного текста важен свободный ход без нажима. Напишите абзац в своём темпе, затем проверьте оборот.','safari'],
    [53,89,'Закладка','Оставьте ленту там, где завтра продолжите фразу. Для нескольких сюжетов пригодятся съёмные язычки.','flags']],
  ['minimalist','Минималист','Один вопрос на сегодня','focus','notes',
    [33,64,'Верхняя тетрадь','На первом листе напишите одно дело, за которое готовы взяться прямо сейчас.','pocket'],
    [45,54,'Вторая тетрадь','Отложите туда справочные записи и долгие списки. Под рукой остаётся только сегодняшнее дело.','basic'],
    [66,74,'Одна ручка','Решения отмечайте рамкой, вопросы знаком на полях. Второй цвет можно не брать.','acro']],
  ['designer','Дизайнер','От референса к варианту','mindmap','ideas',
    [58,64,'Книга на столе','Подпишите, что именно привлекло внимание в знаке. Укажите страницу, чтобы потом найти пример.','#stationery/methods/card'],
    [25,67,'Малый блокнот','Сделайте три варианта одного знака по памяти. Сравните, что осталось узнаваемым.','pocket'],
    [33,83,'Карандаши','Выделите цветом различия между версиями. Сохраните один вариант в чёрно-белом виде для проверки формы.','lumograph']]
];

function workArt(id) {
  return (Object.hasOwn(workPhotos,id)?'./assets/workroom/':'./assets/stationery/')+id+'.webp';
}
function workCaption(id,{esc,ref}){
  const v=workPhotos[id]||stationeryPhotos[id];
  if(!v)return '';
  return `<figcaption>${esc(v.caption)} <small>${esc(v.credit)} · ${v.licenseUrl?ref(v.licenseUrl,v.license):'Общественное достояние'} · ${ref(v.source,'Оригинал')}</small></figcaption>`;
}
function workGallery(part,key,ctx){
  const {icon,esc,number}=ctx,desks=part==='desks',list=desks?workDesks:workInside;
  const active=list.find(v=>v[0]===key)||list[0],idx=list.indexOf(active);
  const [id,name,title,method,print,...pins]=active,caption=(workPhotos[id]||stationeryPhotos[id]).caption;
  const path=v=>'#stationery/'+part+'/'+v;
  function itemLink(item){
    if(!item)return '';
    const gear=workGear.get(item);
    return gear?`<a class="text-link" href="#stationery/${gear.book?'notebooks':'tools'}/${item}">Подойдёт ${esc(gear.name)} ${icon('arrow')}</a>`:
      `<a class="text-link" href="${item}">${item.includes('scan')?'Разобрать фото':item.includes('calendar')?'Открыть календарь':'Посмотреть метод'} ${icon('arrow')}</a>`;
  }
  return `<section class="wr-page wr-gallery"><header class="wr-heading">
    <h2>${desks?'Рабочие столы':'Внутри блокнота'}</h2><p>${desks?'Шесть рабочих сценариев на реальных фотографиях. Профессии и подбор моделей предложила редакция.':'Рукописи, эскизы и распорядки дня. Выберите метку, чтобы рассмотреть деталь. Упражнения подготовила редакция.'}</p></header>
    <div class="wr-rail-shell"><nav class="wr-rail" aria-label="${desks?'Все столы':'Все развороты'}">${list.map(([pic,person])=>`<a href="${path(pic)}" ${id===pic?'aria-current="page"':''}><img src="${workArt(pic)}" height="40" width="40" alt="">${esc(person)}</a>`).join('')}</nav></div>
    <div class="wr-gallery-grid">
      <figure><div class="wr-plate"><div class="wr-original">
        <img src="${workArt(id)}" alt="${esc(caption)}">
        ${pins.map(([x,y,label],i)=>`<button type="button" aria-pressed="${!i}" data-spot="${i}" aria-label="${i+1}. ${esc(label)}" style="left:${x}%;top:${y}%">${i+1}</button>`).join('')}</div>
        <button type="button" class="wr-enlarge" data-expand>${icon('search')} Увеличить</button>
      </div>${workCaption(id,ctx)}</figure>
      <div class="wr-annotation"><span class="kind">${number(idx+1)} / ${number(list.length)} · ${esc(title)}</span><h3>${esc(name)}</h3>
        ${pins.map(([x,y,label,description,item],i)=>`<div class="wr-label">
          <button type="button" data-spot="${i}" aria-expanded="${!i}" aria-controls="spot-note-${i}"><span>${number(i+1)}</span>${esc(label)} ${icon('chevron')}</button>
          <div id="spot-note-${i}" ${i?'hidden':''}><p>${esc(description)}</p>${itemLink(item)}</div>
        </div>`).join('')}
        <div class="paper-actions"><button class="button primary" data-work-method="${method}">${icon('write')} Попробовать в дневнике</button>
        <a class="text-link" href="#stationery/methods/${method}">${esc(workMethods.find(m=>m.id===method).title)} ${icon('arrow')}</a>
        <a class="text-link" href="#stationery/workshop/${print}">Лист для печати ${icon('arrow')}</a></div>
      </div>
    </div>
    <div class="wr-footnav"><a href="${path(list[(idx+list.length-1)%list.length][0])}">← ${esc(list[(idx+list.length-1)%list.length][1])}</a>
    <a href="${path(list[(idx+1)%list.length][0])}">${esc(list[(idx+1)%list.length][1])} ${icon('arrow')}</a></div>
    <dialog class="wr-zoom" aria-label="${esc(name)}"><div>
      <div class="wr-zoom-bar"><b>${esc(name)}</b>
        ${pins.map(([,,label],i)=>`<button type="button" data-zoom="${i}" aria-label="${esc(label)}" aria-pressed="false" data-x="${xval(i,0)}" data-y="${xval(i,1)}">${i+1}</button>`).join('')}
        <button type="button" data-zoom="-1" aria-label="Весь снимок">−</button><button type="button" data-zoom="+" aria-label="Приблизить">+</button>
        <button type="button" data-zoom-close aria-label="Закрыть">${icon('close')}</button></div>
      <div class="wr-zoom-scroll" tabindex="0" aria-label="Увеличенное изображение"><img src="${workArt(id)}" alt="${esc(caption)}"></div>
      <p role="status">${esc(caption)}</p>
    </div></dialog>
  </section>`;
  function xval(i,axis){return pins[i][axis]/100;}
}
function workGalleryMount(root){
  const gallery=root.querySelector('.wr-gallery');
  if(!gallery)return;
  const dialog=gallery.querySelector('.wr-zoom'),scroll=dialog.querySelector('.wr-zoom-scroll');
  const img=scroll.querySelector('img');
  const current=gallery.querySelector('.wr-rail a[aria-current]');
  if(current)current.parentElement.scrollLeft=current.offsetLeft-16;
  let index=0,zoom=1;
  function showDetail(i){
    index=i;
    for(const el of gallery.querySelectorAll('[data-spot]')){
      const active=Number(el.dataset.spot)===i;
      if(el.hasAttribute('aria-expanded')){
        el.setAttribute('aria-expanded',String(active));el.nextElementSibling.hidden=!active;
      } else el.setAttribute('aria-pressed',String(active));
    }
  }
  function enlarge(op){
    if(!dialog.open||!img.naturalWidth)return;
    const pin=dialog.querySelector('[data-zoom="'+index+'"]');
    const scale=Math.min(scroll.clientWidth/img.naturalWidth,scroll.clientHeight/img.naturalHeight);
    zoom=op==='+'?Math.min(6,zoom+1):op==='-1'?1:2.6;
    img.style.width=Math.round(img.naturalWidth*scale*zoom)+'px';
    const top=img.height*Number(pin.dataset.y)-scroll.clientHeight/2;
    const left=img.width*Number(pin.dataset.x)-scroll.clientWidth/2;
    scroll.scrollTo({left,top,behavior:'instant'});
    for(const b of dialog.querySelectorAll('[data-zoom][aria-pressed]'))b.setAttribute('aria-pressed',String(b===pin&&zoom>1));
    dialog.querySelector('p').textContent=zoom===1?img.alt:gallery.querySelector('#spot-note-'+index+' p').textContent;
  }
  gallery.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(event.target===dialog)dialog.close();
    if(!button)return;
    const d=button.dataset;
    if(d.spot!==undefined){
      showDetail(Number(d.spot));
      if(button.hasAttribute('aria-pressed')){
        const note=gallery.querySelector('#spot-note-'+index);
        if(note.getBoundingClientRect().bottom>window.innerHeight)note.parentElement.scrollIntoView({block:'nearest'});
      }
    }
    if(d.expand!==undefined){
      dialog.showModal();enlarge(String(index));
      if(!img.complete)img.addEventListener('load',()=>enlarge(String(index)),{once:true});
    }
    if(d.zoom!==undefined){
      if(/^\d+$/.test(d.zoom))showDetail(Number(d.zoom));
      enlarge(d.zoom);
    }
    if(d.zoomClose!==undefined)dialog.close();
  });
  let drag;
  scroll.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse')return;
    e.preventDefault();scroll.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,l:scroll.scrollLeft,t:scroll.scrollTop};
  });
  scroll.addEventListener('pointermove',e=>{
    if(!drag)return;
    scroll.scrollTo(drag.l+drag.x-e.clientX,drag.t+drag.y-e.clientY);
  });
  scroll.addEventListener('lostpointercapture',()=>{drag=null;});
}
