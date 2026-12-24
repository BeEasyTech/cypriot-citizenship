import type { Gender } from '../types'
import { CITIES, COUNTRIES, DESTINATIONS, type KnownPlace, type PlaceValue } from '../lib/grammar'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Profile = Record<string, any>

export interface NameValue {
  gr?: string
  en?: string
}

export interface Child {
  id: string
  name?: NameValue
  gender?: Gender
  birthDate?: string
  birthPlace?: PlaceValue
  school?: string
  schoolName?: string
}

/* ------------------------------------------------ варианты с греческими формами */

/** Фраза, зависящая от рода говорящего. */
export interface GTri {
  gr: string
  grF?: string
  en: string
  ru: string
}

export interface Choice<T = GTri> {
  value: string
  label: string
  t: T
}

const c = <T,>(value: string, label: string, t: T): Choice<T> => ({ value, label, t })
const g = (gr: string, en: string, ru: string, grF?: string): GTri => ({ gr, grF, en, ru })

export const MOVE_REASONS: Choice[] = [
  c('work', 'Работа / релокация', g('Μετακόμισα στην Κύπρο για δουλειά. Η εταιρεία μου έχει γραφείο εδώ.', 'I moved to Cyprus for work. My company has an office here.', 'Я переехал(а) на Кипр из-за работы. У моей компании здесь офис.')),
  c('family', 'Вместе с семьёй', g('Ήρθαμε με την οικογένειά μου, για να ζήσουμε σε ένα ήρεμο μέρος.', 'We came as a family, to live in a calm place.', 'Мы приехали всей семьёй, чтобы жить в спокойном месте.')),
  c('safety', 'Безопасность', g('Η Κύπρος είναι ασφαλής χώρα, ιδανική για οικογένεια με παιδιά.', 'Cyprus is a safe country, ideal for a family with children.', 'Кипр — безопасная страна, идеальная для семьи с детьми.')),
  c('climate', 'Климат и море', g('Μου αρέσει πολύ το κλίμα, ο ήλιος και η θάλασσα.', 'I really like the climate, the sun and the sea.', 'Мне очень нравится климат, солнце и море.')),
  c('business', 'Свой бизнес', g('Άνοιξα τη δική μου εταιρεία εδώ.', 'I opened my own company here.', 'Я открыл(а) здесь свою компанию.')),
  c('love', 'Влюбился(-лась) в Кипр', g('Ήρθα πρώτα για διακοπές και ερωτεύτηκα την Κύπρο.', 'I first came on holiday and fell in love with Cyprus.', 'Сначала я приехал(а) в отпуск и влюбился(-лась) в Кипр.')),
  c('spouse', 'Супруг(а) работает здесь', g('Ο άντρας μου βρήκε δουλειά εδώ και ήρθαμε μαζί.', 'My husband found a job here and we came together.', 'Мой муж нашёл здесь работу, и мы приехали вместе.', 'Ο άντρας μου βρήκε δουλειά εδώ και ήρθαμε μαζί.')),
]

export const WORK_STATUS: Choice<null>[] = [
  c('employee', 'Работаю в компании на Кипре', null),
  c('remote', 'Удалённо на иностранную компанию', null),
  c('own', 'Свой бизнес', null),
  c('none', 'Не работаю', null),
]

export const JOBS: Choice[] = [
  c('dev', 'Программист', g('προγραμματιστής', 'software developer', 'программист', 'προγραμματίστρια')),
  c('eng', 'Инженер', g('μηχανικός', 'engineer', 'инженер', 'μηχανικός')),
  c('qa', 'Тестировщик', g('ελεγκτής λογισμικού', 'QA engineer', 'тестировщик', 'ελέγκτρια λογισμικού')),
  c('pm', 'Менеджер проектов', g('διευθυντής έργων', 'project manager', 'менеджер проектов', 'διευθύντρια έργων')),
  c('manager', 'Руководитель / менеджер', g('διευθυντής', 'manager', 'руководитель', 'διευθύντρια')),
  c('design', 'Дизайнер', g('σχεδιαστής', 'designer', 'дизайнер', 'σχεδιάστρια')),
  c('analyst', 'Аналитик', g('αναλυτής', 'analyst', 'аналитик', 'αναλύτρια')),
  c('marketing', 'Маркетолог', g('υπεύθυνος μάρκετινγκ', 'marketing specialist', 'маркетолог', 'υπεύθυνη μάρκετινγκ')),
  c('sales', 'Продажи', g('πωλητής', 'salesperson', 'менеджер по продажам', 'πωλήτρια')),
  c('accountant', 'Бухгалтер', g('λογιστής', 'accountant', 'бухгалтер', 'λογίστρια')),
  c('lawyer', 'Юрист', g('δικηγόρος', 'lawyer', 'юрист', 'δικηγόρος')),
  c('doctor', 'Врач', g('γιατρός', 'doctor', 'врач', 'γιατρός')),
  c('teacher', 'Учитель', g('δάσκαλος', 'teacher', 'учитель', 'δασκάλα')),
  c('hr', 'HR', g('υπεύθυνος προσωπικού', 'HR specialist', 'HR-специалист', 'υπεύθυνη προσωπικού')),
  c('owner', 'Владелец бизнеса', g('επιχειρηματίας', 'business owner', 'предприниматель', 'επιχειρηματίας')),
]

export const JOB_DUTIES: Choice[] = [
  c('code', 'Пишу код / приложения', g('Γράφω κώδικα και φτιάχνω εφαρμογές.', 'I write code and build applications.', 'Пишу код и делаю приложения.')),
  c('team', 'Руковожу командой', g('Είμαι υπεύθυνος για μια ομάδα και οργανώνω τη δουλειά της.', 'I am responsible for a team and organise its work.', 'Я отвечаю за команду и организую её работу.', 'Είμαι υπεύθυνη για μια ομάδα και οργανώνω τη δουλειά της.')),
  c('clients', 'Работаю с клиентами', g('Μιλάω με πελάτες και λύνω τα προβλήματά τους.', 'I talk to clients and solve their problems.', 'Общаюсь с клиентами и решаю их проблемы.')),
  c('design', 'Делаю дизайн', g('Σχεδιάζω ιστοσελίδες και εφαρμογές.', 'I design websites and applications.', 'Проектирую сайты и приложения.')),
  c('test', 'Тестирую', g('Ελέγχω τις εφαρμογές και βρίσκω λάθη.', 'I test applications and find bugs.', 'Проверяю приложения и нахожу ошибки.')),
  c('finance', 'Финансы и отчёты', g('Ετοιμάζω οικονομικές αναφορές και ελέγχω τα έξοδα.', 'I prepare financial reports and check expenses.', 'Готовлю финансовые отчёты и проверяю расходы.')),
  c('meetings', 'Много встреч и планирования', g('Έχω πολλές συναντήσεις και κάνω τον προγραμματισμό.', 'I have many meetings and do the planning.', 'У меня много встреч, и я занимаюсь планированием.')),
  c('computer', 'Работаю за компьютером', g('Δουλεύω κυρίως στον υπολογιστή.', 'I mostly work on the computer.', 'В основном работаю за компьютером.')),
]

/** Место работы на Кипре (даты — как в выписке соцстраха). from/to: «ГГГГ-ММ», пустой to — работаю сейчас. */
export interface CyJob {
  id: string
  employer?: string
  from?: string
  to?: string
}

/** Банки: t.gr — «в каком банке» (στην …), t.en/ru — название. */
export const BANKS: Choice[] = [
  c('boc', 'Bank of Cyprus', g('στην Τράπεζα Κύπρου', 'Bank of Cyprus', 'Bank of Cyprus')),
  c('hellenic', 'Hellenic Bank', g('στην Ελληνική Τράπεζα', 'Hellenic Bank', 'Hellenic Bank')),
  c('eurobank', 'Eurobank', g('στην Eurobank', 'Eurobank', 'Eurobank')),
  c('alpha', 'Alpha Bank', g('στην Alpha Bank', 'Alpha Bank', 'Alpha Bank')),
  c('astro', 'AstroBank', g('στην AstroBank', 'AstroBank', 'AstroBank')),
  c('revolut', 'Revolut', g('στη Revolut', 'Revolut', 'Revolut')),
]

