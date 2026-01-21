// Minimal browser shims for Node
shim()
export function shim() {
    globalThis.navigator ??= { hardwareConcurrency: 4 }
    globalThis.document ??= {
        documentElement: {
            style: {
                setProperty: (_prop, _value) => {
                    // no-op in Node; add console.log if you want to observe calls
                },
            },
        },
    }
}