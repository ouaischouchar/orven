import {
  DAYS_FR,
  addDaysIso,
  computeDaysLeft,
  computeMembershipEndDate,
  makeSvgAvatar,
  minutesToTime,
  normalizeText,
  timeToMinutes,
  toIntDzd,
  todayIso
} from '../utils/format.js';

const STORAGE_KEY = 'orven_gym_ui_state_v1';

export function buildInitialData(now = new Date()) {
  const today = todayIso(now);

  const users = [
    {
      id: 'u-admin',
      username: 'admin',
      passwordPlainDev: 'admin123',
      role: 'admin',
      displayName: 'Propriétaire / Admin',
      isActive: true,
      failedAttempts: 0,
      lockedUntil: null
    },
    {
      id: 'u-men',
      username: 'hommes',
      passwordPlainDev: 'men123',
      role: 'men_manager',
      displayName: 'Responsable Hommes',
      isActive: true,
      failedAttempts: 0,
      lockedUntil: null
    },
    {
      id: 'u-women',
      username: 'femmes',
      passwordPlainDev: 'women123',
      role: 'women_manager',
      displayName: 'Responsable Femmes',
      isActive: true,
      failedAttempts: 0,
      lockedUntil: null
    }
  ];

  const gymSchedule = DAYS_FR.flatMap((_, dayOfWeek) => [
    {
      id: `sch-${dayOfWeek}-m`,
      dayOfWeek,
      startTime: '08:00',
      endTime: '14:00',
      gender: 'male',
      label: 'Séance Hommes Matin',
      isActive: true
    },
    {
      id: `sch-${dayOfWeek}-w`,
      dayOfWeek,
      startTime: '14:30',
      endTime: '21:00',
      gender: 'female',
      label: 'Séance Femmes Après-midi',
      isActive: true
    }
  ]);

  const plans = [
    {
      id: 'plan-1m',
      name: 'Mensuel Accès Complet',
      durationValue: 1,
      durationUnit: 'months',
      priceDzd: 3000,
      planType: 'full_access',
      isArchived: false
    },
    {
      id: 'plan-1m-coach',
      name: 'Mensuel + Coach Assistant',
      durationValue: 1,
      durationUnit: 'months',
      priceDzd: 4500,
      planType: 'assisted_training',
      isArchived: false
    },
    {
      id: 'plan-3m',
      name: 'Trimestriel Accès Complet',
      durationValue: 3,
      durationUnit: 'months',
      priceDzd: 8000,
      planType: 'full_access',
      isArchived: false
    },
    {
      id: 'plan-15d',
      name: 'Pass 15 Jours Personnalisé',
      durationValue: 15,
      durationUnit: 'days',
      priceDzd: 1800,
      planType: 'custom',
      isArchived: false
    }
  ];

  const offers = [
    {
      id: 'off-1',
      name: 'Remise Étudiant -20%',
      offerType: 'discount_percent',
      value: 20,
      isActive: true
    },
    {
      id: 'off-2',
      name: 'Remise Fidélité -500 DZD',
      offerType: 'discount_fixed',
      value: 500,
      isActive: true
    },
    {
      id: 'off-3',
      name: 'Bonus +5 Jours Offerts',
      offerType: 'bonus_days',
      value: 5,
      isActive: true
    }
  ];

  const trainingPlans = [
    {
      id: 'tp-1',
      name: 'Force & Hypertrophie',
      trainingType: 'Musculation',
      scheduleDay: 'Dimanche & Mardi',
      scheduleTime: '10:00 - 11:30',
      coachName: 'Coach Karim',
      priceDzd: 1500,
      notes: 'Programme haut/bas du corps, suivi charge progressive.',
      isArchived: false
    },
    {
      id: 'tp-2',
      name: 'Cardio Brûle-Graisse',
      trainingType: 'Cardio / HIIT',
      scheduleDay: 'Lundi & Mercredi',
      scheduleTime: '16:00 - 17:00',
      coachName: 'Coach Yasmine',
      priceDzd: 1200,
      notes: 'Circuits haute intensité adaptés.',
      isArchived: false
    },
    {
      id: 'tp-3',
      name: 'Boxe & Préparation Physique',
      trainingType: 'Boxe',
      scheduleDay: 'Jeudi',
      scheduleTime: '18:00 - 19:30',
      coachName: 'Coach Sofiane',
      priceDzd: 2000,
      notes: 'Technique + sac + gainage.',
      isArchived: false
    }
  ];

  const members = [
    {
      id: 'm-1',
      memberNumber: '0001',
      gender: 'male',
      fullName: 'Amine Benali',
      phone: '0551 23 45 67',
      photoDataUrl: makeSvgAvatar('AB', '#2563eb'),
      rfidTag: 'RFID-1001',
      createdAt: addDaysIso(today, -45) + 'T09:00:00.000Z'
    },
    {
      id: 'm-2',
      memberNumber: '0002',
      gender: 'male',
      fullName: 'Yacine Khelifi',
      phone: '0662 88 11 22',
      photoDataUrl: makeSvgAvatar('YK', '#0284c7'),
      rfidTag: 'RFID-1002',
      createdAt: addDaysIso(today, -32) + 'T10:30:00.000Z'
    },
    {
      id: 'm-3',
      memberNumber: '0003',
      gender: 'male',
      fullName: 'Mehdi Mansouri',
      phone: '0770 44 55 66',
      photoDataUrl: makeSvgAvatar('MM', '#1d4ed8'),
      rfidTag: 'RFID-1003',
      createdAt: addDaysIso(today, -65) + 'T11:00:00.000Z'
    },
    {
      id: 'm-4',
      memberNumber: '0004',
      gender: 'female',
      fullName: 'Meriem Boudiaf',
      phone: '0554 90 12 34',
      photoDataUrl: makeSvgAvatar('MB', '#db2777'),
      rfidTag: 'RFID-2001',
      createdAt: addDaysIso(today, -20) + 'T15:00:00.000Z'
    },
    {
      id: 'm-5',
      memberNumber: '0005',
      gender: 'female',
      fullName: 'Sara Haddad',
      phone: '0661 33 77 88',
      photoDataUrl: makeSvgAvatar('SH', '#9333ea'),
      rfidTag: 'RFID-2002',
      createdAt: addDaysIso(today, -50) + 'T16:15:00.000Z'
    }
  ];

  const memberships = [
    {
      id: 'ms-1',
      memberId: 'm-1',
      planId: 'plan-1m',
      offerId: null,
      planNameSnapshot: 'Mensuel Accès Complet',
      planTypeSnapshot: 'full_access',
      offerNameSnapshot: null,
      basePriceDzd: 3000,
      discountDzd: 0,
      pricePaidDzd: 3000,
      bonusDays: 0,
      startDate: addDaysIso(today, -10),
      endDate: addDaysIso(today, 20),
      status: 'active',
      createdBy: 'u-men',
      createdAt: addDaysIso(today, -10) + 'T09:15:00.000Z'
    },
    {
      id: 'ms-2',
      memberId: 'm-2',
      planId: 'plan-1m-coach',
      offerId: null,
      planNameSnapshot: 'Mensuel + Coach Assistant',
      planTypeSnapshot: 'assisted_training',
      offerNameSnapshot: null,
      basePriceDzd: 4500,
      discountDzd: 0,
      pricePaidDzd: 4500,
      bonusDays: 0,
      startDate: addDaysIso(today, -26),
      endDate: addDaysIso(today, 3),
      status: 'active',
      createdBy: 'u-men',
      createdAt: addDaysIso(today, -26) + 'T10:30:00.000Z'
    },
    {
      id: 'ms-3',
      memberId: 'm-3',
      planId: 'plan-1m',
      offerId: null,
      planNameSnapshot: 'Mensuel Accès Complet',
      planTypeSnapshot: 'full_access',
      offerNameSnapshot: null,
      basePriceDzd: 3000,
      discountDzd: 0,
      pricePaidDzd: 3000,
      bonusDays: 0,
      startDate: addDaysIso(today, -38),
      endDate: addDaysIso(today, -8),
      status: 'active',
      createdBy: 'u-men',
      createdAt: addDaysIso(today, -38) + 'T11:00:00.000Z'
    },
    {
      id: 'ms-4',
      memberId: 'm-4',
      planId: 'plan-3m',
      offerId: 'off-1',
      planNameSnapshot: 'Trimestriel Accès Complet',
      planTypeSnapshot: 'full_access',
      offerNameSnapshot: 'Remise Étudiant -20%',
      basePriceDzd: 8000,
      discountDzd: 1600,
      pricePaidDzd: 6400,
      bonusDays: 0,
      startDate: addDaysIso(today, -15),
      endDate: addDaysIso(today, 75),
      status: 'active',
      createdBy: 'u-women',
      createdAt: addDaysIso(today, -15) + 'T15:10:00.000Z'
    },
    {
      id: 'ms-5',
      memberId: 'm-5',
      planId: 'plan-15d',
      offerId: null,
      planNameSnapshot: 'Pass 15 Jours Personnalisé',
      planTypeSnapshot: 'custom',
      offerNameSnapshot: null,
      basePriceDzd: 1800,
      discountDzd: 0,
      pricePaidDzd: 1800,
      bonusDays: 0,
      startDate: addDaysIso(today, -18),
      endDate: addDaysIso(today, -4),
      status: 'active',
      createdBy: 'u-women',
      createdAt: addDaysIso(today, -18) + 'T16:20:00.000Z'
    }
  ];

  const memberTrainingPlans = [
    {
      id: 'mtp-1',
      memberId: 'm-1',
      trainingPlanId: 'tp-1',
      trainingPlanName: 'Force & Hypertrophie',
      trainingType: 'Musculation',
      scheduleDay: 'Dimanche & Mardi',
      scheduleTime: '10:00 - 11:30',
      coachName: 'Coach Karim',
      assignedAt: addDaysIso(today, -5) + 'T09:30:00.000Z'
    }
  ];

  const products = [
    {
      id: 'p-1',
      name: 'Eau Minérale 1.5L',
      salePriceDzd: 60,
      costPriceDzd: 35,
      stockQty: 48,
      lowStockThreshold: 12,
      barcode: '613000100001',
      isArchived: false
    },
    {
      id: 'p-2',
      name: 'Shaker Protéine 700ml',
      salePriceDzd: 1200,
      costPriceDzd: 700,
      stockQty: 4,
      lowStockThreshold: 5,
      barcode: '613000100002',
      isArchived: false
    },
    {
      id: 'p-3',
      name: 'Barre Énergétique',
      salePriceDzd: 250,
      costPriceDzd: 150,
      stockQty: 22,
      lowStockThreshold: 8,
      barcode: '613000100003',
      isArchived: false
    },
    {
      id: 'p-4',
      name: 'Gants de Musculation',
      salePriceDzd: 1800,
      costPriceDzd: 1100,
      stockQty: 3,
      lowStockThreshold: 5,
      barcode: null,
      isArchived: false
    }
  ];

  const sales = [
    {
      id: 'sale-1',
      genderScope: 'male',
      memberId: 'm-1',
      memberName: 'Amine Benali',
      items: [
        {
          productId: 'p-1',
          productName: 'Eau Minérale 1.5L',
          quantity: 2,
          unitSaleDzd: 60,
          unitCostDzd: 35,
          lineTotalDzd: 120
        },
        {
          productId: 'p-3',
          productName: 'Barre Énergétique',
          quantity: 1,
          unitSaleDzd: 250,
          unitCostDzd: 150,
          lineTotalDzd: 250
        }
      ],
      totalSaleDzd: 370,
      totalCostDzd: 220,
      status: 'completed',
      voidReason: null,
      soldBy: 'u-men',
      occurredAt: today + 'T09:40:00.000Z'
    },
    {
      id: 'sale-2',
      genderScope: 'female',
      memberId: 'm-4',
      memberName: 'Meriem Boudiaf',
      items: [
        {
          productId: 'p-2',
          productName: 'Shaker Protéine 700ml',
          quantity: 1,
          unitSaleDzd: 1200,
          unitCostDzd: 700,
          lineTotalDzd: 1200
        }
      ],
      totalSaleDzd: 1200,
      totalCostDzd: 700,
      status: 'completed',
      voidReason: null,
      soldBy: 'u-women',
      occurredAt: addDaysIso(today, -1) + 'T16:10:00.000Z'
    }
  ];

  const expenses = [
    {
      id: 'exp-1',
      category: 'rent',
      description: 'Loyer local mensuel',
      amountDzd: 45000,
      genderScope: 'shared',
      status: 'recorded',
      voidReason: null,
      expenseDate: today.slice(0, 7) + '-01',
      createdAt: today.slice(0, 7) + '-01T08:00:00.000Z'
    },
    {
      id: 'exp-2',
      category: 'restocking',
      description: 'Réapprovisionnement boissons & barres',
      amountDzd: 8500,
      genderScope: 'shared',
      status: 'recorded',
      voidReason: null,
      expenseDate: addDaysIso(today, -2),
      createdAt: addDaysIso(today, -2) + 'T11:00:00.000Z'
    }
  ];

  const accessLogs = [
    {
      id: 1,
      memberId: 'm-1',
      memberNumber: '0001',
      memberName: 'Amine Benali',
      gender: 'male',
      rfidTag: 'RFID-1001',
      result: 'granted',
      reason: null,
      daysLeft: 20,
      clockWarning: false,
      occurredAt: today + 'T08:30:00.000Z'
    },
    {
      id: 2,
      memberId: 'm-3',
      memberNumber: '0003',
      memberName: 'Mehdi Mansouri',
      gender: 'male',
      rfidTag: 'RFID-1003',
      result: 'denied_expired',
      reason: 'expired',
      daysLeft: 0,
      clockWarning: false,
      occurredAt: today + 'T08:45:00.000Z'
    }
  ];

  const auditLogs = [
    {
      id: 1,
      actorUsername: 'admin',
      actorRole: 'admin',
      action: 'SYSTEM_SEED_INIT',
      entityType: 'system',
      entityId: 'init',
      details: 'Initialisation des données de test hors ligne.',
      occurredAt: today + 'T08:00:00.000Z'
    }
  ];

  const settings = {
    gymName: 'ORVEN GYM',
    strictShiftHours: true,
    rfidDeviceId: 'SIM-USB-RFID-HID',
    barcodeDeviceId: 'SIM-USB-BARCODE-HID',
    cameraDeviceId: 'Logitech USB Webcam (Simulée)',
    backupFolder: 'D:\\Sauvegardes_Orven_Gym',
    dailyBackupTime: '22:30',
    lastBackupAt: addDaysIso(today, -1) + 'T22:30:00.000Z',
    recoveryKey: 'ORVEN-9F4A-7C2E-88B1-3D09-E5A4-4412-BB70'
  };

  const backups = [
    {
      id: 'bak-1',
      filename: `orven-backup-${addDaysIso(today, -1)}.enc`,
      createdAt: addDaysIso(today, -1) + 'T22:30:00.000Z',
      targetFolder: settings.backupFolder,
      encrypted: true,
      membersCount: members.length,
      sizeLabel: '4,2 Mo'
    }
  ];

  return {
    users,
    gymSchedule,
    plans,
    offers,
    trainingPlans,
    members,
    nextMemberSeq: 6,
    memberships,
    memberTrainingPlans,
    products,
    sales,
    expenses,
    accessLogs,
    nextAccessLogId: 3,
    auditLogs,
    nextAuditLogId: 2,
    settings,
    backups
  };
}

