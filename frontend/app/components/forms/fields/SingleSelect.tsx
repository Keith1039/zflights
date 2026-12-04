import Select, {type ActionMeta, type PropsValue, type SingleValue} from "react-select";
import { type CustomOption} from "~/models/Option";
import {singleSelectStyles} from "~/components/forms/styles/styles";

type Props<T> = {
    name: string,
    disabled?: boolean,
    searchable?: boolean,
    options: CustomOption<T>[],
    value:  PropsValue<CustomOption<T>> | undefined
    onChange:  (newValue: SingleValue<CustomOption<T>>, actionMeta: ActionMeta<CustomOption<T>>) => void
}

export default function SingleSelect<T>({name, disabled, searchable, options, value, onChange}: Props<T>) {
    return (
        <Select<CustomOption<T>, false>
            inputId={name}
            name={name}
            options={options}
            value={value}
            isDisabled={disabled || false}
            isSearchable={searchable || false}
            isClearable={false}
            closeMenuOnSelect
            styles={singleSelectStyles}
            onChange={onChange}
            className="text-sm"
            classNamePrefix="custom-select"
        />
    )
}