/** ВНЖ родственников на Кипре: фраза про одного человека и про нескольких. */
export const RELATIVES_PERMITS: Choice<{ one: GTri; many: GTri }>[] = [
  c('citizen', 'Граждане Кипра', {
    one: g('Είναι Κύπριος πολίτης.', 'He or she is a Cypriot citizen.', 'Он(а) гражданин(-ка) Кипра.'),
    many: g('Είναι Κύπριοι πολίτες.', 'They are Cypriot citizens.', 'Они граждане Кипра.'),
  }),
  c('eu', 'Граждане ЕС', {
    one: g('Είναι πολίτης της Ευρωπαϊκής Ένωσης.', 'He or she is an EU citizen.', 'Он(а) гражданин(-ка) ЕС.'),
    many: g('Είναι πολίτες της Ευρωπαϊκής Ένωσης.', 'They are EU citizens.', 'Они граждане ЕС.'),
  }),
  c('permanent', 'ПМЖ', {
    one: g('Έχει άδεια μόνιμης διαμονής.', 'He or she has a permanent residence permit.', 'У него (неё) постоянный вид на жительство.'),
    many: g('Έχουν άδεια μόνιμης διαμονής.', 'They have a permanent residence permit.', 'У них постоянный вид на жительство.'),
  }),
  c('work', 'ВНЖ с правом работы', {
    one: g('Έχει άδεια διαμονής και εργασίας.', 'He or she has a residence and work permit.', 'У него (неё) вид на жительство с правом работы.'),
    many: g('Έχουν άδεια διαμονής και εργασίας.', 'They have a residence and work permit.', 'У них вид на жительство с правом работы.'),
  }),
  c('temp', 'Временный ВНЖ (pink slip)', {
    one: g('Έχει άδεια προσωρινής διαμονής.', 'He or she has a temporary residence permit.', 'У него (неё) временный вид на жительство.'),
    many: g('Έχουν άδεια προσωρινής διαμονής.', 'They have a temporary residence permit.', 'У них временный вид на жительство.'),
  }),
  c('protection', 'Временная защита (украинцы)', {
    one: g('Έχει καθεστώς προσωρινής προστασίας.', 'He or she has temporary protection status.', 'У него (неё) статус временной защиты.'),
    many: g('Έχουν καθεστώς προσωρινής προστασίας.', 'They have temporary protection status.', 'У них статус временной защиты.'),
  }),
]

export const INVESTMENTS: Choice<null>[] = [
  c('none', 'Нет', null),
  c('stocks', 'Акции / фонды', null),
  c('deposit', 'Депозит в банке', null),
  c('realty', 'Недвижимость', null),
]

export const MARITAL: Choice<null>[] = [
  c('married', 'Женат / замужем', null),
  c('single', 'Не женат / не замужем', null),
  c('divorced', 'В разводе', null),
  c('partner', 'Гражданский брак', null),
  c('widowed', 'Вдовец / вдова', null),
]

export const SCHOOLS: Choice[] = [
  c('home', 'Ещё маленький, дома', g('είναι ακόμα μικρό και μένει στο σπίτι', 'is still small and stays at home', 'ещё маленький и сидит дома')),
  c('nursery', 'Ясли / детский сад', g('πηγαίνει στον παιδικό σταθμό', 'goes to nursery', 'ходит в ясли')),
  c('kinder', 'Νηπιαγωγείο (подготовка)', g('πηγαίνει στο νηπιαγωγείο', 'goes to kindergarten', 'ходит в подготовительную группу')),
  c('primary', 'Начальная школа (Δημοτικό)', g('πηγαίνει στο δημοτικό', 'goes to primary school', 'ходит в начальную школу')),
  c('gymnasio', 'Средняя школа (Γυμνάσιο)', g('πηγαίνει στο γυμνάσιο', 'goes to secondary school', 'учится в средней школе')),
  c('lyceum', 'Старшая школа (Λύκειο)', g('πηγαίνει στο λύκειο', 'goes to high school', 'учится в старшей школе')),
  c('uni', 'Университет', g('σπουδάζει στο πανεπιστήμιο', 'studies at university', 'учится в университете')),
  c('adult', 'Взрослый, работает', g('είναι μεγάλος και δουλεύει', 'is grown up and works', 'взрослый и работает', 'είναι μεγάλη και δουλεύει')),
]

export const PARENT_STATUS: Choice<null>[] = [
  c('works', 'Работает', null),
  c('retired', 'На пенсии', null),
  c('deceased', 'Умер(ла)', null),
]

export const LANGUAGES: Choice[] = [
  c('ru', 'Русский', g('ρωσικά', 'Russian', 'русский')),
  c('uk', 'Украинский', g('ουκρανικά', 'Ukrainian', 'украинский')),
  c('en', 'Английский', g('αγγλικά', 'English', 'английский')),
  c('de', 'Немецкий', g('γερμανικά', 'German', 'немецкий')),
  c('fr', 'Французский', g('γαλλικά', 'French', 'французский')),
  c('es', 'Испанский', g('ισπανικά', 'Spanish', 'испанский')),
  c('he', 'Иврит', g('εβραϊκά', 'Hebrew', 'иврит')),
  c('ka', 'Грузинский', g('γεωργιανά', 'Georgian', 'грузинский')),
  c('hy', 'Армянский', g('αρμενικά', 'Armenian', 'армянский')),
  c('kk', 'Казахский', g('καζακικά', 'Kazakh', 'казахский')),
]

export const GREEK_WHERE: Choice[] = [
  c('teacher', 'С репетитором', g('Κάνω μαθήματα με δασκάλα δύο φορές την εβδομάδα.', 'I have lessons with a teacher twice a week.', 'Занимаюсь с преподавателем два раза в неделю.')),
  c('school', 'Языковые курсы', g('Πηγαίνω σε σχολή ξένων γλωσσών.', 'I go to a language school.', 'Хожу на языковые курсы.')),
  c('state', 'Государственные курсы', g('Κάνω μαθήματα στα κρατικά Επιμορφωτικά Κέντρα.', 'I take classes at the state Adult Education Centres.', 'Занимаюсь на государственных курсах для взрослых.')),
  c('online', 'Онлайн', g('Κάνω μαθήματα online και μαθαίνω με εφαρμογές.', 'I take online lessons and learn with apps.', 'Занимаюсь онлайн и учу с приложениями.')),
  c('self', 'Сам(а)', g('Μαθαίνω μόνος μου, με βιβλία και εφαρμογές.', 'I learn by myself with books and apps.', 'Учу сам(а) по книгам и приложениям.', 'Μαθαίνω μόνη μου, με βιβλία και εφαρμογές.')),
]

export interface Hobby {
  /** Глагольная фраза, 1 л. ед. ч.: «κολυμπάω» */
  verb: GTri
  /** Существительное с артиклем: «το κολύμπι» */
  noun: GTri
}
const h = (verb: GTri, noun: GTri): Hobby => ({ verb, noun })

export const HOBBIES: Choice<Hobby>[] = [
  c('swim', 'Плавание', h(g('κολυμπάω', 'I swim', 'плаваю'), g('το κολύμπι', 'swimming', 'плавание'))),
  c('gym', 'Спортзал', h(g('πηγαίνω στο γυμναστήριο', 'I go to the gym', 'хожу в спортзал'), g('η γυμναστική', 'working out', 'фитнес'))),
  c('yoga', 'Йога', h(g('κάνω γιόγκα', 'I do yoga', 'занимаюсь йогой'), g('η γιόγκα', 'yoga', 'йога'))),
  c('run', 'Бег', h(g('τρέχω δίπλα στη θάλασσα', 'I run by the sea', 'бегаю вдоль моря'), g('το τρέξιμο', 'running', 'бег'))),
  c('hike', 'Походы в горы', h(g('κάνω πεζοπορία στο Τρόοδος', 'I go hiking in Troodos', 'хожу в походы в Троодосе'), g('η πεζοπορία', 'hiking', 'пешие походы'))),
  c('bike', 'Велосипед', h(g('κάνω ποδήλατο', 'I cycle', 'катаюсь на велосипеде'), g('η ποδηλασία', 'cycling', 'велоспорт'))),
  c('tennis', 'Теннис', h(g('παίζω τένις', 'I play tennis', 'играю в теннис'), g('το τένις', 'tennis', 'теннис'))),
  c('padel', 'Падел', h(g('παίζω πάντελ', 'I play padel', 'играю в падел'), g('το πάντελ', 'padel', 'падел'))),
  c('football', 'Футбол', h(g('παίζω ποδόσφαιρο', 'I play football', 'играю в футбол'), g('το ποδόσφαιρο', 'football', 'футбол'))),
  c('dive', 'Дайвинг', h(g('κάνω καταδύσεις', 'I go diving', 'занимаюсь дайвингом'), g('οι καταδύσεις', 'diving', 'дайвинг'))),
  c('read', 'Чтение', h(g('διαβάζω βιβλία', 'I read books', 'читаю книги'), g('το διάβασμα', 'reading', 'чтение'))),
  c('cook', 'Готовка', h(g('μαγειρεύω', 'I cook', 'готовлю'), g('η μαγειρική', 'cooking', 'кулинария'))),
  c('travel', 'Путешествия по Кипру', h(g('ταξιδεύω σε όλη την Κύπρο', 'I travel all over Cyprus', 'путешествую по всему Кипру'), g('τα ταξίδια', 'travelling', 'путешествия'))),
  c('photo', 'Фотография', h(g('βγάζω φωτογραφίες', 'I take photos', 'фотографирую'), g('η φωτογραφία', 'photography', 'фотография'))),
  c('fish', 'Рыбалка', h(g('ψαρεύω', 'I go fishing', 'рыбачу'), g('το ψάρεμα', 'fishing', 'рыбалка'))),
  c('paint', 'Рисование', h(g('ζωγραφίζω', 'I paint', 'рисую'), g('η ζωγραφική', 'painting', 'живопись'))),
  c('dance', 'Танцы', h(g('χορεύω', 'I dance', 'танцую'), g('ο χορός', 'dancing', 'танцы'))),
  c('music', 'Музыка (гитара)', h(g('παίζω κιθάρα', 'I play the guitar', 'играю на гитаре'), g('η μουσική', 'music', 'музыка'))),
  c('garden', 'Сад', h(g('ασχολούμαι με τον κήπο', 'I do gardening', 'занимаюсь садом'), g('η κηπουρική', 'gardening', 'садоводство'))),
  c('chess', 'Шахматы', h(g('παίζω σκάκι', 'I play chess', 'играю в шахматы'), g('το σκάκι', 'chess', 'шахматы'))),
  c('movies', 'Кино', h(g('βλέπω ταινίες', 'I watch films', 'смотрю фильмы'), g('ο κινηματογράφος', 'cinema', 'кино'))),
  c('dog', 'Прогулки с собакой', h(g('βγάζω βόλτα τον σκύλο μου', 'I walk my dog', 'гуляю с собакой'), g('οι βόλτες με τον σκύλο', 'walks with the dog', 'прогулки с собакой'))),
  c('volunteer', 'Волонтёрство', h(g('κάνω εθελοντισμό', 'I volunteer', 'занимаюсь волонтёрством'), g('ο εθελοντισμός', 'volunteering', 'волонтёрство'))),
]

