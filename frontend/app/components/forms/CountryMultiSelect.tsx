import MultiSelect from "~/components/forms/fields/MultiSelect";
import type {Option} from "~/models/Option";
import {countryOptions} from "~/utils/country";
import type {ActionMeta, MultiValue, PropsValue} from "react-select";

type Props = {
    name: string,
    value:  PropsValue<Option> | undefined
    onChange:  ((newValue: MultiValue<Option>, actionMeta: ActionMeta<Option>) => void) | undefined
}

export default function CountryMultiSelect({name, value, onChange}: Props) {
    return (
        <MultiSelect<Option>
            name={name}
            placeHolder="Choose countries..."
            options={countryOptions}
            value={value}
            onChange={onChange}
        />
    )
}