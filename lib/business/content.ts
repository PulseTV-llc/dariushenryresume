/**
 * Development services copy (English only). Prices and limits come from ./config; the eleven services are in ./services.
 *
 * HONESTY RULES: no invented customers, testimonials, results, statistics or badges. The portfolio is our own work
 * (founder-built, affiliated or developed in-house), never presented as work for a paying client, and everything listed
 * as built was checked against the project's source code. Always write the brand "VexaOs".
 */
import { CONSULTATION_MINUTES, PARTNERSHIP as P, usd } from './config';
import { COMMERCIAL_CLEANING } from './routes';

export interface Faq { q: string; a: string }

/** How an engagement starts. */
export const STEPS = [
  { title: 'Consultation', body: `A free ${CONSULTATION_MINUTES}-minute call about what you need, what you have today and whether we are a good fit.` },
  { title: 'Written proposal', body: 'A recommendation in plain language: the monthly partnership or a scoped project, with the price and what is included.' },
  { title: 'Agreement and kickoff', body: 'Once you sign, we agree priorities for the first month and get access to the systems we need.' },
  { title: 'Build, report, improve', body: 'Work ships in small, reviewable pieces. Each month you get a written summary of what was done and what is next.' },
];

export const PARTNERSHIP_INCLUDES = [
  `Up to ${P.hours} hours of software development each month`,
  'Custom features and enhancements',
  'Application maintenance and improvements',
  'API integrations',
  'AI implementation',
  'Bug fixes and technical support within your allocated hours',
  'Direct communication with your development partner',
  'Monthly progress reporting',
  `Additional approved development hours at ${usd(P.additionalHourly)} per hour`,
];

export const PARTNERSHIP_BOUNDARIES = [
  `The plan includes up to ${P.hours} hours of development, maintenance and support per month. It is not unlimited development.`,
  `Hours beyond ${P.hours} are only worked after you approve them, and are billed at ${usd(P.additionalHourly)} per hour.`,
  'Large builds with their own scope, such as a new platform or app, are quoted separately as a project.',
  'Timelines are agreed for defined pieces of work. We do not promise to finish undefined projects within the monthly hours.',
  'Support takes place during business hours. This is not a 24/7 or emergency support service.',
  'Third-party subscriptions, hosting, app store fees and hardware are not included.',
  'Response times and specific deliverables are set out in your service agreement.',
];

/** What 20 hours can typically cover. Examples of scope, not promises. */
export const HOURS_EXAMPLES = [
  'Add a feature to an existing app, such as a new report, form or user role',
  'Connect your software to a CRM, accounting or payment system',
  'Add an AI step to a workflow, such as document reading or inquiry sorting',
  'Fix bugs, update dependencies and keep an application secure',
  'Build a focused admin dashboard on top of data you already have',
];

export const COMPARISON: { label: string; hire: string; partner: string }[] = [
  { label: 'Cost', hire: 'Salary, benefits, equipment and recruiting', partner: `${usd(P.monthly)} per month, one predictable invoice` },
  { label: 'Getting started', hire: 'Weeks or months to recruit and onboard', partner: 'Begins after a consultation and signed agreement' },
  { label: 'Skills', hire: 'Limited to one person’s experience', partner: 'Web, mobile, backend, AI, integrations and infrastructure' },
  { label: 'Flexibility', hire: 'Fixed cost whether or not there is work', partner: 'Additional hours only when you approve them' },
];

export const PARTNERSHIP_FAQ: Faq[] = [
  { q: 'What does the Dedicated Development Partner plan include?',
    a: `Up to ${P.hours} hours of software development each month for features, maintenance, integrations, AI implementation and bug fixes, direct communication with your developer and a monthly progress report. The price is ${usd(P.monthly)} per month.` },
  { q: `What happens if I need more than ${P.hours} hours?`,
    a: `We tell you before the hours run out. Additional hours are billed at ${usd(P.additionalHourly)} per hour and only go ahead with your approval. Larger builds can be quoted as a separate project.` },
  { q: 'Is this unlimited development?',
    a: `No. The plan covers up to ${P.hours} hours per month. That keeps the cost predictable for you and the work focused on your highest priorities.` },
  { q: 'Who will I be working with?',
    a: 'You work directly with your development partner at VexaOs, not an account manager who relays messages.' },
  { q: 'Is support available around the clock?',
    a: 'No. Support and development take place during business hours. Response times are set out in your service agreement.' },
  { q: 'Can you work on software someone else built?',
    a: 'Usually, yes. We start by reviewing the code and hosting so we can tell you honestly what condition it is in and what we recommend.' },
  { q: 'What if I need a larger project, not ongoing hours?',
    a: 'We can scope it separately and give you a fixed proposal. Many projects then move onto the monthly plan for maintenance and improvements.' },
  { q: 'Who owns the code?',
    a: 'Ownership of the work is set out in your service agreement. We discuss it before you sign, so there are no surprises.' },
];

