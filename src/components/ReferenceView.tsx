import { Calendar, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { EXAM_META, SUBJECT_ORDER, SUBJECTS } from '../config/examConfig';
import { TrigCircle } from './TrigCircle';

export function ReferenceView() {
  return (
    <div className="space-y-5">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-ink">
          Справочник поступающего: {EXAM_META.programCode} ПМИ (2027)
        </h1>
        <p className="text-sm text-muted">
          Все цифры основаны на документах кампании {EXAM_META.baselineYear}, PDF-программах ВИ и видеоконсультациях АмГУ.
        </p>
      </div>

      {/* Re-check dates banner */}
      <div className="rounded-xl border border-[var(--warn)] bg-[var(--warn-soft)] p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
          <ShieldAlert className="h-4 w-4 text-[var(--warn)]" aria-hidden="true" />
          Что перепроверить в 2027 году (по Правилам приёма АмГУ)
        </div>
        <ul className="space-y-1 text-xs text-ink">
          {EXAM_META.recheckDates.map((d) => (
            <li key={d.date}>
              <strong className="tnum">{d.date}</strong> — {d.what}
            </li>
          ))}
        </ul>
      </div>

      {/* Passport table */}
      <section className="rounded-xl border border-line bg-surface p-4">
        <h2 className="mb-3 text-base font-bold text-ink">Паспорт направления (база 2026/2027)</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">Основные параметры приёма на 01.03.02</caption>
            <tbody>
              {[
                ['Направление и профиль', `${EXAM_META.programCode} «${EXAM_META.programName}»`],
                ['База СПО', `${EXAM_META.spoCode} «${EXAM_META.spoName}» (УГС 09.00.00 соответствует)`],
                ['Форма и срок', 'Только очная, 4 года (заочной формы нет)'],
                ['Бюджет (КЦП)', `${EXAM_META.seatsBudgetTotal} мест: ${EXAM_META.seatsBudgetGeneral} общ. + ${EXAM_META.seatsSpecialQuota} ОК + ${EXAM_META.seatsSeparateQuota} ОТК + ${EXAM_META.seatsTargetQuota} ЦК`],
                ['Платное (внебюджет)', `${EXAM_META.seatsPaidTotal} мест: ${EXAM_META.seatsPaidGeneral} общ. + ${EXAM_META.seatsPaidForeign} иностр. гражданам`],
                ['Стоимость (2026/2027)', `${EXAM_META.tuitionPerYear.toLocaleString('ru-RU')} руб./год`],
                ['Медосмотр', 'Не требуется'],
                ['Общежитие (база 2026)', `${EXAM_META.dormPlaces} мест для иногородних`],
                ['Индив. достижения', 'Диплом СПО с отличием = 10 б.; Код будущего = 2 б.; CASE-IN = 2 б.; Абилимпикс = 2 б. (макс. 10)'],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-line last:border-b-0">
                  <th scope="row" className="py-2 pr-4 text-left text-xs font-semibold text-muted">
                    {k}
                  </th>
                  <td className="py-2 text-ink">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Exam specs */}
      <section className="grid gap-3 md:grid-cols-3">
        {SUBJECT_ORDER.map((sid) => {
          const s = SUBJECTS[sid];
          return (
            <div key={sid} data-subject={sid} className="rounded-xl border border-line bg-surface p-4">
              <div className="mb-1 text-xs font-bold text-[var(--subject-accent)]">Приоритет {s.priority}</div>
              <h3 className="text-sm font-bold text-ink">{s.name}</h3>
              <p className="mt-1 text-xs text-muted">{s.egeEquivalent}</p>
              <dl className="mt-3 space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Заданий / время:</dt>
                  <dd className="tnum font-semibold text-ink">
                    {s.totalQuestions} / {s.durationMin} м
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Порог / макс.:</dt>
                  <dd className="tnum font-semibold text-ink">
                    {s.minScore} / {s.maxScore}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Калькулятор:</dt>
                  <dd className="font-semibold text-ink">{s.calculatorAllowed}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Формулы:</dt>
                  <dd className="font-semibold text-ink">{s.formulasProvided}</dd>
                </div>
              </dl>
            </div>
          );
        })}
      </section>

      {/* Interactive trig circle quick reference */}
      <details className="rounded-xl border border-line bg-surface p-4">
        <summary className="cursor-pointer text-sm font-bold text-ink">
          Интерактивная тригонометрическая окружность (открыть шпаргалку)
        </summary>
        <div className="mt-3">
          <TrigCircle />
        </div>
      </details>

      {/* Baseline 2026 schedule + contacts */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
            <Calendar className="h-4 w-4 text-accent" aria-hidden="true" />
            Ориентир сроков (бюджет, очная, база 2026)
          </h2>
          <ul className="space-y-1 text-xs text-muted">
            <li>• Начало приёма: <strong className="tnum text-ink">20.06</strong></li>
            <li>• Окончание приёма (с внутренними ВИ СПО): <strong className="tnum text-ink">17.07</strong></li>
            <li>• Внутренние ВИ: <strong className="tnum text-ink">13.07 – 25.07</strong> (резерв 25.07)</li>
            <li>• Конкурсные списки: <strong className="tnum text-ink">27.07</strong></li>
            <li>• Согласие (основной этап): <strong className="tnum text-ink">05.08</strong> до 18:00 местн. (12:00 МСК)</li>
            <li>• Приказ о зачислении: <strong className="tnum text-ink">07.08</strong> (доп. этап 09.08 / 11.08)</li>
            <li>• Платное обучение: приём до <strong className="tnum text-ink">14.08</strong>, ВИ 14/21.08, приказ <strong className="tnum text-ink">27.08</strong></li>
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
            <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
            Приёмная комиссия АмГУ
          </h2>
          <ul className="space-y-1.5 text-xs text-muted">
            <li>{EXAM_META.contacts.address}</li>
            <li className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tnum text-ink">{EXAM_META.contacts.phone}</span> (горячая: {EXAM_META.contacts.hotline})
            </li>
            <li>E-mail: <span className="font-semibold text-ink">{EXAM_META.contacts.email}</span></li>
            <li>Telegram / WhatsApp: <span className="tnum font-semibold text-ink">{EXAM_META.contacts.messenger}</span></li>
            <li>Лимиты подачи: до 5 вузов × до 5 направлений; смена приоритетов / согласия на ЕПГУ — 1 раз в 2 часа.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