export interface Food {
  /** С артиклем, для «Το αγαπημένο μου φαγητό είναι …» */
  nom: GTri
  /** Без артикля, для «Τρώω συχνά …» */
  acc: string
}
export const FOODS: Choice<Food>[] = [
  c('halloumi', 'Халлуми', { nom: g('το χαλλούμι', 'halloumi', 'халлуми'), acc: 'χαλλούμι' }),
  c('souvlaki', 'Сувлаки', { nom: g('το σουβλάκι', 'souvlaki', 'сувлаки'), acc: 'σουβλάκια' }),
  c('sheftalia', 'Шефталья', { nom: g('η σεφταλιά', 'sheftalia', 'шефталья'), acc: 'σεφταλιές' }),
  c('kleftiko', 'Клефтико', { nom: g('το κλέφτικο', 'kleftiko', 'клефтико'), acc: 'κλέφτικο' }),
  c('moussaka', 'Мусака', { nom: g('ο μουσακάς', 'moussaka', 'мусака'), acc: 'μουσακά' }),
  c('koupepia', 'Купепья (долма)', { nom: g('τα κουπέπια', 'koupepia', 'купепья (долма)'), acc: 'κουπέπια' }),
  c('meze', 'Мезе', { nom: g('ο κυπριακός μεζές', 'Cypriot meze', 'кипрское мезе'), acc: 'μεζέ' }),
  c('afelia', 'Афелия', { nom: g('η αφέλια', 'afelia', 'афелия'), acc: 'αφέλια' }),
  c('stifado', 'Стифадо', { nom: g('το στιφάδο', 'stifado', 'стифадо'), acc: 'στιφάδο' }),
  c('makaronia', 'Макаронья ту фурну', { nom: g('τα μακαρόνια του φούρνου', 'baked pasta', 'макароны из духовки'), acc: 'μακαρόνια του φούρνου' }),
  c('salad', 'Деревенский салат', { nom: g('η χωριάτικη σαλάτα', 'village salad', 'деревенский салат'), acc: 'χωριάτικη σαλάτα' }),
  c('fish', 'Рыба', { nom: g('το φρέσκο ψάρι', 'fresh fish', 'свежая рыба'), acc: 'φρέσκο ψάρι' }),
  c('loukoumades', 'Лукумадес', { nom: g('οι λουκουμάδες', 'loukoumades', 'лукумадес'), acc: 'λουκουμάδες' }),
  c('flaouna', 'Флаунес', { nom: g('οι φλαούνες', 'flaounes', 'флаунес'), acc: 'φλαούνες' }),
  c('kolokasi', 'Колокаси', { nom: g('το κολοκάσι', 'kolokasi', 'колокаси'), acc: 'κολοκάσι' }),
]

export const RELIGION: Choice[] = [
  c('orthodox', 'Православный(-ая)', g('Είμαι χριστιανός ορθόδοξος.', 'I am an Orthodox Christian.', 'Я православный(-ая) христианин(-ка).', 'Είμαι χριστιανή ορθόδοξη.')),
  c('christian', 'Христианин (другая конфессия)', g('Είμαι χριστιανός.', 'I am a Christian.', 'Я христианин(-ка).', 'Είμαι χριστιανή.')),
  c('jewish', 'Иудаизм', g('Είμαι Εβραίος.', 'I am Jewish.', 'Я иудей(-ка).', 'Είμαι Εβραία.')),
  c('muslim', 'Ислам', g('Είμαι μουσουλμάνος.', 'I am Muslim.', 'Я мусульманин(-ка).', 'Είμαι μουσουλμάνα.')),
  c('none', 'Не религиозен(-на)', g('Δεν είμαι πολύ θρησκευόμενος, αλλά σέβομαι όλες τις θρησκείες.', 'I am not very religious, but I respect all religions.', 'Я не очень религиозен(-зна), но уважаю все религии.', 'Δεν είμαι πολύ θρησκευόμενη, αλλά σέβομαι όλες τις θρησκείες.')),
]

export const CHURCH_FREQ: Choice[] = [
  c('sunday', 'Каждое воскресенье', g('Ναι, πηγαίνω στην εκκλησία κάθε Κυριακή.', 'Yes, I go to church every Sunday.', 'Да, хожу в церковь каждое воскресенье.')),
  c('often', 'Иногда', g('Ναι, πηγαίνω στην εκκλησία μερικές φορές τον μήνα.', 'Yes, I go to church a few times a month.', 'Да, хожу в церковь несколько раз в месяц.')),
  c('holidays', 'По большим праздникам', g('Πηγαίνω στην εκκλησία στις μεγάλες γιορτές, τα Χριστούγεννα και το Πάσχα.', 'I go to church on the big holidays, Christmas and Easter.', 'Хожу в церковь по большим праздникам — на Рождество и Пасху.')),
  c('never', 'Не хожу', g('Όχι, δεν πηγαίνω συχνά στην εκκλησία.', 'No, I don\'t often go to church.', 'Нет, я нечасто хожу в церковь.')),
]

export const LIKE_CY: Choice[] = [
  c('climate', 'Климат', g('Μου αρέσει το κλίμα. Έχει ήλιο σχεδόν όλο τον χρόνο.', 'I like the climate. It is sunny almost all year.', 'Мне нравится климат. Солнце почти весь год.')),
  c('sea', 'Море', g('Λατρεύω τη θάλασσα και τις παραλίες.', 'I love the sea and the beaches.', 'Обожаю море и пляжи.')),
  c('people', 'Люди', g('Οι Κύπριοι είναι φιλικοί και φιλόξενοι άνθρωποι.', 'Cypriots are friendly and hospitable people.', 'Киприоты — дружелюбные и гостеприимные люди.')),
  c('safety', 'Безопасность', g('Η Κύπρος είναι ασφαλής χώρα.', 'Cyprus is a safe country.', 'Кипр — безопасная страна.')),
  c('nature', 'Природа', g('Η φύση είναι πανέμορφη, και η θάλασσα και τα βουνά.', 'The nature is beautiful, both the sea and the mountains.', 'Природа прекрасная — и море, и горы.')),
  c('food', 'Кухня', g('Μου αρέσει πολύ η κυπριακή κουζίνα.', 'I really like Cypriot cuisine.', 'Мне очень нравится кипрская кухня.')),
  c('calm', 'Спокойная жизнь', g('Η ζωή εδώ είναι πιο ήρεμη.', 'Life here is calmer.', 'Жизнь здесь спокойнее.')),
  c('kids', 'Хорошо для детей', g('Είναι ιδανικό μέρος για να μεγαλώσουν τα παιδιά.', 'It is an ideal place for children to grow up.', 'Это идеальное место, чтобы растить детей.')),
  c('history', 'История и культура', g('Η Κύπρος έχει πλούσια ιστορία και πολιτισμό.', 'Cyprus has a rich history and culture.', 'У Кипра богатая история и культура.')),
]

export const HOUSE_TYPE: Choice[] = [
  c('flat', 'Квартира', g('διαμέρισμα', 'an apartment', 'квартира')),
  c('house', 'Дом (μονοκατοικία)', g('μονοκατοικία', 'a detached house', 'частный дом')),
  c('maisonette', 'Таунхаус (μεζονέτα)', g('μεζονέτα', 'a maisonette', 'таунхаус')),
]

export const TENURE: Choice<null>[] = [
  c('rent', 'Снимаю', null),
  c('own', 'Своё жильё', null),
]

