import { motion } from 'framer-motion'

const clients = [
  'Huawei Ghana',
  'PwC Ghana',
  'EY (Ernst & Young) Ghana',
  'Vivo Place',
  'Diamond in the City Apartments',
  'Red House',
  'Sammer Haven',
  'The Elizabeth',
  
]

export default function TrustSection() {
  return (
    <section className="py-14 bg-white border-y border-gray-100">
      <div className="container-main">
        <p className="text-center text-xs uppercase tracking-widest text-gray-400 font-semibold mb-8">
          Trusted by organizations including
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          {clients.map(function (name, i) {
            return (
              <motion.span
                key={name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="text-gray-400 font-bold text-lg md:text-xl hover:text-primary transition-colors cursor-default"
              >
                {name}
              </motion.span>
            )
          })}
          <span className="text-gray-300 font-medium text-sm italic">and more</span>
        </div>
      </div>
    </section>
  )
}