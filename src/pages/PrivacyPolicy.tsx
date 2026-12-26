import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const sections = [
  {
    title: '1. Introduction and Acceptance',
    paragraphs: [
      'This User Policy (“Policy”) explains the rules and responsibilities that apply when a person accesses or uses the RYDEX website, mobile application, platform, customer-support channels or related services (collectively, the “Platform”). RYDEX provides a digital platform intended to help vehicle owners request roadside assistance and connect with independent automotive service providers, including mechanics and towing operators.',
      'By creating an account, submitting a service request, accepting a quotation, providing services through the Platform or otherwise using the Platform, you confirm that you have read and agree to this Policy and any applicable Terms and Conditions, Privacy Policy, payment terms and service-specific rules. If you do not agree, do not use the Platform.',
      'This Policy should be read together with RYDEX’s Terms and Conditions and Privacy Policy. If there is a conflict, the applicable signed agreement or specific service terms will govern to the extent stated in that document.',
    ],
  },
  {
    title: '2. Definitions',
    bullets: [
      '“RYDEX” means the operator of the Platform.',
      '“User” means any person who accesses or uses the Platform, including a Customer or Service Provider.',
      '“Customer” means a vehicle owner, driver or authorised representative requesting assistance.',
      '“Service Provider” means an independent mechanic, towing operator or other automotive service professional listed on or engaged through the Platform.',
      '“Service Request” means a request submitted through RYDEX for diagnosis, repair, towing or another available service.',
      '“Diagnosis” means an inspection or assessment intended to identify a vehicle fault or likely cause of a problem.',
      '“Quotation” means the proposed price and scope of work submitted by a Service Provider for the Customer’s consideration.',
      '“Platform Fee” means any fee charged by RYDEX for access to or use of the Platform, where applicable.',
      '“Personal Data” has the meaning given under applicable data protection law.',
    ],
  },
  {
    title: '3. Scope of RYDEX Services',
    paragraphs: [
      'Depending on location, provider availability and the features enabled in the relevant version of the Platform, RYDEX may facilitate quick repairs, towing, vehicle assessment, spare-parts listings, communication, tracking, payment facilitation, ratings and service history.',
      'The features available may vary by location and may be changed, suspended or discontinued. RYDEX does not guarantee that a provider or service will be available in every area or at every time.',
    ],
  },
  {
    title: '4. Account Registration and Security',
    bullets: [
      'Provide accurate, current and complete registration and contact information.',
      'You must be legally capable of entering into a binding agreement. If you act for a company or another person, confirm that you have authority to do so.',
      'Keep your password, one-time codes and account credentials confidential.',
      'Notify RYDEX promptly if you suspect unauthorised access, account compromise or misuse.',
      'Do not create an account using another person’s identity, impersonate another user or provide false vehicle, location or payment information.',
      'RYDEX may request reasonable identity, vehicle, business or qualification information to verify an account or help prevent fraud and unsafe activity.',
    ],
  },
  {
    title: '5. Customer Responsibilities',
    bullets: [
      'Provide an accurate vehicle description, registration details where requested, symptoms, photographs and a clear description of the problem.',
      'Provide a correct service location and ensure the vehicle can be accessed safely.',
      'Remain reachable using the phone number or communication tools supplied in the request.',
      'Disclose known safety issues, vehicle modifications, hazardous loads, security concerns or other facts that may affect the service.',
      'Do not request unlawful, unsafe or unrelated work.',
      'Review the diagnosis and quotation carefully and ask questions before approving work.',
      'Keep copies of receipts, quotations, approvals and relevant communications.',
    ],
  },
  {
    title: '6. Service Request, Diagnosis and Approval Process',
    paragraphs: [
      'A service request follows these stages: request, matching, attendance, diagnosis, quotation, customer approval and completion. RYDEX may display or assign available service providers. An estimated arrival time is indicative only unless expressly confirmed.',
    ],
    bullets: [
      'The provider attends the stated location, subject to availability and safety.',
      'Before repair work begins, the provider should provide an itemised quotation describing proposed work, parts, labour, additional charges and limitations.',
      'The Customer must approve the quotation through the Platform or another recorded method accepted by RYDEX before chargeable repair work begins.',
      'Fresh approval is required before materially different work or additional charges.',
      'The provider completes the approved work, records completion and provides a receipt or service summary.',
    ],
  },
  {
    title: '7. Fees, Quotations and Payments',
    bullets: [
      'Any call-out fee, diagnosis fee, towing charge, platform fee, estimated service charge, taxes and payment terms should be displayed or explained before confirmation.',
      'Illustrative fees must not be treated as final prices unless confirmed in the live Platform and current price schedule.',
      'The Customer is responsible for reviewing fees and the provider’s quotation before approving a service.',
      'A diagnosis fee may be payable if clearly disclosed before the request and the Customer decides not to proceed.',
      'Payment methods may include card, bank transfer, wallet or other methods enabled by RYDEX.',
      'Uploading a screenshot or stating that a transfer was made does not confirm payment. RYDEX or its payment partner may verify payment status.',
      'Where a third-party payment provider is used, that provider’s terms may also apply.',
      'Do not pay a provider outside the Platform for an in-Platform transaction unless RYDEX expressly permits it.',
    ],
  },
  {
    title: '8. Cancellations, No-Shows and Refunds',
    bullets: [
      'Customers may cancel through the Platform or support channel, subject to disclosed cancellation charges.',
      'Cancellation before a provider is accepted or travelling may qualify for a full refund less clearly disclosed third-party payment charges where legally permitted.',
      'A reasonable disclosed call-out or cancellation charge may apply if the provider has been dispatched or has travelled.',
      'A completed diagnosis or service is generally not refundable solely because the Customer declines further repair, where the fee and scope were disclosed.',
      'Customers may be eligible for a refund or re-performance if a provider fails to attend or does not provide the paid service.',
      'Defective, incomplete or materially different services should be reported promptly with supporting details.',
      'Approved refunds are normally returned through the original payment method, subject to payment provider or bank processing times.',
    ],
  },
  {
    title: '9. Service Provider Standards and Responsibilities',
    bullets: [
      'Maintain accurate profile, contact, service-area, qualification and business information.',
      'Provide services only within your competence, training, tools and lawful authorisations.',
      'Treat Customers respectfully and communicate clearly, honestly and professionally.',
      'Arrive at the agreed location within the communicated time or promptly notify the Customer of delays.',
      'Explain the diagnosis and provide an itemised quotation before chargeable work.',
      'Obtain Customer approval before repairs or additional charges, except narrowly limited urgent safety steps permitted by this Policy.',
      'Disclose whether parts are new, used, refurbished, genuine or aftermarket where relevant.',
      'Do not misrepresent faults, inflate charges, demand unauthorised payments or misuse Customer property.',
      'Keep Customer information confidential and record completion honestly.',
      'Maintain required insurance, licences, permits and other authorisations.',
    ],
  },
  {
    title: '10. Towing-Specific Rules',
    bullets: [
      'Customers disclose vehicle type, condition, location, access restrictions and special handling requirements.',
      'Towing operators confirm the destination, towing method, estimated charges and additional fees before proceeding.',
      'Customers remove valuables where safe and document visible vehicle condition before handover.',
      'Towing operators take reasonable care when loading, securing, transporting and unloading vehicles.',
      'Customers confirm that the destination is authorised to receive the vehicle.',
      'Damage, incidents, delays or destination changes must be reported promptly.',
    ],
  },
  {
    title: '11. Safety, Emergencies and Prohibited Conduct',
    paragraphs: [
      'RYDEX is not an emergency-response service. If a person is in immediate danger or a serious incident, fire, crime or medical emergency occurs, contact the relevant emergency authorities first and move to a safe place if possible.',
    ],
    bullets: [
      'Do not use the Platform for illegal activity, fraud, theft, harassment, threats or discriminatory conduct.',
      'Do not submit false, misleading, malicious or duplicate service requests.',
      'Do not interfere with another user’s account, vehicle, device, data or service request.',
      'Do not bypass Platform security, scrape restricted information, upload malware or disrupt the Platform.',
      'Do not advertise unrelated products or services without RYDEX’s permission.',
      'Do not carry out dangerous roadside work where conditions are unsafe.',
    ],
  },
  {
    title: '12. Ratings, Reviews and User Content',
    paragraphs: [
      'Users may submit ratings, reviews, photographs or feedback based on their genuine experience. Content must be truthful, relevant and lawful.',
    ],
    bullets: [
      'Do not post private information, abuse, threats, discriminatory remarks or knowingly false allegations.',
      'By submitting content, you grant RYDEX a non-exclusive, worldwide, royalty-free licence to host, reproduce and display it for operating, improving and promoting the Platform, subject to applicable law and the Privacy Policy.',
      'RYDEX may remove content that breaches this Policy or applicable law.',
    ],
  },
  {
    title: '13. Privacy, Location and Communications',
    paragraphs: [
      'RYDEX may process account details, contact information, vehicle information, service requests, payment status, device information, communications, ratings and location data to operate the Platform, match users with providers, support transactions, prevent fraud, improve services and meet legal obligations.',
    ],
    bullets: [
      'Location access should be requested only when needed for locating a Customer, dispatching a provider or tracking a service.',
      'RYDEX should explain data practices, legal bases, retention periods, user rights, sharing arrangements and complaint channels in a separate Privacy Policy.',
      'Service calls, messages, notifications and transaction updates may be sent to contact details provided by the user.',
      'Marketing communications should follow applicable consent and opt-out requirements.',
      'Relevant request information may be shared with selected providers, payment processors, technology vendors, support personnel or authorities where lawful and necessary.',
    ],
  },
  {
    title: '14. Third-Party Providers and Platform Role',
    paragraphs: [
      'Unless RYDEX expressly states otherwise, mechanics, towing operators and other Service Providers are independent third-party service providers and are not employees, agents or partners of RYDEX merely because they use the Platform.',
      'RYDEX facilitates discovery, communication, request management and, where enabled, payment coordination. Verification checks do not guarantee competence, conduct, insurance, availability or service outcomes. The provider is responsible for the professional performance of the service they accept.',
    ],
  },
  {
    title: '15. Complaints, Disputes and Support',
    bullets: [
      'Report complaints through RYDEX in-app support, info@compellersdigitals.com or +234 706 199 4082.',
      'Include the request or transaction reference, date, provider details, a clear issue description and supporting photographs, receipts or messages.',
      'RYDEX may review records, contact parties and request information to facilitate a fair resolution.',
      'Users must cooperate honestly and must not threaten, intimidate or retaliate.',
      'A resolution may include correction, re-performance, partial or full refund, provider review or another reasonable outcome.',
    ],
  },
  {
    title: '16. Suspension, Restriction and Termination',
    paragraphs: [
      'RYDEX may warn, restrict, suspend or terminate an account or access to features where it reasonably believes a user breached this Policy, provided false information, engaged in fraud or unsafe conduct, threatened another person, failed to meet provider standards, created a security risk or used the Platform unlawfully.',
      'Immediate action may be taken without prior notice where necessary to protect users, vehicles, funds, data or the Platform, or to comply with law. Termination does not remove accrued payment obligations or rights and responsibilities.',
    ],
  },
  {
    title: '17. Availability, Technology and Offline Conditions',
    bullets: [
      'The Platform may be unavailable due to maintenance, network failure, power interruption, device limitations, third-party outages or circumstances outside RYDEX’s reasonable control.',
      'GPS, maps, estimated arrival times, notifications and live tracking may be delayed or inaccurate.',
      'A request is not confirmed until the Platform indicates successful submission or acceptance.',
      'Users should not assume a message, payment instruction or request was received unless confirmed.',
      'RYDEX may update supported devices, features and technical requirements.',
    ],
  },
  {
    title: '18. Intellectual Property',
    paragraphs: [
      'The RYDEX name, logo, design, software, text, graphics and other Platform materials are owned by or licensed to RYDEX, except for third-party materials and user-submitted content.',
      'Users receive a limited, revocable, non-transferable right to use the Platform for its intended purpose. Users must not copy, modify, reverse engineer, distribute or commercially exploit Platform materials except as permitted by law or with RYDEX’s written permission.',
    ],
  },
  {
    title: '19. Disclaimers and Limitation of Liability',
    paragraphs: [
      'To the extent permitted by law, the Platform is provided on an “as available” basis. RYDEX does not guarantee uninterrupted access, the availability of a particular provider, a specific arrival time, a diagnosis outcome or that a repair will resolve every vehicle problem.',
      'Diagnosis and repair depend on the available information, vehicle condition and provider inspection. A diagnosis may be provisional and further faults may become apparent during repair.',
      'Nothing in this Policy excludes or limits liability for fraud, wilful misconduct, death or personal injury caused by negligence, or any other liability that cannot lawfully be excluded or limited.',
    ],
  },
  {
    title: '20. Changes to this Policy',
    paragraphs: [
      'RYDEX may update this Policy to reflect changes in the Platform, services, law or operating practices. The revised version will be published with an updated effective date. Notice and acceptance will be provided where required by law or when a change materially affects users.',
    ],
  },
  {
    title: '21. Governing Law and Applicable Requirements',
    paragraphs: [
      'This Policy is intended for services operating in Nigeria and should be interpreted according to the laws of the Federal Republic of Nigeria, subject to mandatory law applicable to the user or transaction.',
      'RYDEX must operate in compliance with applicable consumer-protection, data-protection, road-safety, transport, tax, payment-services and other regulatory requirements.',
    ],
  },
  {
    title: '22. Contact Information',
    bullets: [
      'Registered company: Compellers Mobile Service Limited',
      'Business address: 17b Foresquare Avenue Orisunbare, Lagos',
      'Email: infor@compellersdigitals.com',
      'Telephone: 234 7061994082',
      'Website: http://rydex.compellersdigitals.com/',
    ],
  },
];

