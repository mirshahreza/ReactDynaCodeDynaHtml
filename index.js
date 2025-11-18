
// @ts-nocheck
/* global React, ReactDOM, DynamicContent */

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

function App() {
    return (
        <div className="container mx-auto p-4">
            <DynamicContent 
                url="./root-component.html" 
            />
        </div>
    );
}

root.render(<App />);
