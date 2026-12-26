import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { CycleCadenceChart } from '../../components/common/CycleCadenceChart'

const sampleCadence = [
  { label: 'C1', days: 38, irregular: true },
  { label: 'C2', days: 44, irregular: true },
  { label: 'C3', days: 34, irregular: false },
  { label: 'C4', days: 51, irregular: true },
  { label: 'C5', days: 42, irregular: true },
  { label: 'C6', days: 40, irregular: true },
]

const faqs = [
  {
    q: 'Does CycleAware diagnose PCOS, PCOD, or PMOS?',
    a: 'No. CycleAware is an early-pattern monitoring and personal recordkeeping tool. A definitive diagnosis requires evaluation by a qualified gynecologist or endocrinologist, physical examination, and appropriate laboratory tests or ultrasound.',
  },
  {
    q: 'How are PCOS, PCOD, and PMOS related?',
    a: 'PCOD is widely used in India, while PCOS has been the established international term. In May 2026, updated international guidance introduced PMOS (Polycystic Metabolic Ovarian Syndrome) to reflect its metabolic and endocrine nature. They describe the same clinical spectrum.',
  },
  {
    q: 'Is it safe for teenagers and adolescents?',
    a: 'Yes, with strict clinical guardrails. During the first years after menarche, irregular cycles are often part of normal pubertal development. Adult thresholds and screening scores are never applied to users under 18.',
  },
  {
    q: 'Who can see my health records?',
    a: 'Only you. Physicians only gain access when you generate a time-limited sharing code, and you can revoke that access immediately at any time.',
  },
]

