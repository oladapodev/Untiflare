import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { useTheme } from "@/providers/theme-provider";
import { Moon01, Sun } from "@untitledui/icons";

type ThemeToggleProps = {
    className?: string;
};

export const ThemeToggle = ({ className }: ThemeToggleProps) => {
    const { theme, setTheme } = useTheme();

    const isDark = theme === "dark";
    const nextTheme = isDark ? "light" : "dark";
    const tooltip = isDark ? "Switch to light mode" : "Switch to dark mode";
    const icon = isDark ? Sun : Moon01;

    return (
        <ButtonUtility
            aria-label={tooltip}
            className={className}
            color="tertiary"
            icon={icon}
            tooltip={tooltip}
            size="sm"
            onClick={() => setTheme(nextTheme)}
        />
    );
};

