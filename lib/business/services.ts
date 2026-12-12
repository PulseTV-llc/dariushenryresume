/**
 * The eleven development services (English only). Each one has its own page at /services/<slug>.
 *
 * HONESTY RULES (see content.ts): describe the business problem and what we build. No invented clients, results,
 * statistics or guarantees. `proof` names one of our own projects (content.ts WORK), never a client.
 */
import { serviceHref } from './routes';

export type ServiceGroup = 'build' | 'connect' | 'grow';
export const SERVICE_GROUPS: Record<ServiceGroup, { title: string; body: string }> = {
  build: { title: 'Build', body: 'Software designed around how your business actually works.' },
  connect: { title: 'Automate and connect', body: 'Fewer manual steps, and systems that share information.' },
  grow: { title: 'Run and grow', body: 'Foundations that hold up as usage and customers increase.' },
};

export interface ServiceDetail {
  slug: string; icon: string; group: ServiceGroup;
  name: string; short: string; headline: string; summary: string;
  problems: string[]; build: string[];
  proof?: string;
  meta: { title: string; description: string };
}

export const SERVICE_LIST: ServiceDetail[] = [
  {
    slug: 'custom-software-development', icon: 'software', group: 'build',
    name: 'Custom Software Development', short: 'Software built around your processes, not the other way around.',
    headline: 'Software that fits the way your business already works.',
    summary: 'Off-the-shelf tools cover the common case. When your operation has its own rules, approvals or workflows, we design and build software that follows them, so your team stops working around the tools.',
    problems: [
      'Your team keeps a spreadsheet beside the software because the software cannot do what you need.',
      'Several subscriptions each cover part of a process, and nobody owns the full picture.',
      'A key process depends on one person who knows how everything fits together.',
      'You have outgrown a tool, but every replacement would force you to change how you work.',
    ],
    build: ['Internal business applications', 'Operations and scheduling systems', 'Customer and vendor portals', 'Inventory and asset tracking', 'Quoting, ordering and approval workflows', 'Role-based access for staff and managers'],
    proof: 'shyftgrid',
    meta: { title: 'Custom Software Development Company | VexaOs', description: 'VexaOs designs and builds custom business software, internal tools and portals around how your company actually operates. Project or monthly partnership.' },
  },
  {
    slug: 'mobile-app-development', icon: 'mobile', group: 'build',
    name: 'iOS and Android App Development', short: 'Native and cross-platform apps for customers and field teams.',
    headline: 'Mobile apps your customers and your team will actually use.',
    summary: 'We build iOS and Android applications, from customer-facing products to tools for staff in the field, together with the backend, accounts and administration that keep them running after launch.',
    problems: [
      'Customers expect to do business with you from their phone, and your website is not enough.',
      'Field staff report back by phone call, text or paper, and the details get lost.',
      'You have an app idea but need one team to handle the app, the backend and the store submission.',
      'An existing app is hard to update and nobody is maintaining it.',
    ],
    build: ['Native iOS apps (SwiftUI)', 'Native Android apps (Kotlin)', 'Accounts, sign-in and user profiles', 'Photo, video and file uploads', 'Push notifications', 'App Store and Google Play submission'],
    proof: 'voyakin',
    meta: { title: 'Mobile App Development Company: iOS and Android | VexaOs', description: 'iOS and Android app development with the backend, accounts and admin tools included. VexaOs builds customer apps and field-team apps for growing businesses.' },
  },
  {
    slug: 'web-application-development', icon: 'web', group: 'build',
    name: 'Full-Stack Web Application Development', short: 'Fast, secure web applications from database to interface.',
    headline: 'Web applications built properly, front end to database.',
    summary: 'We handle the whole stack: interface, server, database, authentication and hosting. You get one accountable partner instead of coordinating separate designers, developers and infrastructure providers.',
    problems: [
      'Customers or staff need to log in and get work done, not just read a brochure website.',
      'Your current web app is slow, fragile or difficult to change.',
      'Different freelancers built different parts and nobody understands the whole system.',
      'You need something reliable in production, not just a prototype.',
    ],
    build: ['Next.js and React applications', 'Python (FastAPI) and Node.js backends', 'Secure authentication and permissions', 'Payments and subscriptions', 'Responsive design for every screen size', 'Testing and production deployment'],
    proof: 'formyq',
    meta: { title: 'Full-Stack Web Application Development | VexaOs', description: 'Full-stack web application development with Next.js, React, FastAPI and Postgres. VexaOs builds secure, maintainable web apps and supports them after launch.' },
  },
  {
    slug: 'ai-integration', icon: 'ai', group: 'connect',
    name: 'Artificial Intelligence Integration', short: 'Practical AI inside the tools and workflows you already use.',
    headline: 'AI where it genuinely helps, with people in control.',
    summary: 'We add AI to specific steps of real workflows: reading documents, sorting inquiries, drafting reports and answering questions from your own information. Where a simpler rule-based solution would work better, we will tell you.',
    problems: [
      'Staff spend hours reading, sorting or summarizing documents and messages.',
      'You want to use AI but are unsure where it fits or how to keep data safe.',
      'Answers to common questions are buried in files, emails and old tickets.',
      'Reports are assembled by hand every week from the same sources.',
    ],
    build: ['Document reading and data extraction', 'Inquiry and ticket classification', 'Assistants that answer from your own documents', 'Automated report and summary drafts', 'Human review steps for important decisions', 'Usage limits and cost controls'],
    meta: { title: 'AI Integration and AI Automation Company | VexaOs', description: 'VexaOs integrates AI into real business workflows: document processing, inquiry sorting, internal assistants and report drafting, with human review where it matters.' },
  },
  {
    slug: 'business-process-automation', icon: 'automation', group: 'connect',
    name: 'Business Process Automation', short: 'Remove repetitive manual steps from everyday operations.',
    headline: 'Take the repetitive work off your team’s plate.',
    summary: 'We map a process as it runs today, find the steps that do not need a person, and automate them: data entry, approvals, reminders, notifications and routine reports.',
    problems: [
      'The same information is typed into two or three systems.',
      'Approvals stall because requests sit in someone’s inbox.',
      'Reminders and follow-ups depend on somebody remembering.',
      'Month-end reporting takes days of copying and pasting.',
    ],
    build: ['Approval and request workflows', 'Automatic notifications and reminders', 'Data synchronization between systems', 'Scheduled reports', 'Form-to-database intake', 'Error alerts when something fails'],
    meta: { title: 'Business Process Automation Services | VexaOs', description: 'Automate approvals, data entry, reminders and reporting. VexaOs maps your workflows and removes the repetitive manual steps, as a project or monthly partnership.' },
  },
  {
    slug: 'saas-development', icon: 'saas', group: 'grow',
    name: 'SaaS Platform Development', short: 'Multi-customer software products, from first version to scale.',
    headline: 'From product idea to a SaaS platform customers can pay for.',
    summary: 'We build software products that serve many customers from one platform: separate accounts and data, subscription billing, an admin console and the reliability that paying customers expect.',
    problems: [
      'You have validated a product idea and need it built to production standard.',
      'Your first version works for one customer but cannot support many.',
      'Billing, accounts and permissions were bolted on and keep breaking.',
      'You need a technical partner who will keep developing the product after launch.',
    ],
    build: ['Multi-tenant account structure', 'Subscription billing (Stripe)', 'Admin and support consoles', 'Role-based permissions', 'Usage tracking and analytics', 'Web, iOS and Android clients'],
    proof: 'shyftgrid',
    meta: { title: 'SaaS Platform Development Company | VexaOs', description: 'SaaS development from first release to growth: multi-tenant accounts, subscription billing, admin consoles and apps. VexaOs builds and keeps improving your platform.' },
  },
  {
    slug: 'api-integrations', icon: 'integration', group: 'connect',
    name: 'API Development and Third-Party Integrations', short: 'Connect systems so information moves without re-entry.',
    headline: 'Make your systems share information automatically.',
    summary: 'We build APIs for your own software and connect the tools you already pay for: CRMs, accounting, payments, scheduling and email. We confirm what each vendor allows before we quote, because integrations depend on the access a vendor provides.',
    problems: [
      'Staff copy orders, customers or invoices from one system into another.',
      'Your software has no API, so partners and other systems cannot connect to it.',
      'An existing integration breaks quietly and nobody notices for days.',
      'You are paying for tools that would be more useful if they talked to each other.',
    ],
    build: ['REST APIs and webhooks', 'CRM and accounting integrations', 'Payment platform integrations', 'Scheduling and calendar connections', 'API documentation', 'Monitoring and failure alerts'],
    meta: { title: 'API Development and Integration Services | VexaOs', description: 'Custom API development and third-party integrations for CRMs, accounting, payments and scheduling tools. VexaOs connects your systems so data moves automatically.' },
  },
  {
    slug: 'admin-dashboards', icon: 'dashboard', group: 'build',
    name: 'Custom Administrative Dashboards', short: 'One place to see and manage what matters.',
    headline: 'See and manage your operation from one screen.',
    summary: 'We build dashboards and admin consoles that bring together data from your systems, show what needs attention, and let staff act on it: approve, assign, update and export, without switching between tools.',
    problems: [
      'Answering a simple question means opening four systems and a spreadsheet.',
      'Managers learn about problems after they have already become expensive.',
      'Staff need to manage records but the database has no usable interface.',
      'Reports look different depending on who prepared them.',
    ],
    build: ['Executive and operations dashboards', 'Admin consoles for staff', 'Live data from multiple sources', 'Filters, search and exports', 'Alerts and thresholds', 'Role-based views'],
    proof: 'industrial-iot',
    meta: { title: 'Custom Admin Dashboard Development | VexaOs', description: 'Custom administrative dashboards and admin consoles that combine your data, highlight what needs attention and let staff act on it. Built by VexaOs.' },
  },
  {
    slug: 'database-cloud-infrastructure', icon: 'cloud', group: 'grow',
    name: 'Database Architecture and Cloud Infrastructure', short: 'Secure, well-structured data and hosting that scales.',
    headline: 'A solid foundation for your data and applications.',
    summary: 'We design databases and cloud environments that are secure, backed up and ready for growth, and we clean up existing setups that have become slow, costly or risky.',
    problems: [
      'Your application slows down as data grows.',
      'Nobody is sure who can access what, or whether backups would actually restore.',
      'Hosting costs keep rising without a clear reason.',
      'Data is spread across spreadsheets and tools with no single source of truth.',
    ],
    build: ['Postgres database design (Supabase)', 'Firebase and Firestore setups', 'Row-level security and access rules', 'Backups and recovery planning', 'Hosting on Vercel and Google Cloud', 'Database migrations and clean-up'],
    meta: { title: 'Database Architecture and Cloud Infrastructure | VexaOs', description: 'Database design, access security, backups and cloud hosting for growing applications. VexaOs builds foundations that are secure and ready to scale.' },
  },
  {
    slug: 'industrial-iot', icon: 'iot', group: 'grow',
    name: 'Industrial IoT and Connected Technology', short: 'Sensors, gateways and dashboards for physical operations.',
    headline: 'Connect equipment and spaces to the software you run on.',
    summary: 'VexaOs started in industrial IoT. We build connected systems that bring sensor data from equipment, rooms and storage into dashboards, alerts and apps, using our own platform or a custom integration.',
    problems: [
      'Problems with equipment or storage conditions are discovered too late.',
      'Someone walks the site with a clipboard to record readings.',
      'Sensor data exists but never reaches the people who need to act on it.',
      'Different devices report to different apps that do not talk to each other.',
    ],
    build: ['Sensor and gateway integration', 'Real-time monitoring dashboards', 'Automated alerts', 'Edge processing that works offline', 'Web, iOS and Android monitoring apps', 'Custom hardware enclosures and mounts'],
    proof: 'industrial-iot',
    meta: { title: 'Industrial IoT Development and Monitoring | VexaOs', description: 'Industrial IoT development: sensors, gateways, live dashboards and alerts. VexaOs connects physical operations to the software your business runs on.' },
  },
  {
    slug: 'white-label-development', icon: 'agency', group: 'build',
    name: 'White-Label Development for Agencies', short: 'Your clients’ software, delivered under your brand.',
    headline: 'Development capacity for your agency, under your brand.',
    summary: 'Digital agencies use VexaOs as a behind-the-scenes development team. You keep the client relationship; we build the apps, portals and integrations you sell, without your agency hiring full-time developers.',
    problems: [
      'Clients ask for apps and portals your agency cannot currently deliver.',
      'Freelancers are unpredictable and hard to coordinate on longer projects.',
      'Hiring a full-time developer does not make sense for uneven demand.',
      'You need a partner who will not contact or compete for your clients.',
    ],
    build: ['Client web applications and portals', 'iOS and Android apps', 'AI-powered features', 'Integrations with client systems', 'Ongoing maintenance for delivered work', 'Documentation for handover'],
    meta: { title: 'White-Label Software Development for Agencies | VexaOs', description: 'White-label software development for digital agencies. VexaOs builds apps, portals and AI features under your brand, with predictable monthly costs.' },
  },
];

export const serviceBySlug = (slug: string) => SERVICE_LIST.find((s) => s.slug === slug);
export const SERVICE_PATHS = SERVICE_LIST.map((s) => serviceHref(s.slug));