export const AGENCY_BENEFITS = [
  { title: 'White-label delivery', body: 'We work under your brand. Your client sees your agency, not ours.' },
  { title: 'Client confidentiality', body: 'Your client list and project details stay private. We are glad to sign your NDA.' },
  { title: 'You keep the relationship', body: 'We never contact, pitch or take on your clients directly.' },
  { title: 'Predictable costs', body: `A fixed monthly plan or a quoted project price you can mark up and resell with confidence.` },
  { title: 'No new hires', body: 'Add development capacity without recruiting, salaries or idle time between projects.' },
  { title: 'A long-term partner', body: 'The same team maintains what we build, so you can sell ongoing support too.' },
];

export const AGENCY_CAPABILITIES = [
  'Custom web applications', 'iOS and Android apps', 'Client portals and dashboards', 'AI-powered features and assistants',
  'Integrations with CRMs, payments and other systems', 'Maintenance of software you have already delivered',
];

export const AGENCY_FAQ: Faq[] = [
  { q: 'Will our clients know you are involved?',
    a: 'Not unless you want them to. We deliver under your brand and communicate through you, or join calls as part of your team.' },
  { q: 'Do you work directly with agency clients?',
    a: 'Only through you. We do not contact, pitch or accept work from your clients independently.' },
  { q: 'How is pricing structured for agencies?',
    a: `Agencies can use the ${usd(P.monthly)}-per-month plan as a shared development allocation across client projects, or request a quote for a specific project. You set your own price to your client.` },
  { q: 'Can you work alongside our existing designers and developers?',
    a: 'Yes. We can build from your designs, work in your repositories and follow your conventions.' },
];

/** The About page's founder section. Facts as stated by the founder; add `photo` when a portrait is supplied. */
export const FOUNDER = {
  name: 'Darius Henry', role: 'Founder and CEO',
  bio: [
    'Darius is a full-stack developer who designs and builds VexaOs’s products himself, from native iOS and Android apps to web platforms, backends and connected hardware.',
    'He built VoyaKin, ShyftGrid, the VexaOs Industrial IoT platform and the FORMYQ customer platform, and works directly with every client and agency partner.',
  ],
  skills: ['SwiftUI', 'Kotlin', 'Next.js', 'FastAPI', 'Firebase', 'Supabase'],
};

