import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_COMPLAINTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USER_PROFILE,
} from '../data/userPortalData';
import { analyzeComplaintText } from '../utils/aiTriage';

const UserPortalContext = createContext(null);

const VALID_STATUSES = ['Pending', 'In progress', 'Resolved'];

function getMaxNumericComplaintId(complaints) {
  return complaints.reduce((highest, item) => {
    const numeric = Number.parseInt(String(item.id).replace(/\D/g, ''), 10);
    return Number.isNaN(numeric) ? highest : Math.max(highest, numeric);
  }, 2041);
}

function buildStatusTimeline(existingTimeline, nextStatus, detailNote) {
  const stepStateByStatus = {
    Pending: ['completed', 'completed', 'active', 'pending', 'pending'],
    'In progress': ['completed', 'completed', 'completed', 'active', 'pending'],
    Resolved: ['completed', 'completed', 'completed', 'completed', 'completed'],
  };
  const states = stepStateByStatus[nextStatus] ?? stepStateByStatus.Pending;

  return existingTimeline.map((step, index) => {
    const nextState = states[index] ?? step.state;
    if (nextStatus === 'Resolved' && index === existingTimeline.length - 1 && detailNote) {
      return { ...step, state: nextState, detail: detailNote };
    }
    if (nextStatus !== 'Resolved' && index === existingTimeline.length - 1 && step.state === 'completed') {
      return { ...step, state: nextState, detail: 'Pending completion sign-off' };
    }
    return { ...step, state: nextState };
  });
}

/**
 * Shared state provider for the ResolveX User Portal screens.
 */
