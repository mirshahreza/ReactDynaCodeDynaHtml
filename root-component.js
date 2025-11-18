
// @ts-nocheck
/* global React, ReactDOM, DynamicContent */

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

const Splitter = () => {
    const [leftWidth, setLeftWidth] = React.useState(50);
    const [isDragging, setIsDragging] = React.useState(false);
    const containerRef = React.useRef(null);

    const handleMouseDown = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    React.useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isDragging || !containerRef.current) return;
            const containerRect = containerRef.current.getBoundingClientRect();
            const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
            if (newLeftWidth > 10 && newLeftWidth < 90) setLeftWidth(newLeftWidth);
        };
        const handleMouseUp = () => setIsDragging(false);
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging]);

    return (
        <div ref={containerRef} className="flex w-full h-64 border border-gray-300 rounded-lg overflow-hidden mt-10 select-none">
            <div style={{ width: `${leftWidth}%` }} className="bg-blue-50 p-4 overflow-auto">
                <h3 className="font-bold text-blue-800">پنل چپ</h3>
                <p className="text-sm text-blue-600">عرض: {Math.round(leftWidth)}%</p>
            </div>
            <div className="w-2 bg-gray-200 hover:bg-blue-400 cursor-col-resize flex items-center justify-center transition-colors" onMouseDown={handleMouseDown}>
                <div className="w-0.5 h-4 bg-gray-400 rounded"></div>
            </div>
            <div style={{ width: `${100 - leftWidth}%` }} className="bg-green-50 p-4 overflow-auto">
                <h3 className="font-bold text-green-800">پنل راست</h3>
                <p className="text-sm text-green-600">پنل خودکار</p>
            </div>
        </div>
    );
};

function App() {
    const handleButtonClick = () => {
        alert('سلام! این کد از داخل فایل HTML اجرا شد.');
        console.log('Button clicked inside dynamic component');
    };

    return (
        <DynamicContent 
            url="./root-component.html" 
            context={{ handleButtonClick, Splitter }} 
        />
    );
}

root.render(<App />);
