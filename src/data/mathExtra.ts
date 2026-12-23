import type { TaskItem } from '../types';

/**
 * Additional verified Mathematics tasks (41..100) mirroring AmurSU 01.03.02 PMI
 * (base SPO 09.02.07; EGE 2016–2021 structure + 2024 vectors/graphs).
 */
export const MATH_EXTRA_TASKS: TaskItem[] = [
  // --- T1: Преобразования выражений (expr) ---
  {
    id: 'math-ext-41', num: 41, subject: 'math', topicId: 'expr', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Найдите значение выражения $\dfrac{3^{4{,}5} \cdot 3^{1{,}5}}{3^{4}}$.`,
    answer: '9', accept: ['9'], numericAnswer: 9, answerDisplay: '9',
    hint: String.raw`При умножении степеней показатели складываются, при делении — вычитаются.`,
    trap: String.raw`Не умножай основания — основание $3$ остаётся неизменным!`,
    solSteps: [String.raw`Числитель: $3^{4{,}5 + 1{,}5} = 3^6$.`, String.raw`Делим: $3^{6 - 4} = 3^2 = 9$.`],
  },
  {
    id: 'math-ext-42', num: 42, subject: 'math', topicId: 'expr', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Вычислите $\log_5 75 - \log_5 3$.`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    hint: String.raw`Разность логарифмов с одинаковым основанием равна логарифму частного.`,
    solSteps: [String.raw`$\log_5 75 - \log_5 3 = \log_5 \dfrac{75}{3} = \log_5 25 = 2$.`],
  },
  {
    id: 'math-ext-43', num: 43, subject: 'math', topicId: 'expr', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Найдите значение выражения $\dfrac{\sqrt{72} \cdot \sqrt{8}}{\sqrt{36}}$.`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    hint: String.raw`Собери множители под один корень: $\sqrt{72 \cdot 8} = \sqrt{576}$.`,
    solSteps: [String.raw`$\sqrt{72 \cdot 8} = \sqrt{576} = 24$.`, String.raw`$\dfrac{24}{6} = 4$.`],
  },
  {
    id: 'math-ext-44', num: 44, subject: 'math', topicId: 'expr', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Вычислите $\dfrac{12 \sin 2\alpha}{\sin\alpha \cos\alpha}$ (при допустимых $\alpha$).`,
    answer: '24', accept: ['24'], numericAnswer: 24, answerDisplay: '24',
    hint: String.raw`Формула синуса двойного угла: $\sin 2\alpha = 2\sin\alpha\cos\alpha$.`,
    trap: String.raw`Не забудь коэффициент $2$ в формуле двойного угла!`,
    solSteps: [String.raw`$\dfrac{12 \cdot 2\sin\alpha\cos\alpha}{\sin\alpha\cos\alpha} = 24$.`],
  },
  {
    id: 'math-ext-45', num: 45, subject: 'math', topicId: 'expr', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Найдите $10\cos 2\alpha$, если $\sin\alpha = 0{,}6$.`,
    answer: '2,8', accept: ['2,8', '2.8'], numericAnswer: 2.8, answerDisplay: '2,8',
    hint: String.raw`Удобно использовать $\cos 2\alpha = 1 - 2\sin^2\alpha$ (знак $\cos\alpha$ не нужен).`,
    solSteps: [String.raw`$\cos 2\alpha = 1 - 2 \cdot 0{,}36 = 1 - 0{,}72 = 0{,}28$.`, String.raw`$10 \cdot 0{,}28 = 2{,}8$.`],
  },
  {
    id: 'math-ext-46', num: 46, subject: 'math', topicId: 'expr', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Вычислите $\log_2 3 \cdot \log_3 16$.`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    hint: String.raw`Используй переход к новому основанию: $\log_a b \cdot \log_b c = \log_a c$.`,
    solSteps: [String.raw`$\log_2 3 \cdot \log_3 16 = \log_2 16 = 4$.`],
  },
  {
    id: 'math-ext-47', num: 47, subject: 'math', topicId: 'expr', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Найдите значение выражения $6\cos 300^\circ - 4\sin 210^\circ$.`,
    answer: '5', accept: ['5'], numericAnswer: 5, answerDisplay: '5',
    hint: String.raw`$300^\circ = 360^\circ - 60^\circ$ (IV четверть), $210^\circ = 180^\circ + 30^\circ$ (III четверть).`,
    trap: String.raw`Косинус в IV четверти положителен, синус в III — отрицателен!`,
    solSteps: [String.raw`$\cos 300^\circ = +\cos 60^\circ = 0{,}5$.`, String.raw`$\sin 210^\circ = -\sin 30^\circ = -0{,}5$.`, String.raw`$6\cdot 0{,}5 - 4\cdot(-0{,}5) = 3 + 2 = 5$.`],
  },
  {
    id: 'math-ext-48', num: 48, subject: 'math', topicId: 'expr', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Найдите значение выражения $\dfrac{(2^3)^4 \cdot 2^{-5}}{2^5}$.`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    solSteps: [String.raw`$(2^3)^4 = 2^{12}$.`, String.raw`$2^{12 - 5 - 5} = 2^2 = 4$.`],
  },

  // --- T2: Уравнения Ч. 1 (eq) ---
  {
    id: 'math-ext-49', num: 49, subject: 'math', topicId: 'eq', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Решите уравнение $3^{2x - 1} = 27$.`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    solSteps: [String.raw`$27 = 3^3 \Rightarrow 2x - 1 = 3 \Rightarrow 2x = 4 \Rightarrow x = 2$.`],
  },
  {
    id: 'math-ext-50', num: 50, subject: 'math', topicId: 'eq', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Решите уравнение $\log_5(2x + 3) = \log_5(x + 9)$.`,
    answer: '6', accept: ['6'], numericAnswer: 6, answerDisplay: '6',
    trap: String.raw`Проверь, что аргументы обоих логарифмов строго положительны при найденном $x$.`,
    solSteps: [String.raw`$2x + 3 = x + 9 \Rightarrow x = 6$.`, String.raw`Проверка ОДЗ: $2\cdot 6+3 = 15 > 0$, $6+9 = 15 > 0$.`],
  },
  {
    id: 'math-ext-51', num: 51, subject: 'math', topicId: 'eq', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Решите уравнение $\sqrt{5x + 1} = 6$.`,
    answer: '7', accept: ['7'], numericAnswer: 7, answerDisplay: '7',
    solSteps: [String.raw`$5x + 1 = 36 \Rightarrow 5x = 35 \Rightarrow x = 7$.`],
  },
  {
    id: 'math-ext-52', num: 52, subject: 'math', topicId: 'eq', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Решите уравнение $\left(\dfrac{1}{2}\right)^{x - 5} = 8$.`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    hint: String.raw`Представь $\frac{1}{2} = 2^{-1}$ и $8 = 2^3$.`,
    solSteps: [String.raw`$2^{5 - x} = 2^3 \Rightarrow 5 - x = 3 \Rightarrow x = 2$.`],
  },
  {
    id: 'math-ext-53', num: 53, subject: 'math', topicId: 'eq', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Найдите наименьший положительный корень уравнения $\cos\dfrac{\pi x}{3} = \dfrac{1}{2}$.`,
    answer: '1', accept: ['1'], numericAnswer: 1, answerDisplay: '1',
    solSteps: [String.raw`$\dfrac{\pi x}{3} = \pm\dfrac{\pi}{3} + 2\pi k \Rightarrow x = \pm 1 + 6k$.`, String.raw`Наименьший положительный корень — $x = 1$.`],
  },
  {
    id: 'math-ext-54', num: 54, subject: 'math', topicId: 'eq', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Решите уравнение $\dfrac{x + 4}{x - 2} = 3$.`,
    answer: '5', accept: ['5'], numericAnswer: 5, answerDisplay: '5',
    solSteps: [String.raw`ОДЗ: $x \neq 2$.`, String.raw`$x + 4 = 3(x - 2) = 3x - 6 \Rightarrow 2x = 10 \Rightarrow x = 5$.`],
  },
  {
    id: 'math-ext-55', num: 55, subject: 'math', topicId: 'eq', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Решите уравнение $\log_3(x^2 - 7) = 2$. В ответе укажите положительный корень.`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    solSteps: [String.raw`$x^2 - 7 = 3^2 = 9 \Rightarrow x^2 = 16 \Rightarrow x = \pm 4$.`, String.raw`Положительный корень: $4$.`],
  },
  {
    id: 'math-ext-56', num: 56, subject: 'math', topicId: 'eq', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Решите уравнение $\sqrt[4]{x + 11} = 2$.`,
    answer: '5', accept: ['5'], numericAnswer: 5, answerDisplay: '5',
    solSteps: [String.raw`$x + 11 = 2^4 = 16 \Rightarrow x = 5$.`],
  },

  // --- T3: Функции и графики (func) ---
  {
    id: 'math-ext-57', num: 57, subject: 'math', topicId: 'func', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Линейная функция $f(x) = kx + b$ проходит через точки $(0; -2)$ и $(4; 6)$. Найдите $f(7)$.`,
    answer: '12', accept: ['12'], numericAnswer: 12, answerDisplay: '12',
    solSteps: [String.raw`Из $(0; -2)$: $b = -2$.`, String.raw`Из $(4; 6)$: $4k - 2 = 6 \Rightarrow k = 2$.`, String.raw`$f(7) = 2\cdot 7 - 2 = 12$.`],
  },
  {
    id: 'math-ext-58', num: 58, subject: 'math', topicId: 'func', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Функция $f(x) = \log_a x$ проходит через точку $(9; 2)$. Найдите $f(27)$.`,
    answer: '3', accept: ['3'], numericAnswer: 3, answerDisplay: '3',
    solSteps: [String.raw`$\log_a 9 = 2 \Rightarrow a^2 = 9 \Rightarrow a = 3$ (основание $>0$).`, String.raw`$f(27) = \log_3 27 = 3$.`],
  },
  {
    id: 'math-ext-59', num: 59, subject: 'math', topicId: 'func', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Функция $f(x) = a x^2 + bx + c$ имеет ветви, направленные вниз, вершину в точке $(-1; 5)$ и проходит через $(0; 4)$. Найдите $f(2)$.`,
    answer: '-4', accept: ['-4'], numericAnswer: -4, answerDisplay: '−4',
    solSteps: [String.raw`$f(x) = a(x + 1)^2 + 5$.`, String.raw`Подставим $(0; 4)$: $a(1)^2 + 5 = 4 \Rightarrow a = -1$.`, String.raw`$f(2) = -(2 + 1)^2 + 5 = -9 + 5 = -4$.`],
  },
  {
    id: 'math-ext-60', num: 60, subject: 'math', topicId: 'func', diff: 'base', diffLabel: 'База', kind: 'mcq', source: 'video',
    text: String.raw`При каком условии ветви параболы $y = ax^2 + bx + c$ направлены **вниз**, а вершина лежит **правее** оси $Oy$?`,
    options: [
      String.raw`$a < 0,\; b > 0$`,
      String.raw`$a < 0,\; b < 0$`,
      String.raw`$a > 0,\; b < 0$`,
      String.raw`$a > 0,\; b > 0$`,
    ],
    answer: '1', answerDisplay: '1',
    hint: String.raw`Абсцисса вершины $x_0 = -\dfrac{b}{2a}$.`,
    solSteps: [String.raw`Ветви вниз $\Leftrightarrow a < 0$.`, String.raw`$x_0 = -\frac{b}{2a} > 0$ при $a < 0$ требует $b > 0$ (вариант 1).`],
  },
  {
    id: 'math-ext-61', num: 61, subject: 'math', topicId: 'func', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'video',
    text: String.raw`Найдите наибольшее значение функции $y = 3\sin x - 4$.`,
    answer: '-1', accept: ['-1'], numericAnswer: -1, answerDisplay: '−1',
    hint: String.raw`Область значений $\sin x$ равна $[-1; 1]$.`,
    solSteps: [String.raw`Максимум достигается при $\sin x = 1$: $y_{\max} = 3\cdot 1 - 4 = -1$.`],
  },

  // --- T4: Вероятность и комбинаторика (prob) ---
  {
    id: 'math-ext-62', num: 62, subject: 'math', topicId: 'prob', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`На экзамене 25 билетов, студент не выучил 3 из них. Найдите вероятность того, что ему попадётся выученный билет.`,
    answer: '0,88', accept: ['0,88', '0.88'], numericAnswer: 0.88, answerDisplay: '0,88',
    solSteps: [String.raw`Выученных билетов: $25 - 3 = 22$.`, String.raw`$P = \dfrac{22}{25} = 0{,}88$.`],
  },
  {
    id: 'math-ext-63', num: 63, subject: 'math', topicId: 'prob', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Стрелок попадает в мишень с вероятностью $0{,}8$. Найдите вероятность того, что при двух независимых выстрелах он **оба раза** попадёт.`,
    answer: '0,64', accept: ['0,64', '0.64'], numericAnswer: 0.64, answerDisplay: '0,64',
    solSteps: [String.raw`$P = 0{,}8 \cdot 0{,}8 = 0{,}64$.`],
  },
  {
    id: 'math-ext-64', num: 64, subject: 'math', topicId: 'prob', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Вероятность перегорания лампы за год равна $0{,}2$. Найдите вероятность того, что из двух независимых ламп **хотя бы одна** не перегорит.`,
    answer: '0,96', accept: ['0,96', '0.96'], numericAnswer: 0.96, answerDisplay: '0,96',
    hint: String.raw`Удобнее перейти к противоположному событию: «обе лампы перегорели».`,
    solSteps: [String.raw`Вероятность, что обе перегорят: $0{,}2 \cdot 0{,}2 = 0{,}04$.`, String.raw`Искомая вероятность: $1 - 0{,}04 = 0{,}96$.`],
  },
  {
    id: 'math-ext-65', num: 65, subject: 'math', topicId: 'prob', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Сколькими способами можно расставить $5$ различных книг на полке?`,
    answer: '120', accept: ['120'], numericAnswer: 120, answerDisplay: '120',
    solSteps: [String.raw`Число перестановок: $P_5 = 5! = 5\cdot 4\cdot 3\cdot 2\cdot 1 = 120$.`],
  },
  {
    id: 'math-ext-66', num: 66, subject: 'math', topicId: 'prob', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`В группе 12 юношей и 8 девушек. Случайно выбирают старосту. Найдите вероятность, что старостой станет девушка.`,
    answer: '0,4', accept: ['0,4', '0.4'], numericAnswer: 0.4, answerDisplay: '0,4',
    solSteps: [String.raw`Всего человек: $12 + 8 = 20$.`, String.raw`$P = \dfrac{8}{20} = 0{,}4$.`],
  },

  // --- T5: Геометрия и векторы Ч. 1 (geom1) ---
  {
    id: 'math-ext-67', num: 67, subject: 'math', topicId: 'geom1', diff: 'base', diffLabel: 'База', kind: 'input', source: 'pdf',
    text: String.raw`Дана точка $M(1; -3; -2)$. Найдите сумму координат её проекции $M_1$ на плоскость $xOz$.`,
    answer: '-1', accept: ['-1'], numericAnswer: -1, answerDisplay: '−1',
    hint: String.raw`При проекции на плоскость $xOz$ координата $y$ обнуляется.`,
    solSteps: [String.raw`$M_1 = (1; 0; -2)$.`, String.raw`Сумма координат: $1 + 0 + (-2) = -1$.`],
  },
  {
    id: 'math-ext-68', num: 68, subject: 'math', topicId: 'geom1', diff: 'base', diffLabel: 'База', kind: 'input', source: 'pdf',
    text: String.raw`Сфера задана уравнением $(x + 3)^2 + (y - 2)^2 + z^2 = 5$. Найдите сумму координат центра сферы $x_C + y_C + z_C$.`,
    answer: '-1', accept: ['-1'], numericAnswer: -1, answerDisplay: '−1',
    trap: String.raw`В уравнении $(x - x_0)^2$ знаки координат центра противоположны!`,
    solSteps: [String.raw`Центр $C(-3; 2; 0)$, радиус $R = \sqrt{5}$.`, String.raw`Сумма: $-3 + 2 + 0 = -1$.`],
  },
  {
    id: 'math-ext-69', num: 69, subject: 'math', topicId: 'geom1', diff: 'base', diffLabel: 'База', kind: 'input', source: 'pdf',
    text: String.raw`Вектор $\overrightarrow{AB} = \{1; -2; 4\}$, точка $B(3; -5; -7)$. Найдите абсциссу $x_A$ точки $A$.`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    hint: String.raw`$\overrightarrow{AB} = B - A \Rightarrow A = B - \overrightarrow{AB}$.`,
    solSteps: [String.raw`$x_A = x_B - (\overrightarrow{AB})_x = 3 - 1 = 2$.`],
  },
  {
    id: 'math-ext-70', num: 70, subject: 'math', topicId: 'geom1', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Во сколько раз увеличится объём шара, если его радиус увеличить в $3$ раза?`,
    answer: '27', accept: ['27'], numericAnswer: 27, answerDisplay: '27',
    solSteps: [String.raw`$V = \dfrac{4}{3}\pi R^3$. При $R' = 3R$: $V' = 3^3 V = 27V$.`],
  },
  {
    id: 'math-ext-71', num: 71, subject: 'math', topicId: 'geom1', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Высота конуса равна $4$, радиус основания равен $3$. Найдите площадь боковой поверхности конуса, делённую на $\pi$.`,
    answer: '15', accept: ['15'], numericAnswer: 15, answerDisplay: '15',
    hint: String.raw`Сначала найди образующую $l = \sqrt{r^2 + h^2}$, затем $S_{\text{бок}} = \pi r l$.`,
    solSteps: [String.raw`$l = \sqrt{3^2 + 4^2} = 5$.`, String.raw`$S_{\text{бок}} = \pi \cdot 3 \cdot 5 = 15\pi \Rightarrow 15$.`],
  },
  {
    id: 'math-ext-72', num: 72, subject: 'math', topicId: 'geom1', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Даны векторы $\vec{a} = (2; -1)$ и $\vec{b} = (4; 3)$. Найдите их скалярное произведение.`,
    answer: '5', accept: ['5'], numericAnswer: 5, answerDisplay: '5',
    solSteps: [String.raw`$\vec{a}\cdot\vec{b} = 2\cdot 4 + (-1)\cdot 3 = 8 - 3 = 5$.`],
  },
  {
    id: 'math-ext-73', num: 73, subject: 'math', topicId: 'geom1', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Прямоугольный треугольник с катетами $6$ и $8$ вписан в окружность. Найдите радиус этой окружности.`,
    answer: '5', accept: ['5'], numericAnswer: 5, answerDisplay: '5',
    solSteps: [String.raw`Гипотенуза $c = \sqrt{36 + 64} = 10$.`, String.raw`В прямоугольном треугольнике $R = c/2 = 5$.`],
  },
  {
    id: 'math-ext-74', num: 74, subject: 'math', topicId: 'geom1', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Основания трапеции равны $7$ и $13$, высота — $5$. Найдите площадь трапеции.`,
    answer: '50', accept: ['50'], numericAnswer: 50, answerDisplay: '50',
    solSteps: [String.raw`$S = \dfrac{7 + 13}{2} \cdot 5 = 10 \cdot 5 = 50$.`],
  },
  {
    id: 'math-ext-75', num: 75, subject: 'math', topicId: 'geom1', diff: 'base', diffLabel: 'База', kind: 'input', source: 'pdf',
    text: String.raw`В треугольнике стороны равны $13, 14, 15$. Найдите его площадь по формуле Герона.`,
    answer: '84', accept: ['84'], numericAnswer: 84, answerDisplay: '84',
    solSteps: [String.raw`Полупериметр $p = \dfrac{13 + 14 + 15}{2} = 21$.`, String.raw`$S = \sqrt{21 \cdot 8 \cdot 7 \cdot 6} = \sqrt{7056} = 84$.`],
  },

  // --- T6: Производная (deriv) ---
  {
    id: 'math-ext-76', num: 76, subject: 'math', topicId: 'deriv', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Материальная точка движется прямолинейно по закону $x(t) = t^3 - 3t^2 + 4t + 1$ (м). Найдите её скорость в момент времени $t = 3\text{ с}$ (в м/с).`,
    answer: '13', accept: ['13'], numericAnswer: 13, answerDisplay: '13',
    solSteps: [String.raw`$v(t) = x'(t) = 3t^2 - 6t + 4$.`, String.raw`$v(3) = 27 - 18 + 4 = 13\text{ м/с}$.`],
  },
  {
    id: 'math-ext-77', num: 77, subject: 'math', topicId: 'deriv', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Найдите точку **максимума** функции $y = -x^2 + 6x - 5$.`,
    answer: '3', accept: ['3'], numericAnswer: 3, answerDisplay: '3',
    trap: String.raw`Точка максимума — это координата $x$, а не значение $y$!`,
    solSteps: [String.raw`$y' = -2x + 6 = 0 \Rightarrow x = 3$. Слева $y'>0$, справа $y'<0$ → максимум.`],
  },
  {
    id: 'math-ext-78', num: 78, subject: 'math', topicId: 'deriv', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Найдите наименьшее значение функции $y = x + \dfrac{9}{x}$ на отрезке $[1;\, 5]$.`,
    answer: '6', accept: ['6'], numericAnswer: 6, answerDisplay: '6',
    solSteps: [String.raw`$y' = 1 - \dfrac{9}{x^2} = 0 \Rightarrow x = 3 \in [1; 5]$.`, String.raw`$y(1)=10$, $y(3)=6$, $y(5)=6{,}8$. Наименьшее — $6$.`],
  },
  {
    id: 'math-ext-79', num: 79, subject: 'math', topicId: 'deriv', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Найдите угловой коэффициент касательной к графику $f(x) = e^{2x} - 3x$ в точке $x_0 = 0$.`,
    answer: '-1', accept: ['-1'], numericAnswer: -1, answerDisplay: '−1',
    solSteps: [String.raw`$f'(x) = 2e^{2x} - 3$.`, String.raw`$k = f'(0) = 2\cdot 1 - 3 = -1$.`],
  },
  {
    id: 'math-ext-80', num: 80, subject: 'math', topicId: 'deriv', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Найдите точку минимума функции $y = x^2 - 8\ln x$ (при $x > 0$).`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    solSteps: [String.raw`$y' = 2x - \dfrac{8}{x} = 0 \Rightarrow 2x^2 = 8 \Rightarrow x = 2$ (т.к. $x > 0$).`],
  },

  // --- T7: Текстовые задачи и формулы (word) ---
  {
    id: 'math-ext-81', num: 81, subject: 'math', topicId: 'word', diff: 'base', diffLabel: 'База', kind: 'input', source: 'video',
    text: String.raw`Товар стоил $800\text{ руб.}$ Сначала цену повысили на $25\%$, а потом снизили на $20\%$. Сколько стал стоить товар (в рублях)?`,
    answer: '800', accept: ['800'], numericAnswer: 800, answerDisplay: '800',
    trap: String.raw`Считай проценты последовательно: $+25\%$ и $-20\%$ не всегда дают $0$, но здесь $1{,}25 \cdot 0{,}8 = 1$!`,
    solSteps: [String.raw`После повышения: $800 \cdot 1{,}25 = 1000\text{ руб.}$`, String.raw`После снижения: $1000 \cdot 0{,}8 = 800\text{ руб.}$`],
  },
  {
    id: 'math-ext-82', num: 82, subject: 'math', topicId: 'word', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Два автомобиля выехали навстречу друг другу из городов, расстояние между которыми $360\text{ км}$. Скорость первого $50\text{ км/ч}$, второго — $70\text{ км/ч}$. Через сколько часов они встретятся?`,
    answer: '3', accept: ['3'], numericAnswer: 3, answerDisplay: '3',
    solSteps: [String.raw`Скорость сближения: $50 + 70 = 120\text{ км/ч}$.`, String.raw`Время: $360 / 120 = 3\text{ ч}$.`],
  },
  {
    id: 'math-ext-83', num: 83, subject: 'math', topicId: 'word', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Моторная лодка прошла $24\text{ км}$ по течению реки за $2\text{ ч}$, а обратно вернулась за $3\text{ ч}$. Найдите скорость течения реки (в км/ч).`,
    answer: '2', accept: ['2'], numericAnswer: 2, answerDisplay: '2',
    solSteps: [String.raw`$v + u = 24/2 = 12$, $v - u = 24/3 = 8$.`, String.raw`Вычтем: $2u = 4 \Rightarrow u = 2\text{ км/ч}$.`],
  },
  {
    id: 'math-ext-84', num: 84, subject: 'math', topicId: 'word', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Смешали $4\text{ л}$ $15\%$-го раствора и $6\text{ л}$ $25\%$-го раствора кислоты. Найдите концентрацию полученного раствора (в процентах).`,
    answer: '21', accept: ['21'], numericAnswer: 21, answerDisplay: '21',
    solSteps: [String.raw`Кислота: $4\cdot 0{,}15 + 6\cdot 0{,}25 = 0{,}6 + 1{,}5 = 2{,}1\text{ л}$.`, String.raw`Концентрация: $2{,}1 / 10 \cdot 100\% = 21\%$.`],
  },
  {
    id: 'math-ext-85', num: 85, subject: 'math', topicId: 'word', diff: 'mid', diffLabel: 'Повыш.', kind: 'input', source: 'bank',
    text: String.raw`Мастер выполняет заказ за $6\text{ ч}$, а ученик — за $12\text{ ч}$. За сколько часов они выполнят заказ вместе?`,
    answer: '4', accept: ['4'], numericAnswer: 4, answerDisplay: '4',
    solSteps: [String.raw`$\frac{1}{6} + \frac{1}{12} = \frac{3}{12} = \frac{1}{4} \Rightarrow t = 4\text{ ч}$.`],
  },
  {
    id: 'math-ext-86', num: 86, subject: 'math', topicId: 'word', diff: 'base', diffLabel: 'База', kind: 'input', source: 'bank',
    text: String.raw`Из закона Ома $I = \dfrac{U}{R}$ и мощности $P = I^2 R$ найдите сопротивление $R$ (в Ом), если $P = 180\text{ Вт}$, а $I = 3\text{ А}$.`,
    answer: '20', accept: ['20'], numericAnswer: 20, answerDisplay: '20',
    solSteps: [String.raw`$R = \dfrac{P}{I^2} = \dfrac{180}{9} = 20\text{ Ом}$.`],
  },

  // --- T8: Ч. 2 Тригонометрия и неравенства (p2eq) ---
  {
    id: 'math-ext-87', num: 87, subject: 'math', topicId: 'p2eq', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`**а)** Решите уравнение $2\sin^2 x + \cos x - 2 = 0$.
**б)** Найдите корни на отрезке $[0;\, 2\pi]$.`,
    answer: 'π/3; π/2; 3π/2; 5π/3',
    answerDisplay: String.raw`а) $\frac{\pi}{2}+\pi k$, $\pm\frac{\pi}{3}+2\pi n$; б) $\frac{\pi}{3},\; \frac{\pi}{2},\; \frac{3\pi}{2},\; \frac{5\pi}{3}$`,
    hint: String.raw`Замени $\sin^2 x = 1 - \cos^2 x$ и вынеси $\cos x$ за скобки.`,
    solSteps: [
      String.raw`$2(1 - \cos^2 x) + \cos x - 2 = 0 \Rightarrow -2\cos^2 x + \cos x = 0 \Rightarrow \cos x (1 - 2\cos x) = 0$.`,
      String.raw`1) $\cos x = 0 \Rightarrow x = \frac{\pi}{2} + \pi k$, $k \in \mathbb{Z}$.`,
      String.raw`2) $\cos x = \frac{1}{2} \Rightarrow x = \pm\frac{\pi}{3} + 2\pi n$, $n \in \mathbb{Z}$.`,
      String.raw`Пункт (б) на $[0; 2\pi]$: $\frac{\pi}{3},\; \frac{\pi}{2},\; \frac{3\pi}{2},\; \frac{5\pi}{3}$.`,
    ],
  },
  {
    id: 'math-ext-88', num: 88, subject: 'math', topicId: 'p2eq', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`**а)** Решите уравнение $\cos 2x + 3\sin x = 2$.
