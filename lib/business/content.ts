/**
 * Business Solutions copy (English only). Prices and limits come from ./config.
 *
 * HONESTY RULES: no invented customers, results, statistics or badges. The portfolio is our own work, never presented
 * as work for a paying client, and everything listed as built was checked against the project's source code
 * (2026-12-01, see docs/business-solutions-launch.md). Always write the brand "VexaOs".
 */
import { CONSULTATION_MINUTES, PARTNERSHIP as P, inWords, usd } from './config';
import { COMMERCIAL_CLEANING } from './routes';

export const PROBLEMS = [
  'Too much time spent on manual administrative tasks.',
  'Employees relying on spreadsheets, paper forms and disconnected applications.',
  'Important business information scattered across multiple systems.',
  'Limited visibility into operational performance.',
  'Repetitive processes that consume valuable employee time.',
  'Expensive software subscriptions that do not work together.',
  'Business owners spending too much time managing daily operations.',
];

export interface Service { id: string; icon: string; title: string; body: string; listLabel: string; list: string[]; cta: string }
export const SERVICES: Service[] = [
  { id: 'business-automation', icon: 'automation', title: 'Business Process Automation', listLabel: 'What it can improve', cta: 'Talk about automation',
    body: 'Automate repetitive tasks, approvals, communications, reporting and administrative workflows.',
    list: ['Less manual administrative work', 'Faster operational processes', 'Fewer repetitive data-entry tasks', 'More consistent workflows'] },
  { id: 'custom-software', icon: 'software', title: 'Custom Software Development', listLabel: 'What we can build', cta: 'Discuss your software',
    body: 'Purpose-built software for the way you work, instead of changing the way you work to suit a generic application.',
    list: ['Internal business applications', 'Employee management platforms', 'Customer portals', 'Scheduling systems', 'Inventory management', 'Mobile applications'] },
  { id: 'dashboards', icon: 'dashboard', title: 'Business Intelligence and Dashboards', listLabel: 'What you can see', cta: 'Plan your dashboard',
    body: 'Turn scattered operational data into one clear picture you can make decisions from.',
    list: ['Executive dashboards', 'Operational reporting', 'Employee performance reporting', 'Financial and revenue dashboards', 'Customer management dashboards', 'Real-time business monitoring'] },
  { id: 'systems-integration', icon: 'integration', title: 'Systems Integration', listLabel: 'What we can connect', cta: 'Connect your systems',
    body: 'Connect the tools you already use so the same information is not entered twice. We confirm that a tool can be connected before we quote, because it depends on the access its vendor allows.',
    list: ['CRM platforms', 'Accounting applications', 'Scheduling systems', 'Payment platforms', 'Email communication tools', 'Existing databases and third-party APIs'] },
  { id: 'ai-automation', icon: 'ai', title: 'AI-Powered Business Automation', listLabel: 'Where it may fit', cta: 'Explore where AI fits',
    body: 'Find the places where AI is genuinely useful, and use it responsibly, with people reviewing the decisions that matter. If a simpler tool will do, we will say so.',
    list: ['Internal knowledge assistants', 'Document processing', 'Customer inquiry classification', 'Automated report drafts', 'Administrative assistance', 'Workflow improvement'] },
  { id: 'technology-consulting', icon: 'consulting', title: 'Ongoing Technology Consulting', listLabel: 'What you can rely on', cta: 'Meet your technology partner',
    body: 'Technical guidance, software improvements, troubleshooting and planning, without employing a full-time software team.',
    list: ['A designated contact who knows your systems', 'A prioritized technology roadmap', 'Regular improvements to your software', 'Plain-language technical advice'] },
];

export const STEPS = [
  { title: 'Discovery consultation', body: `A free ${CONSULTATION_MINUTES}-minute conversation about how your business runs and what gets in the way.` },
  { title: 'A clear recommendation', body: 'If we are a good fit, we recommend the monthly partnership or a scoped project, with a written proposal.' },
  { title: 'Assess, build, improve', body: 'Once you approve, we review your workflows, agree priorities and start with the most valuable improvement.' },
];

export const PARTNERSHIP_INCLUDES = [
  'Initial business technology and workflow assessment',
  'Identification of automation opportunities',
  'Prioritized technology improvement roadmap',
  'Ongoing workflow automation and optimization',
  'Existing software integration assistance',
  'Business dashboard improvements',
  `Up to ${inWords(P.technicalHours)} hours of technical development, implementation and support per month`,
  `One monthly strategy meeting of up to ${P.strategyMeetingMinutes} minutes`,
  'Monthly progress summary',
  'Technical recommendations and planning',
  'Access to a designated technology consulting contact',
];

