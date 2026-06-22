import { createContext, useContext, useState, useCallback } from 'react';
import { initialUsers, initialCycles, initialOkrs, initialNotifications, initialStrategicStatements, OKR_STATUS, ROLES } from '../data/initialData';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentUserId, setCurrentUserId] = useState('user-4');
  const [users] = useState(initialUsers);
  const [cycles, setCycles] = useState(initialCycles);
  const [okrs, setOkrs] = useState(initialOkrs);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [strategicStatements, setStrategicStatements] = useState(initialStrategicStatements);

  const currentUser = users.find(u => u.id === currentUserId);

  const getUserById = useCallback((id) => users.find(u => u.id === id), [users]);

  const getTeamMembers = useCallback((managerId) => {
    return users.filter(u => u.managerId === managerId);
  }, [users]);

  const getUserOkrs = useCallback((userId) => {
    return okrs.filter(o => o.ownerId === userId);
  }, [okrs]);

  const getOkrsForReview = useCallback((reviewerUser) => {
    if (!reviewerUser) return [];
    if (reviewerUser.roles.includes(ROLES.HR)) {
      return okrs.filter(o => o.status === OKR_STATUS.SECOND_LEVEL_APPROVED);
    }
    if (reviewerUser.roles.includes(ROLES.SECOND_LEVEL_MANAGER)) {
      return okrs.filter(o => o.status === OKR_STATUS.MANAGER_APPROVED);
    }
    if (reviewerUser.roles.includes(ROLES.MANAGER)) {
      const teamIds = getTeamMembers(reviewerUser.id).map(u => u.id);
      return okrs.filter(o => teamIds.includes(o.ownerId) && o.status === OKR_STATUS.SUBMITTED);
    }
    return [];
  }, [okrs, getTeamMembers]);

  const addNotification = useCallback((userId, type, title, message) => {
    const notif = {
      id: `notif-${Date.now()}`,
      userId,
      type,
      title,
      message,
      read: false,
      timestamp: new Date().toISOString(),
    };
    setNotifications(prev => [notif, ...prev]);
  }, []);

  const markNotificationRead = useCallback((notifId) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => n.userId === currentUserId ? { ...n, read: true } : n));
  }, [currentUserId]);

  const addOkr = useCallback((okrData) => {
    const newOkr = {
      id: `okr-${Date.now()}`,
      status: OKR_STATUS.DRAFT,
      currentStep: 1,
      comments: [],
      ...okrData,
    };
    setOkrs(prev => [...prev, newOkr]);
    return newOkr;
  }, []);

  const updateOkr = useCallback((okrId, updates) => {
    setOkrs(prev => prev.map(o => o.id === okrId ? { ...o, ...updates } : o));
  }, []);

  const submitOkr = useCallback((okrId) => {
    setOkrs(prev => prev.map(o => {
      if (o.id !== okrId) return o;
      const updated = { ...o, status: OKR_STATUS.SUBMITTED, currentStep: 2 };
      return updated;
    }));
    const okr = okrs.find(o => o.id === okrId);
    if (okr) {
      const owner = getUserById(okr.ownerId);
      if (owner?.managerId) {
        addNotification(owner.managerId, 'submission', 'OKR Submitted for Review',
          `${owner.name} has submitted their OKR "${okr.objective}" for your review.`);
      }
    }
  }, [okrs, getUserById, addNotification]);

  const approveOkr = useCallback((okrId, reviewerRole) => {
    setOkrs(prev => prev.map(o => {
      if (o.id !== okrId) return o;
      let newStatus = o.status;
      let newStep = o.currentStep;
      if (reviewerRole === ROLES.MANAGER) {
        newStatus = OKR_STATUS.MANAGER_APPROVED;
        newStep = 3;
      } else if (reviewerRole === ROLES.SECOND_LEVEL_MANAGER) {
        newStatus = OKR_STATUS.SECOND_LEVEL_APPROVED;
        newStep = 4;
      } else if (reviewerRole === ROLES.HR) {
        newStatus = OKR_STATUS.HR_APPROVED;
        newStep = 5;
      }
      return { ...o, status: newStatus, currentStep: newStep };
    }));
    const okr = okrs.find(o => o.id === okrId);
    if (okr) {
      addNotification(okr.ownerId, 'approval', 'OKR Approved',
        `Your OKR "${okr.objective}" has been approved by ${currentUser.name}.`);
    }
  }, [okrs, currentUser, addNotification]);

  const rejectOkr = useCallback((okrId, reason) => {
    setOkrs(prev => prev.map(o => o.id === okrId ? { ...o, status: OKR_STATUS.REJECTED, currentStep: 1 } : o));
    const okr = okrs.find(o => o.id === okrId);
    if (okr) {
      addNotification(okr.ownerId, 'rejection', 'OKR Rejected',
        `Your OKR "${okr.objective}" has been rejected. Reason: ${reason}`);
    }
  }, [okrs, addNotification]);

  const addComment = useCallback((okrId, text) => {
    const comment = {
      id: `c-${Date.now()}`,
      userId: currentUserId,
      text,
      timestamp: new Date().toISOString(),
    };
    setOkrs(prev => prev.map(o =>
      o.id === okrId ? { ...o, comments: [...o.comments, comment] } : o
    ));
  }, [currentUserId]);

  const cascadeOkr = useCallback((okrId, targetUserIds, cascadeOptions) => {
    const sourceOkr = okrs.find(o => o.id === okrId);
    if (!sourceOkr) return;
    targetUserIds.forEach(userId => {
      const cascadedOkr = {
        id: `okr-${Date.now()}-${userId}`,
        cycleId: sourceOkr.cycleId,
        ownerId: userId,
        objective: cascadeOptions.includeObjective ? sourceOkr.objective : '',
        objectiveDescription: cascadeOptions.includeObjective ? sourceOkr.objectiveDescription : '',
        weight: sourceOkr.weight,
        status: OKR_STATUS.DRAFT,
        currentStep: 1,
        cascadedFrom: okrId,
        keyResults: cascadeOptions.includeKeyResults
          ? sourceOkr.keyResults.map(kr => ({
              ...kr,
              id: `kr-${Date.now()}-${kr.id}`,
              progress: 0,
              kpis: cascadeOptions.includeKpis
                ? kr.kpis.map(kpi => ({ ...kpi, id: `kpi-${Date.now()}-${kpi.id}`, current: 0 }))
                : [],
              hasKpi: cascadeOptions.includeKpis ? kr.hasKpi : false,
            }))
          : [],
        comments: [],
      };
      setOkrs(prev => [...prev, cascadedOkr]);
      addNotification(userId, 'cascade', 'OKR Cascaded to You',
        `An OKR "${sourceOkr.objective}" has been cascaded to you.`);
    });
  }, [okrs, addNotification]);

  const addCycle = useCallback((cycleData) => {
    const newCycle = { id: `cycle-${Date.now()}`, ...cycleData };
    setCycles(prev => [...prev, newCycle]);
    const eligibleUsers = users.filter(u => {
      const c = cycleData.criteria;
      return (c.levels.length === 0 || c.levels.includes(u.level))
        && (c.grades.length === 0 || c.grades.includes(u.grade))
        && (c.roles.length === 0 || u.roles.some(r => c.roles.includes(r)));
    });
    eligibleUsers.forEach(u => {
      addNotification(u.id, 'cycle_launch', 'New OKR Cycle Launched',
        `${cycleData.name} has been launched. Please submit your objectives.`);
    });
    return newCycle;
  }, [users, addNotification]);

  const addStrategicStatement = useCallback((statement, targetUserIds, cycleId) => {
    const ss = {
      id: `ss-${Date.now()}`,
      createdBy: currentUserId,
      statement,
      cycleId,
      cascadedTo: targetUserIds,
      createdAt: new Date().toISOString(),
    };
    setStrategicStatements(prev => [...prev, ss]);
    targetUserIds.forEach(userId => {
      addNotification(userId, 'strategic', 'Strategic Statement Cascaded',
        `${currentUser.name} has cascaded a strategic statement to you: "${statement.substring(0, 80)}${statement.length > 80 ? '...' : ''}"`);
    });
    return ss;
  }, [currentUserId, currentUser, addNotification]);

  const getStatementsForUser = useCallback((userId) => {
    return strategicStatements.filter(ss => ss.cascadedTo.includes(userId));
  }, [strategicStatements]);

  const getStatementsByCreator = useCallback((userId) => {
    return strategicStatements.filter(ss => ss.createdBy === userId);
  }, [strategicStatements]);

  const value = {
    currentUser, currentUserId, setCurrentUserId, users,
    cycles, setCycles, addCycle,
    okrs, addOkr, updateOkr, submitOkr, approveOkr, rejectOkr,
    notifications, addNotification, markNotificationRead, markAllNotificationsRead,
    addComment, cascadeOkr,
    getUserById, getTeamMembers, getUserOkrs, getOkrsForReview,
    strategicStatements, addStrategicStatement, getStatementsForUser, getStatementsByCreator,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