export const MONEY_SOURCES: Choice[] = [
  c('savings', 'Сбережения', g('από τις οικονομίες μου', 'from my savings', 'из моих сбережений')),
  c('sold', 'Продал(а) жильё на родине', g('από την πώληση του διαμερίσματός μου στη χώρα μου', 'from selling my apartment in my country', 'от продажи квартиры на родине')),
  c('loan', 'Кредит в банке', g('από δάνειο της τράπεζας', 'from a bank loan', 'из банковского кредита')),
  c('salary', 'Зарплата', g('από τον μισθό μου', 'from my salary', 'из моей зарплаты')),
]

export const OLD_HOME: Choice<null>[] = [
  c('sold', 'Продал(а)', null),
  c('kept', 'Осталось', null),
  c('never', 'Своего не было', null),
]

export const PASSPORT_REASONS: Choice[] = [
  c('belong', 'Стать полноправным членом общества', g('θέλω να είμαι πλήρες μέλος της κυπριακής κοινωνίας, γιατί η Κύπρος είναι το σπίτι μου', 'I want to be a full member of Cypriot society, because Cyprus is my home', 'я хочу быть полноправным членом кипрского общества, потому что Кипр — мой дом')),
  c('vote', 'Голосовать', g('θέλω να ψηφίζω στις εκλογές και να συμμετέχω στη ζωή της χώρας', 'I want to vote in elections and take part in the life of the country', 'я хочу голосовать на выборах и участвовать в жизни страны')),
  c('kids', 'Будущее детей', g('θέλω τα παιδιά μου να έχουν ένα ασφαλές μέλλον εδώ', 'I want my children to have a secure future here', 'я хочу, чтобы у моих детей было надёжное будущее здесь')),
  c('futureKids', 'Стабильность и будущее детей, которых планируем', g('θέλω σταθερότητα για την οικογένειά μου και να είμαι σίγουρος για το μέλλον των παιδιών που θέλουμε να κάνουμε', 'I want stability for my family and to be sure about the future of the children we want to have', 'я хочу стабильности для семьи и уверенности в будущем детей, которых мы планируем', 'θέλω σταθερότητα για την οικογένειά μου και να είμαι σίγουρη για το μέλλον των παιδιών που θέλουμε να κάνουμε')),
  c('stability', 'Стабильность (без продления ВНЖ)', g('θέλω σταθερότητα, χωρίς να ανανεώνω την άδεια διαμονής', 'I want stability, without renewing my residence permit', 'я хочу стабильности, без продления вида на жительство')),
  c('travel', 'Свободно путешествовать', g('θέλω να ταξιδεύω πιο εύκολα με την οικογένειά μου', 'I want to travel more easily with my family', 'я хочу свободнее путешествовать с семьёй')),
]

export const BENEFITS: Choice[] = [
  c('taxes', 'Плачу налоги', g('Πληρώνω φόρους και κοινωνικές ασφαλίσεις στην Κύπρο.', 'I pay taxes and social insurance in Cyprus.', 'Я плачу налоги и соцстрах на Кипре.')),
  c('it', 'Развиваю IT/экономику', g('Δουλεύω στον τομέα της τεχνολογίας και βοηθάω την οικονομία της Κύπρου.', 'I work in technology and help the economy of Cyprus.', 'Я работаю в сфере технологий и помогаю экономике Кипра.')),
  c('jobs', 'Создаю рабочие места', g('Έχω δική μου εταιρεία και δίνω δουλειά σε Κύπριους.', 'I have my own company and give jobs to Cypriots.', 'У меня своя компания, и я даю работу киприотам.')),
  c('spend', 'Трачу деньги здесь', g('Ξοδεύω τα χρήματά μου εδώ, στην Κύπρο.', 'I spend my money here, in Cyprus.', 'Я трачу свои деньги здесь, на Кипре.')),
  c('experience', 'Делюсь опытом', g('Μπορώ να μοιραστώ τις γνώσεις και την εμπειρία μου.', 'I can share my knowledge and experience.', 'Я могу делиться знаниями и опытом.')),
  c('volunteer', 'Волонтёрство', g('Κάνω εθελοντισμό και βοηθάω όπου μπορώ.', 'I volunteer and help where I can.', 'Я занимаюсь волонтёрством и помогаю, где могу.')),
  c('kids', 'Дети растут здесь', g('Τα παιδιά μου μεγαλώνουν εδώ και στο μέλλον θα προσφέρουν κι αυτά στην Κύπρο.', 'My children are growing up here and in the future they will also contribute to Cyprus.', 'Мои дети растут здесь и в будущем тоже будут приносить пользу Кипру.')),
]

export const MET_PLACES: Choice[] = [
  c('work', 'На работе', g('στη δουλειά', 'at work', 'на работе')),
  c('neighbours', 'Соседи', g('είμαστε γείτονες', 'we are neighbours', 'мы соседи')),
  c('school', 'В школе детей', g('στο σχολείο των παιδιών μας', 'at our children\'s school', 'в школе наших детей')),
  c('gym', 'В спортзале', g('στο γυμναστήριο', 'at the gym', 'в спортзале')),
  c('greek', 'На курсах греческого', g('στα μαθήματα ελληνικών', 'at Greek lessons', 'на курсах греческого')),
  c('friends', 'Через друзей', g('μέσα από κοινούς φίλους', 'through mutual friends', 'через общих друзей')),
  c('church', 'В церкви', g('στην εκκλησία', 'at church', 'в церкви')),
]

export const WORK_MODE: Choice<null>[] = [
  c('office', 'В офисе', null),
  c('remote', 'Из дома', null),
  c('hybrid', 'Гибрид', null),
]

/* ------------------------------------------------ поездки, документы, быт */

export const PERMITS: Choice[] = [
  c('temp', 'Временный ВНЖ (pink slip)', g('Έχω άδεια προσωρινής διαμονής.', 'I have a temporary residence permit.', 'У меня временный вид на жительство.')),
  c('work', 'ВНЖ с правом работы', g('Έχω άδεια διαμονής και εργασίας.', 'I have a residence and work permit.', 'У меня вид на жительство с правом работы.')),
  c('permanent', 'ПМЖ (permanent residence)', g('Έχω άδεια μόνιμης διαμονής.', 'I have a permanent residence permit.', 'У меня постоянный вид на жительство.')),
  c('eu', 'Гражданин ЕС (yellow slip)', g('Είμαι πολίτης της Ευρωπαϊκής Ένωσης και έχω βεβαίωση εγγραφής.', 'I am an EU citizen and I have a registration certificate.', 'Я гражданин(-ка) ЕС, у меня есть регистрационная справка.')),
  c('family', 'Член семьи гражданина ЕС', g('Έχω κάρτα διαμονής μέλους οικογένειας πολίτη της Ένωσης.', 'I have a residence card as a family member of an EU citizen.', 'У меня карта резидента члена семьи гражданина ЕС.')),
]

export const VISIT_HOME: Choice[] = [
  c('yearly', 'Раз в год', g('Πηγαίνω μία φορά τον χρόνο, για να δω τους γονείς μου.', 'I go once a year to see my parents.', 'Езжу раз в год, чтобы повидать родителей.')),
  c('twice', 'Пару раз в год', g('Πηγαίνω δύο φορές τον χρόνο, για να δω την οικογένειά μου.', 'I go twice a year to see my family.', 'Езжу два раза в год, чтобы повидать семью.')),
  c('rarely', 'Редко', g('Πηγαίνω πολύ σπάνια. Συνήθως οι γονείς μου έρχονται εδώ.', 'I go very rarely. Usually my parents come here.', 'Езжу очень редко. Обычно родители приезжают сюда.')),
  c('never', 'Не езжу', g('Όχι, δεν έχω πάει από τότε που μετακόμισα.', 'No, I haven\'t been there since I moved.', 'Нет, не ездил(а) туда с тех пор, как переехал(а).')),
]

export const TRIP_WHY: Choice[] = [
  c('holiday', 'Отпуск', g('για διακοπές', 'on holiday', 'в отпуске')),
  c('family', 'Навестить семью', g('για να δω την οικογένειά μου', 'to see my family', 'в гостях у семьи')),
  c('work', 'По работе', g('για δουλειά', 'for work', 'в командировке')),
]

