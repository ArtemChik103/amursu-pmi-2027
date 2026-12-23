import type { TaskItem } from '../types';

/**
 * Additional verified Physics tasks (45..96) covering all 7 AmurSU sections,
 * non-SI unit conversions, graphs, left-hand rule, matching, and lab tools.
 */
export const PHYSICS_EXTRA_TASKS: TaskItem[] = [
  // --- Ф1: Кинематика (kin) ---
  {
    id: 'phys-ext-45', num: 45, subject: 'physics', topicId: 'kin', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Автомобиль движется прямолинейно с ускорением $2\text{ м/с}^2$. На сколько изменится его скорость за $6\text{ с}$ (в м/с)?`,
    answer: '12', accept: ['12'], numericAnswer: 12, answerDisplay: '12',
    solSteps: [String.raw`$\Delta v = a t = 2 \cdot 6 = 12\text{ м/с}$.`],
  },
  {
    id: 'phys-ext-46', num: 46, subject: 'physics', topicId: 'kin', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Поезд едет со скоростью $72\text{ км/ч}$. Выразите его скорость в **м/с**.`,
    answer: '20', accept: ['20'], numericAnswer: 20, answerDisplay: '20',
    hint: String.raw`Чтобы перевести км/ч в м/с, раздели на $3{,}6$.`,
    solSteps: [String.raw`$72 / 3{,}6 = 20\text{ м/с}$.`],
  },
  {
    id: 'phys-ext-47', num: 47, subject: 'physics', topicId: 'kin', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Тело брошено вертикально вверх со скоростью $20\text{ м/с}$. На какую максимальную высоту (в м) оно поднимется? ($g = 10\text{ м/с}^2$).`,
    answer: '20', accept: ['20'], numericAnswer: 20, answerDisplay: '20',
    solSteps: [String.raw`$h_{\max} = \dfrac{v_0^2}{2g} = \dfrac{400}{20} = 20\text{ м}$.`],
  },
  {
    id: 'phys-ext-48', num: 48, subject: 'physics', topicId: 'kin', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'video',
    text: String.raw`Тело равномерно движется по окружности со скоростью $6\text{ м/с}$, совершая $1$ оборот за $\pi\text{ с}$. Найдите радиус окружности (в м).`,
    answer: '3', accept: ['3'], numericAnswer: 3, answerDisplay: '3',
    solSteps: [String.raw`$v = \dfrac{2\pi R}{T} \Rightarrow R = \dfrac{v T}{2\pi} = \dfrac{6\pi}{2\pi} = 3\text{ м}$.`],
  },
  {
    id: 'phys-ext-49', num: 49, subject: 'physics', topicId: 'kin', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'pdf',
    text: String.raw`Какое из перечисленных явлений можно считать механическим движением?`,
    options: ['распространение света в вакууме', 'испарение воды', 'падение листа с дерева', 'нагревание проволоки током'],
    answer: '3', answerDisplay: '3 (падение листа)',
    solSteps: [String.raw`Механическое движение — изменение положения тела в пространстве относительно других тел (падение листа).`],
  },
  {
    id: 'phys-ext-50', num: 50, subject: 'physics', topicId: 'kin', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'video',
    text: String.raw`Первую половину **времени** автомобиль ехал со скоростью $40\text{ км/ч}$, а вторую половину времени — со скоростью $60\text{ км/ч}$. Найдите среднюю скорость (в км/ч).`,
    answer: '50', accept: ['50'], numericAnswer: 50, answerDisplay: '50',
    trap: String.raw`Среднее арифметическое работает именно для равных интервалов **времени** (но не равных участков пути!).`,
    solSteps: [String.raw`$v_{\text{ср}} = \dfrac{40t + 60t}{2t} = 50\text{ км/ч}$.`],
  },

  // --- Ф2: Динамика, энергия, гидростатика (dyn) ---
  {
    id: 'phys-ext-51', num: 51, subject: 'physics', topicId: 'dyn', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Какая сила (в Н) сообщает телу массой $4\text{ кг}$ ускорение $2{,}5\text{ м/с}^2$?`,
    answer: '10', accept: ['10'], numericAnswer: 10, answerDisplay: '10',
    solSteps: [String.raw`$F = ma = 4 \cdot 2{,}5 = 10\text{ Н}$.`],
  },
  {
    id: 'phys-ext-52', num: 52, subject: 'physics', topicId: 'dyn', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Камень массой $0{,}5\text{ кг}$ летит со скоростью $8\text{ м/с}$. Найдите его кинетическую энергию (в Дж).`,
    answer: '16', accept: ['16'], numericAnswer: 16, answerDisplay: '16',
    solSteps: [String.raw`$E_k = \dfrac{mv^2}{2} = \dfrac{0{,}5 \cdot 64}{2} = 16\text{ Дж}$.`],
  },
  {
    id: 'phys-ext-53', num: 53, subject: 'physics', topicId: 'dyn', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Во сколько раз изменится сила гравитационного притяжения между двумя телами, если расстояние между ними увеличить в $2$ раза? Введите число, во сколько раз **уменьшится** сила.`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    solSteps: [String.raw`$F \propto \dfrac{1}{r^2} \Rightarrow$ при $r' = 2r$ сила уменьшится в $2^2 = 4$ раза.`],
  },
  {
    id: 'phys-ext-54', num: 54, subject: 'physics', topicId: 'dyn', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Определите гидростатическое давление воды на глубине $5\text{ м}$ (в **кПа**). ($\rho = 1000\text{ кг/м}^3$, $g = 10\text{ м/с}^2$).`,
    answer: '50', accept: ['50'], numericAnswer: 50, answerDisplay: '50',
    solSteps: [String.raw`$p = \rho g h = 1000 \cdot 10 \cdot 5 = 50\,000\text{ Па} = 50\text{ кПа}$.`],
  },
  {
    id: 'phys-ext-55', num: 55, subject: 'physics', topicId: 'dyn', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Пружина жёсткостью $200\text{ Н/м}$ растянута на $5\text{ см}$. Найдите силу упругости (в Н).`,
    answer: '10', accept: ['10'], numericAnswer: 10, answerDisplay: '10',
    solSteps: [String.raw`Перевод: $x = 5\text{ см} = 0{,}05\text{ м}$. $F = kx = 200 \cdot 0{,}05 = 10\text{ Н}$.`],
  },
  {
    id: 'phys-ext-56', num: 56, subject: 'physics', topicId: 'dyn', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Тело массой $2\text{ кг}$ свободно падает с высоты $5\text{ м}$. Какой будет его скорость у земли (в м/с)? ($g = 10\text{ м/с}^2$).`,
    answer: '10', accept: ['10'], numericAnswer: 10, answerDisplay: '10',
    solSteps: [String.raw`По ЗСЭ: $mgh = \frac{mv^2}{2} \Rightarrow v = \sqrt{2gh} = \sqrt{100} = 10\text{ м/с}$.`],
  },
  {
    id: 'phys-ext-57', num: 57, subject: 'physics', topicId: 'dyn', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Лифт массой $1000\text{ кг}$ начинает двигаться вверх с ускорением $2\text{ м/с}^2$. Чему равен вес пассажиров и кабины (в **кН**)? ($g = 10\text{ м/с}^2$).`,
    answer: '12', accept: ['12'], numericAnswer: 12, answerDisplay: '12',
    solSteps: [String.raw`$P = m(g + a) = 1000 \cdot 12 = 12\,000\text{ Н} = 12\text{ кН}$.`],
  },

  // --- Ф3: МКТ и термодинамика (mkt) ---
  {
    id: 'phys-ext-58', num: 58, subject: 'physics', topicId: 'mkt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`При изотермическом сжатии объём газа уменьшили в $3$ раза. Во сколько раз увеличилось давление газа?`,
    answer: '3', accept: ['3'], numericAnswer: 3, answerDisplay: '3',
    solSteps: [String.raw`Закон Бойля–Мариотта: $pV = \text{const} \Rightarrow p_2 / p_1 = V_1 / V_2 = 3$.`],
  },
  {
    id: 'phys-ext-59', num: 59, subject: 'physics', topicId: 'mkt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`При изобарном нагревании температура идеального газа выросла с $300\text{ K}$ до $450\text{ K}$. Во сколько раз увеличился объём?`,
    answer: '1,5', accept: ['1,5', '1.5'], numericAnswer: 1.5, answerDisplay: '1,5',
    solSteps: [String.raw`Закон Гей-Люссака: $V_2 / V_1 = T_2 / T_1 = 450 / 300 = 1{,}5$.`],
  },
  {
    id: 'phys-ext-60', num: 60, subject: 'physics', topicId: 'mkt', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Тепловой двигатель получил от нагревателя $500\text{ Дж}$ теплоты и отдал холодильнику $350\text{ Дж}$. Найдите КПД двигателя (в процентах).`,
    answer: '30', accept: ['30'], numericAnswer: 30, answerDisplay: '30',
    solSteps: [String.raw`$A = Q_1 - Q_2 = 500 - 350 = 150\text{ Дж}$.`, String.raw`$\eta = \dfrac{150}{500} \cdot 100\% = 30\%$.`],
  },
  {
    id: 'phys-ext-61', num: 61, subject: 'physics', topicId: 'mkt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Сколько теплоты (в **кДж**) нужно, чтобы нагреть $2\text{ кг}$ воды на $10^\circ\text{C}$? ($c_{\text{воды}} = 4200\text{ Дж/(кг}\cdot^\circ\text{C)}$).`,
    answer: '84', accept: ['84'], numericAnswer: 84, answerDisplay: '84',
    solSteps: [String.raw`$Q = cm\Delta t = 4200 \cdot 2 \cdot 10 = 84\,000\text{ Дж} = 84\text{ кДж}$.`],
  },
  {
    id: 'phys-ext-62', num: 62, subject: 'physics', topicId: 'mkt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`При изохорном нагревании газу передали $600\text{ Дж}$ теплоты. На сколько джоулей изменилась его внутренняя энергия?`,
    answer: '600', accept: ['600'], numericAnswer: 600, answerDisplay: '600',
    hint: String.raw`При постоянном объёме ($\Delta V = 0$) работа газа равна нулю.`,
    solSteps: [String.raw`$A = 0 \Rightarrow \Delta U = Q = 600\text{ Дж}$.`],
  },
  {
    id: 'phys-ext-63', num: 63, subject: 'physics', topicId: 'mkt', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Газ расширился при постоянном давлении $200\text{ кПа}$ с объёма $0{,}01\text{ м}^3$ до $0{,}04\text{ м}^3$. Какую работу совершил газ (в **кДж**)?`,
    answer: '6', accept: ['6'], numericAnswer: 6, answerDisplay: '6',
    solSteps: [String.raw`$A = p\Delta V = 200 \cdot 0{,}03 = 6\text{ кДж}$.`],
  },
  {
    id: 'phys-ext-64', num: 64, subject: 'physics', topicId: 'mkt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Выразите температуру $27^\circ\text{C}$ в кельвинах (K).`,
    answer: '300', accept: ['300'], numericAnswer: 300, answerDisplay: '300',
    solSteps: [String.raw`$T = t + 273 = 27 + 273 = 300\text{ K}$.`],
  },

  // --- Ф4: Электростатика и постоянный ток (el) ---
  {
    id: 'phys-ext-65', num: 65, subject: 'physics', topicId: 'el', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Чему равно сопротивление двух резисторов по $10\text{ Ом}$, соединённых **параллельно** (в Ом)?`,
    answer: '5', accept: ['5'], numericAnswer: 5, answerDisplay: '5',
    solSteps: [String.raw`Для двух одинаковых резисторов $R_{\text{пар}} = \dfrac{R}{2} = \dfrac{10}{2} = 5\text{ Ом}$.`],
  },
  {
    id: 'phys-ext-66', num: 66, subject: 'physics', topicId: 'el', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Два конденсатора ёмкостью $6\text{ мкФ}$ и $3\text{ мкФ}$ соединены **последовательно**. Найдите общую ёмкость (в мкФ).`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    trap: String.raw`У конденсаторов при последовательном соединении формула обратных величин (как у резисторов при параллельном)!`,
    solSteps: [String.raw`$C = \dfrac{C_1 C_2}{C_1 + C_2} = \dfrac{18}{9} = 2\text{ мкФ}$.`],
  },
  {
    id: 'phys-ext-67', num: 67, subject: 'physics', topicId: 'el', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Какая работа (в **мДж**) совершается электрическим полем при переносе заряда $2\text{ мКл}$ между точками с разностью потенциалов $50\text{ В}$?`,
    answer: '100', accept: ['100'], numericAnswer: 100, answerDisplay: '100',
    solSteps: [String.raw`$A = qU = 2\cdot 10^{-3} \cdot 50 = 0{,}1\text{ Дж} = 100\text{ мДж}$.`],
  },
  {
    id: 'phys-ext-68', num: 68, subject: 'physics', topicId: 'el', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Лампа рассчитана на напряжение $220\text{ В}$ и потребляет ток $0{,}5\text{ А}$. Найдите её мощность (в Вт).`,
    answer: '110', accept: ['110'], numericAnswer: 110, answerDisplay: '110',
    solSteps: [String.raw`$P = UI = 220 \cdot 0{,}5 = 110\text{ Вт}$.`],
  },
  {
    id: 'phys-ext-69', num: 69, subject: 'physics', topicId: 'el', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Во сколько раз увеличится сопротивление медного провода, если его длину увеличить в $2$ раза, а площадь сечения уменьшить в $2$ раза?`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    solSteps: [String.raw`$R = \rho \dfrac{l}{S} \Rightarrow \dfrac{R_2}{R_1} = \dfrac{2}{1/2} = 4$.`],
  },
  {
    id: 'phys-ext-70', num: 70, subject: 'physics', topicId: 'el', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Напряжённость однородного электрического поля равна $500\text{ В/м}$. Чему равно напряжение между двумя точками вдоль линии поля на расстоянии $4\text{ см}$ (в В)?`,
    answer: '20', accept: ['20'], numericAnswer: 20, answerDisplay: '20',
    solSteps: [String.raw`$U = Ed = 500 \cdot 0{,}04 = 20\text{ В}$.`],
  },

  // --- Ф5: Магнетизм и индукция (mag) ---
  {
    id: 'phys-ext-71', num: 71, subject: 'physics', topicId: 'mag', diff: 'mid', diffLabel: 'Повыш.', kind: 'mcq', source: 'video',
    text: String.raw`**Протон** (положительный заряд) влетает вправо в магнитное поле, направленное **на наблюдателя** (точки $\odot$). Куда направлена сила Лоренца?`,
    options: ['Вверх', 'Вниз', 'Влево', 'Вправо'],
    answer: '2', answerDisplay: '2 (вниз)',
    hint: String.raw`Ладонь левой руки поверни **от себя** (чтобы точки входили в ладонь), 4 пальца вправо.`,
    solSteps: [String.raw`Точки $\odot$ идут к нам → тыльной стороной к себе, ладонь от себя; 4 пальца вправо → большой палец **вниз**. Заряд положительный, не разворачиваем (вариант 2).`],
  },
  {
    id: 'phys-ext-72', num: 72, subject: 'physics', topicId: 'mag', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Чему равен магнитный поток (в **мВб**), пронизывающий контур площадью $200\text{ см}^2$, расположенный перпендикулярно полю $B = 0{,}5\text{ Тл}$?`,
    answer: '10', accept: ['10'], numericAnswer: 10, answerDisplay: '10',
    solSteps: [String.raw`$S = 200\cdot 10^{-4} = 0{,}02\text{ м}^2$. $\Phi = BS = 0{,}5 \cdot 0{,}02 = 0{,}01\text{ Вб} = 10\text{ мВб}$.`],
  },
  {
    id: 'phys-ext-73', num: 73, subject: 'physics', topicId: 'mag', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Индуктивность катушки $L = 0{,}2\text{ Гн}$, сила тока равномерно убывает с $5\text{ А}$ до $0$ за $0{,}1\text{ с}$. Найдите модуль ЭДС самоиндукции (в В).`,
    answer: '10', accept: ['10'], numericAnswer: 10, answerDisplay: '10',
    solSteps: [String.raw`$|\mathcal{E}_s| = L \dfrac{|\Delta I|}{\Delta t} = 0{,}2 \cdot \dfrac{5}{0{,}1} = 10\text{ В}$.`],
  },
  {
    id: 'phys-ext-74', num: 74, subject: 'physics', topicId: 'mag', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'bank',
    text: String.raw`Два параллельных проводника с токами, направленными в **одну сторону**:`,
    options: ['притягиваются', 'отталкиваются', 'не взаимодействуют', 'начинают вращаться'],
    answer: '1', answerDisplay: '1 (притягиваются)',
    solSteps: [String.raw`Сонаправленные токи притягиваются, противоположные — отталкиваются (правило Ампера и левой руки).`],
  },
  {
    id: 'phys-ext-75', num: 75, subject: 'physics', topicId: 'mag', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Чему равна сила Лоренца (в Н), действующая на заряд, движущийся **вдоль** линий магнитной индукции ($\alpha = 0^\circ$)?`,
    answer: '0', accept: ['0'], numericAnswer: 0, answerDisplay: '0',
    solSteps: [String.raw`$F_{\text{Л}} = qvB\sin 0^\circ = 0$.`],
  },

  // --- Ф6: Колебания и волны (osc) ---
  {
    id: 'phys-ext-76', num: 76, subject: 'physics', topicId: 'osc', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Во сколько раз увеличится период колебаний математического маятника, если его длину увеличить в $4$ раза?`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    solSteps: [String.raw`$T = 2\pi\sqrt{l/g} \Rightarrow T_2 / T_1 = \sqrt{4} = 2$.`],
  },
  {
    id: 'phys-ext-77', num: 77, subject: 'physics', topicId: 'osc', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Найдите длину электромагнитной волны (в **м**), излучаемой радиостанцией на частоте $100\text{ МГц}$. ($c = 3\cdot 10^8\text{ м/с}$).`,
    answer: '3', accept: ['3'], numericAnswer: 3, answerDisplay: '3',
    solSteps: [String.raw`$\lambda = \dfrac{c}{\nu} = \dfrac{3\cdot 10^8}{10^8} = 3\text{ м}$.`],
  },
  {
    id: 'phys-ext-78', num: 78, subject: 'physics', topicId: 'osc', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Первичная обмотка трансформатора содержит $1000$ витков ($U_1 = 220\text{ В}$), вторичная — $50$ витков. Найдите напряжение на вторичной обмотке (в В).`,
    answer: '11', accept: ['11'], numericAnswer: 11, answerDisplay: '11',
    solSteps: [String.raw`$U_2 = U_1 \dfrac{N_2}{N_1} = 220 \cdot \dfrac{50}{1000} = 11\text{ В}$.`],
  },
  {
    id: 'phys-ext-79', num: 79, subject: 'physics', topicId: 'osc', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'video',
    text: String.raw`Закон колебаний заряда в контуре: $q(t) = 2\cdot 10^{-6}\sin(500\pi t)$ (Кл). Определите период колебаний (в **мс**).`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    solSteps: [String.raw`$\omega = 500\pi \Rightarrow T = \dfrac{2\pi}{500\pi} = 0{,}004\text{ с} = 4\text{ мс}$.`],
  },
  {
    id: 'phys-ext-80', num: 80, subject: 'physics', topicId: 'osc', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'bank',
    text: String.raw`Звуковая волна в воздухе является:`,
    options: ['продольной', 'поперечной', 'электромагнитной', 'неподвижной'],
    answer: '1', answerDisplay: '1 (продольной)',
    solSteps: [String.raw`В газах и жидкостях существуют только продольные упругие волны (сжатие-разрежение).`],
  },

  // --- Ф7: Оптика (opt) ---
  {
    id: 'phys-ext-81', num: 81, subject: 'physics', topicId: 'opt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Фокусное расстояние линзы равно $25\text{ см}$. Найдите её оптическую силу (в диоптриях, дптр).`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    hint: String.raw`Переведи фокусное расстояние в метры: $F = 0{,}25\text{ м}$.`,
    solSteps: [String.raw`$D = \dfrac{1}{F} = \dfrac{1}{0{,}25} = 4\text{ дптр}$.`],
  },
  {
    id: 'phys-ext-82', num: 82, subject: 'physics', topicId: 'opt', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'video',
    text: String.raw`Какое изображение даёт **рассеивающая** линза (для действительного предмета)?`,
    options: [
      'Всегда мнимое, прямое, уменьшенное',
      'Всегда действительное, перевёрнутое',
      'Действительное или мнимое в зависимости от расстояния',
      'Всегда увеличенное',
    ],
    answer: '1', answerDisplay: '1',
    solSteps: [String.raw`По акценту из видеоконсультации: рассеивающая линза всегда даёт **мнимое уменьшенное** прямое изображение.`],
  },
  {
    id: 'phys-ext-83', num: 83, subject: 'physics', topicId: 'opt', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'video',
    text: String.raw`Где нужно поместить предмет перед **собирающей** линзой, чтобы получить **мнимое увеличенное** изображение (эффект лупы)?`,
    options: ['Между линзой и фокусом ($d < F$)', 'Между $F$ и $2F$', 'За двойным фокусом ($d > 2F$)', 'В бесконечности'],
    answer: '1', answerDisplay: '1',
    solSteps: [String.raw`При $d < F$ собирающая линза работает как лупа и даёт мнимое прямое увеличенное изображение.`],
  },
  {
    id: 'phys-ext-84', num: 84, subject: 'physics', topicId: 'opt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Скорость света в воде примерно равна $2{,}25\cdot 10^8\text{ м/с}$. Найдите показатель преломления воды (ответ округлите до сотых).`,
    answer: '1,33', accept: ['1,33', '1.33'], numericAnswer: 1.33, answerDisplay: '1,33',
    solSteps: [String.raw`$n = \dfrac{c}{v} = \dfrac{3\cdot 10^8}{2{,}25\cdot 10^8} \approx 1{,}33$.`],
  },
  {
    id: 'phys-ext-85', num: 85, subject: 'physics', topicId: 'opt', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'bank',
    text: String.raw`Разложение белого света в спектр при прохождении через стеклянную призму называется:`,
    options: ['дисперсией', 'дифракцией', 'интерференцией', 'поляризацией'],
    answer: '1', answerDisplay: '1 (дисперсией)',
    solSteps: [String.raw`Дисперсия — зависимость показателя преломления от частоты (длины волны) света.`],
  },

  // --- Ф8: Квантовая/ядерная физика, соответствие, лаб. (qnt) ---
  {
    id: 'phys-ext-86', num: 86, subject: 'physics', topicId: 'qnt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Красная граница фотоэффекта для некоторого металла отвечает энергии $2{,}5\text{ эВ}$. На него падает фотон с энергией $4{,}1\text{ эВ}$. Чему равна максимальная кинетическая энергия фотоэлектронов (в эВ)?`,
    answer: '1,6', accept: ['1,6', '1.6'], numericAnswer: 1.6, answerDisplay: '1,6',
    solSteps: [String.raw`$E_k = E_{\text{ф}} - A_{\text{вых}} = 4{,}1 - 2{,}5 = 1{,}6\text{ эВ}$.`],
  },
  {
    id: 'phys-ext-87', num: 87, subject: 'physics', topicId: 'qnt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Сколько **нейтронов** содержится в ядре изотопа алюминия $^{27}_{13}\text{Al}$?`,
    answer: '14', accept: ['14'], numericAnswer: 14, answerDisplay: '14',
    solSteps: [String.raw`$N = A - Z = 27 - 13 = 14$ нейтронов.`],
  },
  {
    id: 'phys-ext-88', num: 88, subject: 'physics', topicId: 'qnt', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'video',
    text: String.raw`Какое излучение при радиоактивном распаде **не отклоняется** ни электрическим, ни магнитным полем?`,
    options: [String.raw`$\gamma$-излучение`, String.raw`$\alpha$-излучение`, String.raw`$\beta^-$-излучение`, String.raw`$\beta^+$-излучение`],
    answer: '1', answerDisplay: String.raw`1 ($\gamma$-излучение)`,
    solSteps: [String.raw`Гамма-кванты не несут электрического заряда ($q = 0$).`],
  },
  {
    id: 'phys-ext-89', num: 89, subject: 'physics', topicId: 'qnt', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Период полураспада радиоактивного элемента равен $10$ суткам. Сколько процентов исходных ядер останется через $30$ суток?`,
    answer: '12,5', accept: ['12,5', '12.5'], numericAnswer: 12.5, answerDisplay: '12,5',
    solSteps: [String.raw`Прошло $30 / 10 = 3$ периода полураспада.`, String.raw`Останется $100\% / 2^3 = 100\% / 8 = 12{,}5\%$.`],
  },
  {
    id: 'phys-ext-90', num: 90, subject: 'physics', topicId: 'qnt', diff: 'mid', diffLabel: 'Повыш.', kind: 'match', source: 'video',
    text: String.raw`Установите соответствие (введите 3 цифры без пробелов для А, Б, В):
**А)** Импульс тела  **Б)** Импульс силы  **В)** Механическая мощность
*Формулы:* 1) $Ft$  2) $mv$  3) $A/t$  4) $mgh$`,
    answer: '213', accept: ['213'], answerDisplay: '213',
    solSteps: [String.raw`А) $p = mv$ (2); Б) $Ft$ (1); В) $P = A/t$ (3).`],
  },
  {
    id: 'phys-ext-91', num: 91, subject: 'physics', topicId: 'qnt', diff: 'mid', diffLabel: 'Повыш.', kind: 'match', source: 'video',
    text: String.raw`Установите соответствие между величиной и её единицей СИ (3 цифры без пробелов):
