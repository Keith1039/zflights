import SingleSelect from "~/components/forms/fields/SingleSelect";
import {BatchEmailOpts, type CustomOption, options} from "~/models/Option";
import type {ActionMeta, PropsValue, SingleValue} from "react-select";

type Props = {
    name: string,
    disabled?: boolean,
    searchable?: boolean,
    value:  PropsValue<CustomOption<BatchEmailOpts>> | undefined
    onChange:  (newValue: SingleValue<CustomOption<BatchEmailOpts>>, actionMeta: ActionMeta<CustomOption<BatchEmailOpts>>) => void
}

export default function BatchEmailSingleSelect({name, disabled, searchable, value, onChange}: Props) {
    return (
        <SingleSelect<BatchEmailOpts>
            name={name}
            options={options}
            searchable={searchable}
            disabled={disabled}
            value={value}
            onChange={onChange}
        />
    )
}