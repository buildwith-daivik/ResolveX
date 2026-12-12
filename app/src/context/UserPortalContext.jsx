import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../supabaseClient';

const UserPortalContext = createContext(null);

const EMPTY_PROFILE = {
  id: '',
  name: '',
  firstName: 'there',
  initials: 'RX',
  email: '',
  phone: '',
  role: 'user',
  organization: '',
  building: '',
  unit: '',
  locationLabel: '',
  memberSince: 'your account',
};

const VALID_STATUSES = ['Open', 'Pending', 'In progress', 'Resolved', 'Rejected'];

export function getSlaTargetForPriority(priority = 'Medium') {
  const lower = String(priority).toLowerCase();
  if (lower.includes('urgent') || lower.includes('critical') || lower.includes('high')) {
    return '2h';
  }
  if (lower.includes('low')) {
    return '12h';
  }
  return '4h';
}

export function calculateSlaDeadline(slaTarget, createdAt = new Date()) {
  const hours = Number.parseFloat(slaTarget);
  if (!Number.isFinite(hours)) return null;
  return new Date(new Date(createdAt).getTime() + hours * 60 * 60 * 1000).toISOString();
}

export function getSlaStatus(slaDeadline, status) {
  if (status === 'Resolved') return 'Met';
  if (!slaDeadline) return 'Unknown';

  const remaining = new Date(slaDeadline).getTime() - Date.now();
  if (remaining <= 0) return 'Overdue';
  if (remaining <= 60 * 60 * 1000) return 'Due Soon';
  return 'On Track';
}

export function formatSlaRemaining(slaDeadline, status) {
  if (status === 'Resolved') return 'Met';
  if (!slaDeadline) return 'Pending';

  const diffMs = new Date(slaDeadline).getTime() - Date.now();
  const absMins = Math.max(1, Math.round(Math.abs(diffMs) / 60000));
  const hours = Math.floor(absMins / 60);
  const mins = absMins % 60;
  const duration = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  return diffMs <= 0 ? `${duration} overdue` : `${duration} remaining`;
}

// Convert database records into the format used by the existing UI.
function mapDatabaseComplaint(row) {
  const createdAt = new Date(row.created_at);
  const formattedDate = createdAt.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const statusMap = {
    Open: 'Pending',
    'In progress': 'In progress',
    Resolved: 'Resolved',
    Rejected: 'Rejected',
  };

  const mappedStatus = statusMap[row.status] || row.status || 'Pending';
  const slaTarget = row.sla_target || getSlaTargetForPriority(row.priority);
  const slaDeadline = row.sla_deadline || calculateSlaDeadline(slaTarget, row.created_at);
  const slaStatus = getSlaStatus(slaDeadline, mappedStatus);
  const slaRemaining = formatSlaRemaining(slaDeadline, mappedStatus);

  return {
    id: row.ticket_code || row.id,
    databaseId: row.id,
    title: row.title,
    shortTitle: row.title,
    description: row.description,
    reportedMeta: `Reported ${formattedDate}`,
    location: row.location || 'Not specified',
    category: row.category || 'Other',
    department: row.department || 'Unassigned',
    assignedStaff: row.assigned_staff || '',
    status: mappedStatus,
    databaseStatus: row.status,
    priority: `${row.priority || 'Medium'} priority`,
    aiRouted: Boolean(row.ai_confidence || (row.department && row.department !== 'Unassigned')),
    aiConfidence: row.ai_confidence || 0,
    hasPotentialDuplicate: Boolean(row.has_potential_duplicate || row.related_complaint_id),
    duplicateMatches: row.duplicate_matches || [],
    relatedComplaintId: row.related_complaint_id || null,
    slaTarget,
    slaDeadline,
    slaStatus,
    slaRemaining,
    resolvedAt:
      row.resolved_at || (mappedStatus === 'Resolved' ? row.updated_at || row.created_at : null),
    createdAt: formattedDate,
    createdAtRaw: row.created_at,
    attachments: row.attachments || [],
    timeline: [],
    resolution: {
      stage: mappedStatus,
      summary: row.ai_summary || 'No resolution update yet.',
      estimatedResolution: mappedStatus === 'Resolved' ? 'Completed' : `Within ${slaTarget}`,
    },
    comments: [],
  };
}

