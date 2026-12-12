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

// Normalize complaint text before comparing tickets.
function normalizeText(text = '') {
  const stopWords = new Set([
    'the', 'is', 'in', 'at', 'on', 'a', 'an', 'and',
    'to', 'of', 'for', 'with', 'my', 'our', 'this',
    'that', 'it', 'has', 'have', 'been', 'not',
    'near', 'there', 'from', 'please', 'issue',
  ]);

  return String(text)
    .toLowerCase()
    .replace(/wi-fi/g, 'wifi')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => (word.length > 1 || /^\d+$/.test(word)) && !stopWords.has(word));
}

// Calculate similarity using word overlap.
function calculateTextSimilarity(textA, textB) {
  const wordsA = new Set(normalizeText(textA));
  const wordsB = new Set(normalizeText(textB));

  if (!wordsA.size || !wordsB.size) return 0;

  const intersection = [...wordsA].filter((word) => wordsB.has(word)).length;
  const union = new Set([...wordsA, ...wordsB]).size;

  return intersection / union;
}

// Compare two complaint locations.
function calculateLocationSimilarity(locationA, locationB) {
  const a = normalizeText(locationA).join(' ');
  const b = normalizeText(locationB).join(' ');

  if (!a || !b) return 0;
  if (a === b) return 1;

  return calculateTextSimilarity(a, b);
}

// Find the strongest possible duplicate.
function findDuplicateComplaints(newComplaint, existingComplaints = []) {
  const matches = [];

  for (const item of existingComplaints) {
    if (['Resolved', 'Rejected', 'Closed'].includes(item.status)) continue;

    const existingText = `${item.title || ''} ${item.description || ''}`;
    const newText = `${newComplaint.title || ''} ${newComplaint.description || ''}`;

    const textScore = calculateTextSimilarity(newText, existingText);
    const locationScore = calculateLocationSimilarity(
      newComplaint.location,
      item.location
    );

    const sameCategory =
      newComplaint.category &&
      item.category &&
      newComplaint.category.toLowerCase() === item.category.toLowerCase();

    const sameLocation = locationScore >= 0.6;

    // Text similarity is the primary signal.
    let score = textScore * 0.75;

    if (sameCategory) score += 0.15;
    if (sameLocation) score += 0.10;

    score = Math.min(score, 1);

    if (score >= 0.35) {
      matches.push({
        id: item.id,
        title: item.title,
        location: item.location,
        status: item.status,
        similarity: Math.round(score * 100),
      });
    }
  }

  return matches.sort((a, b) => b.similarity - a.similarity).slice(0, 3);
}

/**
 * Analyzes complaint text and returns deterministic category, priority,
 * department routing, SLA target, and duplicate check metadata.
 */
export function analyzeComplaintText(
  text = '',
  departmentOverride = 'auto',
  existingComplaints = [],
  location = ''
) {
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

  const duplicateMatches = findDuplicateComplaints(
  {
    title: trimmed,
    description: trimmed,
    location,
    category: bestRule.category,
  },
  existingComplaints,
);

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
    duplicateCheck: {
  hasPotentialDuplicate: duplicateMatches.length > 0,
  relatedId: duplicateMatches[0]?.id || null,
  similarity: duplicateMatches[0]?.similarity || 0,
  matches: duplicateMatches,
  message: duplicateMatches.length
    ? `Found ${duplicateMatches.length} potentially similar active complaint(s).`
    : 'No similar active complaints found.',
},
};
}
