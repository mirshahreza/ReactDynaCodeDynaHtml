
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
        <DynamicContent 
            url="./splitter.html" 
            context={{ leftWidth, containerRef, handleMouseDown }} 
        />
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
