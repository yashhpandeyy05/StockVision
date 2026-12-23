import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Position {
  left: number;
  width: number;
  opacity: number;
}

interface SlideTabsProps {
  tabs?: string[];
  selected?: number;
  onSelect?: (index: number) => void;
}

export const SlideTabs: React.FC<SlideTabsProps> = ({
  tabs = ["Home", "Explore Stocks", "Price Prediction", "My Watchlist", "About Model"],
  selected: controlledSelected,
  onSelect
}) => {
  const [position, setPosition] = useState<Position>({
    left: 0,
    width: 0,
    opacity: 0,
  });
  
  // State to track the currently selected tab, defaulting to the first tab (index 0)
  const [internalSelected, setInternalSelected] = useState(0);
  const selected = controlledSelected !== undefined ? controlledSelected : internalSelected;
  const tabsRef = useRef<(HTMLLIElement | null)[]>([]);

  const updatePosition = () => {
    const selectedTab = tabsRef.current[selected];
    if (selectedTab) {
      const { width } = selectedTab.getBoundingClientRect();
      setPosition({
        left: selectedTab.offsetLeft,
        width,
        opacity: 1,
      });
    }
  };

  // This effect runs when the component mounts or when the selected tab changes.
  // It calculates the position of the selected tab and sets the cursor.
  useEffect(() => {
    updatePosition();
    // Run again briefly after layout paints
    const timer = setTimeout(updatePosition, 50);
    window.addEventListener("resize", updatePosition);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePosition);
    };
  }, [selected]);

  return (
    <ul
      onMouseLeave={() => {
        // When the mouse leaves the container, reset the cursor
        // to the position of the currently selected tab.
        updatePosition();
      }}
      className="relative mx-auto flex w-fit max-w-full items-center rounded-full border-2 border-slate-700/80 bg-[#121B2F]/90 backdrop-blur-md p-1 shadow-xl"
    >
      {tabs.map((tab, i) => (
        <Tab
          key={tab}
          ref={(el) => {
            tabsRef.current[i] = el;
          }}
          setPosition={setPosition}
          onClick={() => {
            setInternalSelected(i);
            if (onSelect) onSelect(i);
          }}
        >
          {tab}
        </Tab>
      ))}

      <Cursor position={position} />
    </ul>
  );
};

// The Tab component is wrapped in forwardRef to accept a ref from its parent.
interface TabProps {
  children: React.ReactNode;
  setPosition: React.Dispatch<React.SetStateAction<Position>>;
  onClick: () => void;
}

const Tab = React.forwardRef<HTMLLIElement, TabProps>(({ children, setPosition, onClick }, ref) => {
  return (
    <li
      ref={ref}
      onClick={onClick}
      onMouseEnter={(e) => {
        const target = e.currentTarget;
        if (!target) return;

        const { width } = target.getBoundingClientRect();

        setPosition({
          left: target.offsetLeft,
          width,
          opacity: 1,
        });
      }}
      className="relative z-10 block whitespace-nowrap cursor-pointer px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-colors duration-200 lg:px-4 lg:py-2 xl:px-5 lg:text-xs"
    >
      {children}
    </li>
  );
});

Tab.displayName = "Tab";

const Cursor: React.FC<{ position: Position }> = ({ position }) => {
  return (
    <motion.li
      animate={{
        ...position,
      }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 30,
      }}
      className="absolute z-0 h-7 rounded-full bg-sky-500 shadow-md shadow-sky-500/30 lg:h-8"
    />
  );
};

export default SlideTabs;