export function UserPortalProvider({ children }) {
  const [userProfile, setUserProfile] = useState(EMPTY_PROFILE);
  const { user } = useAuth();

  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [complaintsError, setComplaintsError] = useState('');

  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState('');

  const complaintsRef = useRef([]);
  const uidCounterRef = useRef(0);
  const slaReminderKeysRef = useRef(new Set());

  const createUniqueKey = useCallback((prefix) => {
    uidCounterRef.current += 1;
    return `${prefix}-${Date.now()}-${uidCounterRef.current}`;
  }, []);

  const checkSlaReminders = useCallback(() => {
    const now = Date.now();
    const newReminders = [];

    complaintsRef.current.forEach((complaint) => {
      if (!complaint.slaDeadline || ['Resolved', 'Rejected', 'Closed'].includes(complaint.status)) {
        return;
      }

      const remaining = new Date(complaint.slaDeadline).getTime() - now;
      let reminderType = null;
      let title = '';

      if (remaining <= 0) {
        reminderType = 'overdue';
        title = `${complaint.id} is overdue`;
      } else if (remaining <= 60 * 60 * 1000) {
        reminderType = 'due-soon';
        title = `${complaint.id} is due soon`;
      }

      if (!reminderType) return;

      const reminderKey = `${complaint.id}-${reminderType}`;
      if (slaReminderKeysRef.current.has(reminderKey)) return;

      slaReminderKeysRef.current.add(reminderKey);
      newReminders.push({
        id: createUniqueKey('local-sla'),
        complaintId: complaint.id,
        title,
        detail:
          reminderType === 'overdue'
            ? 'The SLA deadline has passed. Please follow up on this complaint.'
            : 'Less than one hour remains before the SLA deadline.',
        timestamp: 'Just now',
        type: reminderType,
        read: false,
      });
    });

    if (newReminders.length > 0) {
      setNotifications((prev) => [...newReminders, ...prev]);
    }
  }, [createUniqueKey]);

  // Fetch the signed-in user's complaints from Supabase.
  const fetchComplaints = useCallback(async () => {
    setComplaintsLoading(true);
    setComplaintsError('');

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const currentUser = userData.user;
      if (!currentUser) {
        complaintsRef.current = [];
        setComplaints([]);
        return;
      }

      if (user && currentUser.id !== user.id) {
        throw new Error('Authenticated account changed. Please reload.');
      }

      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mappedComplaints = (data || []).map(mapDatabaseComplaint);
      complaintsRef.current = mappedComplaints;
      setComplaints(mappedComplaints);
      checkSlaReminders();

      if (mappedComplaints.length) {
        const { data: historyRows, error: historyError } = await supabase
          .from('complaint_status_history')
          .select('complaint_id,new_status,created_at')
          .in(
            'complaint_id',
            mappedComplaints.map((item) => item.databaseId)
          )
          .order('created_at', { ascending: false })
          .limit(10);

        if (historyError) {
          console.error('Activity loading error:', historyError);
        } else {
          setActivities(
            (historyRows || []).map((row) => {
              const ticket = mappedComplaints.find((item) => item.databaseId === row.complaint_id);
              return {
                id: `${row.complaint_id}-${row.created_at}`,
                type: row.new_status === 'Resolved' ? 'resolved' : 'comment',
                complaintId: ticket?.id,
                message: `${ticket?.id || 'Complaint'} status changed to ${row.new_status}`,
                meta: new Date(row.created_at).toLocaleString(),
              };
            })
          );
        }
      } else {
        setActivities([]);
      }
    } catch (error) {
      console.error('Fetch complaints error:', error);
      setComplaintsError(error.message || 'Unable to load your complaints.');
    } finally {
      setComplaintsLoading(false);
    }
  }, [checkSlaReminders, user]);

  const loadUserData = useCallback(async () => {
    if (!user) return;
    setNotificationsLoading(true);
    setNotificationsError('');
    try {
      const [profileResult, notificationResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
      ]);

      if (profileResult.error) {
        console.error('Profile loading error:', profileResult.error);
      } else {
        const row = profileResult.data;
        const metadata = user.user_metadata || {};
        const name = metadata.full_name || user.email?.split('@')[0] || 'User';
        const organization = metadata.organization || '';
        const building = metadata.building || '';
        const unit = metadata.unit || '';
        setUserProfile((prev) => ({
          ...prev,
          id: user.id,
          name,
          firstName: name.split(/\s+/)[0],
          initials: name
            .split(/\s+/)
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase(),
          email: user.email || '',
          role: row.role || 'user',
          organization,
          phone: metadata.phone || '',
          building,
          unit,
          locationLabel: [building, unit].filter(Boolean).join(' · ') || '',
          memberSince: user.created_at ? new Date(user.created_at).toLocaleDateString() : 'your account',
        }));
      }

      if (notificationResult.error) {
        setNotificationsError(notificationResult.error.message);
        setNotifications([]);
      } else {
        const dbNotifs = (notificationResult.data || []).map((item) => ({
          id: item.id,
          complaintId: item.complaint_id,
          title: item.title,
          detail: item.detail,
          timestamp: new Date(item.created_at).toLocaleString(),
          type: item.type,
          read: item.read,
        }));
        setNotifications((prev) => {
          const localSlaNotifs = prev.filter((item) => String(item.id).startsWith('local-sla-'));
          return [...localSlaNotifs, ...dbNotifs];
        });
      }
    } catch (error) {
      setNotificationsError(error.message || 'Unable to load notifications.');
      setNotifications([]);
    } finally {
      setNotificationsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      complaintsRef.current = [];
      slaReminderKeysRef.current.clear();
      setComplaints([]);
      setNotifications([]);
      setNotificationsLoading(false);
      setActivities([]);
      setUserProfile(EMPTY_PROFILE);
      setComplaintsLoading(false);
      return undefined;
    }

    fetchComplaints();
    loadUserData();

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
        fetchComplaints();
        loadUserData();
      }
    });

    const timer = setInterval(checkSlaReminders, 60000);

    return () => {
      authListener.subscription.unsubscribe();
      clearInterval(timer);
    };
  }, [checkSlaReminders, fetchComplaints, loadUserData, user]);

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
      avgResolution: '—',
    };
  }, [complaints]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const addComplaintComment = useCallback(
    async (complaintId, body) => {
      const trimmed = String(body ?? '').trim();
      if (!trimmed) return null;

      const complaint = complaintsRef.current.find((item) => item.id === complaintId);
      if (!complaint || !user) return null;

      const { data, error } = await supabase
        .from('complaint_comments')
        .insert({
          complaint_id: complaint.databaseId,
          author_id: user.id,
          body: trimmed,
        })
        .select('*')
        .single();
      if (error) throw error;

      const newComment = {
        id: data.id,
        author: userProfile.name,
        initials: userProfile.initials,
        role: 'Reporter',
        authorType: 'user',
        timestamp: new Date(data.created_at).toLocaleString(),
        body: trimmed,
      };

      const nextComplaints = complaintsRef.current.map((item) =>
        item.id === complaintId
          ? { ...item, comments: [newComment, ...(item.comments || [])] }
          : item
      );

      complaintsRef.current = nextComplaints;
      setComplaints(nextComplaints);

      return newComment;
    },
    [user, userProfile.name, userProfile.initials]
  );

  const updateComplaint = useCallback(
    async (complaintId, updates = {}) => {
      const target = complaintsRef.current.find((item) => item.id === complaintId);
      if (!target) return false;

      const dbStatus =
        updates.status === 'Pending'
          ? 'Open'
          : updates.status && VALID_STATUSES.includes(updates.status)
            ? updates.status
            : target.databaseStatus || 'Open';
      const nextDepartment = updates.department || target.department;

      if (target.databaseId) {
        const { error } = await supabase
          .from('complaints')
          .update({
            status: dbStatus,
            department: nextDepartment,
          })
          .eq('id', target.databaseId)
          .select('id')
          .single();

        if (error) throw error;
        await fetchComplaints();
      }
      return true;
    },
    [fetchComplaints]
  );

  const updateComplaintStatus = useCallback(
    async (complaintId, nextStatus, resolutionSummary) => {
      if (!VALID_STATUSES.includes(nextStatus)) return false;
      return updateComplaint(complaintId, { status: nextStatus, resolutionSummary });
    },
    [updateComplaint]
  );

  const markNotificationRead = useCallback(
    async (notificationId) => {
      if (!String(notificationId).startsWith('local-sla-') && user) {
        const { error } = await supabase
          .from('notifications')
          .update({ read: true })
          .eq('id', notificationId)
          .eq('user_id', user.id)
          .select('id')
          .single();
        if (error) throw error;
      }
      setNotifications((prev) =>
        prev.map((item) => (item.id === notificationId ? { ...item, read: true } : item))
      );
    },
    [user]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (user) {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id)
        .eq('read', false);
      if (error) throw error;
    }
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, [user]);

  const updateUserProfile = useCallback(
    async (updates) => {
      const authUpdates = {
        data: {
          full_name: updates.name,
          organization: updates.organization,
          phone: updates.phone,
          building: updates.building,
          unit: updates.unit,
        },
      };
      if (updates.email && updates.email !== user?.email) authUpdates.email = updates.email;
      const { error } = await supabase.auth.updateUser(authUpdates);
      if (error) throw error;
      setUserProfile((prev) => ({ ...prev, ...updates }));
    },
    [user]
  );

  const value = useMemo(
    () => ({
      userProfile,
      complaints,
      complaintsLoading,
      complaintsError,
      refreshComplaints: fetchComplaints,
      activities,
      notifications,
      notificationsLoading,
      notificationsError,
      kpis,
      unreadNotificationCount,
      addComplaintComment,
      updateComplaint,
      updateComplaintStatus,
      markNotificationRead,
      markAllNotificationsRead,
      updateUserProfile,
    }),
    [
      userProfile,
      complaints,
      complaintsLoading,
      complaintsError,
      fetchComplaints,
      activities,
      notifications,
      notificationsLoading,
      notificationsError,
      kpis,
      unreadNotificationCount,
      addComplaintComment,
      updateComplaint,
      updateComplaintStatus,
      markNotificationRead,
      markAllNotificationsRead,
      updateUserProfile,
    ]
  );

  return <UserPortalContext.Provider value={value}>{children}</UserPortalContext.Provider>;
}

export function useUserPortal() {
  const context = useContext(UserPortalContext);

  if (!context) {
    throw new Error('useUserPortal must be used within a UserPortalProvider');
  }

  return context;
}
