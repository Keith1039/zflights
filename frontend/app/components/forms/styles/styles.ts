export const selectStyles = {
    control: (base: any, state: any) => ({
        ...base,
        minHeight: "46px",
        borderRadius: "10px",
        backgroundColor: "#111827",
        borderColor: state.isFocused ? "#818cf8" : "#334155",
        boxShadow: state.isFocused
            ? "0 0 0 3px rgba(99, 102, 241, 0.15)"
            : "none",
        "&:hover": {
            borderColor: "#818cf8",
        },
    }),
    valueContainer: (base: any) => ({
        ...base,
        padding: "2px 10px",
    }),
    multiValue: (base: any) => ({
        ...base,
        backgroundColor: "#312e81",
        borderRadius: "6px",
    }),
    multiValueLabel: (base: any) => ({
        ...base,
        color: "#c7d2fe",
        fontWeight: 500,
        padding: "3px 5px",
    }),
    multiValueRemove: (base: any) => ({
        ...base,
        color: "#a5b4fc",
        borderRadius: "0 6px 6px 0",
        "&:hover": {
            backgroundColor: "#4338ca",
            color: "#fff",
        },
    }),
    menu: (base: any) => ({
        ...base,
        backgroundColor: "#111827",
        border: "1px solid #334155",
        borderRadius: "10px",
        overflow: "hidden",
        zIndex: 50,
    }),
    menuList: (base: any) => ({
        ...base,
        padding: "4px",
    }),
    option: (base: any, state: any) => ({
        ...base,
        borderRadius: "6px",
        backgroundColor: state.isSelected
            ? "#4338ca"
            : state.isFocused
                ? "#1e293b"
                : "transparent",
        color: state.isSelected ? "#fff" : "#cbd5e1",
        cursor: "pointer",
        fontSize: "13px",
        "&:active": {
            backgroundColor: "#3730a3",
        },
    }),
    placeholder: (base: any) => ({
        ...base,
        color: "#64748b",
        fontSize: "13px",
    }),
    input: (base: any) => ({
        ...base,
        color: "#e2e8f0",
    }),
    dropdownIndicator: (base: any) => ({
        ...base,
        color: "#64748b",
        "&:hover": {
            color: "#a5b4fc",
        },
    }),
    clearIndicator: (base: any) => ({
        ...base,
        color: "#64748b",
        "&:hover": {
            color: "#f87171",
        },
    }),
    indicatorSeparator: () => ({
        display: "none",
    }),
};

export const singleSelectStyles = {
    control: (base: any, state: any) => ({
        ...base,
        minHeight: "46px",
        borderRadius: "10px",
        backgroundColor: "#111827",
        borderColor: state.isFocused ? "#818cf8" : "#334155",
        boxShadow: state.isFocused
            ? "0 0 0 3px rgba(99, 102, 241, 0.15)"
            : "none",
        "&:hover": {
            borderColor: "#818cf8",
        },
    }),
    menu: (base: any) => ({
        ...base,
        backgroundColor: "#111827",
        border: "1px solid #334155",
        borderRadius: "10px",
        overflow: "hidden",
        zIndex: 50,
    }),
    menuList: (base: any) => ({
        ...base,
        padding: "4px",
    }),
    option: (base: any, state: any) => ({
        ...base,
        borderRadius: "6px",
        backgroundColor: state.isSelected
            ? "#4338ca"
            : state.isFocused
                ? "#1e293b"
                : "transparent",
        color: state.isSelected ? "#fff" : "#cbd5e1",
        cursor: "pointer",
        fontSize: "13px",
        "&:active": {
            backgroundColor: "#3730a3",
        },
    }),
    singleValue: (base: any) => ({
        ...base,
        color: "#e2e8f0",
        fontSize: "13px",
    }),
    placeholder: (base: any) => ({
        ...base,
        color: "#64748b",
        fontSize: "13px",
    }),
    input: (base: any) => ({
        ...base,
        color: "#e2e8f0",
    }),
    dropdownIndicator: (base: any) => ({
        ...base,
        color: "#64748b",
        "&:hover": {
            color: "#a5b4fc",
        },
    }),
    indicatorSeparator: () => ({
        display: "none",
    }),
};