export interface FavPlace { name: GTri; why: GTri }
export const FAV_PLACES: Choice<FavPlace>[] = [
  c('troodos', 'Троодос', { name: g('το Τρόοδος', 'Troodos', 'Троодос'), why: g('Μου αρέσει να περπατάω στο δάσος. Τον χειμώνα έχει και χιόνι.', 'I like walking in the forest. In winter there is even snow.', 'Люблю гулять по лесу. Зимой там бывает даже снег.') }),
  c('akamas', 'Акамас', { name: g('ο Ακάμας', 'Akamas', 'Акамас'), why: g('Η φύση είναι άγρια και πανέμορφη και η θάλασσα είναι πεντακάθαρη.', 'The nature is wild and beautiful and the sea is crystal clear.', 'Природа дикая и красивая, а море кристально чистое.') }),
  c('paphos', 'Пафос', { name: g('η Πάφος', 'Paphos', 'Пафос'), why: g('Έχει πολλή ιστορία, αρχαία μνημεία και ένα ωραίο λιμάνι.', 'It has a lot of history, ancient monuments and a nice harbour.', 'Там много истории, древние памятники и красивая гавань.') }),
  c('lefkara', 'Лефкара', { name: g('τα Λεύκαρα', 'Lefkara', 'Лефкара'), why: g('Είναι ένα όμορφο παραδοσιακό χωριό, γνωστό για τις δαντέλες του.', 'It is a beautiful traditional village, famous for its lace.', 'Это красивая традиционная деревня, известная своим кружевом.') }),
  c('omodos', 'Омодос', { name: g('το Όμοδος', 'Omodos', 'Омодос'), why: g('Είναι ένα γραφικό χωριό με καλό κρασί και ένα ωραίο μοναστήρι.', 'It is a picturesque village with good wine and a lovely monastery.', 'Это живописная деревня с хорошим вином и красивым монастырём.') }),
  c('ayianapa', 'Айя-Напа', { name: g('η Αγία Νάπα', 'Ayia Napa', 'Айя-Напа'), why: g('Έχει τις πιο ωραίες παραλίες της Κύπρου.', 'It has the most beautiful beaches in Cyprus.', 'Там самые красивые пляжи Кипра.') }),
  c('molos', 'Набережная Молос', { name: g('ο Μόλος στη Λεμεσό', 'the Molos promenade in Limassol', 'набережная Молос в Лимассоле'), why: g('Μου αρέσει να περπατάω δίπλα στη θάλασσα το βράδυ.', 'I like walking by the sea in the evening.', 'Люблю гулять вдоль моря вечером.') }),
  c('kourion', 'Курион', { name: g('το Κούριο', 'Kourion', 'Курион'), why: g('Είναι ένας αρχαίος χώρος με ένα θέατρο πάνω από τη θάλασσα.', 'It is an ancient site with a theatre above the sea.', 'Это античный город с театром над морем.') }),
  c('petra', 'Скала Афродиты', { name: g('η Πέτρα του Ρωμιού', 'Aphrodite\'s Rock', 'Скала Афродиты'), why: g('Σύμφωνα με τον μύθο, εκεί γεννήθηκε η Αφροδίτη. Η θέα είναι μαγευτική.', 'According to the myth, Aphrodite was born there. The view is magical.', 'По легенде, там родилась Афродита. Вид волшебный.') }),
  c('capegreco', 'Мыс Греко', { name: g('το Κάβο Γκρέκο', 'Cape Greco', 'мыс Греко'), why: g('Έχει πανέμορφα βράχια, σπηλιές και καταγάλανα νερά.', 'It has beautiful rocks, caves and crystal-blue water.', 'Там красивые скалы, пещеры и лазурная вода.') }),
  c('protaras', 'Протарас', { name: g('ο Πρωταράς', 'Protaras', 'Протарас'), why: g('Η θάλασσα είναι ζεστή και ρηχή, ιδανική για παιδιά.', 'The sea is warm and shallow, ideal for children.', 'Море тёплое и мелкое, идеально для детей.') }),
  c('oldnicosia', 'Старая Никосия', { name: g('η παλιά Λευκωσία', 'the old town of Nicosia', 'старая Никосия'), why: g('Μου αρέσουν τα στενά δρομάκια, τα τείχη και τα μουσεία.', 'I like the narrow streets, the walls and the museums.', 'Мне нравятся узкие улочки, городские стены и музеи.') }),
  c('limassolold', 'Старый Лимассол и замок', { name: g('η παλιά πόλη της Λεμεσού', 'the old town of Limassol', 'старый город Лимассола'), why: g('Μου αρέσει να περπατάω γύρω από το κάστρο και να πίνω καφέ στα στενά.', 'I like walking around the castle and having coffee in the little streets.', 'Люблю гулять вокруг замка и пить кофе в узких улочках.') }),
  c('saltlake', 'Солёное озеро Ларнаки', { name: g('η Αλυκή της Λάρνακας', 'the Larnaca Salt Lake', 'солёное озеро в Ларнаке'), why: g('Τον χειμώνα έρχονται φλαμίνγκο και είναι πολύ όμορφα.', 'In winter flamingos come and it is very beautiful.', 'Зимой туда прилетают фламинго, это очень красиво.') }),
  c('lazarus', 'Церковь Св. Лазаря', { name: g('η εκκλησία του Αγίου Λαζάρου', 'the Church of Saint Lazarus', 'церковь Святого Лазаря'), why: g('Είναι μια πολύ παλιά και όμορφη εκκλησία στο κέντρο της Λάρνακας.', 'It is a very old and beautiful church in the centre of Larnaca.', 'Это очень старая и красивая церковь в центре Ларнаки.') }),
  c('tombs', 'Гробницы королей', { name: g('οι Τάφοι των Βασιλέων', 'the Tombs of the Kings', 'Гробницы королей'), why: g('Είναι ένας πολύ ενδιαφέρων αρχαιολογικός χώρος στην Πάφο.', 'It is a very interesting archaeological site in Paphos.', 'Это очень интересное место раскопок в Пафосе.') }),
  c('kakopetria', 'Какопетрия', { name: g('η Κακοπετριά', 'Kakopetria', 'Какопетрия'), why: g('Είναι ένα όμορφο ορεινό χωριό με παλιά σπίτια και ένα ποτάμι.', 'It is a beautiful mountain village with old houses and a river.', 'Это красивая горная деревня со старыми домами и речкой.') }),
  c('latchi', 'Лачи', { name: g('το Λατσί', 'Latchi', 'Лачи'), why: g('Είναι ένα ήσυχο ψαροχώρι με φρέσκο ψάρι και ωραία θάλασσα.', 'It is a quiet fishing village with fresh fish and a lovely sea.', 'Это тихая рыбацкая деревня со свежей рыбой и красивым морем.') }),
  c('avakas', 'Ущелье Авакас', { name: g('το φαράγγι του Άβακα', 'the Avakas Gorge', 'ущелье Авакас'), why: g('Είναι ένα εντυπωσιακό φαράγγι για πεζοπορία.', 'It is an impressive gorge for hiking.', 'Это впечатляющее ущелье для походов.') }),
  c('kolossi', 'Замок Колосси', { name: g('το κάστρο του Κολοσσίου', 'Kolossi Castle', 'замок Колосси'), why: g('Είναι ένα μεσαιωνικό κάστρο κοντά στη Λεμεσό.', 'It is a medieval castle near Limassol.', 'Это средневековый замок недалеко от Лимассола.') }),
  c('kykkos', 'Монастырь Киккос', { name: g('το μοναστήρι του Κύκκου', 'Kykkos Monastery', 'монастырь Киккос'), why: g('Είναι το πιο γνωστό μοναστήρι της Κύπρου και είναι πολύ όμορφο.', 'It is the most famous monastery in Cyprus and it is very beautiful.', 'Это самый известный монастырь Кипра, и он очень красивый.') }),
]

export const SEASONS: Choice[] = [
  c('spring', 'Весна', g('Μου αρέσει η άνοιξη, γιατί δεν κάνει πολλή ζέστη και όλα είναι πράσινα.', 'I like spring, because it is not too hot and everything is green.', 'Мне нравится весна: не слишком жарко и всё зелёное.')),
  c('summer', 'Лето', g('Μου αρέσει το καλοκαίρι, γιατί κολυμπάω στη θάλασσα κάθε μέρα.', 'I like summer, because I swim in the sea every day.', 'Мне нравится лето: я каждый день плаваю в море.')),
  c('autumn', 'Осень', g('Μου αρέσει το φθινόπωρο, γιατί ο καιρός είναι ζεστός, αλλά όχι πολύ.', 'I like autumn, because the weather is warm, but not too hot.', 'Мне нравится осень: тепло, но не жарко.')),
  c('winter', 'Зима', g('Μου αρέσει ο χειμώνας στην Κύπρο, γιατί είναι ήπιος και μπορούμε να πάμε στο χιόνι στο Τρόοδος.', 'I like winter in Cyprus, because it is mild and we can go to the snow in Troodos.', 'Мне нравится зима на Кипре: она мягкая, и можно съездить на снег в Троодос.')),
]

export const PETS: Choice<null>[] = [
  c('none', 'Нет', null),
  c('dog', 'Собака', null),
  c('cat', 'Кошка', null),
]