**А)** Индукция магнитного поля  **Б)** Электроёмкость  **В)** Индуктивность
*Единицы:* 1) Фарад (Ф)  2) Генри (Гн)  3) Тесла (Тл)  4) Вебер (Вб)`,
    answer: '312', accept: ['312'], answerDisplay: '312',
    solSteps: [String.raw`А) Тл (3); Б) Ф (1); В) Гн (2). Лишнее — Вб (магнитный поток).`],
  },
  {
    id: 'phys-ext-92', num: 92, subject: 'physics', topicId: 'qnt', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'video',
    text: String.raw`Для экспериментального определения **плотности** твёрдого тела неправильной формы необходимы:`,
    options: ['Весы и мензурка с водой', 'Линейка и секундомер', 'Вольтметр и амперметр', 'Барометр и термометр'],
    answer: '1', answerDisplay: '1 (весы и мензурка)',
    solSteps: [String.raw`$\rho = m / V$: массу измеряют весами, объём — методом вытеснения воды в мензурке.`],
  },
  {
    id: 'phys-ext-93', num: 93, subject: 'physics', topicId: 'qnt', diff: 'base', diffLabel: 'Общий', kind: 'mcq', source: 'video',
    text: String.raw`Для измерения **жёсткости** пружины (при известном наборе грузов) потребуется:`,
    options: ['Линейка (или динамометр и линейка)', 'Амперметр', 'Мензурка', 'Барометр'],
    answer: '1', answerDisplay: '1 (линейка / динамометр)',
    solSteps: [String.raw`По закону Гука $k = F / \Delta x = mg / \Delta x$ — нужно измерить удлинение $\Delta x$ линейкой.`],
  },
  {
    id: 'phys-ext-94', num: 94, subject: 'physics', topicId: 'qnt', diff: 'base', diffLabel: 'Общий', kind: 'input', source: 'bank',
    text: String.raw`Постулат СТО: максимальная возможная скорость передачи сигнала в природе равна скорости света $c$. Какое расстояние (в **тыс. км**) проходит свет в вакууме за $0{,}2\text{ с}$?`,
    answer: '60', accept: ['60'], numericAnswer: 60, answerDisplay: '60',
    solSteps: [String.raw`$s = ct = 3\cdot 10^8 \cdot 0{,}2 = 6\cdot 10^7\text{ м} = 60\,000\text{ км}$.`],
  },
  {
    id: 'phys-ext-95', num: 95, subject: 'physics', topicId: 'qnt', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`При переходе электрона в атоме с верхнего уровня с энергией $-1{,}5\text{ эВ}$ на уровень $-3{,}4\text{ эВ}$ излучается фотон. Найдите его энергию (в эВ).`,
    answer: '1,9', accept: ['1,9', '1.9'], numericAnswer: 1.9, answerDisplay: '1,9',
    solSteps: [String.raw`$E_{\text{ф}} = E_2 - E_1 = -1{,}5 - (-3{,}4) = 1{,}9\text{ эВ}$.`],
  },
  {
    id: 'phys-ext-96', num: 96, subject: 'physics', topicId: 'qnt', diff: 'mid', diffLabel: 'Повыш.', kind: 'mcq', source: 'bank',
    text: String.raw`Какая частица образуется в реакции $^7_3\text{Li} + {^1_1\text{H}} \to {^4_2\text{He}} + X$?`,
    options: [String.raw`$^4_2\text{He}$`, String.raw`$^1_0 n$`, String.raw`$^0_{-1} e$`, String.raw`$^2_1\text{H}$`],
    answer: '1', answerDisplay: String.raw`1 ($^4_2\text{He}$)`,
    solSteps: [String.raw`Сумма массовых чисел: $7+1=4+A \Rightarrow A=4$. Зарядовых: $3+1=2+Z \Rightarrow Z=2$ (ядро гелия).`],
  },
];
