
// این کامپوننت وظیفه لود کردن، تبدیل و نمایش کدهای JSX از فایل‌های خارجی را دارد.
// This component handles fetching, transforming, and rendering external JSX files.

window.DynamicContent = function({ url, context = {} }) {
    const [content, setContent] = React.useState(null);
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
                const contextKeys = Object.keys(context);
                const contextValues = Object.values(context);

                // ایجاد تابع برای اجرای کد
                // ما کد تبدیل شده را درون یک تابع قرار می‌دهیم تا بتوانیم متغیرها را به آن پاس دهیم.
                // فرض بر این است که کد فایل یک Expression است (مثل یک تگ div اصلی).
                const funcBody = `return ${transformed}`;
                
                // ساخت تابع جدید با دسترسی به React و متغیرهای context
                const func = new Function('React', ...contextKeys, funcBody);
                
                // اجرای تابع و دریافت المنت ریکت
                const element = func(React, ...contextValues);

                if (active) {
                    setContent(element);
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
        return (
            <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400" role="alert">
                <span className="font-medium">خطا در بارگزاری کامپوننت:</span> {errObj.message}
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center p-10">
                <div className="px-3 py-1 text-xs font-medium leading-none text-center text-blue-800 bg-blue-200 rounded-full animate-pulse dark:bg-blue-900 dark:text-blue-200">
                    در حال بارگزاری...
                </div>
            </div>
        );
    }

    return content;
};