**б)** Укажите корни на отрезке $\left[\pi;\, \frac{5\pi}{2}\right]$.`,
    answer: '13π/6; 5π/2',
    answerDisplay: String.raw`а) $\frac{\pi}{2}+2\pi k$, $\frac{\pi}{6}+2\pi n$, $\frac{5\pi}{6}+2\pi m$; б) $\frac{13\pi}{6},\; \frac{5\pi}{2}$`,
    hint: String.raw`Замени $\cos 2x = 1 - 2\sin^2 x$.`,
    solSteps: [
      String.raw`$1 - 2\sin^2 x + 3\sin x - 2 = 0 \Rightarrow 2\sin^2 x - 3\sin x + 1 = 0$.`,
      String.raw`Корни по $t = \sin x$: $t_1 = 1$, $t_2 = \frac{1}{2}$.`,
      String.raw`а) $x = \frac{\pi}{2} + 2\pi k$; $x = \frac{\pi}{6} + 2\pi n$; $x = \frac{5\pi}{6} + 2\pi m$.`,
      String.raw`б) На $[\pi; 5\pi/2]$ подходят: $\frac{13\pi}{6}$ (из $\frac{\pi}{6}+2\pi$) и $\frac{5\pi}{2}$ (правый конец, из $\frac{\pi}{2}+2\pi$).`,
    ],
  },
  {
    id: 'math-ext-89', num: 89, subject: 'math', topicId: 'p2eq', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Решите логарифмическое неравенство: $\log_2(x - 1) + \log_2(x - 3) \le 3$.`,
    answer: '(3; 5]',
    answerDisplay: String.raw`$(3;\, 5]$`,
    hint: String.raw`Сначала выпиши ОДЗ ($x > 3$), затем сверни сумму логарифмов в произведение.`,
    solSteps: [
      String.raw`ОДЗ: $x - 1 > 0$ и $x - 3 > 0 \Rightarrow x > 3$.`,
      String.raw`$\log_2\bigl((x-1)(x-3)\bigr) \le \log_2 8 \Rightarrow x^2 - 4x + 3 \le 8 \Rightarrow x^2 - 4x - 5 \le 0$.`,
      String.raw`$(x - 5)(x + 1) \le 0 \Rightarrow x \in [-1; 5]$.`,
      String.raw`Пересекаем с ОДЗ ($x > 3$): $x \in (3;\, 5]$.`,
    ],
  },
  {
    id: 'math-ext-90', num: 90, subject: 'math', topicId: 'p2eq', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Решите дробно-рациональное неравенство: $\dfrac{x^2 - 5x + 6}{x - 1} \ge 0$.`,
    answer: '(1; 2] U [3; +inf)',
    answerDisplay: String.raw`$(1;\, 2] \cup [3;\, +\infty)$`,
    solSteps: [
      String.raw`Разложим числитель: $\dfrac{(x - 2)(x - 3)}{x - 1} \ge 0$.`,
      String.raw`Критические точки: $1$ (выколота), $2$ и $3$ (включены).`,
      String.raw`Знаки справа налево: $+, -, +, -$. Ответ: $(1;\, 2] \cup [3;\, +\infty)$.`,
    ],
  },
  {
    id: 'math-ext-91', num: 91, subject: 'math', topicId: 'p2eq', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Решите показательное неравенство: $9^x - 4\cdot 3^x + 3 \ge 0$.`,
    answer: '(-inf; 0] U [1; +inf)',
    answerDisplay: String.raw`$(-\infty;\, 0] \cup [1;\, +\infty)$`,
    solSteps: [
      String.raw`Замена $t = 3^x > 0$: $t^2 - 4t + 3 \ge 0 \Rightarrow (t - 1)(t - 3) \ge 0$.`,
      String.raw`Значит $0 < t \le 1$ или $t \ge 3$, откуда $x \le 0$ или $x \ge 1$.`,
    ],
  },

  // --- T9: Ч. 2 Геометрия с доказательством (p2geom) ---
  {
    id: 'math-ext-92', num: 92, subject: 'math', topicId: 'p2geom', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`В кубе $ABCDA_1B_1C_1D_1$ с ребром $6$ отмечены середины рёбер $M$ (на $AB$) и $N$ (на $BC$).
**а)** Докажите, что прямая $MN$ параллельна плоскости $A_1C_1D$.
**б)** Найдите угол между прямыми $MN$ и $CD_1$ (в градусах).`,
    answer: 'б) 60',
    answerDisplay: String.raw`б) $60^\circ$`,
    solSteps: [
      String.raw`**(а)** $MN$ — средняя линия $\triangle ABC$, значит $MN \parallel AC$. В кубе $AA_1C_1C$ — прямоугольник, поэтому $AC \parallel A_1C_1 \Rightarrow MN \parallel A_1C_1 \subset (A_1C_1D)$. По признаку $MN \parallel (A_1C_1D)$.`,
      String.raw`**(б)** Перенесём $MN$ в $A_1C_1$, а прямую $CD_1$ — в параллельную ей $BA_1$. Рассмотрим $\triangle A_1BC_1$: его стороны — диагонали граней куба, поэтому $A_1C_1 = BA_1 = BC_1 = 6\sqrt{2}$ (равносторонний!). Значит угол между $A_1C_1$ и $BA_1$ равен $60^\circ$.`,
    ],
  },
  {
    id: 'math-ext-93', num: 93, subject: 'math', topicId: 'p2geom', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`В равнобедренной трапеции $ABCD$ с основаниями $AD = 12$ и $BC = 4$ боковая сторона равна $5$.
**а)** Докажите, что высота трапеции равна $3$.
**б)** Найдите диагональ $AC$.`,
    answer: 'б) √73',
    answerDisplay: String.raw`б) $\sqrt{73}$`,
    solSteps: [
      String.raw`**(а)** Опустим высоты $BH$ и $CK$: $AH = KD = \frac{12 - 4}{2} = 4$. В $\triangle ABH$: $BH = \sqrt{5^2 - 4^2} = 3$.`,
      String.raw`**(б)** В $\triangle ACK$: $AK = AD - KD = 12 - 4 = 8$, $CK = 3$. По Пифагору $AC = \sqrt{8^2 + 3^2} = \sqrt{73}$.`,
    ],
  },
  {
    id: 'math-ext-94', num: 94, subject: 'math', topicId: 'p2geom', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`В прямоугольном параллелепипеде $ABCDA_1B_1C_1D_1$ даны $AB = 3$, $AD = 4$, $AA_1 = 12$.
**а)** Докажите, что сечение $AA_1C_1C$ является прямоугольником.
**б)** Найдите длину главной диагонали $AC_1$.`,
    answer: 'б) 13',
    answerDisplay: String.raw`б) $13$`,
    solSteps: [
      String.raw`**(а)** Боковые рёбра $AA_1 \parallel CC_1$ и равны, а также $AA_1 \perp (ABCD) \Rightarrow AA_1 \perp AC$. Значит $AA_1C_1C$ — прямоугольник.`,
      String.raw`**(б)** $AC_1 = \sqrt{AB^2 + AD^2 + AA_1^2} = \sqrt{9 + 16 + 144} = \sqrt{169} = 13$.`,
    ],
  },

  // --- T10: Ч. 2 Экономика, параметр, теория чисел (p2hard) ---
  {
    id: 'math-ext-95', num: 95, subject: 'math', topicId: 'p2hard', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Взят кредит $400\text{ тыс. руб.}$ на $4$ месяца под $5\%$ в месяц по дифференцированной схеме (долг каждый месяц уменьшается на одну и ту же величину). Найдите **переплату** по кредиту (в тыс. руб.).`,
    answer: '50', accept: ['50'], numericAnswer: 50,
    answerDisplay: String.raw`$50\text{ тыс. руб.}$`,
    solSteps: [
      String.raw`Остатки долга: $400,\; 300,\; 200,\; 100\text{ тыс. руб.}$`,
      String.raw`Сумма остатков: $1000\text{ тыс. руб.}$`,
      String.raw`Переплата: $0{,}05 \cdot 1000 = 50\text{ тыс. руб.}$`,
    ],
  },
  {
    id: 'math-ext-96', num: 96, subject: 'math', topicId: 'p2hard', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Производитель может выпустить $x$ тыс. приборов в месяц. Прибыль задаётся формулой $P(x) = -x^2 + 12x - 20$ (млн руб.). При каком выпуске $x$ прибыль максимальна и чему она равна?`,
    answer: 'x = 6; P = 16',
    answerDisplay: String.raw`При $x = 6\text{ тыс.}$, макс. прибыль $16\text{ млн руб.}$`,
    solSteps: [
      String.raw`Это парабола ветвями вниз; вершина $x_0 = -\dfrac{12}{2(-1)} = 6$.`,
      String.raw`$P(6) = -36 + 72 - 20 = 16\text{ млн руб.}$`,
    ],
  },
  {
    id: 'math-ext-97', num: 97, subject: 'math', topicId: 'p2hard', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Найдите все значения параметра $a$, при которых уравнение $|x - 3| = a$ имеет ровно **два** корня.`,
    answer: 'a > 0',
    answerDisplay: String.raw`$a \in (0;\, +\infty)$`,
    solSteps: [
      String.raw`При $a < 0$ корней нет (модуль $\ge 0$). При $a = 0$ — один корень ($x = 3$). При $a > 0$ — два корня: $x = 3 \pm a$.`,
    ],
  },
  {
    id: 'math-ext-98', num: 98, subject: 'math', topicId: 'p2hard', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Найдите все значения параметра $a$, при которых уравнение $(a - 1)x^2 + 2x + 1 = 0$ имеет **ровно один** действительный корень.`,
    answer: 'a = 1; a = 2',
    answerDisplay: String.raw`$a = 1$ и $a = 2$`,
    trap: String.raw`Обязательно проверь вырожденный случай $a - 1 = 0$ (когда уравнение становится линейным)!`,
    solSteps: [
      String.raw`1) $a = 1$: линейное уравнение $2x + 1 = 0 \Rightarrow x = -0{,}5$ (ровно 1 корень — подходит!).`,
      String.raw`2) $a \neq 1$: квадратное уравнение имеет 1 корень при $D = 4 - 4(a - 1) = 0 \Rightarrow a - 1 = 1 \Rightarrow a = 2$.`,
    ],
  },
  {
    id: 'math-ext-99', num: 99, subject: 'math', topicId: 'p2hard', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Докажите, что произведение трёх последовательных натуральных чисел всегда делится на $6$.`,
    answer: 'Доказано',
    answerDisplay: String.raw`Доказано (делится на $2$ и на $3$)`,
    solSteps: [
      String.raw`Среди любых двух последовательных чисел хотя бы одно чётное — значит произведение $n(n+1)(n+2)$ делится на $2$.`,
      String.raw`Среди любых трёх последовательных чисел ровно одно даёт остаток $0$ при делении на $3$ — значит произведение делится на $3$.`,
      String.raw`Так как $\gcd(2, 3) = 1$, произведение всегда делится на $2\cdot 3 = 6$.`,
    ],
  },
  {
    id: 'math-ext-100', num: 100, subject: 'math', topicId: 'p2hard', diff: 'hard', diffLabel: 'Высокий', kind: 'extended', isPart2: true, source: 'bank',
    text: String.raw`Найдите наибольшее двузначное число, которое при делении на $7$ даёт остаток $3$, а при делении на $5$ — остаток $2$.`,
    answer: '87', accept: ['87'], numericAnswer: 87,
    answerDisplay: String.raw`$87$`,
    solSteps: [
      String.raw`Числа вида $7k + 3 \le 99$: $94, 87, 80, \dots$`,
      String.raw`Проверим остаток от деления на $5$: $94 \equiv 4$, **$87 \equiv 2$**. Подходит $87$!`,
    ],
  },
];
