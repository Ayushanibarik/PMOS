import React from 'react'
import { Link } from 'react-router-dom'
import { BrandMark } from './BrandMark'

export const Footer: React.FC = () => {
  return (
    <footer className="bg-parchment-50 border-t border-parchment-300 mt-20 pt-14 pb-10 text-[13px] text-parchment-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-parchment-300">
          <div className="md:col-span-5 space-y-3">
            <BrandMark variant="patient" />
            <p className="text-parchment-600 leading-relaxed max-w-sm">
              A calm, longitudinal menstrual and hormonal health record built for personal clarity and structured physician collaboration.
            </p>
            <p className="text-[12px] text-sage-700 font-medium inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sage-500" />
              Consent-first · Aligned with India DPDP Act 2023
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h4 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-parchment-600">
              Guides
            </h4>
            <ul className="space-y-2">
              <li><Link to="/how-it-works" className="hover:text-cypress-600 transition-colors">How it works</Link></li>
              <li><Link to="/education" className="hover:text-cypress-600 transition-colors">Menstrual health</Link></li>
              <li><Link to="/pcos-pmos-info" className="hover:text-cypress-600 transition-colors">PCOS, PCOD &amp; PMOS</Link></li>
              <li><Link to="/about" className="hover:text-cypress-600 transition-colors">About</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h4 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-parchment-600">
              Privacy &amp; Safety
            </h4>
            <ul className="space-y-2">
              <li><Link to="/privacy-policy" className="hover:text-cypress-600 transition-colors">Privacy policy &amp; rights</Link></li>
              <li><Link to="/medical-disclaimer" className="hover:text-cypress-600 transition-colors">Medical disclaimer</Link></li>
              <li><Link to="/terms-of-use" className="hover:text-cypress-600 transition-colors">Terms of use</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h4 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-parchment-600">
              Portals
            </h4>
            <ul className="space-y-2">
              <li><Link to="/login" className="hover:text-cypress-600 transition-colors">Patient record</Link></li>
              <li><Link to="/clinician" className="hover:text-cypress-600 transition-colors">Clinical workbench</Link></li>
              <li><Link to="/admin" className="hover:text-cypress-600 transition-colors">Administration</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 space-y-3 text-[12px] text-parchment-600">
          <p className="leading-relaxed max-w-4xl">
            <strong className="text-parchment-900">Non-diagnostic notice:</strong> CycleAware supports personal recordkeeping and structured communication with healthcare professionals. It does not diagnose PCOS, PCOD, or PMOS, and does not replace physical examination, laboratory assays, or clinical judgement.
          </p>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-2">
            <span>&copy; {new Date().getFullYear()} CycleAware Health</span>
            <div className="flex gap-5">
              <Link to="/privacy-policy" className="hover:text-parchment-900">Privacy</Link>
              <Link to="/terms-of-use" className="hover:text-parchment-900">Terms</Link>
              <Link to="/medical-disclaimer" className="hover:text-parchment-900">Disclaimer</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