/** Что рядом с домом: винительный падеж для «Κοντά στο σπίτι μου έχει …». */
export const NEARBY: Choice[] = [
  c('sea', 'Море', g('η θάλασσα', 'the sea', 'море')),
  c('supermarket', 'Супермаркет', g('ένα σούπερ μάρκετ', 'a supermarket', 'супермаркет')),
  c('pharmacy', 'Аптека', g('ένα φαρμακείο', 'a pharmacy', 'аптека')),
  c('park', 'Парк', g('ένα πάρκο', 'a park', 'парк')),
  c('school', 'Школа', g('ένα σχολείο', 'a school', 'школа')),
  c('church', 'Церковь', g('μια εκκλησία', 'a church', 'церковь')),
  c('bakery', 'Пекарня', g('έναν φούρνο', 'a bakery', 'пекарня')),
  c('cafes', 'Кафе', g('καφετέριες', 'cafés', 'кафе')),
  c('gym', 'Спортзал', g('ένα γυμναστήριο', 'a gym', 'спортзал')),
  c('bus', 'Остановка автобуса', g('μια στάση λεωφορείου', 'a bus stop', 'автобусная остановка')),
]

export const DISLIKES: Choice[] = [
  c('heat', 'Летняя жара', g('Το καλοκαίρι κάνει πολλή ζέστη, ειδικά τον Αύγουστο.', 'In summer it is very hot, especially in August.', 'Летом очень жарко, особенно в августе.')),
  c('traffic', 'Пробки', g('Το πρωί έχει πολλή κίνηση στους δρόμους.', 'In the morning there is a lot of traffic on the roads.', 'Утром на дорогах много машин.')),
  c('transport', 'Мало автобусов', g('Τα λεωφορεία δεν είναι πολύ συχνά.', 'The buses are not very frequent.', 'Автобусы ходят нечасто.')),
  c('prices', 'Дорогая аренда', g('Τα ενοίκια είναι αρκετά ακριβά.', 'Rents are quite expensive.', 'Аренда довольно дорогая.')),
  c('humidity', 'Влажность', g('Η υγρασία το καλοκαίρι είναι δύσκολη.', 'The humidity in summer is hard.', 'Летом тяжело из-за влажности.')),
]

export const MISS: Choice[] = [
  c('parents', 'Родители и старые друзья', g('Μου λείπουν οι γονείς μου και οι παλιοί μου φίλοι.', 'I miss my parents and my old friends.', 'Я скучаю по родителям и старым друзьям.')),
  c('snow', 'Снег зимой', g('Μερικές φορές μου λείπει το χιόνι τον χειμώνα.', 'Sometimes I miss the snow in winter.', 'Иногда скучаю по снегу зимой.')),
  c('food', 'Еда с родины', g('Μου λείπουν μερικά φαγητά από τη χώρα μου.', 'I miss some food from my country.', 'Скучаю по некоторым блюдам с родины.')),
  c('nothing', 'Почти ничего', g('Για να είμαι ειλικρινής, δεν μου λείπουν πολλά πράγματα.', 'To be honest, I don\'t miss many things.', 'Если честно, скучаю по немногому.', 'Για να είμαι ειλικρινής, δεν μου λείπουν πολλά πράγματα.')),
]

/* ------------------------------------------------ описание полей анкеты */

export type FieldType =
  | 'gender' | 'text' | 'textarea' | 'name' | 'date' | 'year' | 'number' | 'time' | 'bool'
  | 'select' | 'multi' | 'city' | 'country' | 'children' | 'jobs'

export interface FieldDef {
  key: string
  label: string
  type: FieldType
  section: string
  hint?: string
  placeholder?: string
  /** Подсказка для латинского написания имени. */
  placeholderEn?: string
  options?: { value: string; label: string }[]
  places?: KnownPlace[]
  showIf?: (p: Profile) => boolean
}

const opts = (xs: Choice<unknown>[]) => xs.map(({ value, label }) => ({ value, label }))

export const SECTIONS = [
  { id: 'me', title: 'Обо мне', emoji: '🙂' },
  { id: 'move', title: 'Переезд и жильё', emoji: '🏠' },
  { id: 'work', title: 'Работа и деньги', emoji: '💼' },
  { id: 'family', title: 'Семья', emoji: '👨‍👩‍👧' },
  { id: 'parents', title: 'Родители', emoji: '👵' },
  { id: 'study', title: 'Учёба и языки', emoji: '🎓' },
  { id: 'life', title: 'Жизнь на Кипре', emoji: '🌞' },
  { id: 'referees', title: 'Поручители', emoji: '✍️' },
  { id: 'passport', title: 'Паспорт и будущее', emoji: '🛂' },
  { id: 'travel', title: 'Поездки и документы', emoji: '✈️' },
  { id: 'daily', title: 'Быт и мнение', emoji: '🏡' },
]

const GR_HINT = 'Пишите греческими буквами — так, как будете произносить.'
const married = (p: Profile) => p.marital === 'married' || p.marital === 'partner'
const working = (p: Profile) => p.workStatus && p.workStatus !== 'none'
const owns = (p: Profile) => p.tenure === 'own'
const hasRelatives = (p: Profile) => typeof p.relatives === 'string' && p.relatives.trim().length > 0