export const LandingPage: React.FC = () => {
  const { t } = useTranslation()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="text-parchment-900">
      {/* Asymmetric Editorial Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-cypress-600">
              Menstrual &amp; Hormonal Health Record
            </p>
            <h1 className="font-serif text-[38px] sm:text-[48px] lg:text-[56px] leading-[1.08] font-medium tracking-[-0.025em] text-parchment-900">
              {t('hero.headline')}
            </h1>
            <p className="text-[16.5px] sm:text-[18px] leading-[1.6] text-parchment-700 max-w-xl">
              {t('hero.subheadline')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] bg-cypress-600 hover:bg-cypress-700 text-white text-[14.5px] font-semibold transition-colors"
              >
                <span>{t('hero.startBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] bg-parchment-50 hover:bg-white border border-parchment-400 text-parchment-900 text-[14.5px] font-semibold transition-colors"
              >
                <span>{t('hero.exploreBtn')}</span>
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-[13px] text-parchment-700">
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sage-500" />
                2023 clinical guideline aligned
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sage-500" />
                Consent-first · DPDP Act 2023
              </span>
            </div>
          </div>

          {/* Bespoke Longitudinal Record Preview (Single flat surface) */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-parchment-600">
                  Illustrative Record · 6 Cycles
                </span>
                <span className="text-[12px] font-medium text-sage-700">
                  Typical band: 21–35 days
                </span>
              </div>

              <h2 className="font-serif text-[24px] sm:text-[26px] font-medium text-parchment-900 leading-snug">
                Day 18 · Longer intervals observed
              </h2>

              <CycleCadenceChart points={sampleCadence} height={192} />

              <div className="pt-4 border-t border-parchment-200 space-y-1.5">
                <p className="text-[13px] font-semibold text-parchment-900">
                  Plain-language observation
                </p>
                <p className="text-[14px] text-parchment-700 leading-relaxed">
                  Five of the last six cycles ran longer than 35 days. Consider bringing this summary to your next checkup.
                </p>
              </div>

              <div className="pt-3 border-t border-parchment-200 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-parchment-600">
                <span>Next expected window: 18–26 days</span>
                <Link to="/clinician" className="font-semibold text-cypress-600 hover:text-cypress-700">
                  View physician desk &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ruled Editorial Columns (Zero card-border soup) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-parchment-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          <div className="space-y-3">
            <span className="font-serif italic text-[17px] text-terracotta-500 block">01</span>
            <h3 className="font-serif text-[23px] font-medium text-parchment-900">
              Longitudinal by design
            </h3>
            <p className="text-[14.5px] text-parchment-700 leading-relaxed">
              One late period rarely tells the full story. Track drift, bleeding span, and variability across 3, 6, and 12 consecutive cycles.
            </p>
          </div>

          <div className="space-y-3 md:border-l md:border-parchment-300 md:pl-10">
            <span className="font-serif italic text-[17px] text-terracotta-500 block">02</span>
            <h3 className="font-serif text-[23px] font-medium text-parchment-900">
              Calm, body-neutral clarity
            </h3>
            <p className="text-[14.5px] text-parchment-700 leading-relaxed">
              No alarmist risk scores, no weight shaming, and no jargon. Every summary is written in honest, supportive everyday language.
            </p>
          </div>

          <div className="space-y-3 md:border-l md:border-parchment-300 md:pl-10">
            <span className="font-serif italic text-[17px] text-terracotta-500 block">03</span>
            <h3 className="font-serif text-[23px] font-medium text-parchment-900">
              Ready for your physician
            </h3>
            <p className="text-[14.5px] text-parchment-700 leading-relaxed">
              Share a structured, time-limited health history with your gynecologist — and revoke access whenever you choose.
            </p>
          </div>
        </div>
      </section>

      {/* Dual-Experience Showcase (Distinct Patient vs Doctor Design) */}
      <section className="bg-parchment-50 border-y border-parchment-300 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-cypress-600">
              Two purpose-built workspaces
            </p>
            <h2 className="font-serif text-[32px] sm:text-[38px] leading-[1.15] font-medium text-parchment-900">
              Simple for you. Thorough for your doctor.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-[14px] border border-parchment-300 p-7 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-terracotta-600">
                  For Patients &amp; Members
                </span>
                <span className="text-[12px] text-parchment-600">Plain language</span>
              </div>
              <h3 className="font-serif text-[26px] font-medium text-parchment-900">
                Your quiet personal record
              </h3>
              <ul className="space-y-3 text-[14.5px] text-parchment-700 border-t border-parchment-200 pt-5">
                <li className="flex gap-3"><span className="text-terracotta-500 font-semibold">—</span>Calendar tracking, flow logs, and flexible prediction windows</li>
                <li className="flex gap-3"><span className="text-terracotta-500 font-semibold">—</span>Quick phase check-ins and voice-assisted symptom logging</li>
                <li className="flex gap-3"><span className="text-terracotta-500 font-semibold">—</span>Body-neutral display toggle and full data export or erasure</li>
              </ul>
              <Link to="/register" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-cypress-600 hover:text-cypress-700 pt-1">
                Create a personal account <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-cypress-800 text-white rounded-[8px] border border-cypress-700 p-7 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-cypress-300">
                  For Gynecologists &amp; Clinicians
                </span>
                <span className="text-[12px] font-mono text-cypress-300">High density</span>
              </div>
              <h3 className="font-serif text-[26px] font-medium text-white">
                The clinical review workbench
              </h3>
              <ul className="space-y-3 text-[14.5px] text-cypress-100 border-t border-cypress-700 pt-5">
                <li className="flex gap-3"><span className="text-terracotta-300 font-semibold">—</span>2023 Rotterdam criteria matrix &amp; differential exclusion checklist</li>
                <li className="flex gap-3"><span className="text-terracotta-300 font-semibold">—</span>Longitudinal cycle drift, Asian-Indian metabolic thresholds, lab timing</li>
                <li className="flex gap-3"><span className="text-terracotta-300 font-semibold">—</span>Dedicated encounter notes separated from patient-entered records</li>
              </ul>
              <Link to="/clinician" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-terracotta-200 hover:text-white pt-1">
                Open clinician portal <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Five-Step Horizontal Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl space-y-3 mb-12">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-cypress-600">
            How it works
          </p>
          <h2 className="font-serif text-[32px] sm:text-[36px] font-medium text-parchment-900">
            Five calm steps from first log to consultation
          </h2>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 border-t border-parchment-300 pt-8">
          {[
            { n: '01', t: 'Build your profile', d: 'Set age context, menarche history, and privacy choices.' },
            { n: '02', t: 'Log your cycles', d: 'Record start dates, end dates, and flow intensity.' },
            { n: '03', t: 'Note changes', d: 'Track skin, hair, energy, sleep, or lab results over time.' },
            { n: '04', t: 'Review patterns', d: 'Read clear summaries grounded in multi-cycle history.' },
            { n: '05', t: 'Share selectively', d: 'Export a PDF or grant temporary doctor access.' },
          ].map((s) => (
            <li key={s.n} className="space-y-2">
              <span className="font-mono text-[12px] font-semibold text-terracotta-600">{s.n}</span>
              <h3 className="font-serif text-[19px] font-medium text-parchment-900">{s.t}</h3>
              <p className="text-[13.5px] text-parchment-700 leading-relaxed">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Hairline FAQ Accordion */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="font-serif text-[30px] sm:text-[34px] font-medium text-parchment-900 mb-8">
          Common questions
        </h2>
        <div className="divide-y divide-parchment-300 border-y border-parchment-300">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-[16px] font-semibold text-parchment-900">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-parchment-600 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-[14.5px] text-parchment-700 leading-relaxed pr-8">
                    {faq.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Calm Closing Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="bg-cypress-700 text-white rounded-[16px] px-6 py-12 sm:px-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <h2 className="font-serif text-[30px] sm:text-[36px] font-medium text-white leading-tight">
              Start a clearer record of your health today.
            </h2>
            <p className="text-[15.5px] text-cypress-100 leading-relaxed">
              Private by default, designed for everyday clarity, and built to support more productive conversations with your doctor.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-[10px] bg-white hover:bg-parchment-100 text-cypress-800 text-[14.5px] font-semibold transition-colors"
            >
              Get started
            </Link>
            <Link
              to="/education"
              className="px-6 py-3.5 rounded-[10px] border border-cypress-400 hover:bg-cypress-600 text-white text-[14.5px] font-semibold transition-colors"
            >
              Read health guides
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
