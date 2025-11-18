
// این کامپوننت وظیفه لود کردن، تبدیل و نمایش کدهای JSX از فایل‌های خارجی را دارد.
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

                // تبدیل JSX به JavaScript قابل اجرا
                // Transform JSX to executable JavaScript
                const transformed = Babel.transform(rawText, { presets: ['react'] }).code;

                // آماده‌سازی متغیرهای Context
                // Prepare context variables
                // We capture the keys here to define the function arguments.
                const contextKeys = Object.keys(context);

                // ایجاد تابع برای اجرای کد
                // ما کد تبدیل شده را درون یک تابع قرار می‌دهیم تا بتوانیم متغیرها را به آن پاس دهیم.
                // فرض بر این است که کد فایل یک Expression است (مثل یک تگ div اصلی).
                const funcBody = `return ${transformed}`;
                
                // ساخت تابع جدید با دسترسی به React و متغیرهای context
                const func = new Function('React', ...contextKeys, funcBody);
                
                if (active) {
                    setFactory({ func, keys: contextKeys });
                    setLoading(false);
                    
                    // راه‌اندازی مجدد Flowbite برای المنت‌های جدید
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
