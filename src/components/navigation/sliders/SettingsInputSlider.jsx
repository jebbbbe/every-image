import "../Navigation.css";
import { useId, useState, useEffect } from "react";

function SettingSlider({ label, value, min = 3, max = 64, onChange }) {
    const baseId = useId();
    const inputId = `${baseId}-input`;
    const sliderId = `${baseId}-slider`;

    const [textValue, setTextValue] = useState(String(value));

    // keep local text in sync when parent value changes externally (e.g. slider)
    useEffect(() => {
        setTextValue(String(value));
    }, [value]);

    const handleTextChange = (e) => {
        setTextValue(e.target.value);
    };

    const commitTextValue = () => {
        const raw = textValue.trim();

        // empty => revert to current value
        if (raw === "") {
            setTextValue(String(value));
            return;
        }

        const num = Number(raw);
        if (Number.isNaN(num)) {
            // non-numeric => revert
            setTextValue(String(value));
            return;
        }

        // clamp to [min, max]
        const clamped = Math.max(min, Math.min(max, num));

        // only notify parent if there's a real change
        if (clamped !== value) {
            // keep same shape your existing handlers expect (e.target.value)
            onChange({ target: { value: clamped } });
        }

        setTextValue(String(clamped));
    };

    const handleTextKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            commitTextValue();
        }
    };

    const handleTextBlur = () => {
        commitTextValue();
    };

    return (
        <form className="settings-form">
            <label htmlFor={inputId}>{label}</label>
            <div className="slider-row">
                <input
                    id={inputId}
                    type="text"
                    className="number-input"
                    value={textValue}
                    onChange={handleTextChange}
                    onKeyDown={handleTextKeyDown}
                    onBlur={handleTextBlur}
                    inputMode="numeric"
                    pattern="[0-9]*"
                />
                <input
                    id={sliderId}
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    onChange={onChange}
                />
            </div>
        </form >
    );
}

export default SettingSlider;