export default function PrivacyPolicy() {
  useEffect(() => {
    document.title = 'RYDEX User Policy';
    return () => {
      document.title = 'RYDEX Admin Portal';
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#11224E] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#11224E]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2" aria-label="Return to RYDEX home">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500">
              <span className="text-sm font-black text-[#11224E]">RX</span>
            </div>
            <span className="text-xl font-black tracking-tight text-white">RYDEX</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to home</span>
          </Link>
        </div>
      </header>

      <section className="border-b border-amber-500/20 bg-[#11224E] text-white">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <ShieldCheck className="h-4 w-4" />
            Official Policy
          </div>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight md:text-6xl">User Policy</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">
            A practical policy framework for customers, mechanics, towing operators and other service providers using RYDEX.
          </p>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-3">
            <div className="bg-[#11224E] px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Effective date</p>
              <p className="mt-1 text-sm font-semibold">20:12:26</p>
            </div>
            <div className="bg-[#11224E] px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Jurisdiction</p>
              <p className="mt-1 text-sm font-semibold">Nigeria / Africa</p>
            </div>
            <div className="bg-[#11224E] px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Status</p>
              <p className="mt-1 text-sm font-semibold">Illustrative policy template</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[240px_minmax(0,1fr)] md:py-16">
        <aside className="hidden md:block">
          <div className="sticky top-24 rounded-xl border border-white/15 bg-[#172B5A] p-4 shadow-lg">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/70">
              <FileText className="h-4 w-4" />
              Sections
            </p>
            <nav className="max-h-[calc(100vh-150px)] space-y-1 overflow-y-auto pr-1">
              {sections.map((section) => (
                <a
                  key={section.title}
                  href={`#${section.title.split('.')[0]}`}
                  className="block rounded-md border-l-2 border-transparent px-2 py-2 text-xs leading-5 text-white/80 transition-colors hover:border-amber-500 hover:bg-white/10 hover:text-white"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <article className="min-w-0">
          <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-500/10 px-5 py-4 text-sm leading-6 text-white shadow-sm">
            <strong className="text-amber-300">Policy notice:</strong> This document is an illustrative policy template, not a final legal instrument. Confirm the services, payment arrangements, insurance position, data practices and applicable legal obligations before publishing or asking users to accept it.
          </div>

          <div className="space-y-5">
            {sections.map((section) => (
              <section
                key={section.title}
                id={section.title.split('.')[0]}
                className="scroll-mt-24 rounded-xl border border-white/15 bg-[#172B5A] px-5 py-6 shadow-lg md:px-8 md:py-8"
              >
                <h2 className="mb-5 border-b border-white/10 pb-4 text-xl font-black text-white md:text-2xl">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mb-4 text-[15px] leading-7 text-white/85 last:mb-0">
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-3">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-3 text-[15px] leading-7 text-white/85">
                        <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>

      <footer className="border-t border-white/10 bg-[#0D1A3A]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-6 py-8 text-sm text-white/60 sm:flex-row sm:items-center">
          <p>© 2026 RYDEX. A subsidiary of Compellers Mobile Services Limited.</p>
          <a href="mailto:infor@compellersdigitals.com" className="font-semibold text-amber-400 hover:text-amber-300">
            infor@compellersdigitals.com
          </a>
        </div>
      </footer>
    </main>
  );
}
