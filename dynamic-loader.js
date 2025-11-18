
// This component handles fetching, transforming, and rendering external JSX files.

window.DynamicContent = function({ url, context = {}, isSystem = false }) {
    const [factory, setFactory] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    const [errObj, setErrObj] = React.useState(null);

    React.useEffect(() => {
        let active = true;
        setLoading(true);
        setErrObj(null);

        async function load() {
            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error(`Failed to load ${url}`);
                const rawText = await response.text();

                // Transform JSX to executable JavaScript
                const transformed = Babel.transform(rawText, { presets: ['react'] }).code;

                // Prepare context variables
                // We capture the keys here to define the function arguments.
                const contextKeys = Object.keys(context);

                // Create function to execute code
                // We wrap the transformed code in a function to pass variables to it.
                // Assuming the file code is an Expression (like a main div tag).
                const funcBody = `return ${transformed}`;
                
                // Create new function with access to React and context variables
                const func = new Function('React', ...contextKeys, funcBody);
                
                if (active) {
                    setFactory({ func, keys: contextKeys });
                    setLoading(false);
                    
                    // Re-initialize Flowbite for new elements
                    setTimeout(() => {
                        if (window.initFlowbite) window.initFlowbite();
                    }, 50);
                }
            } catch (err) {
                console.error("DynamicContent Error:", err);
                if (active) {
                    setErrObj(err);
                    setLoading(false);
                }
            }
        }

        load();

        return () => { active = false; };
    }, [url]); // وابستگی فقط به URL است

    if (errObj) {
        if (isSystem) return <div style={{color:'red'}}>System Error: {errObj.message}</div>;
        return <DynamicContent url="./error-display.html" context={{ message: errObj.message }} isSystem={true} />;
    }

    if (loading) {
        if (isSystem) return <div className="text-xs text-gray-400 p-2">...</div>;
        return <DynamicContent url="./loading-display.html" isSystem={true} />;
    }

    // Render the content using the factory and current context
    if (factory) {
        try {
            const contextValues = factory.keys.map(key => context[key]);
            return factory.func(React, ...contextValues);
        } catch (renderErr) {
            console.error("Render Error:", renderErr);
            return <div style={{color:'red'}}>Render Error: {renderErr.message}</div>;
        }
    }

    return null;
};
