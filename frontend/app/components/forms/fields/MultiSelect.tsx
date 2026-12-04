import Select, {type ActionMeta, type MultiValue, type PropsValue} from "react-select";

import {FixedWidthList} from "~/components/forms/FixedWidthList";
import {selectStyles} from "~/components/forms/styles/styles";

type Props<T> = {
    name: string,
    placeHolder: string,
    options: T[],
    value:  PropsValue<T> | undefined
    onChange:  ((newValue: MultiValue<T>, actionMeta: ActionMeta<T>) => void) | undefined
}

export default function MultiSelect<T>({name, placeHolder, value, options, onChange}: Props<T>) {
    return (
        <Select<T, true>
            inputId={name}
            name={name}
            options={options}
            isMulti
            isClearable
            closeMenuOnSelect={false}
            components={{MenuList: FixedWidthList}}
            placeholder="Choose departure airports..."
            noOptionsMessage={() => "No options available"}
            value={value}
            onChange={onChange}
            styles={selectStyles}
            className="text-sm"
            classNamePrefix="custom-select"
        />
    )
}