export const FIELDS: FieldDef[] = [
  // обо мне
  { key: 'gender', label: 'Ваш род (для греческих форм)', type: 'gender', section: 'me' },
  { key: 'name', label: 'Имя', type: 'name', section: 'me', hint: GR_HINT, placeholder: 'Ιβάν', placeholderEn: 'Ivan' },
  { key: 'surname', label: 'Фамилия', type: 'name', section: 'me', hint: GR_HINT, placeholder: 'Πετρόφ', placeholderEn: 'Petrov' },
  { key: 'birthDate', label: 'Дата рождения', type: 'date', section: 'me' },
  { key: 'birthCity', label: 'Город рождения', type: 'city', section: 'me', places: CITIES },
  { key: 'country', label: 'Страна происхождения', type: 'country', section: 'me', places: COUNTRIES },

  // переезд и жильё
  { key: 'moveDate', label: 'Дата переезда на Кипр', type: 'date', section: 'move' },
  { key: 'moveReasons', label: 'Почему переехали', type: 'multi', section: 'move', options: opts(MOVE_REASONS) },
  { key: 'moveReasonCustom', label: 'Своя причина (по-гречески)', type: 'textarea', section: 'move', placeholder: 'Ήθελα να αλλάξω τη ζωή μου.' },
  { key: 'cyCity', label: 'Город на Кипре', type: 'city', section: 'move', places: CITIES.filter((x) => ['limassol', 'nicosia', 'larnaca', 'paphos', 'ayianapa', 'paralimni'].includes(x.id)) },
  { key: 'area', label: 'Район', type: 'text', section: 'move', hint: GR_HINT, placeholder: 'Γερμασόγεια' },
  { key: 'address', label: 'Адрес (улица, дом, кв.)', type: 'text', section: 'move', hint: 'Как в документах, можно греческими буквами.', placeholder: 'Οδός Αγίου Ανδρέα 25, διαμέρισμα 3' },
  { key: 'postcode', label: 'Почтовый индекс', type: 'text', section: 'move', placeholder: '4040' },
  { key: 'phone', label: 'Телефон', type: 'text', section: 'move', placeholder: '99 123456' },
  { key: 'email', label: 'Email', type: 'text', section: 'move', placeholder: 'ivan.petrov@gmail.com', hint: 'Латиницей. В ответе адрес продиктуется по-гречески: @ — «παπάκι», точка — «τελεία».' },
  { key: 'houseType', label: 'Тип жилья', type: 'select', section: 'move', options: opts(HOUSE_TYPE) },
  { key: 'bedrooms', label: 'Спален', type: 'number', section: 'move' },
  { key: 'tenure', label: 'Снимаете или своё', type: 'select', section: 'move', options: opts(TENURE) },
  { key: 'buyDate', label: 'Когда купили', type: 'date', section: 'move', showIf: owns },
  { key: 'price', label: 'Сколько заплатили, €', type: 'number', section: 'move', showIf: owns },
  { key: 'loan', label: 'Брали ипотеку', type: 'bool', section: 'move', showIf: owns },
  { key: 'bank', label: 'Банк', type: 'text', section: 'move', placeholder: 'Τράπεζα Κύπρου', showIf: (p) => owns(p) && p.loan },
  { key: 'moneySources', label: 'Откуда деньги на покупку', type: 'multi', section: 'move', options: opts(MONEY_SOURCES), showIf: owns },
  { key: 'monthly', label: 'Платёж в месяц (аренда / ипотека), €', type: 'number', section: 'move' },
  { key: 'oldHome', label: 'Жильё на родине', type: 'select', section: 'move', options: opts(OLD_HOME) },
  { key: 'oldHomeSoldYear', label: 'Год продажи', type: 'year', section: 'move', showIf: (p) => p.oldHome === 'sold' },

  // работа
  { key: 'workStatus', label: 'Работа', type: 'select', section: 'work', options: opts(WORK_STATUS) },
  { key: 'job', label: 'Должность', type: 'select', section: 'work', options: opts(JOBS), showIf: working },
  { key: 'jobCustom', label: 'Своя должность (по-гречески)', type: 'text', section: 'work', placeholder: 'αρχιτέκτονας', hint: 'Если нет в списке. В нужном роде.', showIf: working },
  { key: 'employer', label: 'Компания', type: 'text', section: 'work', placeholder: 'Wargaming', showIf: working },
  { key: 'workSince', label: 'Работаете там с (год)', type: 'year', section: 'work', showIf: working },
  { key: 'cyJobs', label: 'Все места работы на Кипре', type: 'jobs', section: 'work', hint: 'Включая текущее. Даты сверьте с выпиской соцстраха (Social Insurance) — их могут сравнить.' },
  { key: 'duties', label: 'Что делаете на работе', type: 'multi', section: 'work', options: opts(JOB_DUTIES), showIf: working },
  { key: 'workMode', label: 'Формат работы', type: 'select', section: 'work', options: opts(WORK_MODE), showIf: working },
  { key: 'salary', label: 'Зарплата в месяц (gross), €', type: 'number', section: 'work' },
  { key: 'bonus', label: 'Годовой бонус, € (0 — нет)', type: 'number', section: 'work' },
  { key: 'investments', label: 'Инвестиции', type: 'multi', section: 'work', options: opts(INVESTMENTS) },
  { key: 'investAmount', label: 'Сколько в инвестициях, € (примерно)', type: 'number', section: 'work', showIf: (p) => Array.isArray(p.investments) && p.investments.some((x: string) => x !== 'none') },
  { key: 'banks', label: 'Банки, где есть счета', type: 'multi', section: 'work', options: opts(BANKS) },
  { key: 'banksOther', label: 'Другой банк (название)', type: 'text', section: 'work', placeholder: 'Wise' },
  { key: 'savings', label: 'Сколько на счетах, € (примерно)', type: 'number', section: 'work' },
  { key: 'dividends', label: 'Дивиденды в год, € (0 — нет)', type: 'number', section: 'work' },

  // семья
  { key: 'marital', label: 'Семейное положение', type: 'select', section: 'family', options: opts(MARITAL) },
  { key: 'spouseGender', label: 'Пол супруга(-и)', type: 'gender', section: 'family', showIf: married },
  { key: 'spouseName', label: 'Имя супруга(-и)', type: 'name', section: 'family', hint: GR_HINT, placeholder: 'Άννα', placeholderEn: 'Anna', showIf: married },
  { key: 'spouseBirthDate', label: 'Дата рождения супруга(-и)', type: 'date', section: 'family', showIf: married },
  { key: 'spouseBirthCity', label: 'Где родился(-ась)', type: 'city', section: 'family', places: CITIES, showIf: married },
  { key: 'weddingDate', label: 'Дата свадьбы', type: 'date', section: 'family', showIf: (p) => p.marital === 'married' },
  { key: 'weddingCity', label: 'Где поженились', type: 'city', section: 'family', places: CITIES, showIf: (p) => p.marital === 'married' },
  { key: 'spouseWorks', label: 'Супруг(а) работает', type: 'bool', section: 'family', showIf: married },
  { key: 'spouseJob', label: 'Кем работает (по-гречески)', type: 'text', section: 'family', placeholder: 'λογίστρια', showIf: (p) => married(p) && p.spouseWorks },
  { key: 'spouseEmployer', label: 'Где работает', type: 'text', section: 'family', placeholder: 'Bank of Cyprus', showIf: (p) => married(p) && p.spouseWorks },
  { key: 'spouseSalary', label: 'Зарплата супруга(-и), €/мес', type: 'number', section: 'family', showIf: (p) => married(p) && p.spouseWorks },
  { key: 'children', label: 'Дети', type: 'children', section: 'family' },
  { key: 'prevMarriage', label: 'Был предыдущий брак', type: 'bool', section: 'family' },
  { key: 'prevMarriageText', label: 'О предыдущем браке (по-гречески)', type: 'textarea', section: 'family', placeholder: 'Ήμουν παντρεμένος πριν, αλλά χωρίσαμε το 2012. Δεν έχω άλλα παιδιά.', showIf: (p) => p.prevMarriage },
  { key: 'relatives', label: 'Родственники на Кипре (по-гречески, пусто — нет)', type: 'textarea', section: 'family', placeholder: 'Η αδερφή μου μένει στη Λάρνακα.' },
  { key: 'relativesCount', label: 'Сколько их', type: 'select', section: 'family', options: [{ value: 'one', label: 'Один человек' }, { value: 'many', label: 'Несколько' }], showIf: hasRelatives },
  { key: 'relativesPermit', label: 'Какой у них статус на Кипре', type: 'select', section: 'family', options: opts(RELATIVES_PERMITS), hint: 'Могут проверить их документы.', showIf: hasRelatives },

  // родители
  { key: 'parentsCity', label: 'Где живут родители', type: 'city', section: 'parents', places: CITIES },
  { key: 'parentsCountry', label: 'Страна', type: 'country', section: 'parents', places: COUNTRIES },
  { key: 'fatherName', label: 'Имя отца', type: 'name', section: 'parents', hint: GR_HINT, placeholder: 'Σεργκέι', placeholderEn: 'Sergey' },
  { key: 'fatherStatus', label: 'Отец', type: 'select', section: 'parents', options: opts(PARENT_STATUS) },
  { key: 'fatherJob', label: 'Кем работает отец (по-гречески)', type: 'text', section: 'parents', placeholder: 'μηχανικός', showIf: (p) => p.fatherStatus === 'works' },
  { key: 'motherName', label: 'Имя матери', type: 'name', section: 'parents', hint: GR_HINT, placeholder: 'Έλενα', placeholderEn: 'Elena' },
  { key: 'motherStatus', label: 'Мать', type: 'select', section: 'parents', options: opts(PARENT_STATUS) },
  { key: 'motherJob', label: 'Кем работает мать (по-гречески)', type: 'text', section: 'parents', placeholder: 'δασκάλα', showIf: (p) => p.motherStatus === 'works' },

  // учёба и языки
  { key: 'uni', label: 'Университет (по-гречески)', type: 'text', section: 'study', hint: 'Начните со слова «Πανεπιστήμιο» или «Ινστιτούτο».', placeholder: 'Κρατικό Πανεπιστήμιο της Μόσχας' },
  { key: 'uniCity', label: 'Город университета', type: 'city', section: 'study', places: CITIES },
  { key: 'subject', label: 'Специальность (по-гречески)', type: 'text', section: 'study', placeholder: 'πληροφορική' },
  { key: 'gradYear', label: 'Год окончания', type: 'year', section: 'study' },
  { key: 'profession', label: 'Профессия по образованию (по-гречески)', type: 'text', section: 'study', placeholder: 'μηχανικός υπολογιστών', hint: 'В нужном роде.' },
  { key: 'nativeLang', label: 'Родной язык', type: 'select', section: 'study', options: opts(LANGUAGES) },
  { key: 'langs', label: 'Другие языки', type: 'multi', section: 'study', options: opts(LANGUAGES) },
  { key: 'greekSince', label: 'Учу греческий с (год)', type: 'year', section: 'study' },
  { key: 'greekWhere', label: 'Как учите греческий', type: 'multi', section: 'study', options: opts(GREEK_WHERE) },

  // жизнь на Кипре
  { key: 'hobbies', label: 'Хобби и свободное время', type: 'multi', section: 'life', options: opts(HOBBIES) },
  { key: 'foods', label: 'Любимая кипрская еда (первая — самая любимая)', type: 'multi', section: 'life', options: opts(FOODS) },
  { key: 'likeCy', label: 'За что любите Кипр', type: 'multi', section: 'life', options: opts(LIKE_CY) },
  { key: 'religion', label: 'Религия', type: 'select', section: 'life', options: opts(RELIGION) },
  { key: 'churchFreq', label: 'Ходите в церковь', type: 'select', section: 'life', options: opts(CHURCH_FREQ) },
  { key: 'church', label: 'Какая церковь (род. падеж)', type: 'text', section: 'life', hint: 'Будет: «στην εκκλησία …». Пример: του Αγίου Νικολάου.', placeholder: 'του Αγίου Νικολάου' },
  { key: 'cyFriends', label: 'Имена друзей-киприотов (лучше троих)', type: 'text', section: 'life', hint: 'Могут попросить просто назвать трёх друзей. ' + GR_HINT, placeholder: 'ο Ανδρέας, η Μαρία και ο Γιώργος' },
  { key: 'cyFriendsMet', label: 'Где познакомились', type: 'select', section: 'life', options: opts(MET_PLACES) },
  { key: 'wakeTime', label: 'Встаю в', type: 'time', section: 'life' },
  { key: 'workStart', label: 'Начинаю работать в', type: 'time', section: 'life' },
  { key: 'workEnd', label: 'Заканчиваю в', type: 'time', section: 'life' },
  { key: 'sleepTime', label: 'Ложусь спать в', type: 'time', section: 'life' },

  // поручители
  { key: 'ref1Gender', label: 'Поручитель 1 — пол', type: 'gender', section: 'referees' },
  { key: 'ref1Name', label: 'Поручитель 1 — имя и фамилия', type: 'name', section: 'referees', hint: GR_HINT, placeholder: 'Ανδρέας Γεωργίου', placeholderEn: 'Andreas Georgiou' },
  { key: 'ref1Job', label: 'Кем работает (по-гречески, в нужном роде)', type: 'text', section: 'referees', placeholder: 'δικηγόρος' },
  { key: 'ref1Since', label: 'Знакомы с (год)', type: 'year', section: 'referees' },
  { key: 'ref1Met', label: 'Где познакомились', type: 'select', section: 'referees', options: opts(MET_PLACES) },
  { key: 'ref2Gender', label: 'Поручитель 2 — пол', type: 'gender', section: 'referees' },
  { key: 'ref2Name', label: 'Поручитель 2 — имя и фамилия', type: 'name', section: 'referees', hint: GR_HINT, placeholder: 'Μαρία Κωνσταντίνου', placeholderEn: 'Maria Konstantinou' },
  { key: 'ref2Job', label: 'Кем работает (по-гречески, в нужном роде)', type: 'text', section: 'referees', placeholder: 'δασκάλα' },
  { key: 'ref2Since', label: 'Знакомы с (год)', type: 'year', section: 'referees' },
  { key: 'ref2Met', label: 'Где познакомились', type: 'select', section: 'referees', options: opts(MET_PLACES) },
  { key: 'ref3Gender', label: 'Поручитель 3 — пол', type: 'gender', section: 'referees' },
  { key: 'ref3Name', label: 'Поручитель 3 — имя и фамилия', type: 'name', section: 'referees', hint: GR_HINT, placeholder: 'Γιώργος Παπαδόπουλος', placeholderEn: 'Giorgos Papadopoulos' },
  { key: 'ref3Job', label: 'Кем работает (по-гречески, в нужном роде)', type: 'text', section: 'referees', placeholder: 'λογιστής' },
  { key: 'ref3Since', label: 'Знакомы с (год)', type: 'year', section: 'referees' },
  { key: 'ref3Met', label: 'Где познакомились', type: 'select', section: 'referees', options: opts(MET_PLACES) },

  // паспорт
  { key: 'passportReasons', label: 'Зачем паспорт (выберите 2, по порядку)', type: 'multi', section: 'passport', options: opts(PASSPORT_REASONS) },
  { key: 'benefits', label: 'Чем полезны Кипру', type: 'multi', section: 'passport', options: opts(BENEFITS) },

  // поездки и документы
  { key: 'permitType', label: 'Какой у вас ВНЖ', type: 'select', section: 'travel', options: opts(PERMITS) },
  { key: 'permitSince', label: 'ВНЖ с (год)', type: 'year', section: 'travel' },
  { key: 'applicationDate', label: 'Дата подачи заявления на гражданство', type: 'date', section: 'travel' },
  { key: 'tripsPerYear', label: 'Сколько раз в год выезжаете с Кипра', type: 'number', section: 'travel', hint: 'Уточните по штампам в паспорте — эти данные могут сверить.' },
  { key: 'daysAbroad', label: 'Сколько дней провели вне Кипра за прошлый год', type: 'number', section: 'travel' },
  { key: 'visitHome', label: 'Как часто ездите на родину', type: 'select', section: 'travel', options: opts(VISIT_HOME) },
  { key: 'lastTripPlace', label: 'Последняя поездка — куда', type: 'country', section: 'travel', places: [...DESTINATIONS, ...COUNTRIES] },
  { key: 'lastTripDate', label: 'Последняя поездка — когда', type: 'date', section: 'travel' },
  { key: 'lastTripWhy', label: 'Цель последней поездки', type: 'select', section: 'travel', options: opts(TRIP_WHY) },
  { key: 'gesy', label: 'Вы в ГеСИ (ΓεΣΥ), есть личный врач', type: 'bool', section: 'travel' },
  { key: 'hasCar', label: 'Есть машина', type: 'bool', section: 'travel' },
  { key: 'cyLicense', label: 'Кипрские водительские права', type: 'bool', section: 'travel', showIf: (p) => p.hasCar },

  // быт и мнение
  { key: 'favPlace', label: 'Любимые места на Кипре (первое — самое любимое)', type: 'multi', section: 'daily', options: opts(FAV_PLACES) },
  { key: 'season', label: 'Любимое время года', type: 'select', section: 'daily', options: opts(SEASONS) },
  { key: 'nearby', label: 'Что рядом с домом', type: 'multi', section: 'daily', options: opts(NEARBY) },
  { key: 'pet', label: 'Домашнее животное', type: 'select', section: 'daily', options: opts(PETS) },
  { key: 'petName', label: 'Кличка (по-гречески)', type: 'text', section: 'daily', placeholder: 'Μπάρμπι', showIf: (p) => p.pet && p.pet !== 'none' },
  { key: 'dislikes', label: 'Что не нравится на Кипре (мягко!)', type: 'multi', section: 'daily', options: opts(DISLIKES), hint: 'Выберите 1–2 безобидные вещи. Ответ всё равно закончится тем, что Кипр вам очень нравится.' },
  { key: 'miss', label: 'По чему скучаете', type: 'multi', section: 'daily', options: opts(MISS) },
]