/** Case studies: our own projects. None of these is an outside client. */
export interface Project {
  slug: string; name: string; tagline: string; kind: string;
  problem: string; solution: string; value: string;
  built: string[]; stack: string[]; status: string; planned?: string;
  link?: { href: string; label: string };
  image: { src: string; width: number; height: number; alt: string; caption: string; logo?: boolean };
}
export const WORK: Project[] = [
  { slug: 'voyakin', name: 'VoyaKin', tagline: 'International travel community and social networking platform.', kind: 'Founder-built product',
    problem: 'Travelers rely on scattered posts, groups and review sites to find trustworthy advice and people to connect with in a new destination.',
    solution: 'A travel community with a mobile app, a companion website and staff tools, where members share destinations, photos and video and connect with each other.',
    value: 'Shows the full cycle of a consumer product: mobile apps, accounts, user-generated media, moderation tools and cloud infrastructure, built and run by one team.',
    built: ['Mobile application development', 'Community and social features', 'User authentication', 'Photo and video management', 'Administrative dashboards', 'Cloud infrastructure and database design'],
    stack: ['Mobile', 'Web', 'Cloud database', 'Admin tools'],
    status: 'The website is live and the Android app is on Google Play. The iOS app has not been released yet.',
    link: { href: 'https://voyakin.io', label: 'Visit voyakin.io' },
    image: { src: '/work/voyakin-mark.webp', width: 640, height: 422, alt: 'VoyaKin logo', caption: 'The VoyaKin logo.', logo: true } },
  { slug: 'shyftgrid', name: 'ShyftGrid', tagline: 'Workforce management and operational software.', kind: 'Founder-built product',
    problem: 'Multi-location operators schedule staff across spreadsheets and group texts, and only discover overtime and coverage gaps after the fact.',
    solution: 'A workforce operations platform for managers, employees and shared wall displays, with scheduling, overtime alerts, shift swaps, time off and clock-in.',
    value: 'Shows business software with real operational rules: roles and permissions, multiple locations, alerts and workflows that replace manual coordination.',
    built: ['Workforce scheduling', 'Overtime detection, reporting and alerts', 'Multi-location operations', 'Administrative dashboards', 'Employee roles and management', 'Shift swap, time-off and clock-in workflows'],
    stack: ['SaaS', 'Web dashboard', 'iOS', 'Android'],
    status: 'The scheduling, overtime, location and employee tools have been built.',
    planned: 'In development, not yet released: tools to help share overtime fairly.',
    image: { src: '/work/shyftgrid-schedule.webp', width: 1440, height: 720, alt: 'ShyftGrid weekly schedule with assigned shifts for two employees and a row of open shifts that need coverage.', caption: 'A ShyftGrid weekly schedule, shown with sample data.' } },
  { slug: 'industrial-iot', name: 'VexaOs Industrial IoT', tagline: 'Industrial IoT and intelligent monitoring solutions.', kind: 'VexaOs platform',
    problem: 'Problems with equipment, cold storage and facilities are often found by a person on a walk-round, after damage is already done.',
    solution: 'Our monitoring platform connects sensors and gateways to the cloud, with live dashboards, automated alerts and apps for web, iOS and Android.',
    value: 'Shows hardware and software working together: device communication, real-time data, alerting and dashboards that hold up in physical operations.',
    built: ['IoT infrastructure and device communication', 'Remote monitoring', 'Live dashboards', 'Sensor integration', 'Automated alerts', 'Hardware and software integration'],
    stack: ['IoT', 'Edge gateway', 'Cloud', 'Dashboards'],
    status: 'Each product page shows what is available, in development and coming soon.',
    link: { href: '/platform', label: 'Explore the platform' },
    image: { src: '/product/iot-dashboard-summary.webp', width: 1166, height: 236, alt: 'VexaOs web dashboard summary showing active sensors, temperature, humidity, pressure and active alerts.', caption: 'The VexaOs dashboard. A real capture from our test site.' } },
  { slug: 'formyq', name: 'FORMYQ', tagline: 'Digital manufacturing and 3D printing platform.', kind: 'Affiliated business',
    problem: 'Custom 3D printing work is usually quoted by email, with files, prices and approvals spread across long message threads.',
    solution: 'A website and customer platform where customers upload files and request quotes, staff price the work, and customers approve it in a quote portal.',
    value: 'Shows a quote-to-approval workflow with secure file handling and automated reminders, replacing back-and-forth email.',
    built: ['Business website development', 'Quote requests with staff pricing and customer approval', 'Private file uploads with validation', 'Automated internal reminders', 'Customer quote portal'],
    stack: ['Web', 'Customer portal', 'File handling', 'Automation'],
    status: 'The website is live. We describe what has been built, not customer numbers or order volume.',
    link: { href: 'https://www.formyq.com', label: 'Visit formyq.com' },
    image: { src: '/work/formyq.webp', width: 1440, height: 900, alt: 'FORMYQ home page with the headline Your Ideas. Made Real. beside an interactive 3D model of an enclosure.', caption: 'The FORMYQ home page.' } },
];

export interface Industry { key: string; icon: string; name: string; body: string; solutions: string[]; href?: string; iot?: boolean }
export const BUSINESS_INDUSTRY_LIST: Industry[] = [
  { key: 'commercial-cleaning', icon: 'cleaning', name: 'Commercial Cleaning and Janitorial Services', href: COMMERCIAL_CLEANING,
    body: 'Bring crews, sites, inspections and customers together in one organized operation.',
    solutions: ['Employee scheduling', 'Digital timekeeping', 'Inspection forms', 'Customer portals', 'Supply tracking', 'Multi-location management'] },
  { key: 'property-management', icon: 'property', name: 'Property Management',
    body: 'Keep requests, contractors and tenants moving without chasing every update.',
    solutions: ['Maintenance request tracking', 'Tenant communication', 'Contractor management', 'Inspection systems', 'Property performance dashboards'] },
  { key: 'manufacturing', icon: 'manufacturing', name: 'Manufacturing and Industrial Operations', iot: true,
    body: 'Connect the shop floor, maintenance and reporting, with sensor monitoring where it helps.',
    solutions: ['Equipment monitoring', 'Employee workflow management', 'Production reporting', 'Maintenance scheduling', 'Inventory tracking'] },
  { key: 'staffing', icon: 'staffing', name: 'Staffing and Workforce Management',
    body: 'Place, schedule and report on people with fewer spreadsheets in between.',
    solutions: ['Employee scheduling', 'Candidate onboarding', 'Time tracking', 'Workforce reporting', 'Client management'] },
  { key: 'hospitality', icon: 'hospitality', name: 'Restaurants and Hospitality', iot: true,
    body: 'Bring inventory, staffing and reporting together, with temperature monitoring alongside.',
    solutions: ['Inventory management', 'Operational reporting', 'Temperature monitoring', 'Employee scheduling', 'Customer experience systems'] },
  { key: 'professional-services', icon: 'services', name: 'Professional Services',
    body: 'Give clients a smoother start and your team fewer administrative steps.',
    solutions: ['Customer onboarding', 'Appointment management', 'Document workflows', 'CRM integration', 'Automated reporting'] },
];

