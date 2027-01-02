export class Storage {
  constructor(ctx) { this.ctx = ctx; this.settled = Promise.resolve(); }
  run(statement, values) { this.ctx.storage.sql.exec(statement, ...values); }
  rows(statement, values) { return this.ctx.storage.sql.exec(statement, ...values).toArray(); }
  alarm(at, unlessSet) { const { storage } = this.ctx; this.settled = (async () => { if (!unlessSet || await storage.getAlarm() === null) await storage.setAlarm(at); })(); }
}
