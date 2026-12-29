'use strict';

// Keep the original identifiers and print links stable. Sizes in millimetres.
// These are specifications for the named edition, not for every model in a series.
stationeryBooks.push(
  {
    id:"rhodia",name:"Rhodia Webnotebook",model:"Large · Webbie",size:"145 × 210 мм",width:145,height:210,
    paper:"90 г/м² · 96 листов цвета слоновой кости",layout:"Точки, линейка или чистый лист",color:"#d65813",best:"Письмо перьевой ручкой",
    advantage:"Гладкая страница удобна для длинных писем и непрерывной линии.",
    limit:"На гладком листе проверьте, успевают ли чернила высохнуть до закрытия.",
    test:"Сделайте несколько штрихов и промокните каждый через разное время.",
    source:"https://www.rhodiapads.com/explore_pen_webnotebook.php"
  },
  {
    id:"claire",name:"Clairefontaine Age Bag",model:"My Essential · квадрат",size:"A5 · 148 × 210 мм",width:148,height:210,
    paper:"90 г/м² · 192 нумерованные страницы",layout:"Клетка 5 мм с полем для заголовка",color:"#751e22",best:"Проектный журнал",
    advantage:"Размерная сетка подходит и для расчётов, и для схем. Номер страницы удобно продиктовать коллеге.",
    limit:"Поле под заголовок и сетка могут отвлекать от живого наброска.",
    test:"Нарисуйте план стола и рядом впишите пять размеров.",
    source:"https://www.clairefontaine.com/en/product/my-essential-age-bag-carnet-brochure-cousu-dos-carre-a-pages-numerotees-a5-192-pages-petits-carreaux-papier-ivoire-90g/"
  },
  {
    id:"stalogy",name:"STÁLOGY 365 Days",model:"Editor’s Series · 018",size:"A5 · 148 × 210 мм",width:148,height:210,
    paper:"368 тонких страниц",layout:"Сетка 4 мм, шкала времени и выбор даты",color:"#222730",best:"Один день на лист",
    advantage:"Лёгкие линии оставляют место для смешанных записей. Можно пропускать дни без пустых дат.",
    limit:"Мелкие цифры у края сложно читать в сумерках. На тонком листе возможны тени с оборота.",
    test:"Отметьте сегодняшнюю дату и прочтите цифры на вытянутой руке.",
    source:"https://stalogy.com/products/018/"
  },
  {
    id:"traveler",name:"TRAVELER’S notebook",model:"Regular · Black",size:"Обложка 120 × 220 мм",width:120,height:220,
    paper:"Во вкладыше 64 страницы MD Paper · 110 × 210 мм",layout:"Без разметки в стартовом наборе",color:"#71402a",best:"Командировки",
    advantage:"Под кожаную обложку можно поставить новую тетрадь и оставить прежний блок дома.",
    limit:"Узкие страницы ограничивают ширину таблицы. Для нескольких вставок понадобятся крепления.",
    test:"Отмерьте на листе ширину 11 см и запишите маршрут с адресами.",
    source:"https://www.travelers-company.com/products/trnote/starter-kit-regular/black"
  },
  {
    id:"filofax",name:"Filofax The Original",model:"Personal · на кольцах",size:"Органайзер 135 × 188 мм",width:135,height:188,
    paper:"Сменные листы Personal · кольца 23 мм",layout:"Планер и набор листов с разной разметкой",color:"#af3929",best:"Встречи и списки",
    advantage:"Выньте закрытый проект целиком, сохранив под рукой адреса и текущий график.",
    limit:"Кольца мешают запястью у корешка. Проверьте конкретную комплектацию перед заказом.",
    test:"Впишите короткую задачу в самом конце левой страницы.",
    source:"https://filofax.com/collections/personal-organisers/products/the-original-personal-organiser-filofax"
  },
  {
    id:"plotter",name:"PLOTTER Pueblo",model:"A5 · 6-Ring Leather Binder",size:"Обложка 170 × 220 мм",width:170,height:220,
    paper:"Шесть колец 11 мм · листы A5 подбираются отдельно",layout:"Сменная разметка, зависит от вкладыша",color:"#8c5b3e",best:"Активный проект",
    advantage:"Раскрытый тонкий механизм оставляет больше места для руки. Можно переносить листы между проектами.",
    limit:"Для объёмного архива придётся регулярно вынимать листы. Марка рекомендует около 80 листов своей DP Paper.",
    test:"Разложите материалы по разделам и оцените толщину рабочей стопки.",
    source:"https://plotterusa.com/products/pueblo-6-ring-leather-binder-plt5001-a5-size"
  },
  {
    id:"kokuyo",name:"KOKUYO Campus",model:"Для вклеек · B5 Wide",size:"198 × 266 мм",width:198,height:266,
    paper:"30 листов в тетради · набор из пяти",layout:"Горизонтальные линии с точками, шаг 7 мм",color:"#556e90",best:"Лекции и раздаточные листы",
    advantage:"На широкую страницу можно вклеить лист B5 и оставить заметки на полях.",
    limit:"Тетрадь с вклейками быстро толстеет. Широкий формат стоит примерить к сумке.",
    test:"Приложите рабочую распечатку и проверьте, где останется место под дату.",
    source:"https://www.kokuyo.com/en/stationery/category/notebook-paper/notebook/22351/"
  }
);
stationeryTools.push(
  {
    id:"kaweco",group:"Перьевые",name:"Kaweco Classic Sport",spec:"Black · перо B · 10,7 см в закрытом виде",best:"Заметки на ходу",
    why:"Колпачок на торце удлиняет ручку до 13 см. Короткий корпус помещается в карман.",
    risk:"Широкое перо B требует крупной строки. Проверьте посадку колпачка и запас коротких картриджей.",
    url:"https://www.kaweco-pen.com/en/Kaweco-CLASSIC-SPORT-Fountain-Pen-Black-B/10000013/"
  },
  {
    id:"twsbi",group:"Перьевые",name:"TWSBI ECO Clear",spec:"Прозрачный корпус · поршневая заправка",best:"Длинные тексты",
    why:"Уровень чернил видно сразу. Для смены проекта можно сменить и цвет.",
    risk:"Заправляется из флакона. Для смены цвета заложите время на промывку.",
    url:"https://www.twsbi.com/products/twsbi-eco-clear-fountain-pen"
  },
  {
    id:"pelikan",group:"Перьевые",name:"Pelikan Classic M200",spec:"Black · поршень · стальное перо EF",best:"Пометки на полях",
    why:"Тонкое перо оставляет место для коротких комментариев между строк. Чернила можно набрать из флакона.",
    risk:"Обозначение EF у разных марок отличается. Сначала напишите пару слов своим почерком.",
    url:"https://mam.pelikan.com/mam/en/pelikan/products/804097"
  },
  {
    id:"pilot",group:"Перьевые",name:"Pilot MR Animal",spec:"Коллекция Animal · перо M",best:"Деловая переписка",
    why:"Перо среднего размера удобно для выразительных заголовков и подписей.",
    risk:"У разных рынков MR отличаются системы заправки. Проверьте картридж именно вашей версии.",
    url:"https://www.pilotpen.eu/wp-content/uploads/2024/01/pilot_catalogue_eu_2024.pdf#page=9"
  },
  {
    id:"rot",group:"Для схем",name:"rOtring 600",spec:"Механический · 0,5 мм · металлический корпус",best:"Чертежи по линейке",
    why:"Грани удерживают карандаш на наклонной поверхности. Узкий наконечник оставляет видимой точку пересечения.",
    risk:"Перед поездкой защитите выступающую трубку жёстким пеналом. Проверьте, удобен ли вес для длинных заметок.",
    url:"https://www.rotring.com/pens-pencils/mechanical-pencils/rotring-600-mechanical-pencil/SAP_2114266.html"
  },
  {
    id:"kuru",group:"Для схем",name:"uni Kuru Toga",spec:"Механический · 0,5 мм · вращение грифеля",best:"Мелкие подписи",
    why:"Поворот грифеля при последовательных нажатиях помогает писать ровнее при частых отрывах руки.",
    risk:"В непрерывной штриховке преимущество механизма заметно меньше.",
    url:"https://leaflet.mpuni.co.jp/assets/pdf/02_%E3%82%B7%E3%83%A3%E3%83%BC%E3%83%97/0/02_%5B%E3%83%87%E3%83%BC%E3%82%BF%E3%81%AE%E3%81%BF%5D%E3%82%AF%E3%83%AB%E3%83%88%E3%82%AC%E3%80%80%E6%96%B0%E5%95%86%E5%93%81%E8%BF%BD%E5%8A%A0%E7%89%88.pdf#page=2"
  },
  {
    id:"ohto",group:"Письмо",name:"OHTO Strong Needle-Point",spec:"Роллер · 0,5 мм · игольчатый наконечник",best:"Записи в таблицах",
    why:"Тонкий длинный носик помогает видеть край ячейки и место начала линии.",
    risk:"Насыщенный след стоит проверить на обороте тонкого листа.",
    url:"https://ohto.co.jp/global/products/free-ink-roller/strong-needle-point/"
  },
  {
    id:"pouch",group:"Аксессуары",name:"KOKUYO NeoCritz",spec:"Пенал-подставка · 85 × 50 × 195 мм",best:"На выездной встрече",
    why:"Отверните верхнюю часть. Пенал встанет на стол и откроет доступ к ручкам.",
    risk:"Размеры указаны снаружи. Примерьте самую длинную ручку и закройте молнию.",
    url:"https://www.kokuyo.com/en/stationery/series/neocritz/"
  },
  {
    id:"stencil",group:"Разметка",name:"Hobonichi Stencil",spec:"Basic · трафарет для планера",best:"Единые значки",
    why:"Повторяемые символы помогают находить дедлайны и встречи на разных страницах.",
    risk:"Проверьте, проходит ли ваш наконечник в узкие прорези. Не тяните перо по кромке.",
    url:"https://www.1101.com/store/techo/en/2027/pc/detail_toolstoys/tt_template/"
  },
  {
    id:"clips",group:"Аксессуары",name:"MUJI Double Clip",spec:"Металлический зажим · откидные ручки",best:"Временная подборка",
    why:"Листы, чеки и образцы остаются вместе без перфорации. Зажим можно снять и использовать снова.",
    risk:"Положите под зажим обрезок бумаги, если важно не оставить вмятину на обложке.",
    url:"https://www.muji.us/products/double-clip"
  },
  {
    id:"cover",group:"Аксессуары",name:"MD Notebook Cover",spec:"A5 · козья кожа",best:"Постоянная обложка",
    why:"После заполнения MD Notebook можно заменить сам блокнот и продолжить с той же обложкой.",
    risk:"Подходит для конкретной серии. Проверьте толщину корешка и размер обеих створок.",
    url:"https://md-product.com/en/products/md-notebook-cover-goat-leather-a5"
  },
  {
    id:"inkblue",group:"Чернила",name:"Pilot Iroshizuku",spec:"Kon-peki · яркий голубой",best:"Акценты и подписи",
    why:"Светлый синий хорошо отделяет комментарий от графитного рисунка. Для перьевых ручек с заправкой из флакона.",
    risk:"Перед выделением маркером проверьте смазывание на отдельной строке. Не для резервуаров роллеров.",
    url:"https://mountainofink.com/blog/pilot-iroshizuku-kon-peki"
  },
  {
    id:"inkwater",group:"Чернила",name:"Waterman Serenity Blue",spec:"Флакон · синие чернила для перьевых ручек",best:"Основной текст",
    why:"Удобный ориентир для сравнения образцов синего. Используйте поршень или подходящий конвертер.",
    risk:"Не рассчитывайте на сохранность текста под дождём. Перед поездкой проверьте каплей воды отдельный образец.",
    url:"https://mountainofink.com/blog/waterman-serenity-blue"
  },
  {
    id:"inkpel",group:"Чернила",name:"Pelikan 4001",spec:"Royal Blue · королевский синий",best:"Ежедневные конспекты",
    why:"Один цвет упрощает сравнение разных перьев на одной бумаге. Для заправки перьевой ручки из флакона.",
    risk:"Проверьте время высыхания у корешка. На плотной строке след может отпечататься на соседней странице.",
    url:"https://mountainofink.com/blog/pelikan-royal-blue"
  }
);
const workGear = new Map();
const workPrices = ['Базовый','Средний','Выше среднего','Премиум'];
// Relative, editorial categories within the relevant type. No market prices or offers.
for (const [level,lines] of [
  ['basic pocket kokuyo','energel muji acro frixion lumograph mono ruler mild boss flags clips'],
  ['md claire','graphgear kuru ohto stencil pouch inkwater inkpel'],
  ['index classic rhodia stalogy date','kaweco safari pilot twsbi rot inkblue'],
  ['traveler filofax plotter','pelikan cover']
].entries()) {
  for (const [index,ids] of lines.entries()) {
    for (const id of ids.split(' ')) {
      const book=!index;
      const item=(book?stationeryBooks:stationeryTools).find(x=>x.id===id);
      workGear.set(id,{...item,book,level});
    }
  }
}
const workAlternatives={
  index:'claire',md:'rhodia',pocket:'date',classic:'index',date:'pocket',basic:'kokuyo',
  rhodia:'claire',claire:'md',stalogy:'index',traveler:'plotter',filofax:'plotter',plotter:'filofax',kokuyo:'basic',
  energel:'muji',muji:'ohto',acro:'energel',safari:'pilot',frixion:'kuru',lumograph:'graphgear',
  graphgear:'rot',mono:'frixion',ruler:'stencil',mild:'boss',boss:'mild',flags:'clips',
  kaweco:'safari',twsbi:'pelikan',pelikan:'twsbi',pilot:'safari',rot:'graphgear',kuru:'graphgear',
  ohto:'muji',pouch:'clips',stencil:'ruler',clips:'flags',cover:'traveler',inkblue:'inkwater',inkwater:'inkpel',inkpel:'inkblue'
};

const workInks=Object.freeze({
  inkwater:{hex:'#2f4796',name:'Waterman Serenity Blue',seconds:20,water:'Средняя',url:'https://mountainofink.com/blog/waterman-serenity-blue'},
  inkblue:{hex:'#007fae',name:'Pilot Iroshizuku Kon-peki',seconds:15,water:'Низкая',url:'https://mountainofink.com/blog/pilot-iroshizuku-kon-peki'},
  inkpel:{hex:'#48429c',name:'Pelikan 4001 Royal Blue',seconds:40,water:'Средняя',url:'https://mountainofink.com/blog/pelikan-royal-blue'}
});
const workPapers={
  md:['В пробе Midori MD след части инструментов просвечивал с обратной стороны. При письме ручками и выделении маркерами автор не заметила сквозных пятен.','https://mountainofink.com/blog/midori-md-notebook'],
  index:['На листах Leuchtturm1917 штрихи обычных ручек слегка или умеренно просвечивали. Следы перманентного маркера Sharpie прошли насквозь.','https://mountainofink.com/blog/notebook-review-leuchtturm-1917-notebook']
};
