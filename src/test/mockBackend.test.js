import { describe, expect, it } from 'vitest';
import { createGymStore } from '../services/mockBackend.js';

describe('Orven Gym Domain & Mock Backend', () => {
  it('enforces gender isolation for men_manager and women_manager', () => {
    const store = createGymStore();
    store.setSimulatedTime('10:00');
    store.login('hommes', 'men123');

    const menList = store.listMembers();
    expect(menList.length).toBeGreaterThan(0);
    expect(menList.every((m) => m.gender === 'male')).toBe(true);

    // Attempting to fetch a female member must throw
    expect(() => store.getMember('m-4')).toThrow(/interdit/i);
    // Attempting admin-only dashboard must throw
    expect(() => store.getDashboardStats({})).toThrow(/Permission refusée/i);
  });

  it('auto-logs out men_manager at shift end + 10 minutes (14:10)', () => {
    const store = createGymStore();
    store.setSimulatedTime('13:55');
    store.login('hommes', 'men123');
    expect(store.checkAutoLogout().shouldLogout).toBe(false);

    // Grace period 14:05 still allowed
    store.setSimulatedTime('14:05');
    expect(store.checkAutoLogout().shouldLogout).toBe(false);

    // At 14:10 must auto-logout
    store.setSimulatedTime('14:10');
    const res = store.checkAutoLogout();
    expect(res.shouldLogout).toBe(true);
    expect(store.getCurrentUser()).toBeNull();
  });

  it('registers sequential member numbers, enforces unique RFID tags, and preserves snapshot price', () => {
    const store = createGymStore();
    store.setSimulatedTime('10:00');
    store.login('admin', 'admin123');

    const created = store.registerMember({
      fullName: 'Walid Toumi',
      gender: 'male',
      phone: '0559112233',
      planId: 'plan-1m',
      rfidTag: 'RFID-7777'
    });
    expect(created.memberNumber).toBe('0006');
    expect(created.currentMembership.pricePaidDzd).toBe(3000);

    // Duplicate RFID must fail and identify holder
    expect(() =>
      store.registerMember({
        fullName: 'Autre Membre',
        gender: 'male',
        planId: 'plan-1m',
        rfidTag: 'RFID-7777'
      })
    ).toThrow(/#0006/);

    // Editing plan price later must not alter historical snapshot price
    store.savePlan({
      id: 'plan-1m',
      name: 'Mensuel Accès Complet',
      durationValue: 1,
      durationUnit: 'months',
      priceDzd: 4000,
      planType: 'full_access'
    });
    const reloaded = store.getMember(created.id);
    expect(reloaded.membershipHistory[0].pricePaidDzd).toBe(3000);
  });

  it('extends early renewal from current endDate and expired renewal from today', () => {
    const store = createGymStore();
    store.setSimulatedTime('10:00');
    store.login('admin', 'admin123');

    // m-1 is active -> startDate must be after current endDate
    const m1Before = store.getMember('m-1');
    const renewActive = store.renewMembership({ memberId: 'm-1', planId: 'plan-15d' });
    expect(renewActive.membership.startDate > m1Before.currentMembership.endDate).toBe(true);

    // m-3 is expired -> startDate must be today
    const renewExpired = store.renewMembership({ memberId: 'm-3', planId: 'plan-15d' });
    expect(renewExpired.membership.startDate <= new Date().toISOString().slice(0, 10)).toBe(true);
    expect(renewExpired.member.isMembershipActive).toBe(true);
  });

  it('evaluates RFID scans (granted, expired, unknown, wrong_section) and clock rollback', () => {
    const store = createGymStore();
    store.setSimulatedTime('10:00'); // Men's morning shift 08:00-14:00
    store.login('admin', 'admin123');

    expect(store.scanAccessTag('RFID-1001').result).toBe('granted');
    expect(store.scanAccessTag('RFID-1003').result).toBe('denied_expired');
    expect(store.scanAccessTag('RFID-2001').result).toBe('denied_wrong_section');
    expect(store.scanAccessTag('RFID-NONE').result).toBe('denied_unknown_tag');

    // Clock rollback
    store.setClockOffsetMinutes(-180);
    expect(store.getClockWarning()?.isWarning).toBe(true);
    expect(store.scanAccessTag('RFID-1001').clockWarning).toBe(true);
  });

  it('handles integer DZD sales, voiding with stock restore, expenses, and recovery-key restore', () => {
    const store = createGymStore();
    store.login('admin', 'admin123');

    const beforeStock = store.listProducts().find((p) => p.id === 'p-1').stockQty;
    const sale = store.createSale({ items: [{ productId: 'p-1', quantity: 3 }] });
    expect(sale.totalSaleDzd).toBe(180);
    expect(store.listProducts().find((p) => p.id === 'p-1').stockQty).toBe(beforeStock - 3);

    store.voidSale(sale.id, 'Erreur test');
    expect(store.listProducts().find((p) => p.id === 'p-1').stockQty).toBe(beforeStock);

    const bak = store.createBackup();
    const recKey = store.getSettings().recoveryKey;
    expect(() => store.restoreBackup(bak.id, 'WRONG-KEY')).toThrow(/invalide/i);
    expect(store.restoreBackup(bak.id, recKey)).toBe(true);
  });
});
