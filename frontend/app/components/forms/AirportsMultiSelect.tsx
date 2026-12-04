import MultiSelect from "~/components/forms/fields/MultiSelect";
import type {Option} from "~/models/Option";
import {airportOptions} from "~/utils/airport";
import type {ActionMeta, MultiValue, PropsValue} from "react-select";

type Props = {
    name: string,
    value:  PropsValue<Option> | undefined
    onChange:  ((newValue: MultiValue<Option>, actionMeta: ActionMeta<Option>) => void) | undefined
}

export default function AirportsMultiSelect({name, value, onChange}: Props) {
    return (
        <MultiSelect<Option>
            name={name}
            placeHolder="Choose departure airports..."
            options={airportOptions}
            value={value}
            onChange={onChange}
        />
    )
}