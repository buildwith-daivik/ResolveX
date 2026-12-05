export const OVERVIEW_KPIS = [
  {
    id: 'total',
    label: 'Total complaints',
    value: '1,284',
    subtitle: '+8.4% vs last 30 days',
    subtitleTone: 'success',
    iconName: 'analytics',
    iconColor: 'text-electric-blue',
  },
  {
    id: 'open',
    label: 'Open complaints',
    value: '42',
    subtitle: '6 awaiting assignment',
    subtitleTone: 'neutral',
    iconName: 'pending',
    iconColor: 'text-warning-amber',
  },
  {
    id: 'high-priority',
    label: 'High-priority',
    value: '9',
    subtitle: '3 with SLA < 2h',
    subtitleTone: 'error',
    iconName: 'priority',
    iconColor: 'text-error',
  },
  {
    id: 'resolved',
    label: 'Resolved',
    value: '1,214',
    subtitle: '94.5% resolution rate',
    subtitleTone: 'neutral',
    iconName: 'resolved',
    iconColor: 'text-success-green',
  },
  {
    id: 'avg-resolution',
    label: 'Avg resolution',
    value: '3h 42m',
    subtitle: '18% faster this month',
    subtitleTone: 'success',
    iconName: 'schedule',
    iconColor: 'text-violet-strong',
  },
];

export const WEEKLY_TRENDS_DATA = [
  { label: 'Mon', primaryPct: 62, secondaryPct: 56, primaryCount: 31, secondaryCount: 28 },
  { label: 'Tue', primaryPct: 78, secondaryPct: 72, primaryCount: 39, secondaryCount: 36 },
  { label: 'Wed', primaryPct: 92, secondaryPct: 84, primaryCount: 46, secondaryCount: 42 },
  { label: 'Thu', primaryPct: 70, secondaryPct: 76, primaryCount: 35, secondaryCount: 38 },
  { label: 'Fri', primaryPct: 84, secondaryPct: 80, primaryCount: 42, secondaryCount: 40 },
  { label: 'Sat', primaryPct: 44, secondaryPct: 48, primaryCount: 22, secondaryCount: 24 },
  { label: 'Sun', primaryPct: 36, secondaryPct: 40, primaryCount: 18, secondaryCount: 20 },
];

export const DEPARTMENT_LOAD_DATA = [
  {
    name: 'Facilities & HVAC',
    meta: '18 open · 3h 15m avg',
    percent: 72,
    barColor: 'bg-electric-blue',
  },
  {
    name: 'IT Infrastructure',
    meta: '12 open · 2h 40m avg',
    percent: 54,
    barColor: 'bg-violet',
  },
  {
    name: 'Campus Security',
    meta: '7 open · 1h 20m avg',
    percent: 34,
    barColor: 'bg-warning-amber',
  },
  {
    name: 'Housekeeping',
    meta: '5 open · 4h 50m avg',
    percent: 24,
    barColor: 'bg-success-green',
  },
];

export const RECENT_COMPLAINTS = [
  {
    id: 'RX-2044',
    title: 'HVAC unit failure in Lab 3B',
    subtitle: 'Facilities · AI routed 6m ago',
    priority: 'High',
    status: 'Open',
  },
  {
    id: 'RX-2043',
    title: 'Main Gate keycard reader offline',
    subtitle: 'Security · Assigned to R. Patel',
    priority: 'High',
    status: 'In progress',
  },
  {
    id: 'RX-2041',
    title: 'North Dorm Wi-Fi packet loss',
    subtitle: 'IT Support · 3 duplicate reports merged',
    priority: 'Medium',
    status: 'In progress',
  },
];

export const PENDING_ACTIONS = [
  {
    id: 'action-escalate-2044',
    title: 'Approve AI escalation for RX-2044',
    description: 'Lab 3B temperature threshold exceeded (29°C)',
    badgeLabel: 'AI Flag',
    badgeVariant: 'ai',
    buttonLabel: 'Approve dispatch',
    buttonVariant: 'primary',
    completedText: 'Escalation approved and dispatch sent.',
  },
  {
    id: 'action-merge-2042',
    title: 'Merge duplicate Wi-Fi report RX-2042',
    description: '94% semantic similarity with RX-2041 (North Dorm)',
    badgeLabel: 'Duplicate',
    badgeVariant: 'duplicate',
    buttonLabel: 'Merge into RX-2041',
    buttonVariant: 'secondary',
    completedText: 'Merged RX-2042 into parent ticket RX-2041.',
  },
];

export const ADMIN_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'RX-2044 flagged for escalation',
    meta: '6m ago · Facilities & HVAC',
  },
  {
    id: 'notif-2',
    title: 'Duplicate cluster detected (RX-2042)',
    meta: '22m ago · IT Infrastructure',
  },
];