export const PARTNERSHIP_BOUNDARIES = [
  `The monthly partnership includes up to ${inWords(P.technicalHours)} hours of combined technical development, implementation and support.`,
  `Monthly strategy meetings are separate from the ${inWords(P.technicalHours)}-hour technical allocation.`,
  'Unused technical hours do not automatically roll over.',
  'Additional technical hours require your approval and are billed separately.',
  'Significant custom development projects are quoted separately.',
  'Third-party software subscriptions, hosting and external service fees are not included.',
  'Hardware purchases and onsite services are not included.',
  'This is not a 24/7 emergency IT support service.',
  'Response times and specific deliverables are set out in your service agreement.',
  'The onboarding assessment does not include unlimited custom software development.',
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

export interface Faq { q: string; a: string }
export const FAQ: Faq[] = [
  { q: 'What does the monthly partnership include?',
    a: `Workflow and technology assessment, a prioritized roadmap, automation, integration and dashboard improvements, up to ${inWords(P.technicalHours)} hours of technical work each month, one strategy meeting of up to ${P.strategyMeetingMinutes} minutes, a monthly progress summary and a designated contact. The price is ${usd(P.monthly)} per month, plus a one-time ${usd(P.onboarding)} onboarding fee.` },
  { q: 'Is VexaOs a replacement for my existing software?',
    a: 'Usually not. We start with the tools you already have and look for ways to connect or improve them. We only recommend replacing something when there is a clear reason to.' },
  { q: 'Do I need to understand technology to work with VexaOs?',
    a: 'No. You explain how your business works, and we explain the options, costs and trade-offs in plain language.' },
  { q: 'Can VexaOs integrate with my current applications?',
    a: 'Often, but it depends on the access each vendor allows. We check your specific applications and confirm what is possible before proposing any integration work.' },
  { q: 'What happens during onboarding?',
    a: 'We review your current tools and workflows, identify automation opportunities and agree a prioritized roadmap with you. Onboarding is an assessment and planning stage. It does not include unlimited custom software development.' },
  { q: `What if I need more than ${inWords(P.technicalHours)} hours of development?`,
    a: 'Additional hours are billed separately and only go ahead with your approval. A significant custom development project gets its own quote. Unused hours do not automatically roll over to the next month.' },
  { q: 'Can I hire VexaOs for a one-time project?',
    a: 'Yes. Automations, websites, dashboards, applications and integrations can each be scoped as a separate project. Every project starts with a consultation and a formal proposal.' },
  { q: 'Do you work with small businesses?',
    a: 'Yes. Business Solutions is designed for established small and medium-sized businesses that need capable technology help but not a full-time software team.' },
  { q: 'Can you work with businesses remotely?',
    a: 'Yes. Consultations, meetings and technical work all take place remotely. We agree meeting times in your time zone. Onsite services are not included in the partnership.' },
  { q: 'What happens during the initial consultation?',
    a: `In ${CONSULTATION_MINUTES} minutes, we discuss how your business operates, look for potential improvements and decide together whether VexaOs is the right fit. It is free and there is no obligation.` },
  { q: 'Are software and hosting costs included?',
    a: 'No. Third-party subscriptions, hosting and external service fees are separate, and so are hardware purchases.' },
  { q: 'Is there a minimum commitment?',
    a: `Yes. The partnership starts with an initial ${inWords(P.commitmentMonths)}-month commitment. Your service agreement sets out the terms, including response times and specific deliverables.` },
];

export interface Project {
  slug: string; name: string; kind: string; body: string; built: string[]; status: string; planned?: string;
  link?: { href: string; label: string };
  image: { src: string; width: number; height: number; alt: string; caption: string; logo?: boolean };
}
/** Our own projects. None of these is an outside client. */
export const WORK: Project[] = [
  { slug: 'voyakin', name: 'VoyaKin', kind: 'Founder-led product',
    body: 'A travel community and destination discovery platform, with a mobile app, a companion website and staff tools.',
    built: ['Mobile application development', 'Community and social features', 'User authentication', 'Photo and video management', 'Administrative dashboards', 'Cloud infrastructure and database design'],
    status: 'The website is live and the Android app is on Google Play. The iOS app has not been released yet.',
    link: { href: 'https://voyakin.io', label: 'Visit voyakin.io' },
    image: { src: '/work/voyakin-mark.webp', width: 640, height: 422, alt: 'VoyaKin logo', caption: 'The VoyaKin logo.', logo: true } },
  { slug: 'formyq', name: 'FORMYQ', kind: 'Affiliated business',
    body: 'A website and customer platform for a 3D printing and product development business.',
    built: ['Business website development', 'Quote requests with staff pricing and customer approval', 'Private file uploads with validation', 'Automated internal reminders', 'Customer quote portal'],
    status: 'The website is live. We describe what has been built, not customer numbers or order volume.',
    link: { href: 'https://www.formyq.com', label: 'Visit formyq.com' },
    image: { src: '/work/formyq.webp', width: 1440, height: 900, alt: 'FORMYQ home page with the headline Your Ideas. Made Real. beside an interactive 3D model of an enclosure.', caption: 'The FORMYQ home page.' } },
  { slug: 'shyftgrid', name: 'ShyftGrid', kind: 'Internally developed platform',
    body: 'A workforce operations platform for managers, employees and shared wall displays.',
    built: ['Workforce scheduling', 'Overtime detection, reporting and alerts', 'Multi-location operations', 'Administrative dashboards', 'Employee roles and management', 'Shift swap, time-off and clock-in workflows'],
    status: 'The scheduling, overtime, location and employee tools have been built.',
    planned: 'In development, not yet released: tools to help share overtime fairly.',
    image: { src: '/work/shyftgrid-schedule.webp', width: 1440, height: 720, alt: 'ShyftGrid weekly schedule with assigned shifts for two employees and a row of open shifts that need coverage.', caption: 'A ShyftGrid weekly schedule, shown with sample data.' } },
  { slug: 'industrial-iot', name: 'VexaOs Industrial IoT', kind: 'VexaOs platform',
    body: 'Our monitoring platform, connecting sensors and gateways to the cloud and apps for web, iOS and Android.',
    built: ['IoT infrastructure and device communication', 'Remote monitoring', 'Live dashboards', 'Sensor integration', 'Automated alerts', 'Hardware and software integration'],
    status: 'Each product page shows what is available, in development and coming soon.',
    link: { href: '/platform', label: 'Explore the platform' },
    image: { src: '/product/iot-dashboard-summary.webp', width: 1166, height: 236, alt: 'VexaOs web dashboard summary showing active sensors, temperature, humidity, pressure and active alerts.', caption: 'The VexaOs dashboard. A real capture from our test site.' } },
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
