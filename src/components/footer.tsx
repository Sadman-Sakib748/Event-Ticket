"use client"

import { motion } from "framer-motion"
import { Calendar, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, ChevronDown, ChevronUp } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const footerLinks = {
  company: [
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Careers", href: "/careers" },
    { name: "Press", href: "/press" },
  ],
  events: [
    { name: "Browse Events", href: "/events" },
    { name: "Create Event", href: "/create-event" },
    { name: "Event Categories", href: "/categories" },
    { name: "Popular Events", href: "/popular" },
  ],
  support: [
    { name: "Help Center", href: "/help" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
  ],
}

const socialLinks = [
  { name: "Facebook", icon: Facebook, href: "#", color: "hover:bg-[#1877f2]" },
  { name: "Twitter", icon: Twitter, href: "#", color: "hover:bg-[#1da1f2]" },
  { name: "Instagram", icon: Instagram, href: "#", color: "hover:bg-[#e4405f]" },
  { name: "LinkedIn", icon: Linkedin, href: "#", color: "hover:bg-[#0a66c2]" },
]

export function Footer() {
  const [openSection, setOpenSection] = useState<string | null>(null)

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section)
  }

  return (
    <footer className="relative bg-gray-900 text-white overflow-hidden">
      {/* Clip Path Background - Responsive */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-purple-900 via-blue-900 to-indigo-900"
        style={{
          clipPath: "polygon(0 5%, 100% 0%, 100% 100%, 0% 100%)",
        }}
      />

      <div className="relative z-10 container mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-12 md:py-16 lg:py-20">
        {/* Brand Section - Full Width on Mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10">
          {/* Brand Section - Responsive */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="sm:col-span-2 lg:col-span-1"
          >
            <Link href="/" className="flex items-center space-x-2 mb-3 sm:mb-4">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-purple-400 to-blue-400 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="text-lg sm:text-xl font-bold">EventWave</span>
            </Link>

            <p className="text-gray-300 text-sm sm:text-base mb-4 sm:mb-6 max-w-xs sm:max-w-sm">
              Discover amazing events, connect with like-minded people, and create unforgettable memories with
              EventWave.
            </p>

            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center space-x-2 text-gray-300 text-xs sm:text-sm">
                <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">hello@eventwave.com</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-300 text-xs sm:text-sm">
                <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span>+880 1234 567890</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-300 text-xs sm:text-sm">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span>Dhaka, Bangladesh</span>
              </div>
            </div>
          </motion.div>

          {/* Desktop Links - Hidden on Mobile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="hidden sm:block"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Company</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href} 
                    className="text-gray-300 text-sm sm:text-base hover:text-white transition-colors duration-200 hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Mobile Accordion - Company */}
          <div className="sm:hidden border-b border-gray-700/50 pb-2">
            <button
              onClick={() => toggleSection('company')}
              className="flex items-center justify-between w-full py-2"
            >
              <h3 className="text-base font-semibold">Company</h3>
              {openSection === 'company' ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {openSection === 'company' && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-1.5 pb-2"
              >
                {footerLinks.company.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href} 
                      className="text-gray-300 text-sm hover:text-white transition-colors duration-200 block py-1"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden sm:block"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Events</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              {footerLinks.events.map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href} 
                    className="text-gray-300 text-sm sm:text-base hover:text-white transition-colors duration-200 hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Mobile Accordion - Events */}
          <div className="sm:hidden border-b border-gray-700/50 pb-2">
            <button
              onClick={() => toggleSection('events')}
              className="flex items-center justify-between w-full py-2"
            >
              <h3 className="text-base font-semibold">Events</h3>
              {openSection === 'events' ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {openSection === 'events' && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-1.5 pb-2"
              >
                {footerLinks.events.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href} 
                      className="text-gray-300 text-sm hover:text-white transition-colors duration-200 block py-1"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="hidden sm:block"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Support</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href} 
                    className="text-gray-300 text-sm sm:text-base hover:text-white transition-colors duration-200 hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Mobile Accordion - Support */}
          <div className="sm:hidden border-b border-gray-700/50 pb-2">
            <button
              onClick={() => toggleSection('support')}
              className="flex items-center justify-between w-full py-2"
            >
              <h3 className="text-base font-semibold">Support</h3>
              {openSection === 'support' ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {openSection === 'support' && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-1.5 pb-2"
              >
                {footerLinks.support.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href} 
                      className="text-gray-300 text-sm hover:text-white transition-colors duration-200 block py-1"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </div>
        </div>

        {/* Social Links & Copyright - Responsive */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="border-t border-gray-700/70 mt-6 sm:mt-8 md:mt-10 lg:mt-12 pt-5 sm:pt-6 md:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {socialLinks.map((social) => (
              <Link
                key={social.name}
                href={social.href}
                className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-gray-800 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 ${social.color}`}
                aria-label={social.name}
              >
                <social.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5" />
              </Link>
            ))}
          </div>

          <p className="text-gray-400 text-[10px] sm:text-xs md:text-sm text-center">
            © {new Date().getFullYear()} EventWave. All rights reserved.
          </p>
        </motion.div>
      </div>
    </footer>
  )
}