// Phase 2: Complaint Management Data
export const DEPARTMENTS = [
  'Facilities & HVAC',
  'IT Infrastructure',
  'Campus Security',
  'Housekeeping',
];

export const STAFF_MEMBERS = [
  { name: 'David Park', label: 'David Park (Senior HVAC Tech)' },
  { name: 'Marcus Vance', label: 'Marcus Vance (Facilities)' },
  { name: 'Rohan Patel', label: 'Rohan Patel (Security)' },
  { name: 'Samir Nair', label: 'Samir Nair (IT Support)' },
];

export const INITIAL_COMPLAINTS = [
  {
    id: 'RX-2044',
    title: 'HVAC unit failure in Lab 3B',
    reporter: 'Dr. Aris Thorne',
    reportedAt: '6m ago',
    priority: 'High',
    department: 'Facilities & HVAC',
    assignee: 'David Park',
    status: 'Open',
    aiSummary:
      'AI classified as thermal equipment failure and pre-assigned Facilities & HVAC (98% confidence).',
  },
  {
    id: 'RX-2043',
    title: 'Main Gate keycard reader offline',
    reporter: 'Hannah Brooks',
    reportedAt: '38m ago',
    priority: 'High',
    department: 'Campus Security',
    assignee: 'Rohan Patel',
    status: 'In progress',
    aiSummary:
      'AI classified as perimeter access hardware outage and pre-assigned Campus Security (95% confidence).',
  },
  {
    id: 'RX-2041',
    title: 'North Dorm Wi-Fi packet loss',
    reporter: 'Maya Lin',
    reportedAt: '2h ago',
    priority: 'Medium',
    department: 'IT Infrastructure',
    assignee: 'Samir Nair',
    status: 'In progress',
    aiSummary:
      'AI clustered 3 related dorm reports and routed to IT Infrastructure (94% confidence).',
  },
  {
    id: 'RX-2038',
    title: 'Stairwell ceiling pipe leak',
    reporter: 'Maya Lin',
    reportedAt: 'Yesterday',
    priority: 'High',
    department: 'Facilities & HVAC',
    assignee: 'David Park',
    status: 'Open',
    aiSummary:
      'AI detected active water intrusion risk and prioritized Facilities & HVAC (96% confidence).',
  },
  {
    id: 'RX-2019',
    title: 'Broken laundry room keycard reader',
    reporter: 'Maya Lin',
    reportedAt: 'Nov 28',
    priority: 'Low',
    department: 'Campus Security',
    assignee: 'Rohan Patel',
    status: 'Resolved',
    aiSummary:
      'AI classified as low-urgency card reader wear and assigned Campus Security (91% confidence).',
  },
];

// Phase 2: Analytics Dashboard Data
export const ANALYTICS_KPIS = [
  {
    id: 'sla-compliance',
    label: 'SLA compliance',
    value: '94.6%',
    subtitle: '+3.1% vs last quarter',
    subtitleTone: 'success',
    iconName: 'verified',
    iconColor: 'text-success-green',
  },
  {
    id: 'median-resolution',
    label: 'Median resolution time',
    value: '3h 42m',
    subtitle: 'Down from 4h 30m',
    subtitleTone: 'success',
    iconName: 'schedule',
    iconColor: 'text-electric-blue',
  },
  {
    id: 'first-contact',
    label: 'First-contact resolution',
    value: '78.2%',
    subtitle: 'Single-visit completion',
    subtitleTone: 'neutral',
    iconName: 'bolt',
    iconColor: 'text-violet-strong',
  },
  {
    id: 'csat',
    label: 'Reporter satisfaction',
    value: '4.8 / 5',
    subtitle: 'Across 640 survey replies',
    subtitleTone: 'neutral',
    iconName: 'star',
    iconColor: 'text-warning-amber',
  },
];

export const SIX_MONTH_VOLUME_DATA = [
  { label: 'Jul', primaryPct: 60, secondaryPct: 55, primaryCount: 184, secondaryCount: 168 },
  { label: 'Aug', primaryPct: 74, secondaryPct: 70, primaryCount: 226, secondaryCount: 214 },
  { label: 'Sep', primaryPct: 92, secondaryPct: 86, primaryCount: 281, secondaryCount: 262 },
  { label: 'Oct', primaryPct: 80, secondaryPct: 78, primaryCount: 244, secondaryCount: 238 },
  { label: 'Nov', primaryPct: 68, secondaryPct: 66, primaryCount: 208, secondaryCount: 201 },
  { label: 'Dec', primaryPct: 52, secondaryPct: 50, primaryCount: 159, secondaryCount: 153 },
];

