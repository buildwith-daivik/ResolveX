/**
 * Deterministic rule-based complaint analysis helper matching the Stitch
 * Smart Complaint Submission live preview behavior (no external AI service).
 */

const TRIAGE_RULES = [
  {
    keywords: [
      'leak',
      'leaks',
      'leaking',
      'pipe',
      'pipes',
      'water',
      'plumbing',
      'drip',
      'dripping',
      'drain',
      'drains',
      'clogged',
      'flood',
      'flooding',
      'ceiling',
    ],
    category: 'Plumbing & Water Leak',
    categoryIcon: 'droplets',
    department: 'Facilities & Maintenance',
    onDutyStaff: 'David Park',
    priority: 'High priority',
    slaTarget: '2h',
    confidence: 96,
    rationale: 'Active water leak near ceiling tiles risks structural and electrical damage.',
  },
  {
    keywords: [
      'wifi',
      'wi-fi',
      'network',
      'internet',
      'packet',
      'ssid',
      'router',
      'ethernet',
      'printer',
      'disconnect',
      'disconnects',
    ],
    category: 'Network & Wi-Fi Connectivity',
    categoryIcon: 'wifi',
    department: 'IT Infrastructure',
    onDutyStaff: 'Samir Nair',
    priority: 'Medium priority',
    slaTarget: '4h',
    confidence: 95,
    rationale: 'Connectivity degradation affects multiple rooms on the shared access segment.',
  },
  {
    keywords: [
      'lock',
      'locks',
      'locked',
      'badge',
      'keycard',
      'gate',
      'door',
      'camera',
      'alarm',
      'security',
      'reader',
      'intercom',
    ],
    category: 'Access Control & Security',
    categoryIcon: 'shield',
    department: 'Campus Security',
    onDutyStaff: 'Derek Cho',
    priority: 'High priority',
    slaTarget: '2h',
    confidence: 94,
    rationale: 'Access control faults impact building entry and resident safety.',
  },
  {
    keywords: [
      'hvac',
      'thermostat',
      'vent',
      'ac',
      'heat',
      'heating',
      'cooling',
      'temperature',
      'flicker',
      'flickering',
      'electrical',
      'outlet',
      'light',
      'lights',
      'lighting',
      'power',
    ],
    category: 'HVAC & Electrical',
    categoryIcon: 'thermometer',
    department: 'Facilities & Maintenance',
    onDutyStaff: 'Marcus Vance',
    priority: 'Medium priority',
    slaTarget: '4h',
    confidence: 93,
    rationale: 'Climate or lighting anomalies require scheduled Facilities inspection.',
  },
  {
    keywords: [
      'clean',
      'cleaning',
      'trash',
      'chute',
      'spill',
      'pest',
      'pests',
      'odor',
      'sanitation',
      'housekeeping',
    ],
    category: 'Housekeeping & Sanitation',
    categoryIcon: 'sparkles',
    department: 'Housekeeping',
    onDutyStaff: 'Rosa Gomez',
    priority: 'Low priority',
    slaTarget: '12h',
    confidence: 91,
    rationale: 'Common-area sanitation request queued for next custodial sweep.',
  },
];

const GENERAL_FALLBACK_RULE = {
  keywords: [],
  category: 'General Facility Issue',
  categoryIcon: 'wrench',
  department: 'Facilities & Maintenance',
  onDutyStaff: 'Facilities Dispatch',
  priority: 'Medium priority',
  slaTarget: '4h',
  confidence: 78,
  rationale: 'General operational request routed to Facilities Dispatch for initial triage.',
};

const URGENCY_KEYWORDS = [
  'urgent',
  'emergency',
  'flood',
  'flooding',
  'spark',
  'sparks',
  'fire',
  'smoke',
  'outage',
  'hazard',
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(text, keyword) {
  const pattern = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i');
  return pattern.test(text);
}

/**
 * Analyzes complaint text and returns deterministic category, priority,
 * department routing, SLA target, and duplicate check metadata.
 */
export function analyzeComplaintText(text = '', departmentOverride = 'auto', existingComplaints = []) {
  const trimmed = String(text ?? '').trim();
  const isAutoAssigned = !departmentOverride || departmentOverride === 'auto';

  if (trimmed.length < 3) {
    return {
      isEmpty: true,
      category: 'Awaiting issue description',
      categoryIcon: 'sparkles',
      priority: 'Pending triage',
      slaTarget: 'TBD',
      confidence: 0,
      rationale: 'Enter a brief description of the issue for automatic classification and routing.',
      suggestedDepartment: isAutoAssigned ? 'Auto-assign via AI' : departmentOverride,
      isAutoAssigned,
      onDutyStaff: 'Pending routing',
      duplicateCheck: {
        hasPotentialDuplicate: false,
        relatedId: null,
        message: 'Duplicate check runs once you describe the issue.',
      },
    };
  }

  let bestRule = GENERAL_FALLBACK_RULE;
  let bestMatchedKeywords = [];

  for (const rule of TRIAGE_RULES) {
    const matchedKeywords = rule.keywords.filter((keyword) => matchesKeyword(trimmed, keyword));
    if (matchedKeywords.length > bestMatchedKeywords.length) {
      bestRule = rule;
      bestMatchedKeywords = matchedKeywords;
    }
  }

  const hasUrgencySignal = URGENCY_KEYWORDS.some((keyword) => matchesKeyword(trimmed, keyword));
  const priority =
    hasUrgencySignal && bestRule.priority !== 'High priority'
      ? 'High priority'
      : bestRule.priority;
  const slaTarget = priority === 'High priority' ? '2h' : bestRule.slaTarget;
  const resolvedDepartment = isAutoAssigned ? bestRule.department : departmentOverride;

  const duplicateMatch =
    bestMatchedKeywords.length > 0
      ? existingComplaints.find((item) => {
          if (item.status === 'Resolved') return false;
          const itemText = `${item.title} ${item.description}`;
          return bestMatchedKeywords.some((keyword) => matchesKeyword(itemText, keyword));
        })
      : null;

  return {
    isEmpty: false,
    category: bestRule.category,
    categoryIcon: bestRule.categoryIcon,
    priority,
    slaTarget,
    confidence: bestRule.confidence,
    rationale: bestRule.rationale,
    suggestedDepartment: resolvedDepartment,
    isAutoAssigned,
    onDutyStaff: bestRule.onDutyStaff,
    duplicateCheck: duplicateMatch
      ? {
          hasPotentialDuplicate: true,
          relatedId: duplicateMatch.id,
          message: `Possible overlap with active ticket ${duplicateMatch.id} (${duplicateMatch.location}).`,
        }
      : {
          hasPotentialDuplicate: false,
          relatedId: null,
          message: 'Duplicate check clear: no matching active tickets nearby.',
        },
  };
}
