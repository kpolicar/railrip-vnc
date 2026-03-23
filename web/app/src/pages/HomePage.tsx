import { useEffect } from 'react'
import TrainBanner from '../components/TrainBanner'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Hero from '../components/home/Hero'
import ResultSection from '../components/home/ResultSection'
import HowItWorks from '../components/home/HowItWorks'
import Audience from '../components/home/Audience'
import ShipToUsers from '../components/home/ShipToUsers'
import UseCases from '../components/home/UseCases'
import DemoSection from '../components/home/DemoSection'
import CaseStudy from '../components/home/CaseStudy'
import Pricing from '../components/home/Pricing'

export default function HomePage() {
  useEffect(() => {
    document.title = 'RailRip — Anticheat Bypass as a Service'
  }, [])

  return (
    <>
      <TrainBanner />
      <Navbar />
      <Hero />
      <ResultSection />
      <HowItWorks />
      <Audience />
      <ShipToUsers />
      <UseCases />
      <DemoSection />
      <CaseStudy />
      <Pricing />
      <Footer />
    </>
  )
}