export function createGymStore(initialState = null, { persist = false } = {}) {
  let state = initialState;
  if (!state && persist && typeof localStorage !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) state = JSON.parse(saved);
    } catch {
      state = null;
    }
  }
  if (!state) state = buildInitialData();

  let currentUser = null;
  let simulatedClockOffsetMs = 0;
  let simulatedClockFreezeIso = null;

  function save() {
    if (persist && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore quota errors in browser preview
      }
    }
  }

  function getNow() {
    if (simulatedClockFreezeIso) {
      return new Date(simulatedClockFreezeIso);
    }
    return new Date(Date.now() + simulatedClockOffsetMs);
  }

  function getLatestRecordedEventIso() {
    const timestamps = [
      ...state.accessLogs.map((l) => l.occurredAt),
      ...state.sales.map((s) => s.occurredAt),
      ...state.memberships.map((m) => m.createdAt),
      ...state.auditLogs.map((a) => a.occurredAt)
    ].filter(Boolean);
    if (!timestamps.length) return null;
    return timestamps.reduce((max, cur) => (new Date(cur) > new Date(max) ? cur : max), timestamps[0]);
  }

  function getClockWarning() {
    const latest = getLatestRecordedEventIso();
    if (!latest) return null;
    const now = getNow();
    if (now.getTime() < new Date(latest).getTime() - 60000) {
      return { isWarning: true, latestRecordedIso: latest, currentIso: now.toISOString() };
    }
    return null;
  }

  function addAudit(action, entityType, entityId, details, actorOverride = null) {
    const actor = actorOverride || currentUser;
    state.auditLogs.unshift({
      id: state.nextAuditLogId++,
      actorUsername: actor?.username || 'system',
      actorRole: actor?.role || 'system',
      action,
      entityType,
      entityId: String(entityId ?? ''),
      details,
      occurredAt: getNow().toISOString()
    });
  }

  function requireAuth(allowedRoles = null) {
    if (!currentUser) throw new Error('Authentification requise.');
    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
      throw new Error('Permission refusée (rôle insuffisant).');
    }
    return currentUser;
  }

  function getGenderScopeForUser(user = currentUser) {
    if (!user) return null;
    if (user.role === 'men_manager') return 'male';
    if (user.role === 'women_manager') return 'female';
    return null; // admin sees both
  }

  function getActiveScheduleSlots(now = getNow()) {
    const day = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();
    return state.gymSchedule.filter((slot) => {
      if (!slot.isActive || slot.dayOfWeek !== day) return false;
      const start = timeToMinutes(slot.startTime);
      const endWithGrace = timeToMinutes(slot.endTime) + 10;
      return mins >= start && mins < endWithGrace;
    });
  }

  function getShiftStatusForUser(user = currentUser, now = getNow()) {
    if (!user || user.role === 'admin') {
      const slots = getActiveScheduleSlots(now);
      return { active: true, isAdmin: true, activeSlots: slots };
    }

    const gender = getGenderScopeForUser(user);
    const day = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();
    const todaySlots = state.gymSchedule.filter(
      (s) => s.isActive && s.dayOfWeek === day && s.gender === gender
    );

    const activeSlot = todaySlots.find((s) => {
      const start = timeToMinutes(s.startTime);
      const logoutMin = timeToMinutes(s.endTime) + 10;
      return mins >= start && mins < logoutMin;
    });

    if (activeSlot) {
      const logoutMin = timeToMinutes(activeSlot.endTime) + 10;
      return {
        active: true,
        slot: activeSlot,
        logoutAt: minutesToTime(logoutMin),
        minutesUntilLogout: logoutMin - mins,
        inGracePeriod: mins >= timeToMinutes(activeSlot.endTime)
      };
    }

    return {
      active: false,
      slot: null,
      todaySlots
    };
  }

  function checkAutoLogout() {
    if (!currentUser || currentUser.role === 'admin') return { shouldLogout: false };
    if (!state.settings.strictShiftHours) return { shouldLogout: false };
    const status = getShiftStatusForUser(currentUser, getNow());
    if (!status.active) {
      const prev = currentUser;
      addAudit(
        'AUTO_LOGOUT_SHIFT_END',
        'user',
        prev.id,
        `Déconnexion automatique fin de créneau (+10 min) pour ${prev.username}`,
        prev
      );
      currentUser = null;
      save();
      return { shouldLogout: true, reason: 'shift_end', previousUser: prev };
    }
    return { shouldLogout: false, status };
  }

  function getLatestMembershipForMember(memberId) {
    const list = state.memberships
      .filter((m) => m.memberId === memberId && m.status !== 'voided')
      .sort((a, b) => (a.endDate < b.endDate ? 1 : -1));
    return list[0] || null;
  }

  function enrichMember(member) {
    const latest = getLatestMembershipForMember(member.id);
    const today = todayIso(getNow());
    const daysLeft = latest ? computeDaysLeft(latest.endDate, getNow()) : 0;
    const isActive = Boolean(latest && latest.endDate >= today && daysLeft > 0);
    const history = state.memberships
      .filter((m) => m.memberId === member.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const trainings = state.memberTrainingPlans
      .filter((t) => t.memberId === member.id)
      .sort((a, b) => (a.assignedAt < b.assignedAt ? 1 : -1));

    return {
      ...member,
      currentMembership: latest,
      isMembershipActive: isActive,
      daysLeft: isActive ? daysLeft : 0,
      membershipHistory: history,
      assignedTrainingPlans: trainings
    };
  }

  return {
    getNow,
    setClockOffsetMinutes(mins) {
      simulatedClockFreezeIso = null;
      simulatedClockOffsetMs = Number(mins || 0) * 60000;
    },
    setSimulatedTime(hhmm) {
      if (!hhmm) {
        simulatedClockFreezeIso = null;
        return;
      }
      const now = new Date();
      const [h, m] = hhmm.split(':').map(Number);
      now.setHours(h || 0, m || 0, 0, 0);
      simulatedClockFreezeIso = now.toISOString();
    },
    resetClock() {
      simulatedClockOffsetMs = 0;
      simulatedClockFreezeIso = null;
    },
    getClockWarning,
    getSettings() {
      return { ...state.settings };
    },
    updateSettings(patch) {
      requireAuth(['admin']);
      state.settings = { ...state.settings, ...patch };
      addAudit('SETTINGS_UPDATE', 'settings', 'app', 'Mise à jour des paramètres système');
      save();
      return { ...state.settings };
    },
    resetAllData() {
      state = buildInitialData();
      currentUser = null;
      simulatedClockOffsetMs = 0;
      simulatedClockFreezeIso = null;
      save();
    },

    // --- AUTH ---
    getCurrentUser() {
      return currentUser ? { ...currentUser } : null;
    },
    getShiftStatus() {
      return getShiftStatusForUser(currentUser, getNow());
    },
    checkAutoLogout,
    login(username, password) {
      const user = state.users.find(
        (u) => u.username.toLowerCase() === String(username || '').trim().toLowerCase()
      );
      const now = getNow();
      if (!user || !user.isActive) {
        throw new Error('Identifiants invalides.');
      }

      if (user.lockedUntil && new Date(user.lockedUntil) > now) {
        const mins = Math.ceil((new Date(user.lockedUntil) - now) / 60000);
        throw new Error(`Compte verrouillé suite à plusieurs échecs. Réessayez dans ${mins} min.`);
      }

      if (user.passwordPlainDev !== password) {
        user.failedAttempts += 1;
        if (user.failedAttempts >= 5) {
          user.lockedUntil = new Date(now.getTime() + 5 * 60000).toISOString();
          addAudit('LOGIN_LOCKED', 'user', user.id, `Compte verrouillé (${user.username})`, user);
        } else {
          addAudit('LOGIN_FAILED', 'user', user.id, `Échec connexion (${user.username})`, user);
        }
        save();
        throw new Error('Identifiants invalides.');
      }

      // Check shift hours for managers when strictShiftHours is active
      if (user.role !== 'admin' && state.settings.strictShiftHours) {
        const shift = getShiftStatusForUser(user, now);
        if (!shift.active) {
          throw new Error('Hors créneau horaire autorisé pour cette section.');
        }
      }

      user.failedAttempts = 0;
      user.lockedUntil = null;
      currentUser = { id: user.id, username: user.username, role: user.role, displayName: user.displayName };
      addAudit('LOGIN_SUCCESS', 'user', user.id, `Connexion réussie (${user.username})`, currentUser);
      save();
      return { user: { ...currentUser }, shiftStatus: getShiftStatusForUser(currentUser, now) };
    },
    logout(reason = 'manual') {
      if (currentUser) {
        addAudit('LOGOUT', 'user', currentUser.id, `Déconnexion (${reason})`, currentUser);
      }
      currentUser = null;
      save();
    },
    listUsers() {
      requireAuth(['admin']);
      return state.users.map((u) => ({
        id: u.id,
        username: u.username,
        role: u.role,
        displayName: u.displayName,
        isActive: u.isActive,
        failedAttempts: u.failedAttempts,
        lockedUntil: u.lockedUntil
      }));
    },
    updateUserPassword(userId, newPassword) {
      requireAuth(['admin']);
      if (!newPassword || newPassword.length < 4) {
        throw new Error('Le mot de passe doit contenir au moins 4 caractères.');
      }
      const user = state.users.find((u) => u.id === userId);
      if (!user) throw new Error('Compte introuvable.');
      user.passwordPlainDev = newPassword;
      user.failedAttempts = 0;
      user.lockedUntil = null;
      addAudit('USER_PASSWORD_RESET', 'user', user.id, `Mot de passe modifié pour ${user.username}`);
      save();
      return true;
    },
    unlockUser(userId) {
      requireAuth(['admin']);
      const user = state.users.find((u) => u.id === userId);
      if (!user) throw new Error('Compte introuvable.');
      user.failedAttempts = 0;
      user.lockedUntil = null;
      addAudit('USER_UNLOCKED', 'user', user.id, `Compte déverrouillé : ${user.username}`);
      save();
      return true;
    },

    // --- SCHEDULE ---
    listSchedule() {
      return [...state.gymSchedule].sort((a, b) =>
        a.dayOfWeek !== b.dayOfWeek ? a.dayOfWeek - b.dayOfWeek : a.startTime.localeCompare(b.startTime)
      );
    },
    addScheduleSlot({ dayOfWeek, startTime, endTime, gender, label }) {
      requireAuth(['admin']);
      if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
        throw new Error("L'heure de fin doit être postérieure à l'heure de début.");
      }
      const slot = {
        id: `sch-${Date.now()}`,
        dayOfWeek: Number(dayOfWeek),
        startTime,
        endTime,
        gender,
        label: label || (gender === 'male' ? 'Créneau Hommes' : 'Créneau Femmes'),
        isActive: true
      };
      state.gymSchedule.push(slot);
      addAudit('SCHEDULE_ADD', 'schedule', slot.id, `${DAYS_FR[slot.dayOfWeek]} ${startTime}-${endTime} (${gender})`);
      save();
      return slot;
    },
    toggleScheduleSlot(slotId) {
      requireAuth(['admin']);
      const slot = state.gymSchedule.find((s) => s.id === slotId);
      if (!slot) throw new Error('Créneau introuvable.');
      slot.isActive = !slot.isActive;
      addAudit('SCHEDULE_TOGGLE', 'schedule', slot.id, `Créneau ${slot.isActive ? 'activé' : 'désactivé'}`);
      save();
      return slot;
    },
    deleteScheduleSlot(slotId) {
      requireAuth(['admin']);
      state.gymSchedule = state.gymSchedule.filter((s) => s.id !== slotId);
      addAudit('SCHEDULE_DELETE', 'schedule', slotId, 'Créneau supprimé');
      save();
    },

    // --- MEMBERS ---
    listMembers(query = '') {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const norm = normalizeText(query);

      return state.members
        .filter((m) => (!scope ? true : m.gender === scope))
        .filter((m) => {
          if (!norm) return true;
          return (
            normalizeText(m.fullName).includes(norm) ||
            normalizeText(m.memberNumber).includes(norm) ||
            normalizeText(m.rfidTag || '').includes(norm) ||
            normalizeText(m.phone || '').includes(norm)
          );
        })
        .map(enrichMember)
        .sort((a, b) => b.memberNumber.localeCompare(a.memberNumber));
    },
    getMember(memberId) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const m = state.members.find((x) => x.id === memberId);
      if (!m) throw new Error('Membre introuvable.');
      if (scope && m.gender !== scope) {
        throw new Error('Accès interdit à un membre d’une autre section.');
      }
      return enrichMember(m);
    },
    findMemberByRfid(uid) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const clean = String(uid || '').trim().toUpperCase();
      const m = state.members.find((x) => (x.rfidTag || '').toUpperCase() === clean);
      if (!m) return null;
      if (scope && m.gender !== scope) {
        throw new Error(`Ce badge appartient à un membre d'une autre section (${m.memberNumber}).`);
      }
      return enrichMember(m);
    },
    checkRfidAvailability(uid, excludeMemberId = null) {
      const clean = String(uid || '').trim().toUpperCase();
      if (!clean) return { available: true, holder: null };
      const holder = state.members.find(
        (m) => m.id !== excludeMemberId && (m.rfidTag || '').toUpperCase() === clean
      );
      if (!holder) return { available: true, holder: null };
      const scope = getGenderScopeForUser(currentUser);
      return {
        available: false,
        holder: {
          id: holder.id,
          memberNumber: holder.memberNumber,
          fullName: scope && holder.gender !== scope ? 'Membre autre section' : holder.fullName,
          gender: holder.gender
        }
      };
    },
    registerMember({ fullName, gender, phone, planId, offerId = null, startDate, photoDataUrl, rfidTag }) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const resolvedGender = scope || gender;
      if (!['male', 'female'].includes(resolvedGender)) {
        throw new Error('Genre invalide.');
      }
      if (!String(fullName || '').trim()) {
        throw new Error('Le nom complet est obligatoire.');
      }
      const plan = state.plans.find((p) => p.id === planId && !p.isArchived);
      if (!plan) throw new Error('Formule invalide.');

      const cleanTag = String(rfidTag || '').trim().toUpperCase() || null;
      if (cleanTag) {
        const avail = this.checkRfidAvailability(cleanTag);
        if (!avail.available) {
          throw new Error(
            `Badge déjà attribué à #${avail.holder.memberNumber} (${avail.holder.fullName}).`
          );
        }
      }

      const memberNumber = String(state.nextMemberSeq++).padStart(4, '0');
      const nowIso = getNow().toISOString();
      const member = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        memberNumber,
        gender: resolvedGender,
        fullName: fullName.trim(),
        phone: String(phone || '').trim(),
        photoDataUrl:
          photoDataUrl ||
          makeSvgAvatar(
            fullName
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((s) => s[0]?.toUpperCase() || '')
              .join('') || 'OG',
            resolvedGender === 'male' ? '#2563eb' : '#db2777'
          ),
        rfidTag: cleanTag,
        createdAt: nowIso
      };

      state.members.push(member);
      const membership = this._createMembershipRecord({
        member,
        plan,
        offerId,
        startDate: startDate || todayIso(getNow()),
        user
      });

      addAudit(
        'MEMBER_REGISTER',
        'member',
        member.id,
        `Inscription #${member.memberNumber} (${member.fullName}) - ${membership.pricePaidDzd} DZD`
      );
      save();
      return enrichMember(member);
    },
    replaceOrUnassignTag(memberId, newRfidTag = null) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const m = state.members.find((x) => x.id === memberId);
      if (!m) throw new Error('Membre introuvable.');
      if (scope && m.gender !== scope) throw new Error('Accès interdit à cette section.');

      const cleanTag = newRfidTag ? String(newRfidTag).trim().toUpperCase() : null;
      if (cleanTag) {
        const avail = this.checkRfidAvailability(cleanTag, m.id);
        if (!avail.available) {
          throw new Error(
            `Badge déjà attribué à #${avail.holder.memberNumber} (${avail.holder.fullName}).`
          );
        }
      }
      const oldTag = m.rfidTag;
      m.rfidTag = cleanTag;
      addAudit(
        cleanTag ? 'RFID_REPLACE' : 'RFID_UNASSIGN',
        'member',
        m.id,
        `Badge #${m.memberNumber}: ${oldTag || 'aucun'} -> ${cleanTag || 'retiré'}`
      );
      save();
      return enrichMember(m);
    },
    updateMemberPhoto(memberId, photoDataUrl) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const m = state.members.find((x) => x.id === memberId);
      if (!m) throw new Error('Membre introuvable.');
      if (scope && m.gender !== scope) throw new Error('Accès interdit à cette section.');
      m.photoDataUrl = photoDataUrl;
      addAudit('MEMBER_PHOTO_UPDATE', 'member', m.id, `Photo mise à jour #${m.memberNumber}`);
      save();
      return enrichMember(m);
    },

    // --- PLANS, OFFERS, TRAINING PLANS & RENEWALS ---
    listPlans({ includeArchived = false } = {}) {
      return state.plans.filter((p) => includeArchived || !p.isArchived);
    },
    savePlan({ id = null, name, durationValue, durationUnit, priceDzd, planType }) {
      requireAuth(['admin']);
      if (!String(name || '').trim()) throw new Error('Nom de formule requis.');
      const price = toIntDzd(priceDzd);
      const dur = Math.max(1, Number.parseInt(durationValue, 10) || 1);
      if (id) {
        const existing = state.plans.find((p) => p.id === id);
        if (!existing) throw new Error('Formule introuvable.');
        existing.name = name.trim();
        existing.durationValue = dur;
        existing.durationUnit = durationUnit;
        existing.priceDzd = price;
        existing.planType = planType;
        addAudit('PLAN_UPDATE', 'plan', existing.id, `Formule modifiée: ${existing.name} (${price} DZD)`);
        save();
        return existing;
      }
      const created = {
        id: `plan-${Date.now()}`,
        name: name.trim(),
        durationValue: dur,
        durationUnit,
        priceDzd: price,
        planType,
        isArchived: false
      };
      state.plans.push(created);
      addAudit('PLAN_CREATE', 'plan', created.id, `Formule créée: ${created.name} (${price} DZD)`);
      save();
      return created;
    },
    toggleArchivePlan(planId) {
      requireAuth(['admin']);
      const plan = state.plans.find((p) => p.id === planId);
      if (!plan) throw new Error('Formule introuvable.');
      plan.isArchived = !plan.isArchived;
      addAudit('PLAN_ARCHIVE', 'plan', plan.id, `${plan.name}: ${plan.isArchived ? 'archivée' : 'réactivée'}`);
      save();
      return plan;
    },
    listOffers() {
      return [...state.offers];
    },
    saveOffer({ name, offerType, value }) {
      requireAuth(['admin']);
      if (!String(name || '').trim()) throw new Error("Nom de l'offre requis.");
      const val = Math.max(1, toIntDzd(value));
      const offer = {
        id: `off-${Date.now()}`,
        name: name.trim(),
        offerType,
        value: offerType === 'discount_percent' ? Math.min(100, val) : val,
        isActive: true
      };
      state.offers.push(offer);
      addAudit('OFFER_CREATE', 'offer', offer.id, `Offre créée: ${offer.name}`);
      save();
      return offer;
    },
    toggleOffer(offerId) {
      requireAuth(['admin']);
      const off = state.offers.find((o) => o.id === offerId);
      if (!off) throw new Error('Offre introuvable.');
      off.isActive = !off.isActive;
      save();
      return off;
    },
    listTrainingPlans({ includeArchived = false } = {}) {
      return state.trainingPlans.filter((t) => includeArchived || !t.isArchived);
    },
    saveTrainingPlan({ id = null, name, trainingType, scheduleDay, scheduleTime, coachName, priceDzd, notes }) {
      requireAuth(['admin']);
      if (!String(name || '').trim()) throw new Error('Nom du programme requis.');
      if (!String(trainingType || '').trim()) throw new Error("Type d'entraînement requis.");
      if (id) {
        const existing = state.trainingPlans.find((t) => t.id === id);
        if (!existing) throw new Error('Programme introuvable.');
        Object.assign(existing, {
          name: name.trim(),
          trainingType: trainingType.trim(),
          scheduleDay: String(scheduleDay || '').trim(),
          scheduleTime: String(scheduleTime || '').trim(),
          coachName: String(coachName || '').trim(),
          priceDzd: toIntDzd(priceDzd),
          notes: String(notes || '').trim()
        });
        addAudit('TRAINING_PLAN_UPDATE', 'training_plan', existing.id, `Programme modifié: ${existing.name}`);
        save();
        return existing;
      }
      const created = {
        id: `tp-${Date.now()}`,
        name: name.trim(),
        trainingType: trainingType.trim(),
        scheduleDay: String(scheduleDay || '').trim(),
        scheduleTime: String(scheduleTime || '').trim(),
        coachName: String(coachName || '').trim(),
        priceDzd: toIntDzd(priceDzd),
        notes: String(notes || '').trim(),
        isArchived: false
      };
      state.trainingPlans.push(created);
      addAudit('TRAINING_PLAN_CREATE', 'training_plan', created.id, `Programme créé: ${created.name}`);
      save();
      return created;
    },
    assignTrainingPlan(memberId, trainingPlanId) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const m = state.members.find((x) => x.id === memberId);
      if (!m) throw new Error('Membre introuvable.');
      if (scope && m.gender !== scope) throw new Error('Accès interdit à cette section.');
      const tp = state.trainingPlans.find((t) => t.id === trainingPlanId && !t.isArchived);
      if (!tp) throw new Error("Programme d'entraînement introuvable.");

      const record = {
        id: `mtp-${Date.now()}`,
        memberId: m.id,
        trainingPlanId: tp.id,
        trainingPlanName: tp.name,
        trainingType: tp.trainingType,
        scheduleDay: tp.scheduleDay,
        scheduleTime: tp.scheduleTime,
        coachName: tp.coachName,
        assignedAt: getNow().toISOString()
      };
      state.memberTrainingPlans.push(record);
      addAudit(
        'TRAINING_PLAN_ASSIGN',
        'member',
        m.id,
        `Programme "${tp.name}" (${tp.trainingType} - ${tp.scheduleDay} ${tp.scheduleTime}) attribué à #${m.memberNumber}`
      );
      save();
      return enrichMember(m);
    },
    _createMembershipRecord({ member, plan, offerId, startDate, user }) {
      const offer = offerId ? state.offers.find((o) => o.id === offerId && o.isActive) : null;
      const basePrice = toIntDzd(plan.priceDzd);
      let discountDzd = 0;
      let bonusDays = 0;

      if (offer) {
        if (offer.offerType === 'discount_percent') {
          discountDzd = Math.floor((basePrice * offer.value) / 100);
        } else if (offer.offerType === 'discount_fixed') {
          discountDzd = Math.min(basePrice, toIntDzd(offer.value));
        } else if (offer.offerType === 'bonus_days') {
          bonusDays = Number(offer.value || 0);
        }
      }

      const pricePaidDzd = Math.max(0, basePrice - discountDzd);
      const endDate = computeMembershipEndDate({
        startDateIso: startDate,
        durationValue: plan.durationValue,
        durationUnit: plan.durationUnit,
        bonusDays
      });

      const ms = {
        id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        memberId: member.id,
        planId: plan.id,
        offerId: offer ? offer.id : null,
        planNameSnapshot: plan.name,
        planTypeSnapshot: plan.planType,
        offerNameSnapshot: offer ? offer.name : null,
        basePriceDzd: basePrice,
        discountDzd,
        pricePaidDzd,
        bonusDays,
        startDate,
        endDate,
        status: 'active',
        createdBy: user.id,
        createdAt: getNow().toISOString()
      };
      state.memberships.push(ms);
      return ms;
    },
    renewMembership({ memberId, planId, offerId = null }) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      const member = state.members.find((m) => m.id === memberId);
      if (!member) throw new Error('Membre introuvable.');
      if (scope && member.gender !== scope) throw new Error('Accès interdit à cette section.');

      const plan = state.plans.find((p) => p.id === planId && !p.isArchived);
      if (!plan) throw new Error('Formule invalide.');

      const today = todayIso(getNow());
      const latest = getLatestMembershipForMember(member.id);
      const startDate =
        latest && latest.endDate >= today ? addDaysIso(latest.endDate, 1) : today;

      const ms = this._createMembershipRecord({ member, plan, offerId, startDate, user });
      addAudit(
        'MEMBERSHIP_RENEW',
        'member',
        member.id,
        `Renouvellement #${member.memberNumber} (${plan.name}, ${ms.startDate} -> ${ms.endDate}, ${ms.pricePaidDzd} DZD)`
      );
      save();
      return { member: enrichMember(member), membership: ms };
    },

    // --- ACCESS CONTROL ---
    scanAccessTag(rawUid) {
      const now = getNow();
      const today = todayIso(now);
      const clockWarn = Boolean(getClockWarning());
      const cleanUid = String(rawUid || '').trim().toUpperCase();

      const member = state.members.find((m) => (m.rfidTag || '').toUpperCase() === cleanUid);
      if (!member) {
        const entry = {
          id: state.nextAccessLogId++,
          memberId: null,
          memberNumber: null,
          memberName: null,
          gender: null,
          rfidTag: cleanUid,
          result: 'denied_unknown_tag',
          reason: 'unknown_tag',
          planName: null,
          daysLeft: 0,
          photoDataUrl: null,
          clockWarning: clockWarn,
          occurredAt: now.toISOString()
        };
        state.accessLogs.unshift(entry);
        save();
        return entry;
      }

      // Check section/schedule match
      const activeSlots = getActiveScheduleSlots(now);
      const roleScope = getGenderScopeForUser(currentUser);
      let wrongSection = false;
      if (roleScope && member.gender !== roleScope) {
        wrongSection = true;
      } else if (state.settings.strictShiftHours && activeSlots.length > 0) {
        const genderAllowedNow = activeSlots.some((s) => s.gender === member.gender);
        if (!genderAllowedNow) wrongSection = true;
      } else if (state.settings.strictShiftHours && activeSlots.length === 0) {
        // Check if today has defined slots for gym
        const dayHasAnySlots = state.gymSchedule.some(
          (s) => s.isActive && s.dayOfWeek === now.getDay()
        );
        if (dayHasAnySlots) wrongSection = true;
      }

      const latest = getLatestMembershipForMember(member.id);
      const daysLeft = latest ? computeDaysLeft(latest.endDate, now) : 0;
      const isActive = Boolean(latest && latest.endDate >= today && daysLeft > 0);

      let result = 'granted';
      let reason = null;
      if (wrongSection) {
        result = 'denied_wrong_section';
        reason = 'wrong_section';
      } else if (!isActive) {
        result = 'denied_expired';
        reason = 'expired';
      }

      const entry = {
        id: state.nextAccessLogId++,
        memberId: member.id,
        memberNumber: member.memberNumber,
        memberName: member.fullName,
        gender: member.gender,
        rfidTag: cleanUid,
        result,
        reason,
        planName: latest?.planNameSnapshot || 'Aucun abonnement',
        daysLeft: isActive ? daysLeft : 0,
        photoDataUrl: member.photoDataUrl,
        clockWarning: clockWarn,
        occurredAt: now.toISOString()
      };
      state.accessLogs.unshift(entry);
      save();
      return entry;
    },
    listAccessLogs(limit = 50) {
      const scope = getGenderScopeForUser(currentUser);
      return state.accessLogs
        .filter((l) => (!scope || !l.gender ? true : l.gender === scope))
        .slice(0, limit);
    },

    // --- PRODUCTS & SALES ---
    listProducts({ includeArchived = false } = {}) {
      return state.products.filter((p) => includeArchived || !p.isArchived);
    },
    saveProduct({ id = null, name, salePriceDzd, costPriceDzd, stockQty, lowStockThreshold = 5, barcode = null }) {
      requireAuth(['admin']);
      if (!String(name || '').trim()) throw new Error('Nom du produit requis.');
      const cleanBarcode = barcode ? String(barcode).trim() : null;
      if (cleanBarcode) {
        const dup = state.products.find((p) => p.id !== id && p.barcode === cleanBarcode);
        if (dup) throw new Error(`Code-barres déjà utilisé par "${dup.name}".`);
      }

      const salePrice = toIntDzd(salePriceDzd);
      const costPrice = toIntDzd(costPriceDzd);
      const stock = Math.max(0, Number.parseInt(stockQty, 10) || 0);
      const lowThreshold = Math.max(0, Number.parseInt(lowStockThreshold, 10) || 5);

      if (id) {
        const p = state.products.find((x) => x.id === id);
        if (!p) throw new Error('Produit introuvable.');
        Object.assign(p, {
          name: name.trim(),
          salePriceDzd: salePrice,
          costPriceDzd: costPrice,
          stockQty: stock,
          lowStockThreshold: lowThreshold,
          barcode: cleanBarcode
        });
        addAudit('PRODUCT_UPDATE', 'product', p.id, `Produit modifié: ${p.name}`);
        save();
        return p;
      }

      const created = {
        id: `p-${Date.now()}`,
        name: name.trim(),
        salePriceDzd: salePrice,
        costPriceDzd: costPrice,
        stockQty: stock,
        lowStockThreshold: lowThreshold,
        barcode: cleanBarcode,
        isArchived: false
      };
      state.products.push(created);
      addAudit('PRODUCT_CREATE', 'product', created.id, `Produit ajouté: ${created.name}`);
      save();
      return created;
    },
    findProductByBarcode(code) {
      const clean = String(code || '').trim();
      return state.products.find((p) => !p.isArchived && p.barcode === clean) || null;
    },
    createSale({ items, memberId = null }) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      if (!items || !items.length) throw new Error('Le panier est vide.');

      let linkedMember = null;
      if (memberId) {
        linkedMember = state.members.find((m) => m.id === memberId);
        if (!linkedMember) throw new Error('Membre lié introuvable.');
        if (scope && linkedMember.gender !== scope) {
          throw new Error('Impossible de lier un membre d’une autre section.');
        }
      }

      const normalizedItems = [];
      let totalSaleDzd = 0;
      let totalCostDzd = 0;

      for (const reqItem of items) {
        const qty = Number.parseInt(reqItem.quantity, 10);
        if (!qty || qty <= 0) throw new Error('Quantité invalide.');
        const prod = state.products.find((p) => p.id === reqItem.productId && !p.isArchived);
        if (!prod) throw new Error('Produit introuvable.');
        if (prod.stockQty < qty) {
          throw new Error(`Stock insuffisant pour "${prod.name}" (reste ${prod.stockQty}).`);
        }
        const lineTotal = prod.salePriceDzd * qty;
        const lineCost = prod.costPriceDzd * qty;
        totalSaleDzd += lineTotal;
        totalCostDzd += lineCost;
        normalizedItems.push({
          productId: prod.id,
          productName: prod.name,
          quantity: qty,
          unitSaleDzd: prod.salePriceDzd,
          unitCostDzd: prod.costPriceDzd,
          lineTotalDzd: lineTotal
        });
      }

      // Apply stock decrement
      for (const item of normalizedItems) {
        const prod = state.products.find((p) => p.id === item.productId);
        prod.stockQty -= item.quantity;
      }

      const sale = {
        id: `sale-${Date.now()}`,
        genderScope: linkedMember ? linkedMember.gender : scope || 'admin',
        memberId: linkedMember ? linkedMember.id : null,
        memberName: linkedMember ? linkedMember.fullName : null,
        items: normalizedItems,
        totalSaleDzd,
        totalCostDzd,
        status: 'completed',
        voidReason: null,
        soldBy: user.id,
        occurredAt: getNow().toISOString()
      };
      state.sales.unshift(sale);
      addAudit('SALE_CREATE', 'sale', sale.id, `Vente ${totalSaleDzd} DZD (${normalizedItems.length} article(s))`);
      save();
      return sale;
    },
    listSales() {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      return state.sales.filter((s) => (!scope ? true : s.genderScope === scope));
    },
    voidSale(saleId, reason) {
      const user = requireAuth();
      const scope = getGenderScopeForUser(user);
      if (!String(reason || '').trim()) {
        throw new Error("Un motif d'annulation est obligatoire.");
      }
      const sale = state.sales.find((s) => s.id === saleId);
      if (!sale) throw new Error('Vente introuvable.');
      if (scope && sale.genderScope !== scope) throw new Error('Accès interdit.');
      if (sale.status === 'voided') throw new Error('Cette vente est déjà annulée.');

      sale.status = 'voided';
      sale.voidReason = reason.trim();
      sale.voidedAt = getNow().toISOString();
      sale.voidedBy = user.id;

      // Restore stock
      for (const item of sale.items) {
        const prod = state.products.find((p) => p.id === item.productId);
        if (prod) prod.stockQty += item.quantity;
      }

      addAudit('SALE_VOID', 'sale', sale.id, `Vente annulée (${sale.totalSaleDzd} DZD) : ${sale.voidReason}`);
      save();
      return sale;
    },

    // --- EXPENSES & DASHBOARD ---
    listExpenses() {
      requireAuth(['admin']);
      return [...state.expenses].sort((a, b) => (a.expenseDate < b.expenseDate ? 1 : -1));
    },
    addExpense({ category, description, amountDzd, genderScope = 'shared', expenseDate }) {
      requireAuth(['admin']);
      if (!String(description || '').trim()) throw new Error('Description requise.');
      const amount = toIntDzd(amountDzd);
      if (amount <= 0) throw new Error('Montant doit être supérieur à 0 DZD.');

      const exp = {
        id: `exp-${Date.now()}`,
        category,
        description: description.trim(),
        amountDzd: amount,
        genderScope,
        status: 'recorded',
        voidReason: null,
        expenseDate: expenseDate || todayIso(getNow()),
        createdAt: getNow().toISOString()
      };
      state.expenses.unshift(exp);
      addAudit('EXPENSE_CREATE', 'expense', exp.id, `Dépense ${amount} DZD (${category}): ${exp.description}`);
      save();
      return exp;
    },
    voidExpense(expenseId, reason) {
      requireAuth(['admin']);
      if (!String(reason || '').trim()) throw new Error('Motif obligatoire.');
      const exp = state.expenses.find((e) => e.id === expenseId);
      if (!exp) throw new Error('Dépense introuvable.');
      if (exp.status === 'voided') throw new Error('Déjà annulée.');
      exp.status = 'voided';
      exp.voidReason = reason.trim();
      addAudit('EXPENSE_VOID', 'expense', exp.id, `Dépense annulée: ${exp.voidReason}`);
      save();
      return exp;
    },
    getDashboardStats({ fromDate, toDate }) {
      requireAuth(['admin']);
      const start = fromDate || todayIso(getNow());
      const end = toDate || todayIso(getNow());

      const inRange = (iso) => {
        const d = String(iso || '').slice(0, 10);
        return d >= start && d <= end;
      };

      const memberById = new Map(state.members.map((m) => [m.id, m]));

      let membershipIncomeMen = 0;
      let membershipIncomeWomen = 0;
      for (const ms of state.memberships) {
        if (ms.status === 'voided' || !inRange(ms.createdAt)) continue;
        const m = memberById.get(ms.memberId);
        if (m?.gender === 'female') membershipIncomeWomen += ms.pricePaidDzd;
        else membershipIncomeMen += ms.pricePaidDzd;
      }

      let productIncomeMen = 0;
      let productIncomeWomen = 0;
      let productIncomeAdmin = 0;
      let productCogs = 0;
      const productSalesMap = new Map();

      for (const s of state.sales) {
        if (s.status === 'voided' || !inRange(s.occurredAt)) continue;
        productCogs += s.totalCostDzd;
        if (s.genderScope === 'male') productIncomeMen += s.totalSaleDzd;
        else if (s.genderScope === 'female') productIncomeWomen += s.totalSaleDzd;
        else productIncomeAdmin += s.totalSaleDzd;

        for (const item of s.items) {
          const prev = productSalesMap.get(item.productId) || {
            productId: item.productId,
            productName: item.productName,
            quantity: 0,
            revenueDzd: 0
          };
          prev.quantity += item.quantity;
          prev.revenueDzd += item.lineTotalDzd;
          productSalesMap.set(item.productId, prev);
        }
      }

      let totalExpenses = 0;
      for (const exp of state.expenses) {
        if (exp.status === 'voided' || !inRange(exp.expenseDate)) continue;
        totalExpenses += exp.amountDzd;
      }

      const membershipIncome = membershipIncomeMen + membershipIncomeWomen;
      const productIncome = productIncomeMen + productIncomeWomen + productIncomeAdmin;
      const totalIncome = membershipIncome + productIncome;
      const totalCosts = productCogs + totalExpenses;
      const netProfit = totalIncome - totalCosts;

      const bestSellers = Array.from(productSalesMap.values())
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      const lowStockProducts = state.products.filter(
        (p) => !p.isArchived && p.stockQty <= p.lowStockThreshold
      );

      const today = todayIso(getNow());
      const plus7 = addDaysIso(today, 7);
      const expiringMemberships = state.members
        .map(enrichMember)
        .filter((m) => m.currentMembership && m.currentMembership.endDate >= today && m.currentMembership.endDate <= plus7)
        .sort((a, b) => a.currentMembership.endDate.localeCompare(b.currentMembership.endDate));

      return {
        range: { fromDate: start, toDate: end },
        totalIncome,
        totalCosts,
        productCogs,
        totalExpenses,
        netProfit,
        membershipIncome,
        productIncome,
        menIncome: membershipIncomeMen + productIncomeMen,
        womenIncome: membershipIncomeWomen + productIncomeWomen,
        adminDirectSalesIncome: productIncomeAdmin,
        bestSellers,
        lowStockProducts,
        expiringMemberships
      };
    },

    // --- AUDIT & BACKUP ---
    listAuditLogs(limit = 80) {
      requireAuth(['admin']);
      return state.auditLogs.slice(0, limit);
    },
    listBackups() {
      requireAuth(['admin']);
      return [...state.backups];
    },
    createBackup() {
      requireAuth(['admin']);
      const nowIso = getNow().toISOString();
      const bak = {
        id: `bak-${Date.now()}`,
        filename: `orven-backup-${nowIso.slice(0, 19).replace(/[:T]/g, '-')}.enc`,
        createdAt: nowIso,
        targetFolder: state.settings.backupFolder,
        encrypted: true,
        membersCount: state.members.length,
        sizeLabel: `${(4.1 + state.members.length * 0.1).toFixed(1).replace('.', ',')} Mo`,
        snapshot: JSON.stringify(state)
      };
      state.backups.unshift(bak);
      state.settings.lastBackupAt = nowIso;
      addAudit('BACKUP_CREATE', 'backup', bak.id, `Sauvegarde chiffrée créée : ${bak.filename}`);
      save();
      return bak;
    },
    restoreBackup(backupId, recoveryKeyInput) {
      requireAuth(['admin']);
      if (String(recoveryKeyInput || '').trim() !== state.settings.recoveryKey) {
        throw new Error('Clé de récupération administrateur invalide.');
      }
      const bak = state.backups.find((b) => b.id === backupId);
      if (!bak) throw new Error('Sauvegarde introuvable.');
      if (bak.snapshot) {
        const restored = JSON.parse(bak.snapshot);
        state = { ...restored };
      }
      addAudit('BACKUP_RESTORE', 'backup', bak.id, `Restauration réussie depuis ${bak.filename}`);
      save();
      return true;
    }
  };
}

export const api = createGymStore(null, { persist: true });