/** Commercial cleaning page. The scenarios are examples of what could be built, not past results. */
export const CLEANING = {
  title: 'Spend Less Time Managing Your Cleaning Business.',
  body: 'Running a commercial cleaning company involves coordinating employees, customers, schedules, inspections and administrative responsibilities. VexaOs helps bring those processes together through intelligent automation and custom business technology.',
  pains: [
    { title: 'A call-out at 5 p.m.', body: 'Someone cannot make tonight’s shift, and filling it means a chain of calls and texts.' },
    { title: 'Timesheets that don’t match', body: 'Hours arrive on paper and by text, and someone has to reconcile them before payroll.' },
    { title: '“Was our building cleaned?”', body: 'A customer asks, and the answer is in someone’s head or on a clipboard across town.' },
    { title: 'Supplies run out on site', body: 'You find out the liners or floor chemical are gone when a crew is already on the job.' },
  ],
  solutions: [
    { title: 'Employee scheduling', body: 'Plan recurring routes, day porters and one-off floor work, and see open shifts before the night begins.' },
    { title: 'Digital timekeeping', body: 'Record hours by employee and building, ready to review before payroll.' },
    { title: 'Inspections and quality control', body: 'Score each area on a phone, attach photos and follow corrective work until it is done.' },
    { title: 'Customer service portals', body: 'One place for customers to send requests, view inspections and follow progress.' },
    { title: 'Cleaning assignments', body: 'Turn each building’s scope of work into clear tasks by area, shift and frequency.' },
    { title: 'Supply inventory', body: 'Track consumables, chemicals and equipment at each site, and reorder before they run out.' },
    { title: 'Incident reporting', body: 'Record damage, spills, safety concerns and access problems consistently, with photos.' },
    { title: 'Employee onboarding', body: 'Organize documents, training steps and site instructions for every new hire.' },
    { title: 'Customer communications', body: 'Prepare routine updates and reminders automatically, following rules you approve.' },
    { title: 'Operational reporting', body: 'See labor hours, inspection scores and open issues without assembling a spreadsheet.' },
    { title: 'Multi-location management', body: 'Compare buildings, crews and customers from one view as you take on new accounts.' },
  ],
  example: [
    { title: 'A shift opens up', body: 'A cleaner reports an absence from their phone, and the supervisor sees which building needs cover.' },
    { title: 'The right people are asked', body: 'Available employees trained for that site are offered the shift, and the supervisor approves the change.' },
    { title: 'The work is recorded', body: 'The replacement clocks in, follows the building’s task list and notes any problems.' },
    { title: 'You see the outcome', body: 'Hours, completed work and open issues are ready for your morning review.' },
  ],
  faq: [
    { q: 'Do we have to replace our current scheduling or payroll software?', a: 'Not necessarily. We look at what you use today and, where the vendor allows it, connect it instead of replacing it. We only recommend a change when there is a clear reason.' },
    { q: 'Can cleaners use it on their own phones?', a: 'We can design tools that work on a phone, so there is no need for a computer on site. Device policies and languages are agreed during scoping.' },
    { q: 'Is this ready-made janitorial software?', a: 'No. This is consulting and custom technology built around your business. Where a ready-made product is the better choice, we will tell you.' },
    { q: 'Where would we start?', a: 'Usually with the one process that takes the most time each week, such as covering call-outs, reconciling hours or following up on inspections.' },
  ] as Faq[],
};