export function UserPortalProvider({ children }) {
  const [userProfile, setUserProfile] = useState(INITIAL_USER_PROFILE);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const complaintsRef = useRef(INITIAL_COMPLAINTS);
  const nextTicketNumberRef = useRef(getMaxNumericComplaintId(INITIAL_COMPLAINTS));
  const uidCounterRef = useRef(0);

  const createUniqueKey = useCallback((prefix) => {
    uidCounterRef.current += 1;
    return `${prefix}-${Date.now()}-${uidCounterRef.current}`;
  }, []);

  const kpis = useMemo(() => {
    const pending = complaints.filter((item) => item.status === 'Pending').length;
    const inProgress = complaints.filter((item) => item.status === 'In progress').length;
    const resolved = complaints.filter((item) => item.status === 'Resolved').length;

    return {
      total: complaints.length,
      pending,
      inProgress,
      resolved,
      activeCount: pending + inProgress,
      avgResolution: '4h 10m',
    };
  }, [complaints]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const submitComplaint = useCallback(
    ({ title, description, category, location, department = 'auto', attachments = [] } = {}) => {
      const trimmedDesc = String(description ?? '').trim();
      if (!trimmedDesc) return null;

      const trimmedLocation = String(location ?? '').trim() || userProfile.locationLabel;
      const currentComplaints = complaintsRef.current;
      const triageText = title ? `${String(title).trim()}. ${trimmedDesc}` : trimmedDesc;
      const triage = analyzeComplaintText(triageText, department, currentComplaints);

      nextTicketNumberRef.current = Math.max(
        nextTicketNumberRef.current,
        getMaxNumericComplaintId(currentComplaints),
      ) + 1;
      const nextId = `RX-${nextTicketNumberRef.current}`;

      const explicitTitle = String(title ?? '').trim();
      const firstSentence = explicitTitle || trimmedDesc.split(/[.!?\r\n]/)[0]?.trim() || triage.category;
      const shortTitle =
        firstSentence.length > 52 ? `${firstSentence.slice(0, 49)}...` : firstSentence;

      const resolvedCategory =
        category && category !== 'auto' ? String(category).trim() : triage.category;

      const newComplaint = {
        id: nextId,
        title: firstSentence,
        shortTitle,
        description: trimmedDesc,
        reportedMeta: `Reported just now · ${trimmedLocation}`,
        location: trimmedLocation,
        category: resolvedCategory,
        department: triage.suggestedDepartment,
        assignedStaff: triage.isAutoAssigned
          ? `${triage.onDutyStaff} · Assigned`
          : 'Awaiting technician pickup',
        status: triage.isAutoAssigned ? 'In progress' : 'Pending',
        priority: triage.priority,
        aiRouted: triage.isAutoAssigned,
        aiConfidence: triage.confidence,
        slaRemaining: `${triage.slaTarget} remaining`,
        createdAt: 'Just now',
        attachments,
        timeline: [
          {
            id: 'step-1',
            title: 'Issue reported',
            detail: `Just now · Submitted by ${userProfile.name}`,
            state: 'completed',
            kind: 'reported',
          },
          {
            id: 'step-2',
            title: 'AI triaged & categorized',
            detail: `Just now · Routed to ${triage.suggestedDepartment}`,
            state: 'completed',
            kind: 'ai',
          },
          {
            id: 'step-3',
            title: triage.isAutoAssigned ? 'Staff assigned' : 'Staff assignment',
            detail: triage.isAutoAssigned
              ? `Just now · ${triage.onDutyStaff} notified`
              : `Queued for ${triage.suggestedDepartment}`,
            state: triage.isAutoAssigned ? 'completed' : 'active',
            kind: 'assigned',
          },
          {
            id: 'step-4',
            title: 'On-site inspection',
            detail: `Target SLA: ${triage.slaTarget}`,
            state: triage.isAutoAssigned ? 'active' : 'pending',
            kind: 'progress',
          },
          {
            id: 'step-5',
            title: 'Resolution verification',
            detail: 'Pending completion sign-off',
            state: 'pending',
            kind: 'verification',
          },
        ],
        resolution: {
          stage: triage.isAutoAssigned ? 'Dispatched' : 'Queued',
          summary: triage.rationale,
          estimatedResolution: `Within ${triage.slaTarget}`,
        },
        comments: [
          {
            id: `c-${nextId}-1`,
            author: 'ResolveX AI',
            initials: 'AI',
            role: 'AI Triage',
            authorType: 'ai',
            timestamp: 'Just now',
            body: `Classified as ${resolvedCategory} (${triage.priority}) with ${triage.confidence}% confidence and routed to ${triage.suggestedDepartment}.`,
          },
        ],
      };

      const nextComplaints = [newComplaint, ...currentComplaints];
      complaintsRef.current = nextComplaints;
      setComplaints(nextComplaints);

      setActivities((prev) => [
        {
          id: createUniqueKey('act'),
          type: 'ai',
          complaintId: nextId,
          message: `AI routed ${nextId} to ${triage.suggestedDepartment}`,
          meta: `Just now · Confidence ${triage.confidence}%`,
        },
        ...prev,
      ]);

      setNotifications((prev) => [
        {
          id: createUniqueKey('notif'),
          complaintId: nextId,
          title: `Complaint ${nextId} submitted`,
          detail: `Routed to ${triage.suggestedDepartment} (${triage.priority}).`,
          timestamp: 'Just now',
          type: 'ai',
          read: false,
        },
        ...prev,
      ]);

      return newComplaint;
    },
    [createUniqueKey, userProfile.locationLabel, userProfile.name],
  );

  const addComplaintComment = useCallback(
    (complaintId, body) => {
      const trimmed = String(body ?? '').trim();
      if (!trimmed) return null;

      const exists = complaintsRef.current.some((item) => item.id === complaintId);
      if (!exists) return null;

      const newComment = {
        id: createUniqueKey(`c-${complaintId}`),
        author: userProfile.name,
        initials: userProfile.initials,
        role: 'Reporter',
        authorType: 'user',
        timestamp: 'Just now',
        body: trimmed,
      };

      const nextComplaints = complaintsRef.current.map((item) =>
        item.id === complaintId
          ? { ...item, comments: [newComment, ...item.comments] }
          : item,
      );
      complaintsRef.current = nextComplaints;
      setComplaints(nextComplaints);

      setActivities((prev) => [
        {
          id: createUniqueKey('act'),
          type: 'comment',
          complaintId,
          message: `Update posted on ${complaintId}`,
          meta: `Just now · By ${userProfile.name}`,
        },
        ...prev,
      ]);

      return newComment;
    },
    [createUniqueKey, userProfile.initials, userProfile.name],
  );

  const updateComplaintStatus = useCallback(
    (complaintId, nextStatus, resolutionSummary) => {
      if (!VALID_STATUSES.includes(nextStatus)) return false;

      const target = complaintsRef.current.find((item) => item.id === complaintId);
      if (!target) return false;

      const nextComplaints = complaintsRef.current.map((item) => {
        if (item.id !== complaintId) return item;

        let nextSlaRemaining = item.slaRemaining;
        if (nextStatus === 'Resolved') {
          nextSlaRemaining = 'Met';
        } else if (item.slaRemaining === 'Met' || String(item.slaRemaining).startsWith('Met')) {
          nextSlaRemaining = item.priority === 'High priority' ? '2h remaining' : '4h remaining';
        }

        let nextEstimatedResolution = item.resolution.estimatedResolution;
        if (nextStatus === 'Resolved') {
          nextEstimatedResolution = 'Completed just now';
        } else if (String(item.resolution.estimatedResolution).startsWith('Completed')) {
          nextEstimatedResolution = 'Updated ETA pending';
        }

        return {
          ...item,
          status: nextStatus,
          slaRemaining: nextSlaRemaining,
          timeline: buildStatusTimeline(
            item.timeline,
            nextStatus,
            resolutionSummary ? `Just now · ${resolutionSummary}` : undefined,
          ),
          resolution: {
            ...item.resolution,
            stage: nextStatus === 'Resolved' ? 'Resolved' : nextStatus,
            summary: resolutionSummary || item.resolution.summary,
            estimatedResolution: nextEstimatedResolution,
          },
        };
      });

      complaintsRef.current = nextComplaints;
      setComplaints(nextComplaints);

      const activityType = nextStatus === 'Resolved' ? 'resolved' : 'assignment';
      setActivities((prev) => [
        {
          id: createUniqueKey('act'),
          type: activityType,
          complaintId,
          message: `${complaintId} marked ${nextStatus}`,
          meta: resolutionSummary ? `Just now · ${resolutionSummary}` : 'Just now',
        },
        ...prev,
      ]);

      setNotifications((prev) => [
        {
          id: createUniqueKey('notif'),
          complaintId,
          title: `${complaintId} status updated to ${nextStatus}`,
          detail: resolutionSummary || 'Ticket status updated in the ResolveX workflow.',
          timestamp: 'Just now',
          type: activityType,
          read: false,
        },
        ...prev,
      ]);

      return true;
    },
    [createUniqueKey],
  );

  const markNotificationRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === notificationId ? { ...item, read: true } : item)),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const updateUserProfile = useCallback((updates) => {
    setUserProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const value = useMemo(
    () => ({
      userProfile,
      complaints,
      activities,
      notifications,
      kpis,
      unreadNotificationCount,
      submitComplaint,
      addComplaintComment,
      updateComplaintStatus,
      markNotificationRead,
      markAllNotificationsRead,
      updateUserProfile,
    }),
    [
      userProfile,
      complaints,
      activities,
      notifications,
      kpis,
      unreadNotificationCount,
      submitComplaint,
      addComplaintComment,
      updateComplaintStatus,
      markNotificationRead,
      markAllNotificationsRead,
      updateUserProfile,
    ],
  );

  return <UserPortalContext.Provider value={value}>{children}</UserPortalContext.Provider>;
}

/**
 * Hook for accessing ResolveX User Portal state and actions.
 */
export function useUserPortal() {
  const context = useContext(UserPortalContext);
  if (!context) {
    throw new Error('useUserPortal must be used within a UserPortalProvider');
  }
  return context;
}