export const FIELD_BY_KEY = Object.fromEntries(FIELDS.map((f) => [f.key, f]))

/**
 * Новая анкета: только грамматический род, без фактов. Всё, что человек не указал сам,
 * должно быть видно в ответах как ⟨пропуск⟩, а не как готовое утверждение.
 */
export const DEFAULT_PROFILE: Profile = {
  __v: 2,
  gender: 'm',
  spouseGender: 'f',
  ref1Gender: 'm',
  ref2Gender: 'f',
  ref3Gender: 'm',
}

/**
 * Образец анкеты. До версии 2 эти значения подставлялись всем по умолчанию, поэтому он нужен,
 * чтобы узнать их в старых анкетах, и ещё — скрипту озвучки, чтобы собрать типовые ответы.
 */
export const SAMPLE_PROFILE: Profile = {
  gender: 'm',
  spouseGender: 'f',
  ref1Gender: 'm',
  ref2Gender: 'f',
  ref3Gender: 'm',
  fatherStatus: 'works',
  motherStatus: 'works',
  children: [],
  religion: 'orthodox',
  churchFreq: 'holidays',
  nativeLang: 'ru',
  langs: ['en'],
  workStatus: 'employee',
  workMode: 'office',
  tenure: 'rent',
  houseType: 'flat',
  oldHome: 'never',
  wakeTime: '07:00',
  workStart: '09:00',
  workEnd: '18:00',
  sleepTime: '23:00',
  passportReasons: ['belong', 'kids'],
  benefits: ['taxes', 'spend', 'experience'],
  likeCy: ['climate', 'people', 'safety'],
  moveReasons: ['work', 'safety'],
  greekWhere: ['teacher'],
  visitHome: 'yearly',
  lastTripWhy: 'holiday',
  gesy: true,
  hasCar: true,
  cyLicense: true,
  favPlace: ['troodos', 'akamas'],
  season: 'spring',
  nearby: ['supermarket', 'pharmacy', 'park'],
  pet: 'none',
  dislikes: ['heat', 'traffic'],
  miss: ['parents'],
  prevMarriage: false,
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Анкета версии 1 → 2: убрать факты по умолчанию, а в уже заполненной — запомнить, какие из них нужно подтвердить. */
export function upgradeProfile(p: Profile, updated: number): Profile {
  if (p.__v === 2) return p
  const keys = Object.keys(p)
  if (!updated && keys.every((k) => same(p[k], SAMPLE_PROFILE[k]))) return { ...DEFAULT_PROFILE }
  const __old = keys.filter((k) => !(k in DEFAULT_PROFILE) && k in SAMPLE_PROFILE && same(p[k], SAMPLE_PROFILE[k]))
  return { ...DEFAULT_PROFILE, ...p, __v: 2, __old }
}

/** Какие поля считаются в прогрессе заполнения. */
export function isFieldVisible(f: FieldDef, p: Profile) {
  return !f.showIf || f.showIf(p)
}

export function isFieldFilled(f: FieldDef, p: Profile): boolean {
  const v = p[f.key]
  switch (f.type) {
    case 'name': return !!v?.gr?.trim()
    case 'city':
    case 'country': return !!(v?.id || v?.name?.trim())
    case 'multi': return Array.isArray(v) && v.length > 0
    case 'children': return Array.isArray(v)
    case 'jobs': return (Array.isArray(v) && v.length > 0) || p.workStatus === 'none'
    case 'bool': return typeof v === 'boolean'
    case 'number':
    case 'year': return v !== undefined && v !== null && v !== ''
    default: return typeof v === 'string' ? v.trim().length > 0 : v !== undefined && v !== null
  }
}

/** Необязательные поля не влияют на прогресс анкеты. */
export const OPTIONAL_FIELDS = new Set(['moveReasonCustom', 'jobCustom', 'relatives', 'postcode', 'prevMarriageText', 'church', 'bonus', 'dividends', 'investments', 'langs', 'petName', 'lastTripPlace', 'lastTripDate', 'banksOther', 'investAmount'])
