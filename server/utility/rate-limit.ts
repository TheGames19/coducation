/** Counts recent tries in memory. Good for one server; several would need a shared store. */
export class RateLimit {
    private hits = new Map<string, { n: number; until: number }>();

    constructor(private max: number, private windowMs: number) {}

    take(key: string): boolean {
        const now = Date.now();
        if (this.hits.size > 10000) this.hits.forEach((h, k) => { if (h.until < now) this.hits.delete(k); });
        const hit = this.hits.get(key);
        if (!hit || hit.until < now) {
            this.hits.set(key, { n: 1, until: now + this.windowMs });
            return true;
        }
        return ++hit.n <= this.max;
    }
}
