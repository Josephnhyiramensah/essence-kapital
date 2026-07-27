import { Link } from 'react-router-dom'
import { MdPhone, MdEmail, MdLocationOn, MdWhatsapp } from 'react-icons/md'
import { FaFacebook, FaInstagram, FaLinkedin, FaYoutube, FaTiktok } from 'react-icons/fa'
import { useSettings } from '../../hooks/useSettings'

const socialIcons = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  linkedin: FaLinkedin,
  youtube: FaYoutube,
  tiktok: FaTiktok,
}

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Our Projects', to: '/portfolio' },
  { label: 'Shop', to: '/shop' },
  { label: 'Track My Project', to: '/track-project' },
  { label: 'Get a Quote', to: '/contact' },
]

const serviceLinks = [
  'Civil & Structural Engineering',
  'Building Construction',
  'Aluminum Fabrication',
  'Pergolas & Louvers',
  'Air Conditioning',
  'Project Management',
  'Cost Estimator',
]

const legalLinks = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-conditions' },
  { label: 'Refund Policy', to: '/refund-policy' },
  { label: 'Cookie Policy', to: '/cookie-policy' },
]

export default function Footer() {
  const { settings } = useSettings()
  const year = new Date().getFullYear()

  const phones = (settings.phones && settings.phones.length > 0)
    ? settings.phones
    : ['+233243010495', '0545073435', '0242563081', '0539323530']

  const email = settings.email || 'info@essencekapital.com'
  const address = settings.address || 'P.O. Box GP 20399, Accra — GD-232-0922 Oyarifa-Teiman'

  const waLink = settings.whatsapp
    ? 'https://wa.me/' + settings.whatsapp + '?text=Hello%20Essence%20Kapital'
    : '#'

  const activeSocials = (settings.social_links || [])
    .filter(function (s) { return s.is_active })
    .sort(function (a, b) { return a.sort_order - b.sort_order })

  return (
    <footer className="bg-gray-900 text-gray-300">

      <div className="container-main py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* ── Brand ── */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-black text-base flex-shrink-0">
                EK
              </div>
              <div>
                <p className="font-black text-white text-sm leading-tight">ESSENCE KAPITAL</p>
                <p className="text-xs text-gray-500 leading-tight">Engineering & Aluminum Works</p>
              </div>
            </div>

            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              {settings.about_short || 'Premium engineering and aluminum solutions across Ghana.'}
            </p>

            <div className="flex gap-2 flex-wrap">
              {activeSocials.map(function (social) {
                const Icon = socialIcons[social.platform]
                if (!Icon) return null
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-11 h-11 bg-gray-700 rounded-xl flex items-center justify-center text-gray-300 hover:bg-primary hover:text-white transition-all duration-200"
                  >
                    <Icon size={18} />
                  </a>
                )
              })}
            </div>
          </div>

          {/* ── Quick Links ── */}
          <div>
            <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-widest">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map(function (link) {
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-gray-400 hover:text-primary transition-colors flex items-center gap-2 group"
                    >
                      <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200 text-primary">
                        →
                      </span>
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* ── Services ── */}
          <div>
            <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-widest">
              Our Services
            </h4>
            <ul className="space-y-2.5">
              {serviceLinks.map(function (service) {
                return (
                  <li key={service}>
                    <Link
                      to="/services"
                      className="text-sm text-gray-400 hover:text-primary transition-colors flex items-center gap-2 group"
                    >
                      <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200 text-primary">
                        →
                      </span>
                      {service}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* ── Contact ── */}
          <div>
            <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-widest">
              Contact Us
            </h4>
            <ul className="space-y-4">

              <li className="flex gap-3">
                <MdLocationOn size={18} className="text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-400 leading-relaxed">{address}</span>
              </li>

              {phones.map(function (phone) {
                return (
                  <li key={phone}>
                    <a
                      href={'tel:' + phone}
                      className="flex items-center gap-3 text-sm text-gray-400 hover:text-primary transition-colors"
                    >
                      <MdPhone size={16} className="text-primary flex-shrink-0" />
                      {phone}
                    </a>
                  </li>
                )
              })}

              <li>
                <a
                  href={'mailto:' + email}
                  className="flex items-center gap-3 text-sm text-gray-400 hover:text-primary transition-colors"
                >
                  <MdEmail size={16} className="text-primary flex-shrink-0" />
                  {email}
                </a>
              </li>

              {settings.whatsapp && (
                <li className="pt-1">
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                  >
                    <MdWhatsapp size={18} />
                    Chat on WhatsApp
                  </a>
                </li>
              )}

            </ul>
          </div>

        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-gray-800">
        <div className="container-main py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-600">
            © {year} Essence Kapital Engineering & Aluminum Works. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {legalLinks.map(function (link) {
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-xs text-gray-600 hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Developer credit ── */}
      <div className="border-t border-gray-800/50 py-3 bg-black/30">
        <p className="text-center text-xs text-gray-700">
          Powered by{' '}
          <span className="text-primary font-semibold">Prof. JNK Mensah</span>
          {' '}@{' '}
          <span className="text-gray-500 font-medium">Nexusora  Technologies</span>
        </p>
      </div>

    </footer>
  )
}