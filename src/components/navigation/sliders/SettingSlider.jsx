import "./Settings.css"
import { useId } from "react";

function SettingSlider({ label, value, min = 3, max = 64, onChange }) {
    const id = useId();
    return (
        <form className="settings-form">
            <label htmlFor={id}>
                {label}: {value}
            </label>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={onChange}
            />
        </form>
    );
}
export default SettingSlider;