export const DEPARTMENT_SLA_PERFORMANCE = [
  {
    name: 'IT Infrastructure',
    stats: '342 resolved · 2h 40m avg',
    sla: '97% SLA',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    name: 'Campus Security',
    stats: '198 resolved · 1h 20m avg',
    sla: '96% SLA',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    name: 'Facilities & HVAC',
    stats: '486 resolved · 3h 55m avg',
    sla: '93% SLA',
    badgeClass: 'bg-electric-blue-container text-on-electric-blue-container',
  },
  {
    name: 'Housekeeping',
    stats: '188 resolved · 4h 50m avg',
    sla: '89% SLA',
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
];

export const COMMON_ISSUE_CATEGORIES = [
  { name: 'Plumbing & HVAC', meta: '38%', percent: 38, barColor: 'bg-electric-blue' },
  { name: 'Network & Wi-Fi', meta: '27%', percent: 27, barColor: 'bg-violet' },
  { name: 'Access & Keycards', meta: '19%', percent: 19, barColor: 'bg-warning-amber' },
  { name: 'Electrical & Lighting', meta: '16%', percent: 16, barColor: 'bg-success-green' },
];

export const PRIORITY_DISTRIBUTION = [
  {
    label: 'High priority',
    value: '18% (231)',
    cardClass: 'bg-error-container/50 text-on-error-container',
  },
  {
    label: 'Medium priority',
    value: '52% (668)',
    cardClass: 'bg-warning-container/60 text-on-warning-container',
  },
  {
    label: 'Low priority',
    value: '30% (385)',
    cardClass: 'bg-success-container/60 text-on-success-container',
  },
];

// Phase 2: AI Automation Center Data
export const AUTOMATION_KPIS = [
  {
    id: 'ai-classifications',
    label: 'AI classifications (30d)',
    value: '1,218',
    subtitle: '96.2% confidence avg',
    subtitleTone: 'success',
    iconName: 'psychology',
    iconColor: 'text-violet-strong',
  },
  {
    id: 'auto-routed',
    label: 'Auto-routed tickets',
    value: '94.8%',
    subtitle: 'Zero manual reassignment',
    subtitleTone: 'neutral',
    iconName: 'alt_route',
    iconColor: 'text-electric-blue',
  },
  {
    id: 'duplicates-merged',
    label: 'Duplicates merged',
    value: '84',
    subtitle: 'Saved ~28h of triage',
    subtitleTone: 'neutral',
    iconName: 'content_copy',
    iconColor: 'text-warning-amber',
  },
  {
    id: 'sla-escalations',
    label: 'SLA escalations',
    value: '19',
    subtitle: '100% acknowledged on time',
    subtitleTone: 'neutral',
    iconName: 'notifications_active',
    iconColor: 'text-success-green',
  },
];

export const INITIAL_AUTOMATION_RULES = [
  {
    id: 'rule-1',
    name: 'AI Semantic Classification',
    description:
      'Classifies issue category and urgency from text, photo, and voice transcripts.',
    enabled: true,
  },
  {
    id: 'rule-2',
    name: 'Automatic Department Assignment',
    description:
      'Routes classified tickets to Facilities, IT, Security, or Housekeeping with on-duty staff.',
    enabled: true,
  },
  {
    id: 'rule-3',
    name: 'Duplicate Complaint Detection',
    description:
      'Flags >90% semantic matches within the same building and links reporters to one thread.',
    enabled: true,
  },
  {
    id: 'rule-4',
    name: 'Automated SLA Reminders & Escalations',
    description:
      'Pings assignee at 75% SLA elapsed and escalates high-priority tickets to Operations Lead.',
    enabled: true,
  },
  {
    id: 'rule-5',
    name: 'Auto-Close Resolved After 48h',
    description:
      'Automatically archives resolved tickets if the reporter does not reopen within 48 hours.',
    enabled: false,
  },
  {
    id: 'rule-6',
    name: 'After-Hours Emergency Paging',
    description:
      'Sends SMS alerts for water leaks, electrical faults, and security lockouts after 8:00 PM.',
    enabled: true,
  },
];

export const WORKFLOW_EXECUTION_HISTORY = [
  {
    id: 'exec-1',
    timestamp: '09:14:22',
    ticket: 'RX-2044',
    action: 'Classified as HVAC & Thermal; assigned Facilities (David Park)',
    confidence: '98%',
    outcome: 'Executed',
  },
  {
    id: 'exec-2',
    timestamp: '08:42:09',
    ticket: 'RX-2043',
    action: 'Escalated Main Gate reader outage to Campus Security lead',
    confidence: '95%',
    outcome: 'Executed',
  },
  {
    id: 'exec-3',
    timestamp: '08:26:41',
    ticket: 'RX-2042',
    action: 'Detected duplicate North Dorm Wi-Fi report; linked to RX-2041',
    confidence: '94%',
    outcome: 'Merged',
  },
  {
    id: 'exec-4',
    timestamp: '07:55:10',
    ticket: 'RX-2038',
    action: 'Sent automated 12h SLA reminder to Facilities queue',
    confidence: '100%',
    outcome: 'Reminded',
  },
];
