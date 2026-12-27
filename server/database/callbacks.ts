/**
 * The MongoDB driver stopped accepting callbacks in version 5, and context.ts is
 * written with them. This wraps a collection so a trailing callback still works.
 */
export function withCallbacks(collection: any): any {
    return new Proxy(collection, {
        get(target, name) {
            const member = target[name];
            if (typeof member !== 'function') return member;
            return (...args: any[]) => {
                const last = args[args.length - 1];
                if (typeof last !== 'function') return member.apply(target, args);
                member.apply(target, args.slice(0, -1).map(a => a === null ? undefined : a)).then((result: any) => last(null, result), (err: any) => last(err));
            };
        }
    });
}
